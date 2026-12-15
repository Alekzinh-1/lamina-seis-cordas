/* =====================================================================
   Teoria musical mínima (o que o jogo precisa do Tonal.js)
   ===================================================================== */
const Teoria={
  LETRA:{C:0,D:2,E:4,F:5,G:7,A:9,B:11},
  ler(n){const m=/^([A-G])([#♯b♭]?)(m?)(5?)$/.exec(n);if(!m)return null;
    const r=pc(this.LETRA[m[1]]+(m[2]==='#'||m[2]==='♯'?1:m[2]?-1:0));return {raiz:r,menor:!!m[3],pcs:m[4]?[r,pc(r+7)]:[r,pc(r+(m[3]?3:4)),pc(r+7)]};},
  TONS:[
    {nome:'Lá menor',pcs:[9,11,0,2,4,5,7],triades:['Am','C','Dm','Em','F','G'],prog:['Am','F','C','G']},
    {nome:'Dó maior',pcs:[0,2,4,5,7,9,11],triades:['C','F','G','Am','Dm','Em'],prog:['C','G','Am','F']},
    {nome:'Mi menor',pcs:[4,6,7,9,11,0,2],triades:['Em','G','Am','C','D','Bm'],prog:['Em','C','G','D']},
    {nome:'Sol maior',pcs:[7,9,11,0,2,4,6],triades:['G','C','D','Em','Am'],prog:['G','D','Em','C']},
    {nome:'Lá maior',pcs:[9,11,1,2,4,6,8],triades:['A','D','E','F♯m','Bm'],prog:['A','D','E','A']},
  ],
  // escolhe o tom em que mais notas do material cabem (em empate fica o primeiro: Lá menor, bom para o clima sombrio)
  escolherTom(pcs){let best=this.TONS[0],bs=-1;for(const t of this.TONS){let s=0;for(const p of pcs)if(t.pcs.includes(p))s++;if(s>bs){bs=s;best=t;}}return best;},
  // harmonização automática: o acorde do tom que mais combina com as notas do compasso (tempos fortes valem dobro)
  harmonizar(notas,tom){let best=tom.prog[0],bs=-1;
    for(const n of tom.triades){const ps=this.ler(n).pcs;let s=0;for(const x of notas)if(ps.includes(pc(x.midi)))s+=x.forte?2:1;if(s>bs){bs=s;best=n;}}return best;},
};

/* =====================================================================
   Timer de fundo compartilhado (o mesmo worker do metrônomo)
   ===================================================================== */
const Ticker={fns:new Set(),worker:null,iv:null,ligado:false,
  add(f){this.fns.add(f);this.ligar();},
  remove(f){this.fns.delete(f);if(!this.fns.size)this.desligar();},
  disparar(){this.fns.forEach(f=>{try{f();}catch(e){console.error(e);}});},
  ligar(){
    if(this.ligado)return;this.ligado=true;
    if(this.worker===null){try{const u=URL.createObjectURL(new Blob(['let i;onmessage=e=>{clearInterval(i);if(e.data)i=setInterval(()=>postMessage(1),e.data);};'],{type:'text/javascript'}));
      this.worker=new Worker(u);this.worker.onmessage=()=>this.disparar();}catch(e){this.worker=false;}}
    if(this.worker)this.worker.postMessage(25);else this.iv=setInterval(()=>this.disparar(),25);
  },
  desligar(){this.ligado=false;if(this.worker)this.worker.postMessage(0);clearInterval(this.iv);},
};

/* =====================================================================
   Amostras renderizadas pelo próprio jogo (OfflineAudioContext)
   Guitarra: corda Karplus-Strong passando por distorção, filtros de caixa e equalização.
   Baixo, bumbo, caixa, chimbal e prato: síntese. Nada é baixado.
   ===================================================================== */
const Amostras={cache:new Map(),prontas:new Map(),
  curva(k){const n=2048,c=new Float32Array(n),d=Math.tanh(k);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(k*x)/d;}return c;},
  render(chave,dur,montar){
    if(this.cache.has(chave))return this.cache.get(chave);
    const sr=Som.ctx.sampleRate,oc=new OfflineAudioContext(1,Math.ceil(sr*dur),sr);montar(oc);
    const p=oc.startRendering().then(b=>{const d=b.getChannelData(0);let pk=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a;}
      if(pk>0){const g=.85/pk;for(let i=0;i<d.length;i++)d[i]*=g;}this.prontas.set(chave,b);return b;});
    this.cache.set(chave,p);return p;
  },
  TIMBRES:{heroi:{k:5,lp:4200,hp:110,dur:1.3},vilao:{k:12,lp:2500,hp:90,dur:1.3,oitava:true},base:{k:9,lp:1900,hp:70,dur:.9}},
  guitarra(midis,timbre='heroi'){
    const T=this.TIMBRES[timbre],chave=`g:${timbre}:${midis.join(',')}`;
    return this.render(chave,T.dur,oc=>{
      const pre=oc.createGain();pre.gain.value=1.6;const sh=oc.createWaveShaper();sh.curve=this.curva(T.k);sh.oversample='2x';
      const hp=oc.createBiquadFilter();hp.type='highpass';hp.frequency.value=T.hp;
      const lp=oc.createBiquadFilter();lp.type='lowpass';lp.frequency.value=T.lp;lp.Q.value=.9;
      const pk=oc.createBiquadFilter();pk.type='peaking';pk.frequency.value=900;pk.gain.value=4;
      const env=oc.createGain();env.gain.setValueAtTime(1,0);env.gain.setValueAtTime(1,T.dur-.25);env.gain.linearRampToValueAtTime(0,T.dur);
      pre.connect(hp);hp.connect(sh);sh.connect(pk);pk.connect(lp);lp.connect(env);env.connect(oc.destination);
      midis.forEach((m,i)=>{const lista=T.oitava&&midis.length===1?[m,m-12]:[m];lista.forEach((mm,j)=>{
        const s=oc.createBufferSource();s.buffer=Som.buf(mm);s.playbackRate.value=s.buffer.taxa||1;const g=oc.createGain();g.gain.value=j?.5:1;s.connect(g);g.connect(pre);s.start(i*.012);});});
    });
  },
  baixo(m){return this.render('b:'+m,.6,oc=>{
    const f=midiFreq(m),o=oc.createOscillator();o.type='sawtooth';o.frequency.value=f;const sub=oc.createOscillator();sub.type='sine';sub.frequency.value=f;
    const lp=oc.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(1500,0);lp.frequency.exponentialRampToValueAtTime(260,.25);
    const g=oc.createGain();g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.8,.006);g.gain.exponentialRampToValueAtTime(.25,.3);g.gain.linearRampToValueAtTime(0,.6);
    const gs=oc.createGain();gs.gain.value=.9;o.connect(lp);sub.connect(gs);gs.connect(g);lp.connect(g);g.connect(oc.destination);o.start(0);sub.start(0);});},
  ruido(oc,dur){const b=oc.createBuffer(1,Math.ceil(oc.sampleRate*dur),oc.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=oc.createBufferSource();s.buffer=b;return s;},
  bateria(){return Promise.all([
    this.render('bumbo',.45,oc=>{const o=oc.createOscillator();o.frequency.setValueAtTime(150,0);o.frequency.exponentialRampToValueAtTime(42,.13);
      const g=oc.createGain();g.gain.setValueAtTime(1,0);g.gain.exponentialRampToValueAtTime(.001,.42);o.connect(g);g.connect(oc.destination);o.start(0);
      const n=this.ruido(oc,.01),gn=oc.createGain();gn.gain.value=.4;n.connect(gn);gn.connect(oc.destination);n.start(0);}),
    this.render('caixa',.3,oc=>{const n=this.ruido(oc,.3),bp=oc.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=.7;
      const g=oc.createGain();g.gain.setValueAtTime(.9,0);g.gain.exponentialRampToValueAtTime(.001,.22);n.connect(bp);bp.connect(g);g.connect(oc.destination);n.start(0);
      const o=oc.createOscillator();o.type='triangle';o.frequency.setValueAtTime(220,0);o.frequency.exponentialRampToValueAtTime(160,.08);const go=oc.createGain();go.gain.setValueAtTime(.6,0);go.gain.exponentialRampToValueAtTime(.001,.12);o.connect(go);go.connect(oc.destination);o.start(0);}),
    this.render('chimbal',.08,oc=>{const n=this.ruido(oc,.08),hp=oc.createBiquadFilter();hp.type='highpass';hp.frequency.value=7000;
      const g=oc.createGain();g.gain.setValueAtTime(.6,0);g.gain.exponentialRampToValueAtTime(.001,.06);n.connect(hp);hp.connect(g);g.connect(oc.destination);n.start(0);}),
    this.render('prato',1.6,oc=>{const n=this.ruido(oc,1.6),hp=oc.createBiquadFilter();hp.type='highpass';hp.frequency.value=4200;
      const g=oc.createGain();g.gain.setValueAtTime(.7,0);g.gain.exponentialRampToValueAtTime(.001,1.55);n.connect(hp);hp.connect(g);g.connect(oc.destination);n.start(0);}),
    this.render('erro',.25,oc=>{const n=this.ruido(oc,.25),bp=oc.createBiquadFilter();bp.type='bandpass';bp.frequency.value=380;bp.Q.value=2;
      const g=oc.createGain();g.gain.setValueAtTime(.8,0);g.gain.exponentialRampToValueAtTime(.001,.2);n.connect(bp);bp.connect(g);g.connect(oc.destination);n.start(0);}),
  ]);},
  // toca no instante t (relógio do áudio). Sem a amostra pronta, fica em silêncio em vez de travar.
  tocar(chave,t,vol=1,destino,tec){const b=this.prontas.get(chave);if(!b||!Som.ctx)return null;
    const s=Som.ctx.createBufferSource();s.buffer=b;const g=Som.ctx.createGain();g.gain.value=vol;s.connect(g);g.connect(destino||Musica.saida());
    const t0=Math.max(t,Som.ctx.currentTime);s._g=g;s._vol=vol;if(tec)this.modular(s,tec,t0);s.start(t0);return s;},
  // a mesma amostra tocada com técnica: mais forte, abafada, deslizando, ondulando ou subindo
  modular(s,tec,t0=Som.ctx.currentTime){
    const c=Som.ctx,g=s._g,v=s._vol??1;
    try{
      if(tec==='acento')g.gain.setValueAtTime(v*1.5,t0);
      else if(tec==='abafado'){g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(Math.max(1e-4,v*.04),t0+.17);}
      else if(tec==='deslize'){s.detune.setValueAtTime(-200,t0);s.detune.linearRampToValueAtTime(0,t0+.13);}
      else if(tec==='vibrato'){const o=c.createOscillator(),og=c.createGain();o.frequency.value=5.5;og.gain.setValueAtTime(0,t0);og.gain.linearRampToValueAtTime(32,t0+.3);
        o.connect(og);og.connect(s.detune);o.start(t0);o.stop(t0+1.5);}
      else if(tec==='puxada'){s.detune.setValueAtTime(0,t0+.05);s.detune.linearRampToValueAtTime(200,t0+.3);}
    }catch(e){}
  },
};

/* =====================================================================
   Música da luta: um relógio só para bateria, baixo, riffs e julgamento
   Mesma ideia do Transport do Tone.js: tudo é agendado em passos de semicolcheia
   no relógio do áudio, e as respostas do jogador caem na próxima subdivisão.
   ===================================================================== */
const Musica={m:null,ativo:false,t0:0,dur16:.1,idx:0,fila:[],bus:null,
  saida(){if(!this.bus){this.bus=Som.ctx.createGain();this.bus.connect(Som.mestre);}return this.bus;},
  iniciar(m,em){
    this.parar();this.m=m;this.dur16=60/m.bpm/4;this.t0=em;this.idx=0;this.fila=[];this.ativo=true;
    const g=this.saida().gain,c=Som.ctx.currentTime;g.cancelScheduledValues(c);g.setValueAtTime(m.volume||1,c);
    this._ag=this._ag||(()=>this.agendar());this.agendar();Ticker.add(this._ag);
  },
  tempo(p){return this.t0+p*this.dur16;},
  passoEm(t){return (t-this.t0)/this.dur16;},
  agendar(){
    if(!this.ativo)return;const c=Som.ctx.currentTime,limite=c+.15,ev=this.m.eventos;
    while(this.idx<ev.length&&this.tempo(ev[this.idx].p)<limite){const e=ev[this.idx++],t=this.tempo(e.p);
      if(e.k&&t>c-.03)Amostras.tocar(e.k,t,e.vol,undefined,e.tec);if(e.cb)this.fila.push({t,e});}
  },
  // avisa o jogo quando cada evento realmente soa (chamado a cada quadro)
  quadro(fn){const t=Som.agoraCtx();while(this.fila.length&&this.fila[0].t<=t){const x=this.fila.shift();fn(x.e,x.t);}},
  // instante da próxima subdivisão da grade (div em semicolcheias: 1 = 1/16, 2 = 1/8)
  proxima(div=1,depois=Som.ctx?Som.ctx.currentTime+.005:0){return this.tempo(Math.ceil(this.passoEm(depois)/div)*div);},
  abafar(v=.15){if(!this.bus)return;const g=this.bus.gain,c=Som.ctx.currentTime;g.cancelScheduledValues(c);g.setValueAtTime(g.value,c);g.linearRampToValueAtTime(v,c+.3);},
  parar(){this.ativo=false;this.fila=[];if(this._ag)Ticker.remove(this._ag);
    if(this.bus){const g=this.bus.gain,c=Som.ctx.currentTime;g.cancelScheduledValues(c);g.setValueAtTime(g.value,c);g.linearRampToValueAtTime(0,c+.06);}},
};

