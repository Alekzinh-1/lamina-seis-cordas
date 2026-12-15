/* =====================================================================
   Microfone
   Altura: método de McLeod (MPM), portado da biblioteca pitchy (Ian Johnson, licença ISC).
     A autocorrelação é feita por FFT, o que custa cerca de um décimo do YIN usado antes,
     e por isso a análise roda em todo quadro (antes era um quadro sim, outro não).
   Ataques: salto de volume + fluxo espectral (detecta a mesma nota tocada de novo).
   Acordes: cromagrama + checagem corda por corda, ideia do guitar-audio-kit (Kretov Artem, MIT).
   ===================================================================== */
class FFT{
  constructor(n){
    this.n=n;const h=n>>1,b=Math.log2(n);this.cos=new Float32Array(h);this.sin=new Float32Array(h);this.rev=new Uint32Array(n);
    for(let i=0;i<h;i++){this.cos[i]=Math.cos(TAU*i/n);this.sin[i]=-Math.sin(TAU*i/n);}
    for(let i=0;i<n;i++){let r=0,x=i;for(let j=0;j<b;j++){r=(r<<1)|(x&1);x>>=1;}this.rev[i]=r;}
  }
  run(re,im){
    const n=this.n,rev=this.rev,C=this.cos,S=this.sin;
    for(let i=0;i<n;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
    for(let size=2;size<=n;size<<=1){const h=size>>1,step=n/size;
      for(let i=0;i<n;i+=size)for(let j=0,k=0;j<h;j++,k+=step){const a=i+j,b=a+h,c=C[k],s=S[k];
        const tr=c*re[b]-s*im[b],ti=s*re[b]+c*im[b];re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;}}
  }
}
const MPM={W:2048,fft:null,re:null,im:null,nsdf:null,mag:null,picos:[],
  prep(){const n=2*this.W;this.fft=new FFT(n);this.re=new Float32Array(n);this.im=new Float32Array(n);this.nsdf=new Float32Array(this.W);this.mag=new Float32Array(n>>1);},
  // x: as últimas W amostras. Devolve {freq,clareza} ou null. Deixa o espectro em this.mag.
  achar(x,sr,k=.9){
    if(!this.fft)this.prep();
    const W=this.W,n=this.fft.n,re=this.re,im=this.im,d=this.nsdf,mag=this.mag,h=n>>1;
    for(let i=0;i<W;i++){re[i]=x[i];im[i]=0;}re.fill(0,W);im.fill(0,W);
    this.fft.run(re,im);
    for(let i=0;i<n;i++){const p=re[i]*re[i]+im[i]*im[i];if(i<h)mag[i]=Math.sqrt(p);re[i]=p;im[i]=0;}
    this.fft.run(re,im);                       // |X|² é real e par: a FFT direta devolve a autocorrelação (vezes n)
    let m=2*re[0]/n;
    for(let t=0;t<W;t++){d[t]=m>1e-9?2*re[t]/n/m:0;m-=x[t]*x[t]+x[W-1-t]*x[W-1-t];}
    // máximos-chave: o maior valor entre um cruzamento do zero subindo e o seguinte descendo
    const P=this.picos;P.length=0;let busca=false,mx=-1,mi=-1,nMax=0;
    for(let t=1;t<W-1;t++){
      if(d[t-1]<=0&&d[t]>0){busca=true;mi=t;mx=d[t];}
      else if(d[t-1]>0&&d[t]<=0){busca=false;if(mi>0){P.push(mi);if(mx>nMax)nMax=mx;}mi=-1;}
      else if(busca&&d[t]>mx){mx=d[t];mi=t;}
    }
    const tMin=sr/1300,tMax=sr/65;let esc=-1;
    for(const t of P){if(t>tMax)break;if(t>=tMin&&d[t]>=k*nMax){esc=t;break;}}
    if(esc<1)return null;
    const a=d[esc-1],b=d[esc],c=d[esc+1],den=a+c-2*b,desl=den!==0?.5*(a-c)/den:0;
    return {freq:sr/(esc+desl),clareza:Math.min(1,b-.25*(a-c)*desl)};
  },
};
function classificarAcorde(c){
  let tot=0,mx=0;for(let i=0;i<12;i++){tot+=c[i];if(c[i]>mx)mx=c[i];}
  if(tot<=0)return [];
  return Object.keys(ACORDES).map(nome=>{const ps=pcsAcorde(nome);let dentro=0,minP=1;for(const p of ps){dentro+=c[p];minP=Math.min(minP,c[p]/mx);}
    const frac=dentro/tot;return {nome,frac,score:frac*(.6+.4*Math.min(1,minP*3))};}).sort((a,b)=>b.score-a.score);
}
// Confere cada corda do acorde alvo no espectro médio do ataque.
// faltando: cordas que deviam soar e não apareceram. sobrando: cordas abafadas (X) que soaram soltas.
function analisarCordas(nome,espec,hz){
  const fr=ACORDES[nome].frets;let mx=0;const k0=Math.floor(70/hz),k1=Math.min(espec.length-1,Math.ceil(1500/hz));
  for(let k=k0;k<=k1;k++)if(espec[k]>mx)mx=espec[k];if(mx<=0)return null;
  const pico=f=>{const a=Math.max(1,Math.floor(f*.97/hz)),b=Math.min(espec.length-1,Math.ceil(f*1.03/hz));let m=0;for(let k=a;k<=b;k++)if(espec[k]>m)m=espec[k];return m/mx;};
  const soando=[];fr.forEach((f,i)=>{if(f>=0)soando.push(midiFreq(SOLTA[6-i]+f));});
  const explicada=f=>soando.some(e=>{for(let h=1;h<=6;h++)if(Math.abs(e*h/f-1)<.03)return true;return false;});
  const faltando=[],sobrando=[];
  fr.forEach((f,i)=>{const s=6-i;
    // acima de 120 Hz a fundamental da corda é forte; abaixo disso o microfone capta melhor o 2º harmônico
    // limite conservador (medido em testes): corda ausente fica abaixo de 0,02 do pico; corda tocada nunca ficou abaixo de 0,039
    if(f>=0){const f0=midiFreq(SOLTA[s]+f),v=f0>=120?pico(f0):Math.max(pico(f0),pico(2*f0)*.5);if(v<.02)faltando.push(s);}
    else{const f0=midiFreq(SOLTA[s]);if(!explicada(f0)&&pico(f0)>.25)sobrando.push(s);}});
  return {faltando,sobrando};
}
/* Ouvido em AudioWorklet: a análise roda na linha do próprio áudio, não na da tela.
   Vantagens sobre o laço de quadros: não engasga quando a tela pesa ou a aba fica em segundo plano,
   e o ataque de cada nota é datado no relógio do áudio, em blocos de 128 amostras (cerca de 3 ms).
   A lógica é a mesma do modo antigo (MPM, fluxo espectral, cromagrama), com um quadro de análise
   a cada ~1/60 s para manter os limites já calibrados. */
function codigoOuvido(){return `
const TAU=Math.PI*2;
${FFT.toString()}
const freqMidi=f=>69+12*Math.log2(f/440);
class OuvidoLamina extends AudioWorkletProcessor{
  constructor(){super();
    const N=8192;this.N=N;this.ring=new Float32Array(N);this.w=0;this.cont=0;
    this.W=2048;this.hop=Math.max(256,Math.round(sampleRate/60/128)*128);
    this.fft=new FFT(2*this.W);this.re=new Float32Array(2*this.W);this.im=new Float32Array(2*this.W);
    this.x=new Float32Array(this.W);this.nsdf=new Float32Array(this.W);this.mag=new Float32Array(this.W);this.magAnt=new Float32Array(this.W);
    this.fftF=new FFT(N);this.reF=new Float32Array(N);this.imF=new Float32Array(N);this.jan=new Float32Array(N);
    for(let i=0;i<N;i++){const a=TAU*i/N;this.jan[i]=.42-.5*Math.cos(a)+.08*Math.cos(2*a);}
    this.hzF=sampleRate/N;this.especN=Math.ceil(2000/this.hzF)+2;
    this.bE=new Float32Array(64);this.bT=new Float64Array(64);this.bi=0;
    this.gate=.012;this.fluxoPiso=0;this.cal=false;
    this.rmsLento=0;this.fluxos=[];this.desdeAtaque=99;this.disparada=null;this.cand=null;this.candN=0;this.hist=[];this.silencio=0;
    this.croma=null;this.espec=null;this.cromaEspera=0;this.cromaN=0;this.ataqueT=0;
    this.port.onmessage=e=>{const d=e.data;if(d.gate!=null)this.gate=d.gate;if(d.fluxo!=null)this.fluxoPiso=d.fluxo;if(d.cal!=null)this.cal=d.cal;};
  }
  process(ins){
    const x=ins[0]&&ins[0][0];if(!x)return true;
    const N=this.N,r=this.ring;let e=0;
    for(let i=0;i<x.length;i++){const v=x[i];r[this.w]=v;this.w=(this.w+1)&(N-1);e+=v*v;}
    this.bE[this.bi]=e/x.length;this.bT[this.bi]=currentTime;this.bi=(this.bi+1)&63;
    this.cont+=x.length;if(this.cont>=this.hop){this.cont=0;this.analisar(currentTime+x.length/sampleRate);}
    return true;
  }
  ultimas(dst){const n=dst.length,N=this.N;let j=(this.w-n+N)&(N-1);for(let i=0;i<n;i++){dst[i]=this.ring[j];j=(j+1)&(N-1);}}
  // MPM (pitchy): autocorrelação por FFT e máximos-chave da NSDF
  altura(x){
    const W=this.W,n=2*W,re=this.re,im=this.im,d=this.nsdf,mag=this.mag;
    for(let i=0;i<W;i++){re[i]=x[i];im[i]=0;}re.fill(0,W);im.fill(0,W);this.fft.run(re,im);
    for(let i=0;i<n;i++){const p=re[i]*re[i]+im[i]*im[i];if(i<W)mag[i]=Math.sqrt(p);re[i]=p;im[i]=0;}
    this.fft.run(re,im);
    let m=2*re[0]/n;for(let t=0;t<W;t++){d[t]=m>1e-9?2*re[t]/n/m:0;m-=x[t]*x[t]+x[W-1-t]*x[W-1-t];}
    const P=[];let busca=false,mx=-1,mi=-1,nMax=0;
    for(let t=1;t<W-1;t++){
      if(d[t-1]<=0&&d[t]>0){busca=true;mi=t;mx=d[t];}
      else if(d[t-1]>0&&d[t]<=0){busca=false;if(mi>0){P.push(mi);if(mx>nMax)nMax=mx;}mi=-1;}
      else if(busca&&d[t]>mx){mx=d[t];mi=t;}
    }
    const tMin=sampleRate/1300,tMax=sampleRate/65;let esc=-1;
    for(const t of P){if(t>tMax)break;if(t>=tMin&&d[t]>=.9*nMax){esc=t;break;}}
    if(esc<1)return null;
    const a=d[esc-1],b=d[esc],c=d[esc+1],den=a+c-2*b,desl=den!==0?.5*(a-c)/den:0;
    return {freq:sampleRate/(esc+desl),clareza:Math.min(1,b-.25*(a-c)*desl)};
  }
  // instante do ataque: o bloco de 128 amostras em que a energia mais cresceu em relação aos três anteriores
  instanteAtaque(tFim){
    const K=Math.min(56,Math.ceil((this.W+this.hop)/128)),E=this.bE,T=this.bT;let mx=0;
    for(let k=1;k<=K;k++)mx=Math.max(mx,E[(this.bi-k+64)&63]);
    let best=-1,bt=tFim-this.hop/sampleRate;
    for(let k=K;k>=1;k--){const i=(this.bi-k+64)&63,v=E[i];if(v<mx*.15)continue;
      const base=(E[(i-1+64)&63]+E[(i-2+64)&63]+E[(i-3+64)&63])/3+1e-9,q=v/base;if(q>best){best=q;bt=T[i];}}
    return bt;
  }
  cromagrama(){
    const N=this.N,re=this.reF,im=this.imF;this.ultimas(re);for(let i=0;i<N;i++){re[i]*=this.jan[i];im[i]=0;}this.fftF.run(re,im);
    const hz=this.hzF,c=this.croma,E=this.espec;
    for(let k=Math.ceil(70/hz);k<E.length;k++){const mag=Math.sqrt(re[k]*re[k]+im[k]*im[k])/N;if(mag<1e-5)continue;E[k]+=mag;
      if(k*hz<95||k*hz>1100)continue;const mf=freqMidi(k*hz),r=Math.round(mf),dd=Math.abs(mf-r);if(dd>.4)continue;c[((r%12)+12)%12]+=mag*(1-dd);}
  }
  analisar(tFim){
    const x=this.x;this.ultimas(x);
    let s=0;for(let i=0;i<x.length;i++)s+=x[i]*x[i];const rms=Math.sqrt(s/x.length);
    const r=this.altura(x);
    const mag=this.mag,ant=this.magAnt,hz=sampleRate/(2*this.W);let fl=0;
    for(let k=Math.ceil(60/hz),k1=Math.floor(2000/hz);k<=k1;k++){const v=Math.log1p(mag[k]);const dv=v-ant[k];if(dv>0)fl+=dv;ant[k]=v;}
    if(this.cal){this.port.postMessage({tipo:'cal',rms,fl});return;}
    let mediaFl=0;for(const v of this.fluxos)mediaFl+=v;mediaFl=this.fluxos.length?mediaFl/this.fluxos.length:0;
    this.fluxos.push(fl);if(this.fluxos.length>24)this.fluxos.shift();
    this.desdeAtaque++;
    const porVolume=rms>this.rmsLento*1.5+this.gate*.3,porFluxo=fl>Math.max(this.fluxoPiso,mediaFl*2.4,8);
    if(rms>this.gate&&(porVolume||porFluxo)&&this.desdeAtaque>6){
      this.desdeAtaque=0;this.disparada=null;this.candN=0;this.hist.length=0;this.ataqueT=this.instanteAtaque(tFim);
      this.croma=new Float32Array(12);this.espec=new Float32Array(this.especN);this.cromaN=0;this.cromaEspera=4;
      this.port.postMessage({tipo:'ataque',t:this.ataqueT});
    }
    this.rmsLento=this.rmsLento*.85+rms*.15;
    let nota=null,freq=0;
    if(rms<this.gate){this.silencio++;if(this.silencio>6){this.disparada=null;this.hist.length=0;}this.croma=null;}
    else{
      this.silencio=0;
      if(this.croma){if(this.cromaEspera>0)this.cromaEspera--;else{this.cromagrama();
        if(++this.cromaN>=6){this.port.postMessage({tipo:'acorde',croma:this.croma,espec:this.espec,hz:this.hzF,t:this.ataqueT});this.croma=null;}}}
      if(r&&r.clareza>=.8){
        this.hist.push(r.freq);if(this.hist.length>5)this.hist.shift();
        freq=[...this.hist].sort((a,b)=>a-b)[this.hist.length>>1];
        const m=Math.round(freqMidi(r.freq));nota=m;
        if(m===this.cand)this.candN++;else{this.cand=m;this.candN=1;}
        if(this.candN>=3&&this.disparada!==m){this.disparada=m;this.port.postMessage({tipo:'nota',midi:m,t:this.ataqueT});}
      }
    }
    this.port.postMessage({tipo:'est',rms,nota,freq,fb:r&&r.clareza>=.8?r.freq:0});
  }
}
registerProcessor('ouvido-lamina',OuvidoLamina);`;}
const Mic={on:false,stream:null,fonte:null,an:null,anF:null,buf:null,fbuf:null,espec:null,sr:44100,gate:Save.ajustes.gate,
  modo:'quadro',no:null,mudo:null,modulo:null,
  nivel:0,nota:null,freqVivo:0,freqEm:0,hist:[],cand:null,candN:0,disparada:null,silencio:0,rmsLento:0,desdeAtaque:99,
  magAnt:null,fluxos:[],fluxoPiso:Save.ajustes.fluxo||0,ataqueEm:0,custo:0,
  croma:null,cromaN:0,cromaEspera:0,amostras:null,fluxCal:null,ultimoAcorde:null,
  async ligar(){
    if(this.on)return true;
    Som.init();
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('sem suporte');
    this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    await this.conectar(Som.ctx.createMediaStreamSource(this.stream));return true;
  },
  // liga qualquer fonte de áudio ao detector (o microfone, ou um som sintetizado nos testes).
  // Usa o AudioWorklet quando o navegador tem; senão, cai no laço de quadros.
  async conectar(src,{forcarQuadro=false}={}){
    const c=Som.ctx;this.fonte=src;this.sr=c.sampleRate;
    if(!forcarQuadro&&c.audioWorklet&&window.AudioWorkletNode){
      try{
        if(!this.modulo)this.modulo=c.audioWorklet.addModule(URL.createObjectURL(new Blob([codigoOuvido()],{type:'text/javascript'})));
        await this.modulo;
        this.no=new AudioWorkletNode(c,'ouvido-lamina',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'});
        this.mudo=c.createGain();this.mudo.gain.value=0;this.no.connect(this.mudo);this.mudo.connect(c.destination);
        this.no.port.onmessage=e=>this.mensagem(e.data);this.no.port.postMessage({gate:this.gate,fluxo:this.fluxoPiso});
        src.connect(this.no);this.modo='worklet';this.on=true;
        // atraso medido com o ouvido antigo não vale mais: a régua mudou
        if(Save.ajustes.latencia&&Save.ajustes.latMedidaCom!=='worklet'){Save.ajustes.latencia=0;salvar();}
        return;
      }catch(e){console.warn('AudioWorklet indisponível, usando o laço de quadros',e);this.modulo=null;}
    }
    this.modo='quadro';
    this.an=Som.ctx.createAnalyser();this.an.fftSize=MPM.W;
    this.anF=Som.ctx.createAnalyser();this.anF.fftSize=8192;this.anF.smoothingTimeConstant=0;
    src.connect(this.an);src.connect(this.anF);
    this.sr=Som.ctx.sampleRate;this.buf=new Float32Array(MPM.W);this.fbuf=new Float32Array(this.anF.frequencyBinCount);
    this.espec=new Float32Array(Math.ceil(2000/(this.sr/this.anF.fftSize))+2);
    MPM.prep();this.magAnt=new Float32Array(MPM.mag.length);
    this.on=true;this.laco();
  },
  desligar(){if(this.stream)this.stream.getTracks().forEach(t=>t.stop());if(this.fonte)try{this.fonte.disconnect();}catch(e){}
    if(this.no){try{this.no.disconnect();this.mudo.disconnect();}catch(e){}this.no.port.onmessage=null;this.no=null;}
    this.on=false;this.nota=null;},
  laco(){const f=()=>{if(!this.on||this.modo!=='quadro')return;requestAnimationFrame(f);this.analisar();};requestAnimationFrame(f);},
  // mensagens do AudioWorklet. Os instantes chegam no relógio do áudio e viram performance.now(),
  // a mesma régua do modo antigo, para o resto do jogo (e a medição de atraso) não mudar.
  // A conversão usa o carimbo de saída do áudio, que não sofre com a tela travada.
  mensagem(d){
    const agora=performance.now(),c=Som.ctx,ts=c.getOutputTimestamp?c.getOutputTimestamp():null,ignorando=agora<Som.ignorarAte;
    const perf=tc=>ts&&ts.performanceTime>0?ts.performanceTime+(tc-ts.contextTime)*1000:agora-(c.currentTime-tc)*1000;
    switch(d.tipo){
      case 'est':this.nivel=d.rms;this.nota=d.nota;if(d.freq&&!ignorando){this.freqVivo=d.freq;this.freqEm=agora;}this.analises=(this.analises||0)+1;
        if(!ignorando)Tec.amostra(d.rms,d.fb,agora);break;
      case 'cal':this.nivel=d.rms;if(this.amostras){this.amostras.push(d.rms);this.fluxCal.push(d.fl);}break;
      case 'ataque':this.ataqueEm=perf(d.t);if(!ignorando){Tec.ataque(this.ataqueEm);Bus.emit('ataque',{t:this.ataqueEm});}break;
      case 'nota':if(!ignorando){
        // nota ligada: mudou de altura sem um ataque novo (deslize, puxada, ligado). As trocas logo depois do ataque são só a afinação se firmando.
        if(d.t!==this._ntT){this._ntT=d.t;this._ntEm=agora;}const leg=agora-this._ntEm>100;
        Bus.emit('entrada',{kind:'note',midi:d.midi,t:leg?agora-40:perf(d.t),src:'mic',legato:leg});}break;
      case 'acorde':{if(ignorando)break;const res=classificarAcorde(d.croma);
        if(res.length){this.ultimoAcorde={nome:res[0].nome,em:agora};Bus.emit('entrada',{kind:'chord',res,croma:d.croma,espec:d.espec,hz:d.hz,t:perf(d.t),src:'mic'});}break;}
    }
  },
  calibrar(ms=2000){return new Promise(res=>{this.amostras=[];this.fluxCal=[];if(this.no)this.no.port.postMessage({cal:true});
    setTimeout(()=>{const a=this.amostras||[],fl=this.fluxCal||[];this.amostras=this.fluxCal=null;
    const med=a.length?a.reduce((x,y)=>x+y,0)/a.length:.004,mx=a.length?Math.max(...a):.008;
    this.gate=lim(Math.max(med*3,mx*1.6),.005,.08);Save.ajustes.gate=this.gate;
    this.fluxoPiso=fl.length?Math.max(...fl)*1.5:0;Save.ajustes.fluxo=this.fluxoPiso;salvar();
    if(this.no)this.no.port.postMessage({cal:false,gate:this.gate,fluxo:this.fluxoPiso});res(this.gate);},ms);});},
  cromagrama(){
    this.anF.getFloatFrequencyData(this.fbuf);const hz=this.sr/this.anF.fftSize,c=new Float32Array(12),E=this.espec;
    for(let k=Math.ceil(70/hz);k<E.length;k++){const db=this.fbuf[k];if(db<-100)continue;const mag=Math.pow(10,db/20);E[k]+=mag;
      if(k*hz<95||k*hz>1100)continue;const mf=freqMidi(k*hz),r=Math.round(mf),d=Math.abs(mf-r);if(d>.4)continue;c[pc(r)]+=mag*(1-d);}
    return c;
  },
  analisar(){
    const ini=performance.now();
    this.an.getFloatTimeDomainData(this.buf);
    let s=0;for(let i=0;i<this.buf.length;i++)s+=this.buf[i]*this.buf[i];
    const rms=Math.sqrt(s/this.buf.length);this.nivel=rms;
    const r=MPM.achar(this.buf,this.sr);
    // fluxo espectral entre 60 Hz e 2 kHz: soma do quanto cada faixa cresceu desde o quadro anterior
    const mag=MPM.mag,ant=this.magAnt,hz=this.sr/MPM.fft.n;let fl=0;
    for(let k=Math.ceil(60/hz),k1=Math.floor(2000/hz);k<=k1;k++){const v=Math.log1p(mag[k]);const dv=v-ant[k];if(dv>0)fl+=dv;ant[k]=v;}
    this.custo=this.custo*.95+(performance.now()-ini)*.05;
    if(this.amostras){this.amostras.push(rms);this.fluxCal.push(fl);return;}
    const agora=performance.now(),ignorando=agora<Som.ignorarAte;
    let mediaFl=0;for(const v of this.fluxos)mediaFl+=v;mediaFl=this.fluxos.length?mediaFl/this.fluxos.length:0;
    this.fluxos.push(fl);if(this.fluxos.length>24)this.fluxos.shift();
    this.desdeAtaque++;
    const porVolume=rms>this.rmsLento*1.5+this.gate*.3,porFluxo=fl>Math.max(this.fluxoPiso,mediaFl*2.4,8);
    if(rms>this.gate&&(porVolume||porFluxo)&&this.desdeAtaque>6){
      this.desdeAtaque=0;this.disparada=null;this.candN=0;this.hist.length=0;this.ataqueEm=agora;
      if(!ignorando){this.croma=new Float32Array(12);this.espec.fill(0);this.cromaN=0;this.cromaEspera=4;Tec.ataque(agora);Bus.emit('ataque',{t:agora});}
    }
    if(!ignorando)Tec.amostra(rms,r&&r.clareza>=.8?r.freq:0,agora);
    this.rmsLento=this.rmsLento*.85+rms*.15;
    if(rms<this.gate){this.silencio++;if(this.silencio>6){this.disparada=null;this.hist.length=0;}this.nota=null;this.croma=null;return;}
    this.silencio=0;
    if(this.croma){if(this.cromaEspera>0)this.cromaEspera--;else{const c=this.cromagrama();for(let i=0;i<12;i++)this.croma[i]+=c[i];
      if(++this.cromaN>=6){const res=classificarAcorde(this.croma);
        const ev={kind:'chord',res,croma:this.croma,espec:this.espec.slice(),hz:this.sr/this.anF.fftSize,t:this.ataqueEm,src:'mic'};this.croma=null;
        if(res.length&&!ignorando){this.ultimoAcorde={nome:res[0].nome,em:agora};Bus.emit('entrada',ev);}}}}
    if(!r||r.clareza<.8){this.nota=null;return;}
    this.hist.push(r.freq);if(this.hist.length>5)this.hist.shift();
    const med=[...this.hist].sort((a,b)=>a-b)[this.hist.length>>1];
    const m=Math.round(freqMidi(r.freq));this.nota=m;
    if(!ignorando){this.freqVivo=med;this.freqEm=agora;}
    if(m===this.cand)this.candN++;else{this.cand=m;this.candN=1;}
    if(this.candN>=3&&this.disparada!==m){this.disparada=m;if(!ignorando){
      if(this.ataqueEm!==this._ntT){this._ntT=this.ataqueEm;this._ntEm=agora;}const leg=agora-this._ntEm>100;
      Bus.emit('entrada',{kind:'note',midi:m,t:leg?agora-40:this.ataqueEm,src:'mic',legato:leg});}}
  },
};
async function ativarMic(depois){
  try{await Mic.ligar();Save.ajustes.entrada='mic';salvar();atualizarBotoesMic();if(depois)depois(true);}
  catch(e){Save.ajustes.entrada='clique';salvar();atualizarBotoesMic();
    modal({titulo:'O microfone não respondeu',corpo:'<p>O navegador não liberou o microfone. Clique no ícone ao lado do endereço da página, permita o uso do microfone e tente de novo em Ajustes.</p><p>Enquanto isso, você pode tocar clicando no braço da tela.</p>',botoes:[{rotulo:'Entendi',primario:true,fn:()=>depois&&depois(false)}]});}
}
function atualizarBotoesMic(){
  ['#af-mic','#a-mic','#ouv-ligar'].forEach(s=>{const b=$(s);if(!b)return;b.textContent=Mic.on?'Microfone ligado':'Ativar microfone';b.disabled=Mic.on;});
  $('#ouv-off').hidden=Mic.on;$('#ouv-on').hidden=!Mic.on;
}
function calibrarComAviso(depois){
  modal({titulo:'Silêncio, por favor',corpo:'<p>Não toque nada por dois segundos. O jogo está medindo o barulho do ambiente para não confundir ruído com notas.</p><div class="medidor" style="margin-top:1rem"><i id="cal-barra" style="transition:width 2s linear"></i></div>',botoes:[]});
  requestAnimationFrame(()=>{const b=$('#cal-barra');if(b)b.style.width='100%';});
  Mic.calibrar(2000).then(()=>{modal({titulo:'Pronto',corpo:'<p>Ambiente medido. Agora toque uma corda solta e veja a nota aparecer no painel "Ouvido da lâmina".</p>',botoes:[{rotulo:'Continuar',primario:true,fn:()=>depois&&depois()}]});});
}

