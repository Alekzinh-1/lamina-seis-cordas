/* =====================================================================
   Luta no ritmo
   Cada luta é uma música gerada na hora: contagem, e depois ciclos de
   2 compassos do inimigo (ele toca a frase e ataca) e 2 compassos seus
   (você responde com as mesmas notas, no tempo). Arquitetura inspirada em
   jogos de ritmo como Friday Night Funkin' (só a ideia; nada do material deles).
   ===================================================================== */
function notaOk(alvo,ev,estrito){
  if(ev.src==='clique')return estrito?(ev.s===alvo.s&&ev.f===alvo.f):ev.midi===alvo.midi;
  const d=ev.midi-alvo.midi;return d===0||(Save.ajustes.oitava&&Math.abs(d)===12);
}
function acordeOk(nome,ev){
  const alvo=ACORDES[nome].frets;
  if(ev.kind==='shape'){const errs=[];for(let i=0;i<6;i++)if(ev.frets[i]!==alvo[i])errs.push(6-i);return {ok:!errs.length,errs};}
  if(ev.kind==='chord'){const rs=ev.res,best=rs[0],t=rs.find(r=>r.nome===nome);
    const cordas=ev.espec?analisarCordas(nome,ev.espec,ev.hz):null;
    let ok=!!t&&t.frac>=.5&&t.score>=best.score*.9;
    // resgate: o cromagrama ficou em dúvida, mas todas as cordas do desenho apareceram e nenhuma abafada soou
    if(!ok&&cordas&&t&&t.frac>=.4&&!cordas.faltando.length&&!cordas.sobrando.length)ok=true;
    return {ok,melhor:best?best.nome:null,cordas};}
  return {ok:false};
}
// Comentário sobre a limpeza do acorde, corda por corda (só com microfone)
function textoCordas(nome,c){
  if(!c)return '';const p=[];
  if(c.faltando.length)p.push(c.faltando.length>1?`as cordas ${c.faltando.join(', ')} quase não soaram`:`a corda ${c.faltando[0]} quase não soou`);
  if(c.sobrando.length)p.push(c.sobrando.length>1?`as cordas ${c.sobrando.join(' e ')} soaram, mas no ${nome} elas ficam abafadas`:`a corda ${c.sobrando[0]} soou, mas no ${nome} ela fica abafada`);
  return p.join('; ');
}

const BPM_CAP={c1:72,c2:78,c3:68,c4:72,c5:64,c6:66,c7:70,c8:64,c9:76};
const kG=(midis,t)=>`g:${t}:${midis.join(',')}`;
const midisForma=fr=>fr.map((f,i)=>f>=0?SOLTA[6-i]+f:null).filter(x=>x!=null);
const midisAcorde=n=>midisForma(ACORDES[n].frets);
const danoBase=n=>n.acorde?16:n.livre?7:DANO_CORDA[n.s];
const acordesNaLista=g=>g.tipo==='seq'&&typeof g.lista[0].passos[0]==='string';

// Uma frase de 2 compassos. b = tempo dentro da frase (0 a 7).
function fraseCiclo(g,onda,E){
  switch(g.tipo){
    case 'solta':case 'pos':{
      const tempos=onda.tempo>=14?[0,2,4,6]:onda.tempo>=8?[0,1,2,4,5,6]:[0,1,2,3,4,5,6];
      const lista=g.tipo==='solta'?g.cordas.map(s=>[s,0]):g.pool;
      return {kind:'nota',itens:tempos.map(b=>{const [s,f]=sorteiaPeso(lista,p=>chaveNota(p[0],p[1]),E.ult);E.ult=chaveNota(s,f);
        // sem dica, as cordas soltas chegam com etiqueta (nome ou número) no meio da tablatura
        const por=g.tipo==='solta'&&!onda.dica?(g.por==='misto'?sorteia(['numero','nome']):g.por):null;
        return {b,s,f,midi:SOLTA[s]+f,chave:chaveNota(s,f),rotulo:por?(por==='nome'?NOME_CORDA[s]:`corda ${s}`):null};})};}
    case 'acorde':{const a=sorteiaPeso(g.pool,chaveAcorde,E.ult),b=sorteiaPeso(g.pool,chaveAcorde,chaveAcorde(a));E.ult=chaveAcorde(b);
      return {kind:'acorde',itens:[[0,a],[4,b]].map(([t,n])=>({b:t,acorde:n,chave:chaveAcorde(n)}))};}
    case 'ritmo':case 'seq':{
      if(g.tipo==='ritmo'||acordesNaLista(g)){
        if(!E.fila||!E.fila.length){const it=g.tipo==='ritmo'?{passos:sorteia(g.lista)}:sorteia(g.lista);E.fila=[...it.passos];E.nome=it.nome||null;}
        const a=E.fila.shift(),b=E.fila.length?E.fila.shift():a;
        // ritmo: duas batidas por compasso (tempos 1 e 3); progressões: um acorde por compasso
        const tempos=g.tipo==='ritmo'?[[0,a],[2,a],[4,b],[6,b]]:[[0,a],[4,b]];
        return {kind:'acorde',nome:E.nome,itens:tempos.map(([t,n])=>({b:t,acorde:n,chave:chaveAcorde(n)}))};}
      // melodia: pedaços de até 8 notas, uma por tempo (ou uma a cada 2 tempos, se forem poucas)
      if(!E.fila||!E.fila.length){const it=sorteia(g.lista);E.fila=it.passos.map(p=>[...p]);E.nome=it.nome;}
      const ped=E.fila.splice(0,Math.ceil(E.fila.length/Math.ceil(E.fila.length/8)));
      return {kind:'nota',nome:E.nome,itens:ped.map(([s,f],i)=>({b:ped.length<=4?i*2:i,s,f,midi:SOLTA[s]+f,chave:chaveNota(s,f)}))};}
    case 'escala':
      return {kind:'livre',pos:g.posicoes,itens:[0,1,2,3,4,5,6,7].map(b=>({b,livre:true,pcs:g.pcs})),
        chamada:[0,1,2,3,4,5,6,7].map(b=>{const [s,f]=sorteia(g.posicoes);return {b,s,f,midi:SOLTA[s]+f};})};
    case 'misto':return fraseCiclo(sorteia(g.partes),onda,E);
  }
}
// Harmonia: o acorde de cada um dos 2 compassos da frase
function acordesDaFrase(fr,tom,c){
  return [0,1].map(j=>{
    if(fr.kind==='acorde'){const it=fr.itens.find(x=>x.b>=j*4&&x.b<j*4+4);return (it||fr.itens[0]).acorde;}
    if(fr.kind==='livre')return tom.prog[(2*c+j)%tom.prog.length];
    const ns=fr.itens.filter(x=>x.b>=j*4&&x.b<j*4+4).map(x=>({midi:x.midi,forte:x.b%4===0}));
    return ns.length?Teoria.harmonizar(ns,tom):tom.prog[(2*c+j)%tom.prog.length];});
}
// Bateria, baixo e guitarra base de um compasso. I = intensidade (1 a 3), j = compasso dentro do ciclo.
function arranjo(add,p0,nome,I,j,mic){
  const r=Teoria.ler(nome)||{raiz:9},b=28+pc(r.raiz-4),g0=40+pc(r.raiz-4);
  add(p0,'bumbo',.9);add(p0+8,'bumbo',.8);if(I>=2)add(p0+10,'bumbo',.55);if(I>=3)add(p0+6,'bumbo',.45);
  add(p0+4,'caixa',.6);add(p0+12,'caixa',.65);if(I>=3&&j%2)add(p0+15,'caixa',.3);
  if(j===0||(j===2&&I>=2))add(p0,'prato',.32);
  for(let s=0;s<16;s+=(I>=3?1:2))add(p0+s,'chimbal',s%4===0?.3:s%2===0?.2:.11);
  for(let s=0;s<16;s+=(I>=2?2:4))add(p0+s,'b:'+(s===12&&I>=2?b+7:b),s%4===0?.55:.38);
  if(!mic){const k=kG([g0,g0+7,g0+12],'base');if(I===1){add(p0,k,.2);add(p0+8,k,.15);}else for(let s=0;s<16;s+=2)add(p0+s,k,s%4===0?.2:.11);}
}
// Microfone sem fones: a banda toca mais enxuta (sem guitarra base) para o jogo não ouvir a própria música.
const ecoNoMic=()=>Mic.on&&!Save.ajustes.fones;
function compor(onda,cap,indice,ritmo=1){
  const g=onda.gen,mic=ecoNoMic(),E={},S=16;
  const nCic=lim(Math.round(onda.hits/3)+2,3,6);
  const frases=[];for(let c=0;c<nCic;c++)frases.push(fraseCiclo(g,onda,E));
  const temAcorde=frases.some(f=>f.kind==='acorde');
  let bpm=g.bpm||(cap.arena?72+Math.min(20,indice*2):BPM_CAP[cap.id]||70);
  if(temAcorde&&!Mic.on)bpm=Math.round(bpm*.85);           // pela tela, tempo para montar os desenhos
  if(ritmo!==1)bpm=Math.max(44,Math.round(bpm*ritmo));     // revanche mais devagar
  const pcsMat=[];frases.forEach(f=>(f.chamada||f.itens).forEach(x=>{if(x.midi!=null)pcsMat.push(pc(x.midi));else if(x.acorde)pcsMat.push(...Teoria.ler(x.acorde).pcs);}));
  const tom=Teoria.escolherTom(pcsMat);
  const ev=[],notas=[],notasIni=[],chaves=new Set();
  const add=(p,k,vol,cb,tec)=>{ev.push({p,k,vol,cb,tec});if(k)chaves.add(k);};
  // sinais de técnica nas frases do jogador (o inimigo toca a mesma frase com a mesma técnica, para você ouvir antes)
  marcarTecnicas(frases,tecnicasDe(cap));
  // golpes vermelhos do inimigo: a partir do capítulo 2 (na cripta, da sala 3), só param se você aparar
  const chefe=ehChefe(cap,onda,indice),ci=CAPS.indexOf(cap),nVerm=cap.arena?(indice>=2?(chefe?2:1):0):ci>=1?(chefe?2:1):0;
  for(let b=0;b<4;b++)add(b*4,'chimbal',b?.5:.8);
  add(0,null,0,{tipo:'faixa',t:`Luta ${indice+1}`,sub:onda.nome||INIMIGOS[onda.inimigo].nome});
  add(S,null,0,{tipo:'faixa',t:'Lute!',dur:500});
  frases.forEach((fr,c)=>{
    const B=1+c*4,I=mic?Math.min(2,1+(c>0)):c===0?1:c<nCic-1?2:3,ac=acordesDaFrase(fr,tom,c);
    fr.acordes=ac;
    add(B*S,null,0,{tipo:'fase',quem:'inimigo',c});add((B+2)*S,null,0,{tipo:'fase',quem:'jogador',c});
    [ac[0],ac[1],ac[0],ac[1]].forEach((nome,j)=>arranjo(add,(B+j)*S,nome,I,j,mic));
    const fonte=fr.chamada||fr.itens,verm=new Set(c>0?embaralhar(fonte.map((_,i)=>i).filter(i=>!fonte[i].tec)).slice(0,nVerm):[]);
    fonte.forEach((x,i)=>{const n={b:x.b,s:x.s,f:x.f,midi:x.midi,acorde:x.acorde,p:B*S+x.b*4,tec:fr.chamada?null:x.tec,de:x.de,forte:verm.has(i),c};notasIni.push(n);
      add(n.p,kG(x.acorde?midisAcorde(x.acorde):[x.midi],'vilao'),(x.acorde?.42:.5)*(n.forte?1.15:1),{tipo:'ini',n},n.tec||(n.forte?'acento':null));});
    fr.itens.forEach(x=>{notas.push({...x,p:(B+2)*S+x.b*4,c});
      if(!Mic.on&&!x.livre)chaves.add(kG(x.acorde?midisAcorde(x.acorde):[x.midi],'heroi'));});
    if(!Mic.on&&fr.pos)fr.pos.forEach(([s,f])=>chaves.add(kG([SOLTA[s]+f],'heroi')));
  });
  const fimP=(1+nCic*4)*S,rt=Teoria.ler(tom.prog[0]);
  add(fimP,'prato',.5);add(fimP,'bumbo',.9);add(fimP,'b:'+(28+pc(rt.raiz-4)),.6);
  if(!mic)add(fimP,kG([40+pc(rt.raiz-4),47+pc(rt.raiz-4),52+pc(rt.raiz-4)],'base'),.3);
  add(fimP+8,null,0,{tipo:'fim'});
  for(let b=0;b*4<fimP;b++)add(b*4,null,0,{tipo:'batida',n:b});
  ev.sort((a,b)=>a.p-b.p);
  return {bpm,eventos:ev,notas,notasIni,tom,nCic,fimP,frases,chaves,volume:mic?.7:1};
}
function prepararAmostras(chaves){
  const ps=[Amostras.bateria()];
  for(const k of chaves){if(k.startsWith('b:'))ps.push(Amostras.baixo(+k.slice(2)));
    else if(k.startsWith('g:')){const [,t,m]=k.split(':');ps.push(Amostras.guitarra(m.split(',').map(Number),t));}}
  return Promise.all(ps);
}
function soar(midis,timbre,t,vol=.6,tec){
  if(!midis.length||!Som.ctx)return null;const k=kG(midis,timbre);
  if(Amostras.prontas.has(k))return Amostras.tocar(k,t,vol,undefined,tec);Amostras.guitarra(midis,timbre).then(()=>Amostras.tocar(k,t,vol,undefined,tec));return null;
}

