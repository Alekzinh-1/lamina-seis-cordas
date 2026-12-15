/* =====================================================================
   Sistemas inspirados em jogos de ação, ritmo e RPG sombrio
   ===================================================================== */
// Estilo: sobe com acertos variados, cai com o tempo e com os golpes que você leva
const RANKS=[
  {l:'D',nome:'Desafinado',cor:0x9a93a8,css:'#9a93a8'},
  {l:'C',nome:'Cadenciado',cor:0x76a893,css:'#8fd0b4'},
  {l:'B',nome:'Brutal',cor:0x9fc3e8,css:'#9fc3e8'},
  {l:'A',nome:'Arrasador',cor:0xffcf7a,css:'#ffcf7a'},
  {l:'S',nome:'Sinistro',cor:0xff8a3c,css:'#ff8a3c'},
  {l:'SS',nome:'Sobrenatural',cor:0xff4fd8,css:'#ff4fd8'},
  {l:'SSS',nome:'Sinfonia Sangrenta',cor:0xff2b4a,css:'#ff5a6e'},
];
const fmt=n=>Math.floor(n).toLocaleString('pt-BR');
// Mensagens riscadas no chão por outros viajantes: dicas curtas antes de cada luta
const MENSAGENS=['Tente contar em voz alta: um, dois, três, quatro.','Cuidado com a pressa: a nota cai na linha, não antes.','Corda 6 à frente. É a mais grossa.','Tente aparar: toque junto com o inimigo.','Dedo logo atrás do traste, e a nota soa limpa.','Quem varia os golpes sobe de estilo mais rápido.','Guarde a possessão para a frase mais difícil.','Respire antes do acorde. Monte o desenho cedo.','Frases que brilham valem energia: não erre nenhuma nota delas.','Ombros soltos, pulso solto.','Minha Lâmina Rasga Sombras Sem Medo.','Olhe a linha dourada, não a mão.','Se a música corre, peça uma revanche mais devagar.','Treine na fogueira o que Orfeia diz que você está esquecendo.','Chefe à frente. Na metade da vida, ele muda.','Errar derruba o estilo. Tocar no tempo levanta.'];
const ehChefe=(cap,o,i)=>!!o.chefe||o.inimigo==='rei'||(!cap.arena&&cap.ondas.length>=3&&i===cap.ondas.length-1);

/* =====================================================================
   Golpes especiais pela técnica: o sinal na tablatura diz COMO tocar a nota.
   Tocar a nota certa já é um golpe; tocar com a técnica pedida solta o especial.
   Cada técnica é de verdade (acento, abafado, deslize, vibrato, puxada) e se
   aprende no capítulo indicado. Com microfone, o jogo mede o som; pela tela,
   cada técnica tem um gesto.
   ===================================================================== */
const TECNICAS={
  acento:{nome:'Martelo de Ferro',sinal:'>',cap:'c1',falta:'o acento',cor:0xffb347,dano:1.7,postura:34,
    como:'Palhete essa nota mais forte que as outras.',tela:'Segure Shift ao clicar, ou aperte F antes (botão Forte).',efeito:'Quebra a guarda e empurra o inimigo.'},
  abafado:{nome:'Rajada Surda',sinal:'PM',cap:'c2',falta:'o abafado',cor:0xc9c2d6,dano:1.6,postura:22,
    como:'Encoste a lateral da mão nas cordas, bem perto da ponte, e palhete: o som sai curto e seco.',tela:'Clique com o botão direito ou Alt + clique, ou aperte A antes (botão Abafar).',efeito:'Três cortes rápidos seguidos.'},
  deslize:{nome:'Passo Fantasma',sinal:'/',cap:'c3',falta:'o deslize',cor:0x9ff6ff,dano:1.4,postura:16,
    como:'Toque a casa marcada antes da barra e deslize o dedo pela corda até a casa pedida, sem soltar.',tela:'Clique na casa de origem, na mesma corda, e arraste até a casa pedida sem soltar o botão.',efeito:'Atravessa o inimigo e esquiva do próximo golpe dele.'},
  vibrato:{nome:'Lâmina Trêmula',sinal:'~',cap:'c4',falta:'o vibrato',cor:0xc69cff,dano:1.5,postura:22,
    como:'Depois de tocar, balance o dedo para cima e para baixo, sem soltar a corda, para a nota ondular.',tela:'Segure o clique na nota e balance o mouse para cima e para baixo, de leve.',efeito:'Onda carregada: quanto mais a nota ondula, mais dano.'},
  puxada:{nome:'Uivo Partido',sinal:'b',cap:'c9',falta:'a puxada (bend)',cor:0xff5a6e,dano:1.6,postura:100,
    como:'Depois de tocar, empurre a corda para cima com o dedo, apoiado pelos outros, até a nota subir.',tela:'Segure o clique na nota e arraste para cima ou para baixo, atravessando a corda.',efeito:'Quebra a postura do inimigo na hora.'},
};
const ORDEM_TEC=['acento','abafado','deslize','vibrato','puxada'];
const corCss=c=>'#'+c.toString(16).padStart(6,'0');
// lista de golpes (pausa e Grimório): técnicas liberadas e as regras de dano recebido
function htmlGolpes(cap){
  const tecs=tecnicasDe(cap||CAPS[0]).slice().reverse(),mic=Mic.on,st=Save.tecnicas||{};
  const li=ORDEM_TEC.map(t=>{const T=TECNICAS[t],ok=tecs.includes(t),s=st[t];
    if(!ok)return `<li class="golpe trancado"><span class="sinal">?</span><div><b>Golpe ainda selado</b><small>Libera no capítulo ${CAPS.findIndex(c=>c.id===T.cap)+1}.</small></div></li>`;
    return `<li class="golpe"><span class="sinal" style="color:${corCss(T.cor)}">${T.sinal}</span><div><b>${T.nome}</b><small>${T.efeito}</small>`+
      `<p><span class="como">No instrumento:</span> ${T.como}</p><p><span class="como">Na tela:</span> ${T.tela}</p>`+
      (s&&s.tent?`<small>Acertou ${s.ok} de ${s.tent} ${s.tent===1?'tentativa':'tentativas'}.</small>`:'')+`</div></li>`;}).join('');
  return `<p>O sinal acima da nota diz como tocá-la. A nota certa já fere; com a técnica pedida, sai o golpe especial.${mic?' O microfone mede o som: força, duração, ondulação e subida da nota.':''}</p><ul class="lista-golpes">${li}</ul>`+
    `<p class="legenda">Quando você leva golpes:</p><ul>`+
    `<li><b>Ira:</b> enche com o dano que você recebe. Cheia, o próximo golpe especial vira revanche, com dano em dobro.</li>`+
    `<li><b>Golpes vermelhos:</b> um "!" avisa um tempo antes. Só param se você aparar, tocando a mesma nota junto com o inimigo; aparados, viram contra-ataque.</li>`+
    `<li><b>Postura:</b> a barra amarela sob a vida do inimigo. Cheia, ele fica atordoado por 4 tempos, tudo fere mais e o primeiro acerto é crítico, com o triplo do dano.</li>`+
    `<li><b>Passo Fantasma:</b> depois dele, o próximo golpe do inimigo não pega.</li></ul>`;
}
// técnicas liberadas, da mais nova para a mais antiga (a mais nova aparece primeiro)
function tecnicasDe(cap){
  const i=cap&&cap.arena?CAPS.reduce((m,c,j)=>Save.feitos[c.id]?j:m,0):Math.max(0,CAPS.indexOf(cap));
  return ORDEM_TEC.filter(t=>CAPS.findIndex(c=>c.id===TECNICAS[t].cap)<=i).reverse();
}
function tecCabe(tipo,x){
  if(x.livre||x.tec)return false;
  if(x.acorde||x.rotulo)return tipo==='acento'||tipo==='abafado';
  if(tipo==='deslize')return x.f>=2;if(tipo==='vibrato')return x.f>=1;if(tipo==='puxada')return x.f>=5&&x.s<=3;
  return true;
}
// uma técnica por frase (duas nas frases finais), girando entre as liberadas. Vibrato e puxada ficam
// na última nota da frase, que tem tempo para soar; a primeira frase vem sem técnica, para aquecer.
function marcarTecnicas(frases,tecs){
  if(!tecs.length)return;let r=0;
  frases.forEach((fr,c)=>{
    if(c===0||fr.kind==='livre'||!fr.itens.length)return;
    const its=fr.itens,ult=its[its.length-1],quer=c>=3&&tecs.length>1?2:1;let pos=0;
    for(let k=0;k<tecs.length&&pos<quer;k++){const tipo=tecs[(r+k)%tecs.length];
      const cand=its.filter(x=>(tipo==='vibrato'||tipo==='puxada'?x===ult:true)&&tecCabe(tipo,x));if(!cand.length)continue;
      const x=cand.find(y=>y.b%4===0)||cand[0];x.tec=tipo;if(tipo==='deslize')x.de=Math.max(1,x.f-2);pos++;}
    r++;});
}
// Ouvido das técnicas: guarda volume e altura de cada nota desde o ataque
const Tec={segs:[],ref:[],
  ataque(t){this.segs.push({t,pico:0,picoT:t,am:[]});if(this.segs.length>8)this.segs.shift();},
  amostra(rms,freq,agora){const s=this.segs[this.segs.length-1];if(!s||agora-s.t>1600)return;
    if(rms>s.pico){s.pico=rms;s.picoT=agora;}s.am.push({t:agora,rms,f:freq||0});if(s.am.length>110)s.am.shift();
    if(!s.reg&&agora-s.t>150){s.reg=true;this.ref.push(s.pico);if(this.ref.length>16)this.ref.shift();}},
  seg(t){let b=null,bd=90;for(const s of this.segs){const d=Math.abs(s.t-t);if(d<bd){bd=d;b=s;}}return b;},
  nivelTipico(){const r=[...this.ref].sort((a,b)=>a-b);return r.length?r[r.length>>1]:0;},
  // acento: bem mais forte que o volume típico das últimas notas
  forte(s){return !!s&&this.ref.length>=4&&s.pico>=Math.max(this.nivelTipico()*1.6,(Mic.gate||.01)*4);},
  // abafado: o som some depressa (em 0,2 s cai a um terço do pico)
  abafado(s){if(!s||!s.pico)return false;const d=s.am.filter(a=>a.t>s.picoT+170&&a.t<s.picoT+280);return d.length>0&&Math.max(...d.map(a=>a.rms))<s.pico*.33;},
  cents(s,midi){const f0=midiFreq(midi);return s.am.filter(a=>a.f>0&&a.t>s.t+60).map(a=>({t:a.t,c:1200*Math.log2(a.f/f0)})).filter(a=>Math.abs(a.c)<450);},
  // vibrato: a altura oscila em volta da nota; conta as inversões depois de tirar a tendência
  vibrato(s,midi){if(!s)return 0;const c=this.cents(s,midi).filter(a=>a.t<s.t+1300);if(c.length<12)return 0;
    const v=c.map((a,i)=>{let m=0,k=0;for(let j=Math.max(0,i-7);j<=Math.min(c.length-1,i+7);j++){m+=c[j].c;k++;}return a.c-m/k;});
    let dir=1,ext=v[0],inv=0;
    for(const x of v){if(dir>0){if(x>ext)ext=x;else if(ext-x>=9){inv++;dir=-1;ext=x;}}else{if(x<ext)ext=x;else if(x-ext>=9){inv++;dir=1;ext=x;}}}
    return inv>=4?Math.min(1,inv/9):0;},
  // puxada: a nota sobe pelo menos 70 centésimos de semitom sem um novo ataque
  puxada(s,midi){if(!s)return false;const c=this.cents(s,midi);if(c.length<5)return false;const base=mediana(c.slice(0,4).map(a=>a.c));return c.some(a=>a.c-base>=70);},
};

const Luta={cap:null,ondaI:-1,onda:null,m:null,musica:null,notas:[],notasIni:[],zonas:[],compassos:[],
  hp:100,hpMax:100,ihp:1,ihpMax:1,furia:0,furiaAte:0,fimT:0,combo:0,maxCombo:0,pxPorSeg:80,beatS:1,
  ativo:false,pausado:false,acabou:true,timers:[],braco:null,laco:false,precisoes:[],usouDica:false,dicaPedida:false,xpGanho:0,
  iniciar(cap){
    fecharModal();this.limparTimers();Som.init();
    this.cap=cap;this.ondaI=-1;this.ritmo=1;this.hpMax=vigorMax();this.hp=this.hpMax;this.precisoes=[];this.usouDica=false;this.maxCombo=0;this.xpGanho=0;
    this.rankCap=0;this.placarCap=0;
    mostrar('batalha');
    if(!this.braco){this.braco=new Braco($('#b-braco'),{mudo:true,arrastar:true});this.braco.cb=ev=>this.entrada(ev);}
    this.braco.soltar();this.braco.marcas([]);
    $('#b-forte').hidden=$('#b-abafar').hidden=Mic.on;this.armado={forte:false,abafado:false};this.atualizarArmado();
    $('#b-cap').textContent=cap.arena?cap.nome:`Capítulo ${CAPS.indexOf(cap)+1}: ${cap.nome}`;$('#b-nivel').textContent=`Nível ${nivel()}`;
    atualizarBotoesMic();
    Arena.garantir();const J=Arena.jogo;if(J){if(J.loop&&J.loop.wake)J.loop.wake();if(J.scale&&J.scale.refresh)J.scale.refresh();}
    this.iniciarLaco();Arena.quando(()=>this.proximaLuta());
  },
  later(fn,ms){const id=setTimeout(()=>{this.timers=this.timers.filter(x=>x!==id);fn();},ms);this.timers.push(id);},
  limparTimers(){this.timers.forEach(clearTimeout);this.timers=[];},
  iniciarLaco(){if(this.laco)return;this.laco=true;const f=()=>{if(telaAtual!=='batalha'){this.laco=false;return;}requestAnimationFrame(f);this.quadro();};requestAnimationFrame(f);},
  sair(){
    this.ativo=false;this.acabou=true;this.pausado=false;this.m=null;this.musica=null;this.limparTimers();Musica.parar();
    if(Som.ctx&&Som.ctx.state==='suspended')Som.ctx.resume();
    const J=Arena.jogo;if(J&&J.loop&&J.loop.sleep)J.loop.sleep();
  },
  agora(){return this.pausado?this.tPausa:Som.agoraCtx();},
  dicaAtiva(){return !!(this.onda&&(this.onda.dica||this.dicaPedida));},
  janelas(mic){const k=mic?.035:0,f=mic?1:1.2;return {perf:.055*f+k,bom:.11*f+k,ok:.17*f+k};},
  retorno(txt,cls){const r=$('#b-retorno');r.textContent=txt;r.className=cls||'';},
  proximaLuta(){
    this.ondaI++;
    if(this.cap.arena&&this.ondaI>=this.cap.ondas.length)this.cap.ondas.push(ondaArena(this.ondaI));
    if(this.ondaI>=this.cap.ondas.length)return this.vencerCapitulo();
    const o=this.onda=this.cap.ondas[this.ondaI],traje=INIMIGOS[o.inimigo];
    this.ativo=false;this.acabou=false;this.musica=null;this.notas=[];this.notasIni=[];this.zonas=[];this.compassos=[];
    if(!this.cap.arena)this.hp=this.hpMax;
    this.furia=0;this.furiaAte=0;this.combo=0;this.hist=[];this.pontos=0;this.ultimaLivre=null;this.dicaPedida=false;this.proxMostrada=undefined;
    this.estilo=0;this.rankMax=0;this.ultTipo=null;this.repete=0;this.placar=0;this.energia={};this.fase2=false;this.avisouCheia=false;
    this.chefe=ehChefe(this.cap,o,this.ondaI);
    this.tecPend=null;this.postura=0;this.quebradoAte=0;this.critPronto=false;this.ira=0;this.esquivas=0;this.danoLevado=0;this.especiais=0;this.ultGolpeEm=0;
    Arena.preparar({traje,nome:o.nome||traje.nome,palco:this.cap.arena?'arena':this.cap.id,chefe:this.chefe});
    Arena.versus(o.inimigo,o.nome||traje.nome,this.chefe);
    $('#b-luta').textContent=this.cap.arena?`Sala ${this.ondaI+1}. Recorde: ${Save.recordeArena} ${Save.recordeArena===1?'sala':'salas'}`:`Luta ${this.ondaI+1} de ${this.cap.ondas.length}`;
    $('#b-prompt').textContent=o.intro;$('#b-visual').innerHTML='';
    $('#b-sub').textContent=`Uma mensagem riscada no chão: “${sorteia(MENSAGENS)}”`;
    this.atualizarBotoes(true);
    this.braco.marcas([]);$('#b-dica').disabled=true;
    const m=compor(o,this.cap,this.ondaI,this.ritmo);this.m=m;
    // a vida do inimigo conta com os golpes especiais da luta, para dar tempo de vê-los
    this.ihpMax=this.ihp=Math.max(1,Math.round(m.notas.reduce((s,n)=>s+danoBase(n)+(n.tec?8:0),0)*.72));
    prepararAmostras(m.chaves).then(()=>{if(this.m!==m||telaAtual!=='batalha')return;this.tocar(m);});
  },
  tocar(m){
    const t0=Som.ctx.currentTime+.35,S=16;Musica.iniciar(m,t0);const T=p=>Musica.tempo(p);
    m.notas.forEach(n=>{n.t=T(n.p);n.res=null;});m.notasIni.forEach(n=>{n.t=T(n.p);n.res=null;});
    this.notas=m.notas;this.notasIni=m.notasIni;this.zonas=[];
    for(let c=0;c<m.nCic;c++){const B=1+c*4;this.zonas.push({t0:T(B*S),t1:T((B+2)*S),quem:'inimigo'},{t0:T((B+2)*S),t1:T((B+4)*S),quem:'jogador'});}
    this.compassos=[];for(let b=1;b<=1+m.nCic*4;b++)this.compassos.push(T(b*S));
    // frases de energia: brilham na tablatura; acertar todas as notas de uma delas enche um terço da possessão
    m.notas.forEach(n=>{n.energia=n.c%2===1;});
    this.beatS=60/m.bpm;this.pxPorSeg=64/this.beatS;this.fimT=T(m.fimP);this.musica=m;this.ativo=true;
    $('#b-sub').textContent=`${m.bpm} batidas por minuto. Conte junto com a bateria: um, dois, três, quatro.`;
    $('#b-dica').disabled=this.dicaAtiva();
  },
  quadro(){
    this.ouvido();
    if(!this.ativo||this.pausado)return;
    Musica.quadro(e=>this.evento(e.cb));
    if(!this.ativo)return;
    const tA=Som.agoraCtx(),mic=Mic.on,J=this.janelas(mic),espera=J.ok+(mic?.25:.03);
    for(const n of this.notas){if(n.res)continue;if(n.t+espera>tA)break;this.errou(n);if(!this.ativo)return;}
    // aviso do golpe vermelho: um tempo antes, o inimigo se prepara (como o gesto de ataque dos chefes)
    for(const n of this.notasIni)if(n.forte&&!n.avisado&&n.t>tA&&n.t-tA<this.beatS){n.avisado=true;Arena.aviso();Sfx.tocar('aviso',.4);}
    this.checarTec();
    // postura: volta devagar se o inimigo passa um tempo sem apanhar; o crítico some quando ele se levanta
    const agP=performance.now(),dtP=Math.min(.1,(agP-(this._ultP||agP))/1000);this._ultP=agP;
    if(this.postura>0&&agP-this.ultGolpeEm>2000)this.postura=Math.max(0,this.postura-dtP*8);
    if(this.critPronto&&!this.quebrado())this.critPronto=false;
    this.atualizarDica(tA,J);
    // o estilo escorre sozinho, mais depressa nas letras altas
    const real=performance.now(),dt=Math.min(.1,(real-(this._ultE||real))/1000);this._ultE=real;
    if(this.estilo>0)this.estilo=Math.max(0,this.estilo-dt*(5+4*this.estiloRank()));
    this.atualizarBotoes();
  },
  /* ---------- estilo, pontos e poderes ---------- */
  estiloRank(){return Math.min(6,Math.floor(this.estilo/100));},
  // repetir o mesmo tipo de golpe rende menos estilo; variar rende mais
  estiloGanhar(v,tipo){
    if(tipo===this.ultTipo)this.repete++;else this.repete=0;this.ultTipo=tipo;
    const variedade=this.repete===0?1.2:this.repete>=3?.55:1,r0=this.estiloRank();
    this.estilo=Math.min(699,this.estilo+v*variedade*(this.possuido()?1.5:1));
    const r1=this.estiloRank();if(r1>r0){Arena.subiuRank(r1);Sfx.tocar('rank',.35+r1*.04);}
    this.rankMax=Math.max(this.rankMax,r1);this.rankCap=Math.max(this.rankCap,r1);
  },
  estiloPerder(v){this.estilo=Math.max(0,this.estilo-v);},
  /* ---------- postura, ira e golpes especiais ---------- */
  quebrado(){return !!this.quebradoAte&&Som.agoraCtx()<this.quebradoAte;},
  // Postura: cada acerto desequilibra o inimigo. Cheia, ela quebra: por 4 tempos o dano sobe e o próximo acerto é crítico.
  ganharPostura(v){
    if(this.acabou||this.quebrado())return;this.ultGolpeEm=performance.now();this.postura=Math.min(100,this.postura+v);
    if(this.postura<100)return;
    this.postura=0;this.quebradoAte=Som.agoraCtx()+4*this.beatS;this.critPronto=true;Arena.quebra();Sfx.tocar('quebra',.5);
    Arena.faixa('Postura quebrada','O próximo acerto é um golpe crítico','#ffcf7a',1100);
    this.retorno('A postura do inimigo quebrou. Acerte a próxima nota para um golpe crítico.','bom');
  },
  // Ira: enche com o dano que você recebe. Cheia, o próximo golpe especial vira revanche, com dano em dobro.
  ganharIra(dano){const antes=this.ira;this.ira=Math.min(100,this.ira+dano*4);
    if(antes<100&&this.ira>=100){Sfx.tocar('ira',.45);Arena.faixa('Ira desperta','O próximo golpe especial vira revanche','#ff5a6e',1300);}},
  // a nota com sinal de técnica foi acertada: falta saber se veio com a técnica
  abrirTec(n,ev){
    if(this.tecPend)this.falhouTec(this.tecPend);this.tecPend=null;
    const P={n,tipo:n.tec,ini:performance.now(),evT:ev.t,src:ev.src,prazo:{acento:240,abafado:360,vibrato:1400,puxada:1300}[n.tec]||0};
    if(P.tipo==='deslize')return ev.deslize||(ev.src==='mic'&&n.origem)?this.confirmarTec(P):this.falhouTec(P);
    if(ev.src!=='mic'){
      if(P.tipo==='acento')return ev.forte?this.confirmarTec(P):this.falhouTec(P);
      if(P.tipo==='abafado')return ev.abafado?this.confirmarTec(P):this.falhouTec(P);
    }
    this.tecPend=P;
  },
  checarTec(){
    const P=this.tecPend;if(!P)return;const idade=performance.now()-P.ini;
    if(P.src==='mic'){const s=Tec.seg(P.evT);let ok=false;
      if(P.tipo==='acento')ok=idade>=130&&Tec.forte(s);
      else if(P.tipo==='abafado')ok=idade>=320&&Tec.abafado(s);
      else if(P.tipo==='vibrato'){const v=Tec.vibrato(s,P.n.midi);if(v){P.carga=v;ok=idade>=600||v>=.6;}}
      else if(P.tipo==='puxada')ok=Tec.puxada(s,P.n.midi);
      if(ok){this.tecPend=null;this.confirmarTec(P);return;}}
    if(idade>P.prazo){this.tecPend=null;this.falhouTec(P);}
  },
  // gestos da tela (vibrato e puxada chegam enquanto o botão continua apertado)
  tecEvento(ev){
    const P=this.tecPend;if(!P||P.tipo!==ev.tipo)return;this.tecPend=null;P.carga=ev.carga||.7;
    if(this.ultSom&&Som.ctx)Amostras.modular(this.ultSom,ev.tipo);
    this.confirmarTec(P);
  },
  confirmarTec(P){
    const T=TECNICAS[P.tipo],n=P.n;let dano=danoBase(n)*(T.dano-1)+4;
    if(P.tipo==='vibrato')dano+=Math.round(8*(P.carga||.5));
    if(this.possuido())dano*=2;
    const revanche=this.ira>=100;if(revanche){dano*=2;this.ira=0;}
    dano=Math.round(dano);this.especiais++;
    const st=(Save.tecnicas||(Save.tecnicas={}))[P.tipo]||(Save.tecnicas[P.tipo]={ok:0,tent:0});st.ok++;st.tent++;
    if(P.tipo==='deslize')this.esquivas=1;
    this.estiloGanhar(revanche?60:40,'tec:'+P.tipo);this.placar+=Math.round((revanche?600:300)*this.mult());this.ganharFuria(10);this.xpGanho+=2;
    Arena.especial(P.tipo,dano,revanche);Sfx.tocar(revanche?'revanche':'especial',.5);
    this.retorno(`${T.nome}${revanche?', em revanche':''}! ${T.efeito}${P.tipo==='deslize'?' O próximo golpe dele não pega.':''}`,'bom');
    this.ganharPostura(T.postura*(revanche?1.5:1));
    this.ferirInimigo(dano);
  },
  falhouTec(P){
    const T=TECNICAS[P.tipo];const st=(Save.tecnicas||(Save.tecnicas={}))[P.tipo]||(Save.tecnicas[P.tipo]={ok:0,tent:0});st.tent++;
    this.retorno(`A nota valeu, mas faltou ${T.falta} (${T.sinal}) para soltar ${T.nome}. ${P.src==='mic'?T.como:T.tela}`,'');
  },
  // golpe vermelho que não foi aparado
  golpeForte(n){
    if(this.esquivas>0){this.esquivas=0;Arena.esquiva();Arena.julgar('Esquivou!','#9ff6ff');this.estiloGanhar(25,'esquiva');
      this.retorno('O Passo Fantasma desviou o golpe vermelho.','bom');return;}
    const k=(this.fase2?1.35:1)*(this.possuido(n.t)?.5:1),chip=!this.podeAparar();
    let dano=Math.max(3,Math.round(this.onda.dano*.6*k));if(chip)dano=Math.max(2,Math.round(dano*.35));
    this.hp=Math.max(0,this.hp-dano);this.danoLevado+=dano;this.ganharIra(dano);this.estiloPerder(chip?20:60);this.combo=chip?this.combo:0;
    Arena.golpeForte(dano,chip);
    this.retorno(chip?'Golpe vermelho: você segurou a maior parte. De fones de ouvido, dá para aparar e devolver.':'Golpe vermelho! Ele só para se você aparar: toque a mesma nota junto com o inimigo.','mau');
    if(this.hp<=0)this.fimLuta(false,'Você caiu');
  },
  // botões Forte e Abafar (e as teclas F e A): valem para o próximo clique
  armar(qual){if(!this.ativo)return;const v=!this.armado[qual];this.armado={forte:false,abafado:false};this.armado[qual]=v;this.atualizarArmado();},
  atualizarArmado(){const a=this.armado||{};const f=$('#b-forte'),b=$('#b-abafar');if(f)f.setAttribute('aria-pressed',String(!!a.forte));if(b)b.setAttribute('aria-pressed',String(!!a.abafado));},
  mult(){return (1+Math.min(3,Math.floor(this.combo/10)))*(this.possuido()?2:1);},
  possuido(t=Som.agoraCtx()){return !!(this.furiaAte&&t<this.furiaAte);},
  // Possessão: com metade da barra ou mais, dobra dano e pontos e corta pela metade o dano recebido
  possessao(){
    if(!this.ativo||this.pausado||this.possuido()||this.furia<50)return;
    const tempos=Math.max(8,Math.round(16*this.furia/100));this.furiaAte=Som.agoraCtx()+tempos*this.beatS;this.furia=0;
    Arena.possessao();Sfx.tocar('possessao',.55);Arena.faixa('Possessão!',`Dano e pontos em dobro por ${tempos} tempos`,'#ff4fd8',900);
    this.estiloGanhar(30,'possessao');this.atualizarBotoes(true);
  },
  // Frase de energia completa: todas as notas dela acertadas
  checarEnergia(n){
    if(!n.energia||this.energia[n.c])return;const ns=this.notas.filter(x=>x.c===n.c);
    if(ns.some(x=>x.res==='errou')){this.energia[n.c]='falhou';return;}
    if(!ns.every(x=>x.res))return;
    this.energia[n.c]='ok';Sfx.tocar('estrela',.5);Arena.energia();this.estiloGanhar(40,'energia');
    if(this.possuido()){this.furiaAte+=4*this.beatS;Arena.faixa('Frase de energia!','A possessão dura mais 4 tempos','#5fe6ff',800);}
    else{this.ganharFuria(34,true);Arena.faixa('Frase de energia!','Um terço da possessão','#5fe6ff',800);}
  },
  // Dano no inimigo: chefes mudam de fase na metade da vida
  ferirInimigo(dano){
    this.ihp=Math.max(0,this.ihp-dano);
    if(this.chefe&&!this.fase2&&this.ihp>0&&this.ihp<=this.ihpMax*.5){this.fase2=true;
      const nome=this.onda.nome||INIMIGOS[this.onda.inimigo].nome;Arena.fase2();Sfx.tocar('fase2',.6);
      Arena.faixa(`${nome} desperta`,'Na segunda fase, os golpes dele ferem mais','#ff5a6e',1500);
      this.retorno('O chefe mudou de fase: errar agora custa mais vida. Bom momento para a possessão.','mau');}
    if(this.ihp<=0)this.fimLuta(true,'Nocaute!');
  },
  atualizarBotoes(forcar){
    const real=performance.now();if(!forcar&&real-(this._ultB||0)<120)return;this._ultB=real;
    const o=this._bt||(this._bt={}),p=$('#b-possessao');
    const pos=this.possuido(),pronta=!pos&&this.furia>=50&&this.ativo;
    const tp=pos?'Possuído':`Possessão (E)${this.furia>=50?'':': '+Math.floor(this.furia)+'%'}`;
    if(o.tp!==tp){o.tp=tp;p.textContent=tp;}if(o.pp!==pronta){o.pp=pronta;p.disabled=!pronta;p.classList.toggle('pronto',pronta);}
  },
  evento(cb){
    switch(cb.tipo){
      case 'batida':Arena.batida(cb.n);break;
      case 'faixa':Arena.faixa(cb.t,cb.sub||'','#e9a13b',cb.dur||1300);break;
      case 'fase':this.fase(cb);break;
      case 'ini':cb.n.res='ok';if(!cb.n.aparado){if(cb.n.forte)this.golpeForte(cb.n);else Arena.ataqueBloqueado();}break;
      case 'fim':{const pj=this.hp/this.hpMax,pi=this.ihp/this.ihpMax;this.fimLuta(pj>pi,pj>pi?'Vitória por pontos':'Derrota por pontos');break;}
    }
  },
  fase(cb){
    const fr=this.m.frases[cb.c],forma=fr.kind==='acorde';
    if(cb.quem==='inimigo'){
      Arena.tFase.setText('Ouça o inimigo');
      if(this.braco.op.modo!==(forma?'forma':'nota'))this.braco.modo(forma?'forma':'nota');
      const telaForma=forma&&!Mic.on;$('#b-palhetar').hidden=!telaForma;$('#b-limpar').hidden=!telaForma;$('#b-ajuda-forma').hidden=!telaForma;
      $('#b-prompt').textContent=fr.kind==='livre'?'O Rei toca. Prepare o seu improviso.':'Ouça a frase do inimigo. Em seguida, você a repete.'+(this.podeAparar()&&cb.c>0?' Quem já leu a frase pode tocar junto com ele para aparar.':'');
      let sub;
      if(forma)sub=(fr.nome?fr.nome+'. ':'')+(Mic.on?'Monte o acorde antes e toque as cordas bem em cima da linha dourada.':'Monte o acorde no braço antes e palhete (Espaço) bem em cima da linha dourada.');
      else if(fr.kind==='livre')sub='Notas Lá, Dó, Ré, Mi e Sol, a partir da casa 5. Cada nota diferente da anterior fere o Rei.';
      else if(fr.itens.some(x=>x.rotulo))sub='A etiqueta diz o nome ou o número da corda. Toque essa corda solta.';
      else sub=(fr.nome?fr.nome+'. ':'')+'Cada linha é uma corda (a de cima é a corda 1) e o número é a casa.';
      // golpes especiais da frase: o sinal na tablatura diz a técnica
      const tecs=[...new Set(fr.itens.filter(x=>x.tec).map(x=>x.tec))];
      if(tecs.length){const T=TECNICAS[tecs[0]];sub=`Sinal ${T.sinal} na frase: ${T.nome}. ${Mic.on?T.como:T.tela}`;
        const vistas=Save.tecVistas||(Save.tecVistas=[]);
        tecs.filter(t=>!vistas.includes(t)).slice(0,1).forEach(t=>{vistas.push(t);salvar();const N=TECNICAS[t];
          Arena.faixa(`Novo golpe: ${N.nome}`,`Sinal ${N.sinal} na tablatura. ${N.efeito}`,corCss(N.cor),2000);});}
      const verm=this.notasIni.some(x=>x.c===cb.c&&x.forte);
      if(verm&&!tecs.length)sub=this.podeAparar()?'Notas vermelhas são golpes fortes: só param se você aparar, tocando junto com ele.':'Notas vermelhas são golpes fortes. Sem fones, você segura só parte do dano.';
      $('#b-sub').textContent=sub;
    }else{
      Arena.tFase.setText('Sua vez!');
      $('#b-prompt').textContent=fr.kind==='livre'?'Improvise! Cada estrela aceita qualquer nota da pentatônica.':'Sua vez: toque quando cada nota cruzar a linha dourada.';
    }
  },
  // dica no braço e diagrama do próximo acorde (só muda o DOM quando a próxima nota muda)
  atualizarDica(tA,J){
    let n=null;for(const x of this.notas){if(x.res)continue;if(x.t>tA-J.ok){n=x;break;}}
    if(n===this.proxMostrada)return;this.proxMostrada=n;
    const dica=this.dicaAtiva(),V=$('#b-visual');V.innerHTML='';let marcas=[];
    if(n){if(n.acorde){if(dica){V.appendChild(diagramaAcorde(n.acorde,.75));marcas=marcasAcorde(n.acorde);}else V.appendChild(el('div',{class:'nome-grande'},n.acorde));}
      else if(n.livre)marcas=marcasPenta;
      else if(dica)marcas=[{s:n.s,f:n.f,txt:nPT(n.midi)}];}
    this.braco.marcas(marcas);$('#b-dica').disabled=dica||!!(n&&n.livre);
  },
  combina(n,ev){
    if(n.acorde)return ev.kind==='note'?{ignorar:true}:acordeOk(n.acorde,ev);
    if(ev.kind!=='note')return {ignorar:true};
    if(n.livre){const den=n.pcs.includes(pc(ev.midi));return {ok:den&&ev.midi!==this.ultimaLivre,repetida:den&&ev.midi===this.ultimaLivre};}
    return {ok:notaOk(n,ev,true)};
  },
  entrada(ev){
    if(!this.ativo||this.pausado||!$('#modal').hidden)return;
    if(ev.kind==='tec')return this.tecEvento(ev);
    const mic=ev.src==='mic',J=this.janelas(mic);
    // Forte e Abafar armados valem para o próximo toque na tela
    const a=this.armado;if(!mic&&!ev.legato&&ev.kind!=='chord'&&a&&(a.forte||a.abafado)){ev.forte=ev.forte||a.forte;ev.abafado=ev.abafado||a.abafado;this.armado={forte:false,abafado:false};this.atualizarArmado();}
    const tEv=Som.agoraCtx((ev.t||performance.now())-(mic?Save.ajustes.latencia:0));
    // nota ligada (sem novo ataque): só conta como a chegada de um deslize
    if(ev.legato){
      for(const n of this.notas){if(n.res||n.tec!=='deslize')continue;const d=tEv-n.t;if(d<-J.ok-.25)break;if(d>J.ok+.25)continue;
        if(mic?ev.midi!==n.midi:(ev.s!==n.s||ev.f!==n.f))continue;
        ev.deslize=true;this.acerto(n,lim(d,-J.ok,J.ok),ev,{ok:true},J);return;}
      if(!mic)this.somDoJogador(ev,null);
      return;}
    let alvo=null,perto=null,rp=null;
    for(const n of this.notas){if(n.res)continue;const d=tEv-n.t;if(d<-J.ok)break;if(d>J.ok)continue;
      const r=this.combina(n,ev);if(r.ok){alvo=n;rp=r;break;}if(!perto&&!r.ignorar){perto=n;rp=r;}}
    if(alvo)return this.acerto(alvo,tEv-alvo.t,ev,rp,J);
    // a casa de partida de um deslize (mesma corda, 1 a 4 casas antes) não é erro
    if(ev.kind==='note'){const o=this.notas.find(n=>!n.res&&n.tec==='deslize'&&tEv>n.t-.6-J.ok&&tEv<n.t+J.ok&&
        (mic?ev.midi<n.midi&&ev.midi>=n.midi-4:ev.s===n.s&&ev.f<n.f&&ev.f>=n.f-4));
      if(o){o.origem=true;this.somDoJogador(ev,null);this.retorno(mic?'Agora deslize até a casa pedida, sem soltar.':'Agora arraste pela corda até a casa pedida, sem soltar o botão.','');return;}}
    if(!perto&&this.aparar(ev,tEv,J))return;
    this.somDoJogador(ev,null);if(perto)this.erroEntrada(perto,ev,rp);
  },
  // Sem fones, o microfone ouviria a guitarra do inimigo e apararia sozinho
  podeAparar(mic=Mic.on){return !mic||!!Save.ajustes.fones;},
  // A barra de possessão enche com acertos, aparos e frases de energia. Pela tela você escolhe a hora (tecla E);
  // com microfone as mãos estão na guitarra, então ela dispara sozinha quando enche.
  ganharFuria(v,quieto){
    if(this.possuido())return;
    this.furia=Math.min(100,this.furia+v);
    if(this.furia>=100){if(Mic.on)this.possessao();
      else if(!this.avisouCheia&&!quieto){this.avisouCheia=true;Arena.faixa('Possessão cheia','Tecla E ou o botão abaixo da arena','#ff4fd8',900);}}
  },
  // Aparar: tocar a mesma nota (ou o mesmo acorde) junto com o golpe do inimigo desvia o ataque e devolve dano.
  // A janela é a do "bom": mais apertada que a da resposta, como o aparo dos fliperamas.
  aparar(ev,tEv,J){
    if(!this.podeAparar(ev.src==='mic'))return false;
    const jA=J.bom;
    for(const n of this.notasIni){if(n.aparado)continue;const d=tEv-n.t;if(d<-jA)break;if(d>jA)continue;
      const ok=n.acorde?(ev.kind!=='note'&&acordeOk(n.acorde,ev).ok):(ev.kind==='note'&&notaOk(n,ev,false));
      if(!ok)continue;
      n.aparado=true;this.somDoJogador(ev,d<0?n.t:null);
      if(ev.src==='clique'&&ev.kind==='note')this.braco.anel(ev.s,ev.f,true);
      // aparar um golpe vermelho vira contra-ataque: mais dano e muito desequilíbrio
      const furioso=this.possuido(n.t),dano=Math.round((n.acorde?8:(DANO_CORDA[n.s]||7)*.6)*(furioso?2:1)*(n.forte?2.2:1));
      this.combo++;this.maxCombo=Math.max(this.maxCombo,this.combo);this.xpGanho+=n.forte?3:1;this.aparos=(this.aparos||0)+1;
      this.ganharFuria(n.forte?16:8);this.estiloGanhar(n.forte?55:30,'aparo');this.placar+=(n.forte?200:80)*this.mult();
      Arena.aparar(dano);Arena.julgar(n.forte?'Contra-ataque!':'Aparou!',n.forte?'#ffe28a':'#9fc3e8');
      this.retorno(n.forte?'Contra-ataque! Você aparou o golpe vermelho e devolveu com força.':'Aparou! Tocar junto com o golpe do inimigo desvia o ataque e devolve dano.','bom');
      this.ganharPostura(n.forte?35:10);
      this.ferirInimigo(dano);
      return true;}
    return false;
  },
  // o som do jogador cai na grade: se tocou cedo, soa no tempo certo; se tocou tarde, soa na hora
  somDoJogador(ev,quando){
    if(ev.src==='mic'||!Som.ctx)return;
    const ms=ev.kind==='note'?[ev.midi]:ev.kind==='shape'?midisForma(ev.frets):[];
    const tec=ev.deslize?'deslize':ev.forte?'acento':ev.abafado?'abafado':null;
    this.ultSom=soar(ms,'heroi',quando!=null?Math.max(quando,Som.ctx.currentTime):Som.ctx.currentTime,ev.kind==='shape'?.5:.6,tec);
  },
  acerto(n,d,ev,r,J){
    const a=Math.abs(d),grau=a<=J.perf?'perfeito':a<=J.bom?'bom':'ok';n.res=grau;
    this.somDoJogador(ev,d<0?n.t:null);
    if(ev.src==='clique'&&ev.kind==='note')this.braco.anel(ev.s,ev.f,true);
    if(n.livre)this.ultimaLivre=ev.midi;
    this.combo++;this.maxCombo=Math.max(this.maxCombo,this.combo);
    const furioso=this.possuido(n.t);
    let dano=danoBase(n)*{perfeito:1.25,bom:1,ok:.7}[grau]*(furioso?2:1),seq=null;
    if(!n.acorde&&!n.livre){this.hist.push(n.s);if(this.hist.length>3)this.hist.shift();
      if(this.hist.length===3){const q=SEQUENCIAS.find(x=>x.teste(this.hist));if(q){seq=q.nome;dano+=10;this.hist=[];}}}
    // postura quebrada: tudo fere mais, e o primeiro acerto é crítico (triplo)
    const crit=this.critPronto&&this.quebrado();if(this.quebrado())dano*=1.3;if(crit){dano*=3;this.critPronto=false;}
    dano=Math.round(dano);
    this.ganharFuria({perfeito:10,bom:6,ok:3}[grau]);
    const tipo=n.acorde?'acorde:'+n.acorde:n.livre?'livre:'+pc(ev.midi):TIPO_GOLPE[n.s];
    this.estiloGanhar({perfeito:22,bom:15,ok:8}[grau]+(n.acorde?10:0)+(seq?25:0),tipo);
    this.placar+=Math.round({perfeito:100,bom:70,ok:40}[grau]*this.mult());
    this.pontos+={perfeito:1,bom:.8,ok:.5}[grau];
    if(crit){Arena.critico(dano);this.estiloGanhar(50,'critico');Sfx.tocar('critico',.55);}
    else Arena.golpeHeroi(n.acorde?'pesado':n.livre?'medio':TIPO_GOLPE[n.s],dano,grau,!!n.acorde);
    const nomeG={perfeito:'Perfeito!',bom:'Bom',ok:'Quase'}[grau]+(grau==='perfeito'?'':d<0?', cedo':', tarde');
    if(crit)Arena.julgar('Golpe crítico!','#ffe28a');
    else Arena.julgar(n.acorde?`${nomeG} ${ESPECIAIS[n.acorde]||''}`.trim():nomeG,grau==='perfeito'?'#ffcf7a':grau==='bom'?'#e4d9c0':'#ab9f8b');
    if(seq)Arena.faixa(seq,'Combo de cordas: +10 de dano','#ffcf7a',800);
    if(n.chave){registrar(n.chave,true,0);Memoria.observar(n.chave,true);}
    this.xpGanho+=grau==='perfeito'?3:2;
    const ms=Math.round(a*1000);
    if(n.acorde&&r&&r.cordas){const c=r.cordas,sujo=c.faltando.length||c.sobrando.length;
      if(!sujo)this.xpGanho+=1;this.retorno(sujo?`Acertou o ${n.acorde}, mas ${textoCordas(n.acorde,c)}.`:`Acorde limpo! Todas as cordas do ${n.acorde} soaram.`,'bom');}
    else this.retorno(grau==='perfeito'?'Na cabeça do tempo.':`${d<0?'Adiantado':'Atrasado'} ${ms} ms.`,grau==='ok'?'':'bom');
    if(crit)this.retorno(`Golpe crítico: ${dano} de dano. A postura quebrada deixa o inimigo aberto.`,'bom');
    this.ganharPostura({perfeito:9,bom:6,ok:3}[grau]+(n.acorde?6:0));
    this.ferirInimigo(dano);if(!this.acabou)this.checarEnergia(n);
    if(n.tec&&!this.acabou)this.abrirTec(n,ev);
  },
  erroEntrada(n,ev,r){
    this.combo=0;
    if(ev.src==='clique'){if(ev.kind==='note')this.braco.anel(ev.s,ev.f,false);Amostras.tocar('erro',Som.ctx.currentTime,.3);}
    if(n.acorde){
      if(ev.kind==='shape'){const muda=r.errs.filter(s=>ACORDES[n.acorde].frets[6-s]===-1);
        let txt=`Ainda não é ${n.acorde}. Confira ${r.errs.length>1?'as cordas '+r.errs.join(', '):'a corda '+r.errs[0]}.`;
        if(muda.length)txt+=` No ${n.acorde}, ${muda.length>1?'as cordas '+muda.join(' e ')+' não soam':'a corda '+muda[0]+' não soa'}: marque X à esquerda da pestana.`;
        r.errs.forEach(s=>{const f=ev.frets[6-s];this.braco.anel(s,f<0?0:f,false);});this.retorno(txt,'mau');}
      else{const dc=textoCordas(n.acorde,r.cordas);
        this.retorno((r.melhor&&r.melhor!==n.acorde?`Soou mais como ${r.melhor}.`:'Não deu para ouvir o acorde inteiro.')+(dc?` Repare: ${dc}.`:' Confira os dedos e toque todas as cordas com firmeza.'),'mau');}}
    else if(n.livre)this.retorno(r.repetida?'Varie: toque uma nota diferente da anterior.':`${nCompleta(ev.midi)} está fora da pentatônica.`,'mau');
    else this.retorno(ev.src==='clique'?`Essa foi ${nCompleta(ev.midi)}: corda ${ev.s}, ${casaTxt(ev.f)}. A pedida é corda ${n.s}, ${casaTxt(n.f)}.`:`Ouvi ${nCompleta(ev.midi)}. A pedida é ${nCompleta(n.midi)}.`,'mau');
  },
  errou(n){
    n.res='errou';this.combo=0;this.hist=[];
    const k=(this.fase2?1.35:1)*(this.possuido(n.t)?.5:1);
    const dano=Math.max(2,Math.round(Math.max(3,this.onda.dano*.55)*k));
    this.estiloPerder(100);this.checarEnergia(n);
    // o Passo Fantasma guarda uma esquiva: o erro ainda quebra o combo, mas não tira vida
    if(this.esquivas>0){this.esquivas=0;Arena.esquiva();Arena.julgar('Errou, mas esquivou','#9ff6ff');}
    else{this.hp=Math.max(0,this.hp-dano);this.danoLevado+=dano;this.ganharIra(dano);Arena.golpeVilao(dano);Arena.julgar('Errou','#f0a59f');}
    if(!Mic.on)Amostras.tocar('erro',Som.ctx.currentTime,.35);
    if(n.chave){registrar(n.chave,false);Memoria.observar(n.chave,false);}
    if(this.hp<=0)this.fimLuta(false,'Você caiu');
  },
  encerrarMusica(seg){
    Musica.ativo=false;Musica.fila=[];if(Musica._ag)Ticker.remove(Musica._ag);
    if(Musica.bus){const g=Musica.bus.gain,c=Som.ctx.currentTime;g.cancelScheduledValues(c);g.setValueAtTime(g.value,c);g.linearRampToValueAtTime(0,c+seg);}
  },
  fimLuta(venceu,titulo){
    if(this.acabou)return;this.acabou=true;this.ativo=false;this.encerrarMusica(1.4);this.tecPend=null;
    this.intacto=venceu&&!this.danoLevado;if(this.intacto)this.xpGanho+=10;
    Amostras.tocar('prato',Som.ctx.currentTime,.55,Som.mestre);Arena.nocaute(venceu?'inimigo':'heroi');
    if(venceu)Arena.faixa(titulo,`Estilo ${RANKS[this.rankMax].l}: ${RANKS[this.rankMax].nome}`,'#e9a13b',1800);else{Arena.morte();Sfx.tocar('morte',.5);}
    Arena.tFase.setText('');this.furiaAte=0;this.atualizarBotoes(true);
    if(venceu)Som.vitoria();else Som.derrota();
    this.braco.marcas([]);$('#b-visual').innerHTML='';
    this.later(()=>venceu?this.lutaVencida():this.lutaPerdida(),2300);
  },
  // só conta as notas que chegaram a ser julgadas (depois do nocaute sobram notas sem tocar)
  precisaoLuta(){const n=this.notas.filter(x=>x.res).length;return n?this.pontos/n:1;},
  lutaVencida(){
    const p=this.precisaoLuta();this.precisoes[this.ondaI]=p;this.xpGanho+=20;this.ritmo=1;
    if(this.cap.arena)this.hp=Math.min(this.hpMax,this.hp+20);
    this.placarCap+=this.placar;salvar();
    this.retorno(`Luta vencida com ${Math.round(p*100)}% de precisão, estilo ${RANKS[this.rankMax].l} e ${fmt(this.placar)} pontos.${this.especiais?` Golpes especiais: ${this.especiais}.`:''}${this.intacto?' Sem levar nenhum golpe: mais 10 de experiência.':''}`,'bom');
    this.proximaLuta();
  },
  lutaPerdida(){
    const o=this.onda,nome=o.nome||INIMIGOS[o.inimigo].nome;
    // o que mais derrubou você nesta luta vira sugestão de treino
    const fracas=[...new Set(this.notas.filter(x=>x.res==='errou'&&x.chave).map(x=>x.chave))].slice(0,3);
    const txtEcos=fracas.length?`<p style="color:var(--osso-2)">Orfeia anotou o que mais escapou: ${fracas.map(rotuloItem).join(', ')}. Isso entra no seu próximo treino do dia.</p>`:'';
    if(this.cap.arena){
      const salas=this.ondaI,rec=salas>Save.recordeArena;if(rec)Save.recordeArena=salas;ganharXp(this.xpGanho);salvar();
      modal({titulo:'A cripta venceu desta vez',corpo:`<p>Você atravessou ${salas} ${salas===1?'sala':'salas'}${rec?', seu novo recorde':`. Seu recorde é ${Save.recordeArena}`}.</p><p>Experiência ganha: ${this.xpGanho}.</p>${txtEcos}<p style="color:var(--osso-2)">Os inimigos da cripta insistem nas notas e acordes em que você mais erra. Veja o seu domínio no Grimório.</p>`,
        botoes:[{rotulo:'Entrar de novo',primario:true,fn:()=>comecarCombate(capArena())},{rotulo:'Abrir o Grimório',fn:abrirGrimorio},{rotulo:'Voltar ao mapa',fn:irMapa}]});
      return;}
    const xp=Math.floor(this.xpGanho/2);ganharXp(xp);this.xpGanho=0;salvar();
    modal({titulo:'Continuar?',corpo:`<p>${nome} venceu esta luta, com ${Math.round(this.precisaoLuta()*100)}% de precisão da sua parte. Cada tentativa treina seus dedos: você ganhou ${xp} de experiência mesmo assim.</p>${txtEcos}<p style="color:var(--osso-2)">Se as notas passam rápido demais, peça uma revanche mais devagar ou ligue a Dica (tecla H): o nome de cada nota aparece na tablatura e no braço.</p>`,
      botoes:[{rotulo:'Lutar de novo',primario:true,fn:()=>{this.ondaI--;this.proximaLuta();}},{rotulo:'Lutar mais devagar',fn:()=>{this.ritmo=Math.max(.6,this.ritmo*.85);this.ondaI--;this.proximaLuta();}},{rotulo:'Fazer o treino do dia',fn:()=>Licao.iniciarTreino()},{rotulo:'Voltar ao mapa',fn:irMapa}]});
  },
  vencerCapitulo(){
    this.ativo=false;this.acabou=true;this.musica=null;Musica.parar();
    const ps=this.precisoes.filter(x=>x!=null),prec=ps.length?ps.reduce((a,b)=>a+b,0)/ps.length:1;
    let est=prec>=.9?3:prec>=.7?2:1;if(this.usouDica)est=Math.min(2,est);
    const id=this.cap.id,antes=Save.feitos[id]?.estrelas||0,nAntes=nivel();
    this.xpGanho+=50;ganharXp(this.xpGanho);Save.feitos[id]={estrelas:Math.max(antes,est)};salvar();
    const subiu=nivel()>nAntes,i=CAPS.indexOf(this.cap),prox=CAPS[i+1],final=!prox,R=RANKS[this.rankCap];
    let corpo=`<p>${estrelasHtml(est)}</p><p>Precisão média: ${Math.round(prec*100)}%. Maior sequência: ${this.maxCombo} golpes seguidos.</p><p>Melhor estilo: <span style="color:${R.css}">${R.l}, ${R.nome}</span>. Pontos no capítulo: ${fmt(this.placarCap)}.</p><p>Experiência ganha: ${this.xpGanho}.</p>`;
    if(subiu)corpo+=`<p style="color:var(--brasa-2)">Você subiu para o nível ${nivel()}. Sua vida máxima nas lutas agora é ${vigorMax()}.</p>`;
    if(est<3)corpo+=`<p style="color:var(--osso-2)">${this.usouDica&&prec>=.9?'Com a Dica ligada, o capítulo vale no máximo 2 estrelas.':'Para ganhar 3 estrelas, termine com pelo menos 90% de precisão, sem pedir dica.'}</p>`;
    const botoes=final?[{rotulo:'Ler o epílogo',primario:true,fn:epilogo},{rotulo:'Voltar ao mapa',fn:irMapa}]
      :[{rotulo:'Próxima lição',primario:true,fn:()=>Licao.iniciar(prox,0)},{rotulo:'Voltar ao mapa',fn:irMapa},{rotulo:'Lutar de novo',fn:()=>comecarCombate(this.cap)}];
    modal({titulo:final?'O Rei Silente caiu':'Vitória',corpo,botoes});
  },
  dica(){
    if(!this.ativo||this.dicaAtiva())return;
    this.dicaPedida=true;this.usouDica=true;this.combo=0;
    this.notas.forEach(n=>{if(!n.res)n.rotulo=null;});this.proxMostrada=undefined;
    this.retorno('Dica ligada até o fim desta luta: o nome das notas aparece na tablatura e no braço. Com dica, o capítulo vale no máximo 2 estrelas.','');
  },
  pausar(){
    if(this.pausado||telaAtual!=='batalha')return;
    if(this.ativo){this.pausado=true;this.tPausa=Som.agoraCtx();if(Som.ctx)Som.ctx.suspend();}
    this.menuPausa();
  },
  menuPausa(){
    const botoes=[{rotulo:'Continuar',primario:true,fn:()=>this.continuar()},{rotulo:'Lista de golpes',fn:()=>this.listaGolpes()},this.cap&&!this.cap.arena?{rotulo:'Rever a lição',fn:()=>abrirLicao(this.cap)}:null,{rotulo:'Voltar ao mapa',fn:irMapa}].filter(Boolean);
    modal({titulo:'Luta pausada',corpo:'<p>A música para junto com a luta. Respire, alongue os dedos e volte quando quiser.</p>',botoes});
  },
  listaGolpes(){
    modal({titulo:'Lista de golpes',corpo:htmlGolpes(this.cap),largo:true,botoes:[{rotulo:'Continuar a luta',primario:true,fn:()=>this.continuar()},{rotulo:'Voltar à pausa',fn:()=>this.menuPausa()}]});
  },
  continuar(){if(!this.pausado)return;const vai=()=>{this.pausado=false;};if(Som.ctx&&Som.ctx.state==='suspended')Som.ctx.resume().then(vai);else vai();},
  // só mexe no DOM quando o valor muda (roda a cada quadro)
  ouvido(){
    if(!Mic.on)return;const o=this._ouv||(this._ouv={});
    const w=Math.round(lim(Mic.nivel/(Mic.gate*8),0,1)*100)+'%';if(w!==o.w){o.w=w;$('#ouv-nivel').style.width=w;}
    const n=Mic.nota!=null?nCompleta(Mic.nota):'nenhuma';if(n!==o.n){o.n=n;$('#ouv-nota').textContent=n;}
    const a=Mic.ultimoAcorde,t=a&&performance.now()-a.em<2500?`Acorde parecido com: ${a.nome}`:'';if(t!==o.a){o.a=t;$('#ouv-acorde').textContent=t;}
  },
};
/* ---------- A Cripta Sem Fim: treino sem fim com o que já foi aprendido ---------- */
const INIM_ARENA=['carnical','espectro','sentinela','cultista','bruxa','gargula','lobo'];
const arenaLiberada=()=>!!Save.feitos.c1;
function capArena(){return {id:'arena',nome:'A Cripta Sem Fim',arena:true,slides:[],ondas:[]};}
function ondaArena(i){
  const F=Save.feitos,partes=[{tipo:'solta',cordas:[1,2,3,4,5,6],por:'misto'}],notas=P_AGUDAS.concat(P_GRAVES);
  if(F.c3)partes.push({tipo:'pos',pool:notas},{tipo:'pos',pool:notas});
  const ac=[];if(F.c5)ac.push('Em','Am');if(F.c6)ac.push('E','A','D');if(F.c7)ac.push('G','C');
  if(ac.length)partes.push({tipo:'acorde',pool:ac},{tipo:'acorde',pool:ac});
  if(F.c9)partes.push({tipo:'pos',pool:PENTA});
  const chefe=(i+1)%5===0;
  return {inimigo:chefe?'cavaleiro':INIM_ARENA[i%INIM_ARENA.length],nome:chefe?`Guardião da sala ${i+1}`:undefined,chefe,
    hits:3+Math.floor(i/2)+(chefe?3:0),tempo:Math.max(5,13-i*.4),tempoAcorde:Math.max(8,18-i*.5),dano:Math.min(25,6+i),dica:false,
    intro:chefe?`Sala ${i+1}: um guardião bloqueia a passagem.`:`Sala ${i+1} da cripta.`,gen:{tipo:'misto',partes}};
}
function comecarCombate(cap){
  if(Save.ajustes.entrada==='mic'&&!Mic.on)ativarMic(()=>Luta.iniciar(cap));else Luta.iniciar(cap);
}
function epilogo(){
  modal({titulo:'Epílogo',corpo:`<p>O primeiro acorde depois de séculos ecoa pelas ruínas de Vharos. Os sinos voltam a tocar.</p><p>Você começou do zero e agora sabe ler tablatura, tocar melodias, montar os sete acordes abertos mais usados, trocar acordes no tempo e improvisar na pentatônica.</p><p>Os próximos passos: o acorde F com pestana, novos ritmos de batida, os outros desenhos da pentatônica e, principalmente, tocar as músicas de que você gosta.</p>`,botoes:[{rotulo:'Voltar ao mapa',primario:true,fn:irMapa}]});
}

