/* =====================================================================
   Som (síntese de corda Karplus-Strong, efeitos)
   ===================================================================== */
const Som={ctx:null,mestre:null,cache:new Map(),ignorarAte:0,ruidoBuf:null,
  init(){
    if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      this.ctx=new C();this.mestre=this.ctx.createGain();this.mestre.gain.value=Save.ajustes.vol;
      const comp=this.ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;
      this.mestre.connect(comp);comp.connect(this.ctx.destination);
      const n=this.ctx.sampleRate,b=this.ctx.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.ruidoBuf=b;}
    if(this.ctx.state==='suspended')this.ctx.resume();
  },
  pronto(){return this.ctx&&this.ctx.state==='running';},
  volume(v){Save.ajustes.vol=v;if(this.mestre)this.mestre.gain.value=v;salvar();},
  buf(m){
    if(this.cache.has(m))return this.cache.get(m);
    const sr=this.ctx.sampleRate,f=midiFreq(m),dur=2.6,len=Math.floor(sr*dur);
    const b=this.ctx.createBuffer(1,len,sr),out=b.getChannelData(0);
    const N=Math.max(2,Math.round(sr/f+.5)),linha=new Float32Array(N);
    let ant=0,media=0;for(let i=0;i<N;i++){ant=ant*.45+(Math.random()*2-1)*.55;linha[i]=ant;media+=ant;}
    media/=N;for(let i=0;i<N;i++)linha[i]-=media;
    const t60=3.4-Math.min(2.2,f/380),rho=Math.pow(.001,1/(f*t60));
    let idx=0,pico=0;
    for(let i=0;i<len;i++){const prox=idx+1===N?0:idx+1;const v=linha[idx];out[i]=v;linha[idx]=rho*.5*(v+linha[prox]);idx=prox;const a=Math.abs(v);if(a>pico)pico=a;}
    const g=pico>0?.9/pico:1,ataque=Math.floor(sr*.002),fim=Math.floor(sr*.25);
    for(let i=0;i<len;i++){let k=g;if(i<ataque)k*=i/ataque;if(i>len-fim)k*=(len-i)/fim;out[i]*=k;}
    b.taxa=f/(sr/(N-.5));      // corrige o arredondamento do período para a nota sair afinada
    this.cache.set(m,b);return b;
  },
  nota(m,quando=0,ganho=.55){
    this.init();if(!this.ctx)return;
    const s=this.ctx.createBufferSource();s.buffer=this.buf(m);s.playbackRate.value=s.buffer.taxa||1;
    const lp=this.ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4300;
    const g=this.ctx.createGain();g.gain.value=ganho;
    s.connect(lp);lp.connect(g);g.connect(this.mestre);s.start(this.ctx.currentTime+quando);
    this.ignorarAte=Math.max(this.ignorarAte,performance.now()+quando*1000+1700);
  },
  acorde(frets,quando=0){let k=0;for(let i=0;i<6;i++){const f=frets[i];if(f<0)continue;this.nota(SOLTA[6-i]+f,quando+k*.03,.36);k++;}},
  ruido(dur,freq,ganho,tipo,q=1,em=0){
    this.init();if(!this.ctx)return;const t=Math.max(em,this.ctx.currentTime);
    const s=this.ctx.createBufferSource();s.buffer=this.ruidoBuf;
    const fl=this.ctx.createBiquadFilter();fl.type=tipo;fl.frequency.value=freq;fl.Q.value=q;
    const g=this.ctx.createGain();g.gain.setValueAtTime(ganho,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    s.connect(fl);fl.connect(g);g.connect(this.mestre);s.start(t,Math.random()*.5);s.stop(t+dur+.05);
  },
  golpe(){this.ruido(.22,1600,.55,'bandpass',.8);this.ruido(.08,5000,.25,'highpass');this.ignorarAte=Math.max(this.ignorarAte,performance.now()+300);},
  dano(){
    this.init();if(!this.ctx)return;const t=this.ctx.currentTime;
    const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='sine';
    o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(38,t+.35);
    g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);
    o.connect(g);g.connect(this.mestre);o.start(t);o.stop(t+.45);
    this.ruido(.3,300,.5,'lowpass');this.ignorarAte=Math.max(this.ignorarAte,performance.now()+500);
  },
  tique(forte,em=0){this.ruido(.035,forte?3400:2300,forte?.55:.3,'highpass',1,em);},
  // Converte um instante de performance.now() para o relógio do áudio, no ponto em que o som chega aos ouvidos.
  agoraCtx(perf=performance.now()){
    const c=this.ctx;if(!c)return perf/1000;
    const ts=c.getOutputTimestamp?c.getOutputTimestamp():null;
    if(ts&&ts.performanceTime>0)return ts.contextTime+(perf-ts.performanceTime)/1000;
    return c.currentTime-(c.outputLatency||c.baseLatency||0)+(perf-performance.now())/1000;
  },
  vitoria(){[45,52,57,60,64,69].forEach((m,i)=>this.nota(m,i*.1,.32));},
  derrota(){[52,51,50,45].forEach((m,i)=>this.nota(m,i*.32,.3));},
};

/* =====================================================================
   Relógio do metrônomo
   Técnica "A Tale of Two Clocks", do repositório cwilso/metronome (Chris Wilson, MIT):
   um timer leve acorda a cada 25 ms e agenda os tiques com até 120 ms de antecedência
   no relógio do próprio áudio. Os tiques saem exatos mesmo se a tela engasgar.
   ===================================================================== */
const Relogio={bpm:60,t0:0,prox:0,n:0,limite:Infinity,fila:[],ativo:false,worker:null,iv:null,aoBater:null,
  iniciar(bpm,aoBater,{em=null,limite=Infinity}={}){
    Som.init();if(!Som.ctx)return;this.parar();
    this.bpm=bpm;this.aoBater=aoBater||null;this.n=0;this.limite=limite;this.fila=[];this.ativo=true;
    this.t0=this.prox=em!=null?em:Som.ctx.currentTime+.08;this.agendar();this.ligarTimer();
  },
  batida(n){return this.t0+n*60/this.bpm;},
  agendar(){
    if(!this.ativo)return;const c=Som.ctx;
    while(this.prox<c.currentTime+.12&&this.n<this.limite){Som.tique(this.n%4===0,this.prox);this.fila.push({n:this.n,t:this.prox});this.n++;this.prox=this.batida(this.n);}
    if(this.n>=this.limite)this.desligarTimer();
  },
  // chamado a cada quadro: avisa a tela quando cada tique realmente soa
  quadro(){if(!this.fila.length)return;const t=Som.agoraCtx();while(this.fila.length&&this.fila[0].t<=t){const b=this.fila.shift();if(this.aoBater)this.aoBater(b.n,b.t);}},
  ligarTimer(){
    if(this.worker===null){try{const u=URL.createObjectURL(new Blob(['let i;onmessage=e=>{clearInterval(i);if(e.data)i=setInterval(()=>postMessage(1),e.data);};'],{type:'text/javascript'}));
      this.worker=new Worker(u);this.worker.onmessage=()=>this.agendar();}catch(e){this.worker=false;}}
    if(this.worker)this.worker.postMessage(25);else{clearInterval(this.iv);this.iv=setInterval(()=>this.agendar(),25);}
  },
  desligarTimer(){if(this.worker)this.worker.postMessage(0);clearInterval(this.iv);this.iv=null;},
  parar(){this.ativo=false;this.fila=[];this.aoBater=null;this.desligarTimer();},
};

