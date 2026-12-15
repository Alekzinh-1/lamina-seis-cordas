/* =====================================================================
   Orfeia, o espírito da Lâmina: um agente pequeno com três partes.
   - Ouvido: transcreve o que você toca com o Basic Pitch (Spotify, licença Apache-2.0),
     um modelo aberto de transcrição de notas, inclusive várias ao mesmo tempo. Roda no
     navegador com o TensorFlow.js (Google, Apache-2.0). Tudo vai embutido neste arquivo.
   - Memória: estima quanto você ainda lembra de cada nota, corda e acorde com a regressão
     de meia-vida (half-life regression), de Settles e Meeder (Duolingo, 2016), publicada
     como código aberto (MIT). Os três pesos do modelo são ajustados a cada resposta sua.
   - Compositora: cadeias de Markov treinadas aqui mesmo, com melodias de domínio público e
     com as frases que você toca para ela. Compõe exercícios e pequenas sinfonias usando só
     as notas que você já conhece.
   ===================================================================== */
const embaralhar=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const mediana=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[b.length>>1]:0;};
function hojeStr(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function dataBR(iso){if(!iso)return '';const [a,m,d]=iso.split('-');return `${d}/${m}/${a}`;}
function tempoTxt(s){s=Math.max(1,Math.round(s));const m=Math.floor(s/60),r=s%60;return m?`${m} min${r?' '+r+' s':''}`:`${r} s`;}
function ganharXp(v){Save.xp+=v;const h=hojeStr();if(Save.hoje.dia!==h)Save.hoje={dia:h,xp:0};Save.hoje.xp+=v;salvar();}
const xpHoje=()=>Save.hoje.dia===hojeStr()?Save.hoje.xp:0;
// ofensiva: dias seguidos com pelo menos uma lição concluída
function marcarOfensiva(){
  const h=hojeStr(),o=Save.ofensiva;if(o.ultimo===h)return false;
  const ontem=new Date();ontem.setDate(ontem.getDate()-1);
  o.dias=o.ultimo===hojeStr(ontem)?o.dias+1:1;o.ultimo=h;salvar();return true;
}
function ofensivaViva(){const o=Save.ofensiva;if(!o.ultimo)return 0;const ontem=new Date();ontem.setDate(ontem.getDate()-1);return o.ultimo===hojeStr()||o.ultimo===hojeStr(ontem)?o.dias:0;}
function opcoesDe(certa,distr,n=3){const ds=embaralhar([...new Set(distr.filter(x=>x!==certa))]).slice(0,n-1);const ops=embaralhar([certa,...ds]);return {opcoes:ops.map(t=>({txt:t})),certa:ops.indexOf(certa)};}
function rotuloItem(k){
  if(k[0]==='n'){const [s,f]=k.slice(1).split('-').map(Number);return `${nPT(SOLTA[s]+f)} na corda ${s}${f?', casa '+f:' solta'}`;}
  if(k[0]==='a')return 'o acorde '+k.slice(1);
  if(k[0]==='c')return 'o nome da corda '+k.slice(1);
  if(k[0]==='o')return 'a corda '+k.slice(1)+' de ouvido';
  if(k[0]==='l')return 'a letra de '+NOTA_PT[+k.slice(1)];
  if(k==='ritmo')return 'tocar no tempo';
  if(QUIZ[k])return QUIZ[k].rot;
  if(k==='q:graveagudo')return 'grave e agudo';
  if(k==='q:maiormenor')return 'maior e menor de ouvido';
  if(k==='q:prog')return 'a sequência G, D, Em, C';
  if(k==='q:penta')return 'as notas da pentatônica';
  if(k==='q:ouvirfrase')return 'reconhecer trechos de ouvido';
  return k;
}

/* ---------- carregar código guardado como texto (TensorFlow.js) só quando precisar ---------- */
function carregarEmbutido(id){
  return new Promise((ok,falha)=>{
    const fonte=document.getElementById(id);if(!fonte)return falha(new Error('Código embutido não encontrado: '+id));
    const url=URL.createObjectURL(new Blob([fonte.textContent],{type:'text/javascript'}));
    const s=document.createElement('script');s.src=url;
    s.onload=()=>{URL.revokeObjectURL(url);ok();};
    s.onerror=()=>{URL.revokeObjectURL(url);try{(0,eval)(fonte.textContent);ok();}catch(e){falha(e);}};
    document.head.appendChild(s);
  });
}

/* =====================================================================
   Ouvido de Orfeia: Basic Pitch
   Pós-processamento portado de spotify/basic-pitch-ts (src/inference.ts e src/toMidi.ts),
   Copyright 2022 Spotify AB, licença Apache-2.0. Os pesos do modelo foram guardados em
   meia precisão (float16) para o arquivo ficar menor; o TensorFlow.js os expande ao carregar.
   ===================================================================== */
const BP={SR:22050,HOP:256,N:43844,OVL:30*256,FPS:86,JAN:172};
BP.OFF=(BP.HOP/BP.SR)*(BP.JAN-BP.N/BP.HOP)+.0018;
const bpTempo=f=>f*BP.HOP/BP.SR-BP.OFF*Math.floor(f/BP.JAN);
function bpNotas(frames,onsets,{onset=.5,frame=.3,minLen=5,minHz=null,maxHz=null,melodia=true,tol=11}={}){
  const nF=frames.length;if(nF<3)return [];
  const NC=88,hzMidi=hz=>12*(Math.log2(hz)-Math.log2(440))+69;
  if(maxHz){const i=Math.floor(hzMidi(maxHz)-21);for(const r of onsets)r.fill(0,i);for(const r of frames)r.fill(0,i);}
  if(minHz){const i=Math.floor(hzMidi(minHz)-21);for(const r of onsets)r.fill(0,0,i);for(const r of frames)r.fill(0,0,i);}
  // ataques inferidos pelas subidas de energia (n_diff = 2)
  let maxOn=0;for(const r of onsets)for(let c=0;c<NC;c++)if(r[c]>maxOn)maxOn=r[c];
  const dif=frames.map((r,i)=>{const o=new Float32Array(NC);if(i<2)return o;for(let c=0;c<NC;c++){const d1=r[c]-frames[i-1][c],d2=r[c]-frames[i-2][c];o[c]=Math.max(0,Math.min(d1,d2));}return o;});
  let maxDif=0;for(const r of dif)for(let c=0;c<NC;c++)if(r[c]>maxDif)maxDif=r[c];
  const inf=onsets.map((r,i)=>{const o=new Float32Array(NC);for(let c=0;c<NC;c++)o[c]=Math.max(r[c],maxDif>0?dif[i][c]*maxOn/maxDif:0);return o;});
  // picos locais no tempo acima do limiar viram começos de nota (processados do fim para o começo)
  const ini=[];
  for(let i=0;i<nF;i++)for(let c=0;c<NC;c++){const v=inf[i][c];if(v<=onset)continue;
    if(i>0&&!(v>inf[i-1][c]))continue;if(i<nF-1&&!(v>inf[i+1][c]))continue;ini.push([i,c]);}
  ini.reverse();
  const resto=frames.map(r=>Float32Array.from(r)),notas=[];
  const apagar=(j,c)=>{resto[j][c]=0;if(c<NC-1)resto[j][c+1]=0;if(c>0)resto[j][c-1]=0;};
  for(const [i0,c] of ini){
    if(i0>=nF-1)continue;let i=i0+1,k=0;
    while(i<nF-1&&k<tol){if(resto[i][c]<frame)k++;else k=0;i++;}
    i-=k;if(i-i0<=minLen)continue;
    let s=0;for(let j=i0;j<i;j++){s+=frames[j][c];apagar(j,c);}
    notas.push({ini:i0,len:i-i0,midi:c+21,amp:s/(i-i0),ataque:true});
  }
  if(melodia){
    for(let volta=0;volta<400;volta++){
      let mx=frame,im=-1,cm=-1;for(let i=0;i<nF;i++){const r=resto[i];for(let c=0;c<NC;c++)if(r[c]>mx){mx=r[c];im=i;cm=c;}}
      if(im<0)break;resto[im][cm]=0;
      let i=im+1,k=0;while(i<nF-1&&k<tol){if(resto[i][cm]<frame)k++;else k=0;apagar(i,cm);i++;}
      const iFim=i-1-k;i=im-1;k=0;
      while(i>0&&k<tol){if(resto[i][cm]<frame)k++;else k=0;apagar(i,cm);i--;}
      const iIni=i+1+k;if(iFim-iIni<=minLen)continue;
      let s=0;for(let j=iIni;j<iFim;j++)s+=frames[j][cm];
      notas.push({ini:iIni,len:iFim-iIni,midi:cm+21,amp:s/(iFim-iIni)});
    }
  }
  return notas;
}
const Ouvido={estado:'parado',modelo:null,_p:null,backend:'',
  carregar(){
    if(this._p)return this._p;this.estado='carregando';
    this._p=(async()=>{
      if(!window.tf)await carregarEmbutido('tfjs-codigo');
      let ok=false;try{ok=await tf.setBackend('webgl');}catch(e){}
      if(!ok)await tf.setBackend('cpu');
      await tf.ready();this.backend=tf.getBackend();
      const txt=document.getElementById('bp-modelo').textContent,i=txt.indexOf('\n');
      const meta=JSON.parse(txt.slice(0,i)),bin=atob(txt.slice(i+1).replace(/\s+/g,'')),u8=new Uint8Array(bin.length);
      for(let k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);
      this.modelo=await tf.loadGraphModel(tf.io.fromMemory({modelTopology:meta.modelTopology,weightSpecs:meta.weightSpecs,weightData:u8.buffer,
        format:meta.format,generatedBy:meta.generatedBy,convertedBy:meta.convertedBy}));
      // a primeira execução prepara a placa de vídeo; fazemos agora para a primeira escuta não demorar
      const r=tf.tidy(()=>this.modelo.execute(tf.zeros([1,BP.N,1]),['Identity_1']));await r.data();r.dispose();
      this.estado='pronto';return this.modelo;
    })().catch(e=>{console.warn('Ouvido de Orfeia indisponível',e);this.estado='erro';this.erro=e;this._p=null;throw e;});
    return this._p;
  },
  async para22k(dados,sr){
    if(sr===BP.SR)return Float32Array.from(dados);
    const n=Math.ceil(dados.length*BP.SR/sr),oc=new OfflineAudioContext(1,n,BP.SR),b=oc.createBuffer(1,dados.length,sr);
    b.getChannelData(0).set(dados);const s=oc.createBufferSource();s.buffer=b;s.connect(oc.destination);s.start();
    return Float32Array.from((await oc.startRendering()).getChannelData(0));
  },
  // devolve as notas ouvidas: [{midi, t (s), dur (s), amp (0 a 1)}]
  async transcrever(dados,sr,op={}){
    await this.carregar();
    const a=await this.para22k(dados,sr);
    let pk=0;for(let i=0;i<a.length;i++){const v=Math.abs(a[i]);if(v>pk)pk=v;}
    if(pk>1e-4&&pk<.6){const g=.6/pk;for(let i=0;i<a.length;i++)a[i]*=g;}   // microfone baixo: normaliza
    const passo=BP.N-BP.OVL,pad=BP.OVL/2,total=pad+a.length,nJ=Math.ceil(total/passo);
    const sinal=new Float32Array(nJ*passo+BP.N);sinal.set(a,pad);
    // silêncio digital exato vira NaN no logaritmo do modelo (na GPU) e apaga a janela inteira: um chiado inaudível evita isso
    let sem=12345;for(let i=0;i<sinal.length;i++){sem=(Math.imul(sem,1103515245)+12345)&0x7fffffff;sinal[i]+=(sem/0x7fffffff-.5)*2e-5;}
    const nOrig=Math.floor(a.length*BP.FPS/BP.SR),frames=[],onsets=[],corte=BP.OVL/BP.HOP/2;
    for(let j=0;j<nJ&&frames.length<nOrig;j++){
      const jan=sinal.slice(j*passo,j*passo+BP.N);
      const [tf1,tf2]=tf.tidy(()=>this.modelo.execute(tf.tensor3d(jan,[1,BP.N,1]),['Identity_1','Identity_2']));
      const F=await tf1.data(),O=await tf2.data();tf1.dispose();tf2.dispose();
      const nf=F.length/88;
      for(let k=corte;k<nf-corte&&frames.length<nOrig;k++){frames.push(F.slice(k*88,k*88+88));onsets.push(O.slice(k*88,k*88+88));}
      if(op.progresso)op.progresso((j+1)/nJ);
      await new Promise(r=>setTimeout(r,0));
    }
    const ns=bpNotas(frames,onsets,{onset:op.onset||.5,frame:op.frame||.3,minLen:op.minLen||5,minHz:op.minHz||70,maxHz:op.maxHz||1400});
    return ns.map(n=>({midi:n.midi,t:bpTempo(n.ini),dur:bpTempo(n.ini+n.len)-bpTempo(n.ini),amp:n.amp,ataque:!!n.ataque})).sort((x,y)=>x.t-y.t||x.midi-y.midi);
  },
};
// Gravador simples a partir do microfone já aberto (som cru, sem compressão)
const Gravador={ativo:false,
  gravar(seg,aoTick){
    return new Promise((ok,falha)=>{
      if(!Mic.on||!Mic.fonte||!Som.ctx)return falha(new Error('Microfone desligado'));
      const c=Som.ctx,sp=c.createScriptProcessor(4096,1,1),z=c.createGain();z.gain.value=0;
      const partes=[],alvo=Math.ceil(seg*c.sampleRate);let n=0,feito=false;this.ativo=true;Orfeia.gravando=true;
      const fim=()=>{if(feito)return;feito=true;this.ativo=false;Orfeia.gravando=false;
        try{Mic.fonte.disconnect(sp);}catch(e){}sp.disconnect();z.disconnect();
        const out=new Float32Array(n);let o=0;for(const p of partes){out.set(p,o);o+=p.length;}ok({dados:out,sr:c.sampleRate});};
      sp.onaudioprocess=e=>{if(feito)return;const d=e.inputBuffer.getChannelData(0);partes.push(new Float32Array(d));n+=d.length;
        if(aoTick)aoTick(Math.min(1,n/alvo));if(n>=alvo)fim();};
      Mic.fonte.connect(sp);sp.connect(z);z.connect(c.destination);this.parar=fim;
    });
  },
  parar(){},
};

/* =====================================================================
   Memória de Orfeia: regressão de meia-vida
   meia-vida h = 2^(θ·x) dias, com x = [1, √(1+acertos), √(1+erros)]
   chance de lembrar agora: p = 2^(−dias desde a última vez / h)
   ===================================================================== */
const Memoria={TH0:[-4,2,-.8],
  theta(){const t=Save.orfeia.theta;return Array.isArray(t)&&t.length===3?t:(Save.orfeia.theta=this.TH0.slice());},
  x(m){return [1,Math.sqrt(1+m.a),Math.sqrt(1+m.e)];},
  meiaVida(m){const t=this.theta(),x=this.x(m);return lim(Math.pow(2,t[0]*x[0]+t[1]*x[1]+t[2]*x[2]),1/288,400);},
  lembra(k,agora=Date.now()){const m=Save.memoria[k];if(!m)return null;return Math.pow(2,-((agora-m.ult)/864e5)/this.meiaVida(m));},
  observar(k,ok){
    if(!k)return;const agora=Date.now();let m=Save.memoria[k];
    if(m){const d=(agora-m.ult)/864e5;
      // treino on-line: um passo de descida de gradiente no erro entre a lembrança prevista e o que aconteceu
      if(d>1/1440){const t=this.theta(),x=this.x(m),h=this.meiaVida(m),p=Math.pow(2,-d/h),y=ok?1:0;
        const g=2*(p-y)*Math.LN2*Math.LN2*p*(d/h);for(let i=0;i<3;i++)t[i]=lim(t[i]-.02*(g*x[i]+.001*t[i]),-8,8);
        Save.orfeia.treinos=(Save.orfeia.treinos||0)+1;}
    }else m=Save.memoria[k]={a:0,e:0,ult:agora};
    if(ok)m.a++;else m.e++;m.ult=agora;salvar();
  },
  // itens já vistos, do mais esquecido para o mais firme. A ordem olha 12 horas à frente: logo depois
  // de estudar tudo está perto de 100%, e o que vai cair primeiro é o que tem a menor meia-vida.
  fracos(n=8,filtro=()=>true){const ag=Date.now(),fut=ag+432e5;return Object.keys(Save.memoria).filter(filtro).map(k=>({k,p:this.lembra(k,ag),f:this.lembra(k,fut)})).sort((a,b)=>a.f-b.f||a.p-b.p).slice(0,n);},
  // meia-vida de quem acertou n vezes sem errar, em dias (para mostrar o que Orfeia aprendeu sobre você)
  tipica(n){return this.meiaVida({a:n,e:0});},
};
function sorteiaFraco(lista,chave,evitar){
  const ops=lista.length>1&&evitar!=null?lista.filter(x=>chave(x)!==evitar):lista,ag=Date.now();
  let tot=0;const ws=ops.map(x=>{const p=Memoria.lembra(chave(x),ag);const w=(p==null?1.8:1+3*(1-p))*pesoItem(chave(x))/2;tot+=w;return w;});
  let r=Math.random()*tot;for(let i=0;i<ops.length;i++){r-=ws[i];if(r<=0)return ops[i];}return ops[ops.length-1];
}

/* =====================================================================
   Compositora: cadeias de Markov sobre graus da escala
   Melodias de domínio público, escritas como "grau:duração" (grau 0 = tônica, duração em colcheias).
   ===================================================================== */
const CORPUS={
  maior:[
    '2:2 2:2 3:2 4:2 4:2 3:2 2:2 1:2 0:2 0:2 1:2 2:2 2:3 1:1 1:4 2:2 2:2 3:2 4:2 4:2 3:2 2:2 1:2 0:2 0:2 1:2 2:2 1:3 0:1 0:4', // Ode à Alegria (Beethoven)
    '0:2 0:2 4:2 4:2 5:2 5:2 4:4 3:2 3:2 2:2 2:2 1:2 1:2 0:4 4:2 4:2 3:2 3:2 2:2 2:2 1:4 4:2 4:2 3:2 3:2 2:2 2:2 1:4 0:2 0:2 4:2 4:2 5:2 5:2 4:4 3:2 3:2 2:2 2:2 1:2 1:2 0:4', // Brilha, brilha, estrelinha
    '0:2 1:2 2:2 0:2 0:2 1:2 2:2 0:2 2:2 3:2 4:4 2:2 3:2 4:4 4:1 5:1 4:1 3:1 2:2 0:2 4:1 5:1 4:1 3:1 2:2 0:2 0:2 -3:2 0:4 0:2 -3:2 0:4', // Frère Jacques
    '2:3 1:1 0:2 1:2 2:2 2:2 2:4 1:2 1:2 1:4 2:2 4:2 4:4 2:3 1:1 0:2 1:2 2:2 2:2 2:2 2:2 1:2 1:2 2:2 1:2 0:8', // Mary Had a Little Lamb
    '2:2 2:2 2:4 2:2 2:2 2:4 2:2 4:2 0:3 1:1 2:8 3:2 3:2 3:3 3:1 3:2 2:2 2:2 2:1 2:1 2:2 1:2 1:2 2:2 1:4 4:4', // Jingle Bells
    '0:2 2:2 3:2 4:8 0:2 2:2 3:2 4:8 0:2 2:2 3:2 4:4 2:4 0:4 2:4 1:8 2:2 2:2 1:2 0:6 0:2 2:4 4:4 4:2 3:6 2:2 3:2 4:4 2:4 0:4 1:4 0:8', // When the Saints
    '-3:2 0:4 2:1 0:1 2:4 1:2 0:4 -2:2 -3:4 -3:2 0:4 2:1 0:1 2:4 1:2 4:8 2:2 4:3 2:1 4:1 2:1 0:4 -3:2 -2:3 0:1 -2:1 -3:1 -3:4 -3:2 0:4 2:1 0:1 2:4 1:2 0:8', // Amazing Grace
    '4:2 0:1 1:1 2:1 3:1 4:2 0:2 0:2 5:2 3:1 4:1 5:1 6:1 7:2 0:2 0:2 3:2 4:1 3:1 2:1 1:1 2:2 3:1 2:1 1:1 0:1 -1:2 0:1 1:1 2:1 0:1 1:6', // Minueto (Petzold)
    '4:2 4:1 5:1 4:2 3:2 2:2 3:2 4:4 1:2 2:2 3:4 2:2 3:2 4:4', // London Bridge
  ],
  menor:[
    '0:2 2:4 3:2 4:3 5:1 4:2 3:4 1:2 -1:3 0:1 1:2 2:4 0:2 0:3 -1:1 0:2 1:4 -1:2 -3:4 0:2 2:4 3:2 4:3 5:1 4:2 3:4 1:2 -1:3 0:1 1:2 2:3 1:1 0:2 -1:3 -2:1 -1:2 0:6', // Greensleeves
    '0:2 2:2 3:2 4:4 3:2 2:2 0:4',      // frases sombrias de treino, escritas para o jogo
    '4:2 6:2 7:4 6:2 4:2 3:2 2:2 0:4',
    '0:1 0:1 2:2 3:2 2:2 0:2 -1:2 0:4',
    '7:2 6:2 4:2 3:2 4:2 2:2 0:4',
    '0:2 4:2 3:2 2:2 3:2 4:2 0:4 -1:2 0:2 2:2 4:4 3:2 2:2 0:6',
    '2:2 3:2 4:2 2:2 3:2 1:2 0:4 4:2 5:2 4:2 2:2 1:4 0:4',
  ],
};
// progressões em graus (0 = acorde da tônica)
const PROGS={maior:['0 4 5 3','0 3 4 0','0 5 3 4','5 3 0 4','0 3 0 4','1 4 0 0','0 2 3 4','0 4 3 4'],menor:['0 5 2 6','0 3 4 0','0 6 5 6','0 3 6 2','0 5 3 4','0 6 3 4']};
const ESCALA={maior:[0,2,4,5,7,9,11],menor:[0,2,3,5,7,8,10]};
const KS={maior:[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],menor:[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17]};
const lerCorpus=s=>s.trim().split(/\s+/).map(t=>{const [d,u]=t.split(':');return {d:+d,dur:+u};});
const nomeTom=t=>`${NOTA_PT[t.raiz]} ${t.modo}`;
function nomeTriade(t,g){const E=ESCALA[t.modo],r=pc(t.raiz+E[((g%7)+7)%7]),te=pc(t.raiz+E[(g+2)%7])-r,ter=(te+12)%12;return NOTA_EN[r]+(ter===3?'m':'');}
function midisTriade(t,g){const E=ESCALA[t.modo],raiz=pc(t.raiz+E[g%7]);return [0,2,4].map(k=>pc(t.raiz+E[(g+k)%7])).map((p,i)=>{let m=(i?52:40)+((p-(i?52:40))%12+12)%12;return m;}).concat([]).map((m,i)=>i===0?m:m)&&[40+((raiz-40)%12+12)%12,...[2,4].map(k=>{const p=pc(t.raiz+E[(g+k)%7]);return 52+((p-52)%12+12)%12;})];}
const Orfeia={modelos:null,gravando:false,
  treinar(){
    const inc=(o,c,v,w)=>{const x=o[c]||(o[c]={});x[v]=(x[v]||0)+w;},M={};
    for(const modo of ['maior','menor']){
      const m={t2:{},t1:{},t0:{},r1:{},h1:{},frases:0,notas:0};
      const add=(seq,w)=>{const tk=['^','^',...seq.map(x=>x.d)];
        for(let i=2;i<tk.length;i++){inc(m.t2,tk[i-2]+'|'+tk[i-1],tk[i],w);inc(m.t1,tk[i-1],tk[i],w);inc(m.t0,'',tk[i],w);}
        const rs=['^',...seq.map(x=>x.dur)];for(let i=1;i<rs.length;i++)inc(m.r1,rs[i-1],rs[i],w);m.frases++;m.notas+=seq.length;};
      CORPUS[modo].forEach(s=>add(lerCorpus(s),1));
      (Save.orfeia.frases||[]).filter(f=>f.modo===modo).forEach(f=>add(f.seq,2));
      PROGS[modo].forEach(p=>{const g=['^',...p.split(' ')];for(let i=1;i<g.length;i++)inc(m.h1,g[i-1],g[i],1);});
      M[modo]=m;}
    this.modelos=M;
  },
  altura(t,d){return t.tonica+12*Math.floor(d/7)+ESCALA[t.modo][((d%7)+7)%7];},
  grauDe(t,m){for(let d=-14;d<=21;d++)if(this.altura(t,d)===m)return d;return null;},
  // escolhe o tom que melhor cobre as notas disponíveis (em empate, Lá menor e Dó maior, o clima do jogo)
  tomDe(posicoes){
    const alt=[...new Set(posicoes.map(([s,f])=>SOLTA[s]+f))],med=mediana(alt);let best=null,bs=-1;
    for(const modo of ['menor','maior'])for(let r=0;r<12;r++){
      const pcs=ESCALA[modo].map(x=>(r+x)%12),dentro=alt.filter(m=>pcs.includes(pc(m))).length,tons=alt.filter(m=>pc(m)===r);
      if(!tons.length)continue;const s=dentro+(r===9&&modo==='menor'?.6:0)+(r===0&&modo==='maior'?.5:0)+(r===4&&modo==='menor'?.3:0);
      if(s>bs){bs=s;const ton=tons.sort((a,b)=>Math.abs(a-med+5)-Math.abs(b-med+5))[0];best={modo,raiz:r,tonica:ton};}}
    return best||{modo:'menor',raiz:9,tonica:57};
  },
  // sorteia graus seguindo a cadeia de Markov, só entre os graus permitidos
  graus(modo,n,ok,{semente=null,fimNaTonica=true}={}){
    const m=this.modelos[modo],seq=[];let a='^',b='^';if(semente&&semente.length){b=String(semente[semente.length-1]);a=semente.length>1?String(semente[semente.length-2]):'^';}
    const perm=[];for(let x=-10;x<=17;x++)if(ok(x))perm.push(x);if(!perm.length)return seq;
    for(let i=0;i<n;i++){
      const ult=i===n-1,cand={};
      const mix=(tab,ctx,l)=>{const o=tab[ctx];if(!o)return 0;let tot=0;for(const k in o)tot+=o[k];if(!tot)return 0;for(const k in o)cand[k]=(cand[k]||0)+l*o[k]/tot;return l;};
      const l2=mix(m.t2,a+'|'+b,.6);mix(m.t1,b,l2?.3:.8);mix(m.t0,'',.1);
      for(const x of perm)cand[x]=(cand[x]||0)+.015;
      let tot=0;const ops=[];
      for(const k in cand){const d=+k;if(!ok(d))continue;let w=cand[k];
        if(b!=='^')w*=Math.exp(-Math.abs(d-(+b))/3.5);
        if(i>0&&String(d)===b&&String(d)===a)w*=.15;             // evita três notas iguais seguidas
        if(ult&&fimNaTonica)w*=(((d%7)+7)%7===0)?25:.04;
        ops.push([d,w]);tot+=w;}
      let d=ops.length?ops[ops.length-1][0]:perm[0];let r=Math.random()*tot;for(const [x,w] of ops){r-=w;if(r<=0){d=x;break;}}
      seq.push(d);a=b;b=String(d);}
    return seq;
  },
  ritmo(modo,colcheias=8){
    const m=this.modelos[modo],out=[];let resta=colcheias,ant='^';
    while(resta>0){const o=m.r1[ant]||m.r1['^'];const ops=Object.entries(o).filter(([d])=>+d<=resta&&+d>=1&&+d!==3||(+d===3&&resta>=4));
      if(!ops.length){out.push(resta);break;}let tot=0;ops.forEach(([,w])=>tot+=w);let r=Math.random()*tot,d=+ops[0][0];
      for(const [k,w] of ops){r-=w;if(r<=0){d=+k;break;}}out.push(d);resta-=d;ant=String(d);}
    return out;
  },
  // escolhe, para cada altura, a posição mais perto da anterior
  posicionar(alturas,posicoes){
    const mapa=new Map();posicoes.forEach(([s,f])=>{const m=SOLTA[s]+f;if(!mapa.has(m))mapa.set(m,[]);mapa.get(m).push([s,f]);});
    let ant=null;return alturas.map(m=>{const op=mapa.get(m);if(!op)return null;
      const p=ant?op.slice().sort((x,y)=>(Math.abs(x[1]-ant[1])+.6*Math.abs(x[0]-ant[0]))-(Math.abs(y[1]-ant[1])+.6*Math.abs(y[0]-ant[0])))[0]:op[0];ant=p;return {s:p[0],f:p[1],midi:m};}).filter(Boolean);
  },
  frase(posicoes,n=4){
    if(!this.modelos)this.treinar();
    const t=this.tomDe(posicoes),alt=new Set(posicoes.map(([s,f])=>SOLTA[s]+f));
    const gs=this.graus(t.modo,n,d=>alt.has(this.altura(t,d)));
    const notas=this.posicionar(gs.map(d=>this.altura(t,d)),posicoes);notas.tom=t;return notas;
  },
  posicoesConhecidas(){
    const lib=id=>!!Save.feitos[id]||!!(Save.licoes[id]&&Save.licoes[id][0]);
    let p=[1,2,3,4,5,6].map(s=>[s,0]);
    if(lib('c3'))p=p.concat(P_AGUDAS,P_GRAVES);
    if(lib('c9'))p=p.concat(PENTA);
    const vistos=new Set();return p.filter(([s,f])=>{const k=s+'-'+f;if(vistos.has(k))return false;vistos.add(k);return true;});
  },
  // Sinfonia: 8 compassos de melodia, harmonia e baixo, só com as notas que você já conhece
  sinfonia(posicoes=this.posicoesConhecidas()){
    if(!this.modelos)this.treinar();
    const t=this.tomDe(posicoes),alt=new Set(posicoes.map(([s,f])=>SOLTA[s]+f)),m=this.modelos[t.modo];
    const ritmos=[];for(let c=0;c<7;c++)ritmos.push(this.ritmo(t.modo,8));ritmos.push([8]);
    const n=ritmos.reduce((s,r)=>s+r.length,0),gs=this.graus(t.modo,n,d=>alt.has(this.altura(t,d)));
    const notas=this.posicionar(gs.map(d=>this.altura(t,d)),posicoes);let k=0;const compassos=[];
    ritmos.forEach((r,c)=>{let ini=0;const ns=[];r.forEach(dur=>{const x=notas[k++];if(x)ns.push({...x,dur,ini,grau:gs[k-1]});ini+=dur;});compassos.push({notas:ns});});
    // harmonia: em cada compasso, o acorde que contém mais notas fortes e combina com o acorde anterior
    let ant='^';
    compassos.forEach((cp,c)=>{let best=0,bs=-1e9;
      for(let g=0;g<7;g++){if((t.modo==='maior'&&g===6)||(t.modo==='menor'&&g===1))continue;
        const pcs=[0,2,4].map(x=>pc(t.raiz+ESCALA[t.modo][(g+x)%7]));let s=0;
        cp.notas.forEach(x=>{if(pcs.includes(pc(x.midi)))s+=x.ini%4===0?2:1;});
        const tr=m.h1[ant]||{},tt=Object.values(tr).reduce((a,b)=>a+b,0)||1;s+=1.5*((tr[g]||0)/tt);
        if(c===0||c===7)s+=g===0?10:0;if(c===6&&g===4)s+=1.5;
        if(s>bs){bs=s;best=g;}}
      cp.grau=best;cp.acorde=nomeTriade(t,best);cp.triade=midisTriade(t,best);ant=String(best);});
    return {tom:t,bpm:84,compassos,notas:compassos.flatMap(c=>c.notas)};
  },
  // Toca a sinfonia: melodia na Lâmina, dedilhado do acorde embaixo
  eventosSinfonia(sf,aoCompasso,aoNota){
    const col=60/sf.bpm/2,ev=[];
    sf.compassos.forEach((cp,c)=>{const t0=c*8*col,[b,te,qu]=cp.triade;
      ev.push({t:t0,cb:()=>aoCompasso&&aoCompasso(c)});
      [[0,b,.34],[2,qu,.2],[4,te+12>76?te:te+12,.18],[6,qu,.18]].forEach(([k,mm,g])=>ev.push({t:t0+k*col,midi:mm,g}));
      cp.notas.forEach(x=>{const mm=x.midi<52?x.midi+12:x.midi;ev.push({t:t0+x.ini*col,midi:mm,g:.5,cb:()=>aoNota&&aoNota(x)});});});
    ev.push({t:8*8*col+.4,cb:null});return ev;
  },
  // Entende o que você tocou: tom, linha melódica e ritmo. Depois aprende a frase.
  entender(notas){
    if(!notas||!notas.length)return null;
    // harmônicos fracos ficam de fora; a melodia sai só das notas com ataque (não das cordas que seguem soando)
    const fortes=notas.filter(n=>n.amp>.12),mx=fortes.reduce((a,n)=>Math.max(a,n.amp),0);
    const ord=fortes.filter(n=>n.amp>=.45*mx).sort((a,b)=>a.t-b.t),at=ord.filter(n=>n.ataque!==false),linha=[];
    for(const n of (at.length>=3?at:ord)){const u=linha[linha.length-1];if(u&&n.t-u.t<.07){if(n.midi>u.midi)linha[linha.length-1]=n;}else linha.push(n);}
    if(!linha.length)return null;
    const hist=new Array(12).fill(0);ord.forEach(n=>hist[pc(n.midi)]+=Math.max(.05,n.dur)*n.amp);
    let best=null,bs=-2;const mh=hist.reduce((a,b)=>a+b,0)/12;
    for(const modo of ['maior','menor'])for(let r=0;r<12;r++){const P=KS[modo],mp=P.reduce((a,b)=>a+b,0)/12;let sxy=0,sxx=0,syy=0;
      for(let i=0;i<12;i++){const x=hist[(i+r)%12]-mh,y=P[i]-mp;sxy+=x*y;sxx+=x*x;syy+=y*y;}const c=sxy/Math.sqrt(sxx*syy||1);if(c>bs){bs=c;best={modo,raiz:r};}}
    const med=mediana(linha.map(n=>n.midi));let ton=best.raiz+12*Math.round((med-best.raiz)/12);if(ton>med)ton-=12;best.tonica=ton;
    const iois=linha.slice(1).map((n,i)=>n.t-linha[i].t).filter(x=>x>.08),q=iois.length?mediana(iois):.5;
    const DUR=[1,2,3,4,6,8],seq=[];
    linha.forEach((n,i)=>{const d=this.grauDe(best,n.midi);if(d==null)return;
      const ioi=i<linha.length-1?linha[i+1].t-n.t:q*2,bruto=2*ioi/q;const dur=DUR.reduce((a,b)=>Math.abs(b-bruto)<Math.abs(a-bruto)?b:a);seq.push({d,dur});});
    return {tom:best,confianca:bs,linha,seq};
  },
  aprender(info){
    if(!info||info.seq.length<3)return false;
    const fs=Save.orfeia.frases||(Save.orfeia.frases=[]);fs.push({modo:info.tom.modo,seq:info.seq.slice(0,32),em:hojeStr()});
    while(fs.length>40)fs.shift();salvar();this.treinar();return true;
  },
  // Responde à sua frase: continua a partir das suas últimas notas e termina na tônica
  responder(info){
    if(!this.modelos)this.treinar();
    const pos=[];for(let s=1;s<=6;s++)for(let f=0;f<=5;f++)pos.push([s,f]);
    const t=info.tom,alt=new Set(pos.map(([s,f])=>SOLTA[s]+f)),sem=info.seq.map(x=>x.d).slice(-2);
    const gs=this.graus(t.modo,8,d=>alt.has(this.altura(t,d))&&Math.abs(this.altura(t,d)-t.tonica)<=14,{semente:sem});
    const notas=this.posicionar(gs.map(d=>this.altura(t,d)),pos),rit=this.ritmo(t.modo,8).concat(this.ritmo(t.modo,6),[2]);
    notas.forEach((x,i)=>x.dur=rit[i]||2);notas.tom=t;return notas;
  },
};
