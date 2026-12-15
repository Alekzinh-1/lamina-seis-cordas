/* =====================================================================
   Lições curtas, no espírito dos apps de idioma: uma trilha de três lições
   por capítulo, cinco corações, resposta na hora e a questão errada de volta
   no fim. Cada erro é um golpe da sombra no herói; cada acerto, um golpe seu.
   ===================================================================== */
// Perguntas escritas à mão. A primeira opção é a certa; a ordem é sorteada na hora.
const QUIZ={
  'q:c1a':{cap:'c1',rot:'o nome das casas',p:'Como se chama o espaço entre dois trastes?',ops:['Casa','Pestana','Ponte','Tarraxa']},
  'q:c1b':{cap:'c1',rot:'qual corda é a 1',p:'Qual é a corda mais fina?',ops:['A corda 1','A corda 6','A corda 3']},
  'q:c1c':{cap:'c1',rot:'para que servem as tarraxas',p:'Para que servem as tarraxas?',ops:['Para afinar as cordas','Para apoiar a mão','Para abafar o som']},
  'q:c1d':{cap:'c1',rot:'o que é corda solta',p:'O que é tocar uma corda solta?',ops:['Tocar sem apertar nenhuma casa','Tocar a corda mais fina','Tocar com a corda frouxa']},
  'q:c1e':{cap:'c1',rot:'as notas das cordas soltas',p:'Da corda 6 para a 1, as cordas soltas são…',ops:['Mi, Lá, Ré, Sol, Si, Mi','Mi, Si, Sol, Ré, Lá, Mi','Dó, Ré, Mi, Fá, Sol, Lá']},
  'q:c1f':{cap:'c1',rot:'o treino nos primeiros dias',p:'Os dedos doem nos primeiros dias. O que fazer?',ops:['Treinar em sessões curtas: a pele endurece','Parar de tocar de vez','Apertar as cordas com mais força']},
  // sinais de técnica da tablatura (cada um vira um golpe especial na luta)
  'q:c1g':{cap:'c1',rot:'o sinal de acento (>)',p:'Na tablatura, o que pede o sinal > em cima de uma nota?',ops:['Tocar essa nota mais forte que as outras','Tocar a nota mais rápido','Pular a nota']},
  'q:c2e':{cap:'c2',rot:'o abafado (PM)',p:'O sinal PM pede a nota abafada. Como se faz?',ops:['Encostando a lateral da mão nas cordas, perto da ponte','Apertando a casa com mais força','Tocando com o polegar bem perto da boca do violão']},
  'q:c3f':{cap:'c3',rot:'o deslize (/)',p:'Na tablatura, "3/5" quer dizer…',ops:['Tocar a casa 3 e deslizar o dedo até a casa 5, sem soltar','Tocar a casa 3 e depois a 5, com dois ataques','Tocar as casas 3 e 5 ao mesmo tempo']},
  'q:c4e':{cap:'c4',rot:'o vibrato (~)',p:'O que pede o sinal ~ depois de uma nota?',ops:['Vibrato: balançar o dedo para a nota ondular','Tocar a nota bem baixinho','Repetir a nota várias vezes']},
  'q:c9d':{cap:'c9',rot:'a puxada (b)',p:'O que acontece com a nota quando você puxa a corda (bend)?',ops:['Ela sobe, fica mais aguda','Ela desce, fica mais grave','Ela para de soar']},
  'q:c2a':{cap:'c2',rot:'o "e" minúsculo da tablatura',p:'Por que a corda 1 aparece como "e" minúsculo na tablatura?',ops:['Para não confundir com a corda 6, que também é E','Porque é a corda mais grave','Porque ela está desafinada']},
  'q:c2b':{cap:'c2',rot:'como palhetar uma corda',p:'Como palhetar uma corda só?',ops:['Com um movimento curto, do pulso','Com o braço todo, num movimento largo','Raspando todas as cordas']},
  'q:c2c':{cap:'c2',rot:'como abafar as outras cordas',p:'Outras cordas soaram junto. O que fazer?',ops:['Encostar de leve a lateral da mão nelas','Tocar mais forte','Trocar a palheta']},
  'q:c2d':{cap:'c2',rot:'o sustenido',p:'O que quer dizer ♯ (sustenido)?',ops:['A nota meio tom acima','A nota meio tom abaixo','A mesma nota, uma oitava acima']},
  'q:c3a':{cap:'c3',rot:'onde apertar a corda',p:'Onde apertar a corda para a nota sair limpa?',ops:['Logo atrás do traste','Em cima do traste','No meio da casa, longe do traste']},
  'q:c3b':{cap:'c3',rot:'o zero na tablatura',p:'Na tablatura, o número 0 quer dizer…',ops:['Corda solta','Não tocar a corda','Casa 10']},
  'q:c3c':{cap:'c3',rot:'a linha da corda 6 na tablatura',p:'Qual linha da tablatura é a corda 6?',ops:['A de baixo','A de cima','A do meio']},
  'q:c3d':{cap:'c3',rot:'um dedo por casa',p:'Um dedo por casa: qual dedo aperta a casa 3?',ops:['O anelar, dedo 3','O indicador, dedo 1','O polegar']},
  'q:c3e':{cap:'c3',rot:'nota chiando',p:'A nota saiu chiando. O que ajustar primeiro?',ops:['Aproximar o dedo do traste e arquear a mão','Tocar mais rápido','Apertar também a corda vizinha']},
  'q:c4a':{cap:'c4',rot:'como aprender uma melodia',p:'Para aprender uma melodia nova, o melhor é…',ops:['Tocar devagar e acelerar com a repetição','Tocar rápido desde o começo','Pular as notas difíceis']},
  'q:c4b':{cap:'c4',rot:'o que o metrônomo mede',p:'O que o metrônomo mede?',ops:['Batidas por minuto','O volume','A afinação']},
  'q:c4c':{cap:'c4',rot:'preparar a próxima nota',p:'Enquanto uma nota soa, o que você já pode fazer?',ops:['Olhar a próxima nota e preparar o dedo','Abafar a corda','Tirar a mão do braço']},
  'q:c4d':{cap:'c4',rot:'o que é melodia',p:'Uma melodia é…',ops:['Uma fila de notas, uma depois da outra','Várias notas ao mesmo tempo','Um jeito de afinar']},
  'q:c5a':{cap:'c5',rot:'o que é um acorde',p:'O que é um acorde?',ops:['Várias notas soando ao mesmo tempo','Uma nota bem longa','Uma corda afinada']},
  'q:c5b':{cap:'c5',rot:'o "m" das cifras',p:'Na cifra Am, o que quer dizer o "m"?',ops:['Menor','Maior','Mudo']},
  'q:c5c':{cap:'c5',rot:'o X do diagrama',p:'No diagrama, um X acima da corda quer dizer…',ops:['Não tocar essa corda','Tocar a corda solta','Apertar com o dedo 10']},
  'q:c5d':{cap:'c5',rot:'onde fica a corda 6 no diagrama',p:'No diagrama de acorde, a corda 6 fica…',ops:['À esquerda','À direita','Em cima']},
  'q:c5e':{cap:'c5',rot:'corda abafada no acorde',p:'Uma corda do acorde saiu abafada. O que fazer?',ops:['Arquear a mão e usar a ponta dos dedos','Tocar só as outras cordas','Apertar com a palma da mão']},
  'q:c5f':{cap:'c5',rot:'onde começa o Am',p:'Em qual corda começa a palhetada do Am?',ops:['Na corda 5','Na corda 6','Na corda 1']},
  'q:c6a':{cap:'c6',rot:'o som do acorde maior',p:'Como soa um acorde maior, comparado ao menor?',ops:['Mais aberto e brilhante','Mais fechado e triste','Exatamente igual']},
  'q:c6b':{cap:'c6',rot:'de Em para E',p:'O que transforma Em em E?',ops:['O dedo 1 na casa 1 da corda 3','Tirar todos os dedos','Tocar só as cordas graves']},
  'q:c6c':{cap:'c6',rot:'as cordas do D',p:'No Ré maior (D), quais cordas soam?',ops:['As quatro mais finas, da 4 à 1','Todas as seis','Só as três mais grossas']},
  'q:c6d':{cap:'c6',rot:'como trocar de acorde',p:'O que ajuda na troca de acorde?',ops:['Achar o dedo que se move menos e usá-lo de guia','Tirar todos os dedos e recomeçar','Olhar para o outro lado']},
  'q:c7a':{cap:'c7',rot:'as cordas do G',p:'Quais cordas soam no Sol maior (G)?',ops:['As seis','Só as quatro mais finas','Da corda 5 à 1']},
  'q:prog':{cap:'c7',rot:'a sequência G, D, Em, C',p:'Qual é a ordem da sequência de quatro acordes que está em muitas músicas populares?',ops:['G, D, Em, C','C, Em, D, G','Em, G, C, D']},
  'q:c7b':{cap:'c7',rot:'onde começa o C',p:'Em qual corda começa o Dó maior (C)?',ops:['Na corda 5','Na corda 6','Na corda 3']},
  'q:c8a':{cap:'c8',rot:'o compasso de quatro',p:'Na maioria das músicas, o tempo é contado em grupos de…',ops:['Quatro','Três','Sete']},
  'q:c8b':{cap:'c8',rot:'quando o acorde muda',p:'Quando o acorde costuma mudar?',ops:['No tempo 1 do compasso','No tempo 4','Em qualquer tempo']},
  'q:c8c':{cap:'c8',rot:'não parar o ritmo',p:'Durante a música, o que é pior?',ops:['Parar o ritmo','Errar uma nota','Uma corda solta a mais no acorde']},
  'q:c8d':{cap:'c8',rot:'antecipar a troca',p:'Em qual tempo você já solta os dedos para o próximo acorde?',ops:['No tempo 4','No tempo 1','No tempo 2']},
  'q:c9a':{cap:'c9',rot:'quantas notas tem a pentatônica',p:'Quantas notas tem a pentatônica?',ops:['Cinco','Sete','Doze']},
  'q:penta':{cap:'c9',rot:'as notas da pentatônica',p:'Quais são as notas da pentatônica de Lá menor?',ops:['Lá, Dó, Ré, Mi, Sol','Lá, Si, Dó, Ré, Mi','Dó, Ré, Mi, Fá, Sol']},
  'q:c9b':{cap:'c9',rot:'onde terminar a frase',p:'Em qual nota terminar uma frase para ela soar resolvida?',ops:['Lá','Si','Fá']},
  'q:c9c':{cap:'c9',rot:'a casa do indicador na pentatônica',p:'No desenho da pentatônica, em qual casa fica o indicador?',ops:['Casa 5','Casa 1','Casa 12']},
  improviso:{rot:'improvisar na pentatônica'},
  'q:frase':{rot:'tocar frases lendo a tablatura'},
};
const ELOGIOS=['Isso!','Certo!','Golpe limpo!','Muito bem!','Exato!','A sombra sentiu essa.'];
const ACORDES_CAP={c5:['Em','Am'],c6:['E','A','D'],c7:['G','C'],c8:['Em','Am','E','A','D','G','C'],c9:['Em','Am','E','A','D','G','C']};
const FRAGMENTOS=[
  {nome:'Brilha, brilha, estrelinha (começo)',passos:ESTRELA1},{nome:'Brilha, brilha, estrelinha (fim)',passos:ESTRELA2},
  {nome:'Ode à Alegria (começo)',passos:ODE.slice(0,7)},{nome:'Ode à Alegria (meio)',passos:ODE.slice(7)},
  {nome:'A Marcha das Catacumbas',passos:MARCHA},{nome:'Subindo na corda 1',passos:[[1,0],[1,1],[1,3],[1,5]]},
  {nome:'Descendo nas cordas 2 e 3',passos:[[2,3],[2,1],[2,0],[3,2],[3,0]]},{nome:'Corda 2 e corda 1',passos:[[2,0],[2,1],[2,3],[1,0],[1,1]]},
];
const NOMES_LICAO=['Aprender','Praticar','Dominar'];
const capIdx=id=>CAPS.findIndex(c=>c.id===id);
const capPorId=id=>CAPS.find(c=>c.id===id)||CAPS[0];
function proxLicao(cap){const L=Save.licoes[cap.id]||[0,0,0];const i=L.findIndex(x=>!x);return i<0?3:i;}
function posicoesDe(cap,k){
  if(cap.id==='c3')return k===0?P_AGUDAS:P_AGUDAS.concat(P_GRAVES);
  if(cap.id==='c9')return PENTA;
  return Orfeia.posicoesConhecidas().filter(([,f])=>f<=5);
}
function acordesDe(cap,k){let a=ACORDES_CAP[cap.id]||['Em','Am'];if(k===2&&cap.id==='c6')a=a.concat('Em','Am');if(k===2&&cap.id==='c7')a=ACORDES_CAP.c8;return a;}
const rotuloCorda=s=>`Corda ${s}, ${NOME_CORDA[s]}`;
const naoRepete=(lista,chave)=>sorteiaFraco(lista,chave,Licao.ult);
// monta as opções e guarda qual é a certa
function escolha(base,certa,distr,n=3){const o=opcoesDe(certa,distr,n);return Object.assign({tipo:'escolha',instr:'Escolha a resposta.'},base,{opcoes:o.opcoes,certa:o.certa});}

/* ---------- geradores de exercício: recebem {cap, k (0 a 2), alvo} ---------- */
const GER={
  quiz({cap,alvo}){
    const ks=Object.keys(QUIZ).filter(k=>QUIZ[k].p&&QUIZ[k].cap===cap.id),k=alvo&&QUIZ[alvo]?alvo:naoRepete(ks.length?ks:['q:c1a'],x=>x);
    const q=QUIZ[k];return escolha({pergunta:q.p,chave:k,explica:''},q.ops[0],q.ops.slice(1),q.ops.length);
  },
  numeroCorda({alvo}){
    const s=alvo||naoRepete([1,2,3,4,5,6],x=>'c'+x);
    return escolha({pergunta:`Qual é o número da corda ${NOME_CORDA[s]}?`,chave:'c'+s,explica:`Da 6 para a 1: Mi grave, Lá, Ré, Sol, Si, Mi aguda.`},`Corda ${s}`,[1,2,3,4,5,6].map(x=>`Corda ${x}`),4);
  },
  nomeCorda({alvo}){
    const s=alvo||naoRepete([1,2,3,4,5,6],x=>'c'+x),certo=nPT(SOLTA[s]);
    return escolha({pergunta:`Que nota soa na corda ${s} solta?`,chave:'c'+s,explica:'Minha Lâmina Rasga Sombras Sem Medo, da corda 6 até a 1.'},certo,['Mi','Lá','Ré','Sol','Si','Dó','Fá'],4);
  },
  letraCorda({alvo}){
    const s=alvo||naoRepete([1,2,3,4,5,6],x=>'c'+x);
    return escolha({pergunta:`Qual letra marca a corda ${s} na tablatura?`,chave:'c'+s,explica:'Da corda 6 para a 1: E, A, D, G, B, e.'},LETRA_CORDA[s],['E','A','D','G','B','e','C','F'],4);
  },
  letraNota({alvo}){
    const p=alvo!=null?alvo:naoRepete([0,2,4,5,7,9,11],x=>'l'+x);
    return escolha({pergunta:`Qual é a letra da nota ${NOTA_PT[p]}?`,chave:'l'+p,explica:'Dó, Ré, Mi, Fá, Sol, Lá, Si são C, D, E, F, G, A, B.'},NOTA_EN[p],['C','D','E','F','G','A','B'],4);
  },
  tocarSolta({cap,k,alvo}){
    const s=alvo||naoRepete([1,2,3,4,5,6],x=>chaveNota(x,0)),porNome=cap.id!=='c1'||k===2;
    return {tipo:'nota',instr:'Toque no instrumento ou clique no braço.',pergunta:porNome?`Toque a corda ${NOME_CORDA[s]} solta.`:`Toque a corda ${s} solta.`,
      chave:chaveNota(s,0),alvo:[s,0],estrito:true,casas:5,marcas:cap.id==='c1'&&k===0?marcasSoltas:[]};
  },
  ouvirSolta({alvo}){
    const s=alvo||naoRepete([1,2,3,4,5,6],x=>'o'+x),outros=embaralhar([1,2,3,4,5,6].filter(x=>x!==s&&SOLTA[x]!==SOLTA[s])).slice(0,2);
    const o=opcoesDe(rotuloCorda(s),outros.map(rotuloCorda),3);
    return {tipo:'escolha',instr:'Escute e escolha.',pergunta:'Qual corda solta soou?',chave:'o'+s,opcoes:o.opcoes,certa:o.certa,
      ouvir:()=>Som.nota(SOLTA[s],0,.6),explica:`Era a ${rotuloCorda(s).toLowerCase()}.`};
  },
  graveAgudo(){
    const [a,b]=embaralhar([1,2,3,4,5,6]).slice(0,2),aguda=SOLTA[a]>SOLTA[b]?0:1;
    return {tipo:'escolha',instr:'Escute as duas notas.',pergunta:'Qual das duas soou mais aguda?',chave:'q:graveagudo',
      opcoes:[{txt:'A primeira'},{txt:'A segunda'}],certa:aguda,ouvir:()=>{Som.nota(SOLTA[a],0,.6);Som.nota(SOLTA[b],.8,.6);},
      explica:`A primeira foi a corda ${a}; a segunda, a corda ${b}. Quanto mais fina a corda, mais aguda a nota.`};
  },
  nomePos({cap,k,alvo}){
    const [s,f]=alvo||naoRepete(posicoesDe(cap,k),p=>chaveNota(p[0],p[1])),m=SOLTA[s]+f;
    return escolha({pergunta:'Que nota é esta?',chave:chaveNota(s,f),explica:`Corda ${s}, ${casaTxt(f)}: ${nCompleta(m)}.`,
      visual:area=>{const box=el('div',{class:'braco-box ex-visual'});area.appendChild(box);new Braco(box,{casas:5,interativo:false}).marcas([{s,f,txt:'?'}]);}},
      nPT(m),['Dó','Ré','Mi','Fá','Sol','Lá','Si'],4);
  },
  lerTab({cap,k,alvo}){
    const [s,f]=alvo||naoRepete(posicoesDe(cap,k),p=>chaveNota(p[0],p[1]));
    return {tipo:'nota',instr:'Leia a tablatura e toque.',pergunta:'Toque a nota da tablatura.',chave:chaveNota(s,f),alvo:[s,f],estrito:true,casas:Math.max(5,f+1),
      visual:area=>area.appendChild(el('div',{class:'ex-visual',style:'overflow-x:auto'},tabSvg([[s,f]])))};
  },
  acharNota({cap,k,alvo}){
    const lista=posicoesDe(cap,k).filter(([,f])=>f>0),[s,f]=alvo||naoRepete(lista.length?lista:P_AGUDAS,p=>chaveNota(p[0],p[1]));
    return {tipo:'nota',instr:'Toque no instrumento ou clique no braço.',pergunta:`Toque ${nPT(SOLTA[s]+f)} na corda ${s}.`,chave:chaveNota(s,f),alvo:[s,f],estrito:true,casas:Math.max(5,f+1)};
  },
  frase({cap,k}){
    const lista=cap.id==='c4'&&k===0?FRAGMENTOS.slice(0,3):FRAGMENTOS,fr=sorteia(lista);
    return {tipo:'frase',instr:'Leia a tablatura e toque nota por nota.',pergunta:fr.nome,chave:'q:frase',passos:fr.passos.map(p=>[...p])};
  },
  fraseOrfeia(){
    const pos=Orfeia.posicoesConhecidas().filter(([,f])=>f<=8),ns=Orfeia.frase(pos,5);
    if(ns.length<3)return GER.frase({cap:capPorId('c4'),k:1});
    return {tipo:'frase',instr:'Uma frase nova, composta agora com as notas que você já conhece.',pergunta:`Orfeia compôs esta frase em ${nomeTom(ns.tom)}. Toque-a.`,chave:'q:frase',passos:ns.map(x=>[x.s,x.f])};
  },
  ouvirFrase(){
    const fs=embaralhar(FRAGMENTOS).slice(0,3).map(f=>f.passos.slice(0,4));
    const ops=embaralhar([0,1,2]),certa=ops.indexOf(0);
    return {tipo:'escolha',instr:'Escute e escolha.',pergunta:'Qual tablatura soou?',chave:'q:ouvirfrase',classe:'tabs',
      opcoes:ops.map(i=>({svg:()=>tabSvg(fs[i])})),certa,ouvir:()=>tocarSequencia(fs[0],null,420),explica:'Repare se a frase sobe ou desce e em quais cordas ela fica.'};
  },
  diagNome({cap,k,alvo}){
    const pool=acordesDe(cap,k),n=alvo||naoRepete(pool,chaveAcorde);
    const distr=embaralhar(ACORDES_CAP.c8.filter(x=>x!==n)).sort((a,b)=>(pool.includes(b)?1:0)-(pool.includes(a)?1:0)).slice(0,2);
    const o=opcoesDe(`${n}, ${ACORDES[n].nome}`,distr.map(x=>`${x}, ${ACORDES[x].nome}`),3);
    return {tipo:'escolha',instr:'Olhe o diagrama.',pergunta:'Que acorde é este?',chave:chaveAcorde(n),opcoes:o.opcoes,certa:o.certa,
      visual:area=>{const d=diagramaAcorde(n,1.1);const t=d.querySelector('text.t');if(t)t.textContent='?';d.setAttribute('aria-label','Diagrama de um acorde sem o nome');area.appendChild(el('div',{class:'ex-visual'},d));},
      ouvir:()=>Som.acorde(ACORDES[n].frets),explica:`É o ${n}, ${ACORDES[n].nome}.`};
  },
  montarAcorde({cap,k,alvo}){
    const n=alvo||naoRepete(acordesDe(cap,k),chaveAcorde);
    return {tipo:'acorde',instr:k<2?'Monte o desenho e palhete.':'Só o nome, sem diagrama. Monte de memória.',pergunta:`Toque ${n}, ${ACORDES[n].nome}.`,chave:chaveAcorde(n),nome:n,diag:k<2};
  },
  maiorMenor(){
    const par=sorteia([['E','Em'],['A','Am'],['G','Em'],['C','Am'],['D','Em']]),n=sorteia(par),maior=!n.endsWith('m');
    return {tipo:'escolha',instr:'Escute o acorde.',pergunta:'Ele soou maior ou menor?',chave:'q:maiormenor',
      opcoes:[{txt:'Maior: aberto, brilhante'},{txt:'Menor: fechado, sombrio'}],certa:maior?0:1,ouvir:()=>Som.acorde(ACORDES[n].frets),
      explica:`Era ${n}, ${ACORDES[n].nome}.`};
  },
  ritmo({k}){return {tipo:'ritmo',instr:'Palhete junto com o metrônomo.',pergunta:'Uma palhetada em cada batida.',chave:'ritmo',bpm:[60,66,72][k||0],batidas:8};},
  notaPenta({k,alvo}){
    const [s,f]=alvo||naoRepete(PENTA,p=>chaveNota(p[0],p[1])),m=SOLTA[s]+f;
    return {tipo:'nota',instr:'Toque no desenho da pentatônica.',pergunta:`Toque ${nPT(m)} na corda ${s}.`,chave:chaveNota(s,f),alvo:[s,f],estrito:true,casas:9,
      marcas:PENTA.map(([a,b])=>({s:a,f:b,txt:k===0?nPT(SOLTA[a]+b):'',cls:pc(SOLTA[a]+b)===9?'raiz':''}))};
  },
  pentaSimNao(){
    const p=sorteia([0,2,4,5,7,9,11]),sim=[9,0,2,4,7].includes(p);
    return {tipo:'escolha',instr:'Pense no desenho da casa 5.',pergunta:`${NOTA_PT[p]} faz parte da pentatônica de Lá menor?`,chave:'q:penta',
      opcoes:[{txt:'Sim'},{txt:'Não'}],certa:sim?0:1,explica:'A pentatônica de Lá menor tem Lá, Dó, Ré, Mi e Sol.'};
  },
  improviso(){return {tipo:'improviso',instr:'Improvise: qualquer nota do desenho vale.',pergunta:'Toque 8 notas da pentatônica e termine em Lá.',chave:'improviso',n:8};},
};
// o que entra em cada lição de cada capítulo (lição 1 = aprender, 2 = praticar, 3 = dominar)
const POOLS={
  c1:[['tocarSolta','nomeCorda','numeroCorda','quiz'],['numeroCorda','nomeCorda','tocarSolta','graveAgudo','quiz','ouvirSolta'],['tocarSolta','ouvirSolta','graveAgudo','nomeCorda','quiz']],
  c2:[['letraNota','letraCorda','quiz','tocarSolta'],['letraNota','letraCorda','tocarSolta','nomeCorda','quiz','ouvirSolta'],['tocarSolta','letraCorda','letraNota','ouvirSolta','quiz']],
  c3:[['nomePos','lerTab','quiz'],['nomePos','lerTab','acharNota','quiz'],['acharNota','lerTab','nomePos','quiz']],
  c4:[['frase','quiz','lerTab'],['frase','ouvirFrase','quiz','fraseOrfeia'],['frase','fraseOrfeia','ouvirFrase']],
  c5:[['diagNome','montarAcorde','quiz'],['montarAcorde','diagNome','quiz'],['montarAcorde','diagNome','quiz']],
  c6:[['diagNome','montarAcorde','maiorMenor','quiz'],['montarAcorde','diagNome','maiorMenor','quiz'],['montarAcorde','maiorMenor','diagNome']],
  c7:[['diagNome','montarAcorde','quiz'],['montarAcorde','diagNome','quiz'],['montarAcorde','diagNome','quiz']],
  c8:[['ritmo','quiz'],['ritmo','montarAcorde','quiz'],['ritmo','montarAcorde']],
  c9:[['pentaSimNao','notaPenta','quiz'],['notaPenta','pentaSimNao','improviso','quiz'],['improviso','notaPenta','fraseOrfeia']],
};
function gerar(id,cap,k,alvo){const ex=GER[id]({cap,k,alvo});ex.ger=id;if(ex.chave)Licao.ult=ex.chave;return ex;}
function montarLicao(cap,k){
  const pool=POOLS[cap.id][k],out=[];Licao.ult=null;
  if(k===0){cap.slides.forEach((sl,i)=>{out.push({tipo:'cartao',slide:sl});if(i>0)out.push(gerar(pool[(i-1)%pool.length],cap,k));});return out;}
  const n=k===1?10:8,ord=[];while(ord.length<n)ord.push(...embaralhar(pool));
  ord.slice(0,n).forEach(id=>out.push(gerar(id,cap,k)));return out;
}
// Treino do dia: o que a memória de Orfeia diz que você está esquecendo
function exDaChave(k){
  if(k[0]==='n'){const [s,f]=k.slice(1).split('-').map(Number);if(!SOLTA[s])return null;
    if(f===0)return gerar('tocarSolta',CAPS[0],1,s);
    if(PENTA.some(p=>p[0]===s&&p[1]===f)&&f>3)return gerar('notaPenta',capPorId('c9'),1,[s,f]);
    return gerar(sorteia(['nomePos','acharNota','lerTab']),capPorId('c3'),1,[s,f]);}
  if(k[0]==='a'){const n=k.slice(1);if(!ACORDES[n])return null;const c=CAPS.find(c=>(ACORDES_CAP[c.id]||[]).includes(n))||capPorId('c5');return gerar(sorteia(['montarAcorde','diagNome']),c,1,n);}
  if(k[0]==='c'&&/^c\d$/.test(k))return gerar(sorteia(['nomeCorda','numeroCorda','letraCorda']),CAPS[0],1,+k.slice(1));
  if(k[0]==='o')return gerar('ouvirSolta',CAPS[0],1,+k.slice(1));
  if(k[0]==='l')return gerar('letraNota',capPorId('c2'),1,+k.slice(1));
  const esp={ritmo:['ritmo','c8'],improviso:['improviso','c9'],'q:graveagudo':['graveAgudo','c1'],'q:maiormenor':['maiorMenor','c6'],'q:ouvirfrase':['ouvirFrase','c4'],'q:frase':['fraseOrfeia','c4']};
  if(esp[k])return gerar(esp[k][0],capPorId(esp[k][1]),1);
  if(QUIZ[k]&&QUIZ[k].p)return gerar('quiz',capPorId(QUIZ[k].cap),1,k);
  return null;
}
function montarTreino(){
  const out=[],vistos=new Set();Licao.ult=null;
  for(const {k} of Memoria.fracos(14)){if(out.length>=8)break;const ex=exDaChave(k);if(ex&&!vistos.has(k)){vistos.add(k);out.push(ex);}}
  const abertos=CAPS.filter((c,i)=>capLiberado(i));
  while(out.length<8){const c=sorteia(abertos);out.push(gerar(sorteia(POOLS[c.id][Math.min(1,proxLicao(c))]),c,1));}
  return embaralhar(out);
}
// Aprender a sinfonia: dois compassos por vez
function montarMelodia(sf){
  const out=[];for(let c=0;c<8;c+=2){const ns=sf.compassos[c].notas.concat(sf.compassos[c+1].notas);
    if(ns.length)out.push({tipo:'frase',instr:'Leia a tablatura e toque nota por nota.',pergunta:`Compassos ${c+1} e ${c+2} da sinfonia.`,chave:'q:frase',passos:ns.map(x=>[x.s,x.f])});}
  return out;
}

/* ---------- a cena da lição: o herói contra a sombra do capítulo ---------- */
// Adaptador: o desenho dos lutadores usa os comandos do Phaser; aqui eles viram Canvas 2D
function grafCanvas(c){
  let ls={w:1,c:0,a:1},fs={c:0,a:1};const css=(k,a)=>`rgba(${(k>>16)&255},${(k>>8)&255},${k&255},${a})`;
  const pinta=()=>{c.fillStyle=css(fs.c,fs.a);c.fill();};
  return {lineStyle(w,k,a=1){ls={w,c:k,a};},fillStyle(k,a=1){fs={c:k,a};},
    lineBetween(x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=ls.w;c.strokeStyle=css(ls.c,ls.a);c.lineCap='round';c.stroke();},
    fillCircle(x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);pinta();},
    fillRect(x,y,w,h){c.fillStyle=css(fs.c,fs.a);c.fillRect(x,y,w,h);},
    fillTriangle(a,b,d,e,f,g){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineTo(f,g);c.closePath();pinta();},
    fillPoints(ps){c.beginPath();ps.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();pinta();},
    beginPath(){c.beginPath();},moveTo(x,y){c.moveTo(x,y);},lineTo(x,y){c.lineTo(x,y);},
    strokePath(){c.lineWidth=ls.w;c.strokeStyle=css(ls.c,ls.a);c.lineCap='round';c.stroke();}};
}
const CenaLicao={cv:null,c:null,g:null,heroi:null,sombra:null,vida:1,vis:1,flash:0,textos:[],laco:false,img:null,
  iniciar(inimigo,capId){
    this.cv=$('#x-cena');this.c=this.cv.getContext('2d');this.g=grafCanvas(this.c);const t=performance.now();
    this.heroi=new Lutador(HEROI,232,1);this.sombra=new Lutador(INIMIGOS[inimigo]||INIMIGOS.espectro,412,-1);
    this.heroi.fazer('guarda',t);this.vida=this.vis=1;this.flash=0;this.textos=[];this.img=null;
    const fundo=typeof FUNDOS_IA!=='undefined'&&FUNDOS_IA[capId];
    if(fundo){const im=new Image();im.onload=()=>{if(this.cv)this.img=im;};im.src=fundo;}
    if(!this.laco){this.laco=true;const f=()=>{if(telaAtual!=='exercicio'){this.laco=false;return;}requestAnimationFrame(f);this.quadro();};requestAnimationFrame(f);}
  },
  progresso(p){this.vida=lim(1-p,0,1);},
  golpeHeroi(tipo){const t=performance.now();this.heroi.fazer(tipo,t);
    setTimeout(()=>{this.sombra.fazer('dano',performance.now());this.faisca=performance.now();},(DUR_ANIM[tipo]||.25)*420);},
  golpeSombra(){this.sombra.fazer(sorteia(['soco','chute','medio']),performance.now());
    setTimeout(()=>{this.heroi.fazer('dano',performance.now());this.flash=1;this.textos.push({x:this.heroi.x,txt:'−1 ♥',t:performance.now()});
      const c=$('.ex-cena');if(c&&!poucoMov){c.classList.remove('treme');void c.offsetWidth;c.classList.add('treme');}},140);},
  vitoria(){const t=performance.now();this.vida=0;this.sombra.fazer('ko',t);this.heroi.fazer('vitoria',t);},
  ko(){const t=performance.now();this.heroi.fazer('ko',t);this.sombra.fazer('provoca',t);},
  quadro(){
    const c=this.c,W=640,H=150,agora=performance.now();if(!c)return;
    if(this.img){c.drawImage(this.img,0,82,640,150,0,0,W,H);c.fillStyle='rgba(18,14,22,.35)';c.fillRect(0,0,W,H);}
    else{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1a1520');gr.addColorStop(1,'#2a1f2e');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle='#211b26';c.fillRect(0,140,W,10);c.fillStyle='rgba(233,161,59,.25)';c.fillRect(0,140,W,1);}
    c.save();c.translate(0,140-CHAO);
    for(const F of [this.sombra,this.heroi])if(!bonecoCanvas(c,F,agora,.82))desenharLutador(this.g,F,agora,false);
    c.restore();
    if(this.faisca&&agora-this.faisca<260){const u=(agora-this.faisca)/260;c.strokeStyle=`rgba(255,207,122,${1-u})`;c.lineWidth=2;
      for(let i=0;i<7;i++){const a=i/7*TAU,r1=6+u*10,r2=12+u*22;c.beginPath();c.moveTo(this.sombra.x-6+Math.cos(a)*r1,82+Math.sin(a)*r1);c.lineTo(this.sombra.x-6+Math.cos(a)*r2,82+Math.sin(a)*r2);c.stroke();}}
    // a vida da sombra é o quanto falta da lição
    this.vis+=(this.vida-this.vis)*.12;
    c.fillStyle='rgba(13,10,16,.8)';c.fillRect(W-232,10,220,10);c.fillStyle='#a3302a';c.fillRect(W-230,12,216*this.vis,6);
    c.fillStyle='#e4d9c0';c.font=`12px ${SERIF}`;c.textAlign='right';c.fillText('Sombra da lição',W-14,36);
    if(this.flash>0){c.fillStyle=`rgba(224,87,77,${this.flash*.3})`;c.fillRect(0,0,W,H);this.flash=Math.max(0,this.flash-.05);}
    this.textos=this.textos.filter(t=>agora-t.t<1000);
    for(const t of this.textos){const u=(agora-t.t)/1000;c.globalAlpha=1-u;c.fillStyle='#ff8a7f';c.font=`bold 18px ${SERIF}`;c.textAlign='center';c.fillText(t.txt,t.x,48-u*26);c.globalAlpha=1;}
  },
};

/* ---------- tocador simples (sinfonias e respostas de Orfeia), agendado no relógio do áudio ---------- */
const Tocador={fn:null,
  tocar(ev,aoFim){
    this.parar();Som.init();if(!Som.ctx)return;const lista=ev.slice().sort((a,b)=>a.t-b.t),t0=Som.ctx.currentTime+.15;let i=0;
    const fim=lista.length?lista[lista.length-1].t:0;
    this.fn=()=>{const ag=Som.ctx.currentTime;
      while(i<lista.length&&t0+lista[i].t<ag+.25){const e=lista[i++],q=Math.max(0,t0+e.t-ag);
        if(e.midi!=null)Som.nota(e.midi,q,e.g??.5);if(e.cb)setTimeout(e.cb,q*1000);}
      if(i>=lista.length){this.parar();if(aoFim)setTimeout(aoFim,Math.max(0,(t0+fim-ag)*1000)+300);}};
    Ticker.add(this.fn);
  },
  parar(){if(this.fn){Ticker.remove(this.fn);this.fn=null;}},
};
function eventosNotas(ns,bpm=84){const col=60/bpm/2;let t=0;return ns.map(x=>{const e={t,midi:x.midi<52?x.midi+12:x.midi,g:.55};t+=(x.dur||2)*col;return e;});}

/* ---------- controle da lição ---------- */
const Licao={modo:null,cap:null,k:0,fila:[],ex:null,vidas:5,max:5,passos:1,feitos:0,acertos:0,erros:0,xp:0,estado:'',braco:null,sel:null,aoTocar:null,ult:null,offAtaque:null,
  ligar(){
    $('#x-sair').onclick=()=>this.sairPerguntar();
    $('#x-verificar').onclick=()=>this.botao();
    $('#x-pular').onclick=()=>this.pular();
  },
  iniciar(cap,k,antes){
    if(k==null)k=proxLicao(cap);if(k>2){comecarCombate(cap);return;}
    this.modo='licao';this.cap=cap;this.k=k;
    this.titulo=`Capítulo ${CAPS.indexOf(cap)+1}, lição ${k+1} de 3: ${NOMES_LICAO[k].toLowerCase()}`;
    let fila=montarLicao(cap,k);
    // ao tentar de novo, as questões que derrubaram você vêm primeiro e a lição mantém o tamanho
    if(antes&&antes.length){const nEx=fila.filter(e=>e.tipo!=='cartao').length;let c=antes.length;
      fila=antes.concat(fila.filter(e=>e.tipo==='cartao'||c++<nEx));}
    this.comecar(fila,cap.ondas[0].inimigo,cap.id);
  },
  iniciarTreino(){this.modo='treino';this.cap=null;this.k=0;this.titulo='Treino do dia';this.comecar(montarTreino(),'espectro','c1');},
  iniciarMelodia(sf){this.modo='melodia';this.cap=null;this.k=0;this.sf=sf;this.titulo=`Sinfonia de Orfeia em ${nomeTom(sf.tom)}`;this.comecar(montarMelodia(sf),'bruxa','c4');},
  comecar(fila,inimigo,capId){
    Som.init();fecharModal();this.fila=fila;this.passos=Math.max(1,fila.length);this.feitos=0;this.vidas=this.max;this.acertos=0;this.erros=0;this.xp=0;this.erradas=[];
    mostrar('exercicio');$('#x-titulo').textContent=this.titulo;this.desenharVidas();CenaLicao.iniciar(inimigo,capId);this.proximo();
  },
  limpar(){
    limpezas.forEach(f=>{try{f();}catch(e){}});limpezas=[];Relogio.parar();Tocador.parar();
    if(this.offAtaque){this.offAtaque();this.offAtaque=null;}this.aoTocar=null;this.braco=null;this.ritmo=null;
  },
  proximo(){
    this.limpar();if(!this.fila.length)return this.concluir();
    const ex=this.ex=this.fila.shift();this.estado='respondendo';this.sel=null;this.tolerados=0;this.tIni=performance.now();
    const area=$('#x-area');area.innerHTML='';$('#x-msg').textContent='';$('#x-rodape').className='ex-rodape';
    $('#x-tipo').textContent=ex.instr||'';$('#x-pergunta').textContent=ex.tipo==='cartao'?ex.slide.t:ex.pergunta;
    const bt=$('#x-verificar');bt.disabled=true;bt.textContent='Verificar';
    $('#x-pular').hidden=!['nota','frase','acorde','ritmo','improviso'].includes(ex.tipo);
    MONTA[ex.tipo](ex,area,this);window.scrollTo(0,0);
  },
  // erro de microfone é tolerado uma vez (ruído, nota vizinha soando); clique errado conta na hora, salvo nas frases
  tolera(ev){const lim=ev&&ev.src==='mic'?1:(this.ex.tolerancia||0);if(this.tolerados<lim){this.tolerados++;return true;}return false;},
  resultado(ok,msg,chave=this.ex.chave){
    if(this.estado!=='respondendo')return;this.estado='resultado';const ex=this.ex;
    if(chave){Memoria.observar(chave,ok);if(/^[na]/.test(chave))registrar(chave,ok,ok?performance.now()-this.tIni:0);}
    $('#x-rodape').className='ex-rodape '+(ok?'bom':'mau');
    const m=$('#x-msg');m.innerHTML='';m.appendChild(el('b',{},ok?sorteia(ELOGIOS)+' ':'Não foi dessa vez. '));if(msg)m.appendChild(document.createTextNode(msg));
    if(ok){this.acertos++;this.feitos++;this.xp+=ex.voltas?1:2;CenaLicao.golpeHeroi(ex.tipo==='acorde'?'especial':ex.tipo==='frase'?'pesado':sorteia(['leve','medio','soco']));Sfx.tocar('certo');}
    else{this.erros++;this.vidas--;this.desenharVidas(true);CenaLicao.golpeSombra();Sfx.tocar('golpe');setTimeout(()=>Sfx.tocar('coracao'),160);
      ex.voltas=(ex.voltas||0)+1;if(!this.erradas.includes(ex))this.erradas.push(ex);
      if(ex.voltas<=2)this.fila.push(ex);else this.feitos++;}
    CenaLicao.progresso(this.feitos/this.passos);
    this.limparEntrada();
    const bt=$('#x-verificar');bt.disabled=false;bt.textContent=this.vidas<=0?'Continuar':'Continuar';$('#x-pular').hidden=true;bt.focus({preventScroll:true});
  },
  limparEntrada(){this.aoTocar=null;Relogio.parar();if(this.offAtaque){this.offAtaque();this.offAtaque=null;}},
  escolher(i){
    if(this.estado!=='respondendo')return;this.sel=i;
    $$('#x-area .op').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));$('#x-verificar').disabled=false;
  },
  botao(){
    const ex=this.ex;if(!ex)return;
    if(this.estado==='resultado'){if(this.vidas<=0)return this.cair();return this.proximo();}
    if(ex.tipo==='cartao'){this.feitos++;CenaLicao.progresso(this.feitos/this.passos);return this.proximo();}
    if(ex.tipo==='escolha'&&this.sel!=null){
      const ok=this.sel===ex.certa;$$('#x-area .op').forEach((b,j)=>{b.disabled=true;if(j===ex.certa)b.classList.add('certa');else if(j===this.sel)b.classList.add('errada');});
      const certa=ex.opcoes[ex.certa].txt;
      this.resultado(ok,ok?(ex.bom||''):`${certa?'Resposta certa: '+certa+'. ':''}${ex.explica||''}`);
    }
  },
  pular(){if(this.estado!=='respondendo')return;this.feitos++;CenaLicao.progresso(this.feitos/this.passos);this.proximo();},
  sairPerguntar(){
    if(this.estado==='fim'){irMapa();return;}
    modal({titulo:'Sair da lição?',corpo:'<p>O que você acertou até aqui fica na memória de Orfeia, mas a lição só conta como concluída se você chegar ao fim.</p>',
      botoes:[{rotulo:'Continuar a lição',primario:true},{rotulo:'Sair',fn:()=>{this.limpar();this.estado='fim';this.modo==='melodia'?abrirFogueira():irMapa();}}]});
  },
  concluir(){
    this.limpar();this.estado='fim';this.ex=null;CenaLicao.vitoria();Sfx.tocar('concluiu');
    const xp=10+this.xp,metaAntes=xpHoje()>=Save.meta;ganharXp(xp);const novoDia=marcarOfensiva(),of=ofensivaViva();
    if(this.modo==='licao'){const L=Save.licoes[this.cap.id]||(Save.licoes[this.cap.id]=[0,0,0]);L[this.k]=1;salvar();}
    const tot=this.acertos+this.erros,prec=tot?Math.round(this.acertos/tot*100):100;
    let corpo=`<p>Você acertou ${this.acertos} de ${tot} ${tot===1?'resposta':'respostas'} (${prec}%) e ganhou ${xp} de experiência.</p>`;
    if(novoDia)corpo+=`<p style="color:var(--brasa-2)">Ofensiva: ${of} ${of===1?'dia seguido':'dias seguidos'} treinando.</p>`;
    if(!metaAntes&&xpHoje()>=Save.meta)corpo+=`<p style="color:var(--brasa-2)">Meta do dia cumprida: ${Save.meta} de experiência.</p>`;
    const fr=Memoria.fracos(1)[0];if(fr&&fr.p<.8)corpo+=`<p style="color:var(--osso-2)">Orfeia anotou: a chance de você lembrar ${rotuloItem(fr.k)} agora é de ${Math.round(fr.p*100)}%. Isso entra no próximo treino do dia.</p>`;
    let botoes;
    if(this.modo==='licao'){const cap=this.cap,k=this.k;
      botoes=k<2?[{rotulo:'Próxima lição',primario:true,fn:()=>this.iniciar(cap,k+1)},{rotulo:'Voltar ao mapa',fn:irMapa}]
        :[{rotulo:'Ir para a luta',primario:true,fn:()=>comecarCombate(cap)},{rotulo:'Voltar ao mapa',fn:irMapa}];
      if(k===2)corpo+=`<p>As três lições do capítulo estão feitas. Falta a luta: ela usa tudo o que você treinou aqui, no ritmo da música.</p>`;}
    else if(this.modo==='melodia')botoes=[{rotulo:'Voltar à fogueira',primario:true,fn:abrirFogueira},{rotulo:'Tocar de novo',fn:()=>this.iniciarMelodia(this.sf)}];
    else botoes=[{rotulo:'Voltar ao mapa',primario:true,fn:irMapa},{rotulo:'Treinar mais',fn:()=>this.iniciarTreino()}];
    setTimeout(()=>{if(telaAtual==='exercicio')modal({titulo:this.modo==='licao'?'Lição concluída':this.modo==='melodia'?'Sinfonia tocada':'Treino concluído',corpo,botoes});},950);
  },
  cair(){
    this.limpar();this.estado='fim';CenaLicao.ko();Sfx.tocar('golpe');
    const xp=Math.floor(this.xp/2);if(xp)ganharXp(xp);
    const refazer=this.modo==='licao'?()=>{
      // as questões que derrubaram você voltam primeiro, sem as marcas da tentativa anterior
      const errs=this.erradas.filter(e=>e.tipo!=='cartao').map(e=>{const n={...e};delete n.voltas;delete n.tolerancia;return n;});this.iniciar(this.cap,this.k,errs);}
      :this.modo==='melodia'?()=>this.iniciarMelodia(this.sf):()=>this.iniciarTreino();
    const corpo=`<p>Os cinco corações acabaram. Errar faz parte de aprender: cada erro mostrou a Orfeia o que você precisa treinar.</p><p>Você acertou ${this.acertos} ${this.acertos===1?'resposta':'respostas'}${xp?` e ganhou ${xp} de experiência`:''}. Ao tentar de novo, as questões que você errou vêm primeiro.</p>`;
    const botoes=[{rotulo:'Tentar de novo',primario:true,fn:refazer}];
    if(this.modo==='licao')botoes.push({rotulo:'Ler a teoria',fn:()=>abrirLicao(this.cap)});
    botoes.push({rotulo:'Voltar ao mapa',fn:irMapa});
    setTimeout(()=>modal({titulo:'A sombra venceu esta lição',corpo,botoes}),900);
  },
  desenharVidas(perdeu){
    const v=$('#x-vidas');v.innerHTML='';
    for(let i=0;i<this.max;i++){const s=el('span',{class:i<this.vidas?'':'perdida'},'♥');if(perdeu&&i===this.vidas)s.classList.add('cai');v.appendChild(s);}
    v.setAttribute('aria-label',`${this.vidas} de ${this.max} corações`);
  },
  tecla(e){
    if(e.key==='Escape'){this.sairPerguntar();return;}
    if(e.key==='Enter'){const b=$('#x-verificar');if(!b.disabled&&document.activeElement!==b){e.preventDefault();this.botao();}return;}
    const ex=this.ex;if(!ex||this.estado!=='respondendo')return;
    if(ex.tipo==='escolha'&&/^[1-9]$/.test(e.key)){const i=+e.key-1;if(i<ex.opcoes.length)this.escolher(i);return;}
    if(e.key===' '&&!e.repeat){
      if(ex.tipo==='acorde'&&this.braco){e.preventDefault();this.braco.palhetar();}
      else if(ex.tipo==='ritmo'){e.preventDefault();this.toqueRitmo(performance.now(),false);}
    }
  },
  entradaMic(ev){if(this.estado==='respondendo'&&this.aoTocar&&performance.now()-this.tIni>350)this.aoTocar(ev);},
  // ---- ritmo ----
  toqueRitmo(perf,mic){
    const R=this.ritmo;if(!R||!R.ativo)return;
    if(!mic)Som.nota(40,0,.35);
    R.toques.push(Som.agoraCtx(perf)-(mic?(Save.ajustes.latencia||0)/1000:0));
  },
  // ---- acorde ouvido pelo Basic Pitch ----
  async escutarAcorde(nome){
    if(this.ouvindo)return;const ex=this.ex,msg=$('#x-msg');this.ouvindo=true;
    try{
      msg.textContent='Preparando o ouvido de Orfeia…';await Ouvido.carregar();
      if(this.ex!==ex||this.estado!=='respondendo')return;
      msg.textContent='Toque o acorde agora, todas as cordas, e deixe soar. Orfeia escuta por 3 segundos…';
      const g=await Gravador.gravar(3);msg.textContent='Orfeia está ouvindo a gravação…';
      const notas=await Ouvido.transcrever(g.dados,g.sr,{minLen:4});
      if(this.ex!==ex||this.estado!=='respondendo')return;
      const r=compararAcorde(nome,notas);
      if(r.ok)this.resultado(true,r.texto);else msg.textContent=r.texto;
    }catch(e){console.warn(e);msg.textContent='O ouvido de Orfeia não carregou neste navegador. O microfone continua valendo do jeito normal: toque o acorde.';}
    finally{this.ouvindo=false;}
  },
};
function compararAcorde(nome,notas){
  const fr=ACORDES[nome].frets,ouv=notas.filter(n=>n.amp>=.15),tem=m=>ouv.some(n=>n.midi===m||Math.abs(n.midi-m)===12);
  const pcs=pcsAcorde(nome),falt=[],sobra=[];
  fr.forEach((f,i)=>{const s=6-i;if(f>=0){if(!tem(SOLTA[s]+f))falt.push(s);}else if(ouv.some(n=>n.midi===SOLTA[s]&&!pcs.includes(pc(n.midi))))sobra.push(s);});
  const nomes=[...new Set(ouv.map(n=>nPT(n.midi)))];
  if(!ouv.length)return {ok:false,texto:'Orfeia não ouviu nenhuma nota. Toque mais perto do microfone, com firmeza.'};
  if(!falt.length&&!sobra.length)return {ok:true,texto:`Orfeia ouviu as ${fr.filter(f=>f>=0).length} cordas do ${nome} soando limpas.`};
  const p=[`Orfeia ouviu ${nomes.join(', ')}.`];
  if(falt.length)p.push(falt.length>1?`As cordas ${falt.join(', ')} quase não soaram: confira se algum dedo encosta nelas.`:`A corda ${falt[0]} quase não soou: confira se algum dedo encosta nela.`);
  if(sobra.length)p.push(`${sobra.length>1?'As cordas '+sobra.join(' e ')+' soaram':'A corda '+sobra[0]+' soou'}, mas no ${nome} fica de fora.`);
  return {ok:false,texto:p.join(' ')};
}

/* ---------- montagem de cada tipo de exercício ---------- */
const MONTA={
  cartao(ex,area,L){
    const t=el('div',{class:'texto',html:ex.slide.b});area.appendChild(t);
    const w=ex.slide.w;
    if(w&&w.w==='afinador')area.appendChild(el('p',{class:'legenda'},'O afinador fica no mapa. Abra quando quiser afinar.'));
    else if(w){const W=el('div',{class:'widget'});area.appendChild(W);widget(W,w);}
    $('#x-tipo').textContent='Leia com calma.';const bt=$('#x-verificar');bt.disabled=false;bt.textContent='Continuar';
  },
  escolha(ex,area,L){
    if(ex.visual)ex.visual(area);
    if(ex.ouvir){const b=el('button',{class:'btn mini',onclick:()=>ex.ouvir()},'Ouvir de novo');area.appendChild(el('div',{class:'linha-botoes ex-ouvir'},b));setTimeout(()=>{if(L.ex===ex)ex.ouvir();},250);}
    const ops=el('div',{class:'ops'+(ex.classe?' '+ex.classe:''),role:'group','aria-label':'Opções'});
    ex.opcoes.forEach((o,i)=>{const b=el('button',{class:'op','aria-pressed':'false',onclick:()=>L.escolher(i)},el('kbd',{},String(i+1)));
      if(o.svg)b.appendChild(o.svg());else b.appendChild(el('span',{},o.txt));ops.appendChild(b);});
    area.appendChild(ops);
  },
  nota(ex,area,L){
    if(ex.visual)ex.visual(area);
    const box=el('div',{class:'braco-box'});area.appendChild(box);
    const b=L.braco=new Braco(box,{casas:ex.casas||12});b.marcas(ex.marcas||[]);
    area.appendChild(el('p',{class:'legenda'},Mic.on?'Toque no seu instrumento ou clique no braço.':'Clique no braço para tocar.'));
    const [s,f]=ex.alvo,alvo={s,f,midi:SOLTA[s]+f};
    L.aoTocar=ev=>{if(ev.kind!=='note')return;
      const ok=ev.src==='clique'?(ex.estrito?ev.s===s&&ev.f===f:ev.midi===alvo.midi):notaOk(alvo,ev,false);
      if(ok){b.anel(s,f,true);L.resultado(true,`${nCompleta(alvo.midi)}: corda ${s}, ${casaTxt(f)}.`);return;}
      if(ev.src==='clique')b.anel(ev.s,ev.f,false);
      if(L.tolera(ev)){$('#x-msg').textContent=`Ouvi ${nPT(ev.midi)}. Tente de novo.`;return;}
      b.marcas([{s,f,txt:nPT(alvo.midi)}]);
      L.resultado(false,`Você tocou ${nPT(ev.midi)}${ev.src==='clique'?` (corda ${ev.s}, ${casaTxt(ev.f)})`:''}. O certo era ${nCompleta(alvo.midi)}, na corda ${s}, ${casaTxt(f)}: está marcado no braço.`);
    };
    b.cb=ev=>{if(L.estado==='respondendo'&&L.aoTocar)L.aoTocar(ev);};
  },
  frase(ex,area,L){
    ex.tolerancia=1;let i=0;const n=ex.passos.length;
    const tab=el('div',{class:'ex-visual',style:'overflow-x:auto'});area.appendChild(tab);
    const des=()=>{tab.innerHTML='';tab.appendChild(tabSvg(ex.passos,i));};des();
    area.appendChild(el('div',{class:'linha-botoes ex-ouvir'},el('button',{class:'btn mini',onclick:()=>tocarSequencia(ex.passos,j=>{if(j>=0&&L.braco){const [s,f]=ex.passos[j];L.braco.vibrar(s);}},460)},'Ouvir a frase')));
    const box=el('div',{class:'braco-box'});area.appendChild(box);
    const casas=Math.max(5,...ex.passos.map(p=>p[1]+1)),b=L.braco=new Braco(box,{casas});
    area.appendChild(el('p',{class:'legenda'},Mic.on?'Toque nota por nota no seu instrumento, ou clique no braço.':'Clique no braço, nota por nota.'));
    L.aoTocar=ev=>{if(ev.kind!=='note')return;const [s,f]=ex.passos[i],alvo={s,f,midi:SOLTA[s]+f};
      const ok=ev.src==='clique'?ev.s===s&&ev.f===f:notaOk(alvo,ev,false);
      if(ok){b.anel(s,f,true);i++;des();
        if(i>=n){ex.passos.forEach(([a,c])=>Memoria.observar(chaveNota(a,c),true));L.resultado(true,`Frase completa: ${n} notas.`);}
        else $('#x-msg').textContent=`${i} de ${n} notas.`;return;}
      if(ev.src==='clique')b.anel(ev.s,ev.f,false);
      if(L.tolera(ev)){$('#x-msg').textContent=`Essa foi ${nPT(ev.midi)}. A nota ${i+1} é ${nPT(alvo.midi)}, na corda ${s}, ${casaTxt(f)}.`;return;}
      Memoria.observar(chaveNota(s,f),false);registrar(chaveNota(s,f),false);b.marcas([{s,f,txt:nPT(alvo.midi)}]);
      L.resultado(false,`A nota ${i+1} era ${nCompleta(alvo.midi)}, na corda ${s}, ${casaTxt(f)}. Ela está marcada no braço.`);
    };
    b.cb=ev=>{if(L.estado==='respondendo'&&L.aoTocar)L.aoTocar(ev);};
  },
  acorde(ex,area,L){
    const nome=ex.nome;
    if(ex.diag)area.appendChild(el('div',{class:'cartas ex-visual'},el('div',{class:'carta'},diagramaAcorde(nome),el('span',{class:'nome'},ACORDES[nome].nome))));
    const box=el('div',{class:'braco-box'});area.appendChild(box);
    const b=L.braco=new Braco(box,{casas:5,modo:'forma'});b.soltar();
    const ctr=el('div',{class:'linha-botoes',style:'margin-top:.6rem'},el('button',{class:'btn primario',onclick:()=>b.palhetar()},'Palhetar (Espaço)'),el('button',{class:'btn',onclick:()=>b.soltar()},'Soltar os dedos'));
    if(Mic.on)ctr.appendChild(el('button',{class:'btn',onclick:()=>L.escutarAcorde(nome)},'Pedir para Orfeia escutar com atenção'));
    area.appendChild(ctr);
    area.appendChild(el('p',{class:'legenda'},Mic.on?'Toque o acorde no instrumento e deixe soar, ou monte o desenho clicando nas casas e palhete. Orfeia escuta corda por corda se você pedir.'
      :'Clique nas casas para posicionar os dedos. À esquerda da pestana você alterna entre corda solta (O) e abafada (X). Depois palhete.'));
    L.aoTocar=ev=>{if(ev.kind!=='shape'&&ev.kind!=='chord')return;const r=acordeOk(nome,ev);
      if(r.ok){L.resultado(true,`${nome}, ${ACORDES[nome].nome}.`);return;}
      if(ev.kind==='chord'&&L.tolera(ev)){$('#x-msg').textContent=`Soou parecido com ${r.melhor||'outro acorde'}. ${textoCordas(nome,r.cordas)} Tente de novo, com todas as cordas firmes.`;return;}
      const det=ev.kind==='shape'?(r.errs.length?`Confira ${r.errs.length>1?'as cordas '+r.errs.join(', '):'a corda '+r.errs[0]}.`:''):textoCordas(nome,r.cordas);
      b.modo('nota');b.marcas(marcasAcorde(nome));
      L.resultado(false,`O desenho do ${nome} ficou marcado no braço, com o número de cada dedo. ${det}`);
    };
    b.cb=ev=>{if(L.estado==='respondendo'&&L.aoTocar)L.aoTocar(ev);};
  },
  ritmo(ex,area,L){
    const conta=el('div',{class:'pontos preparo'},...[0,1,2,3].map(()=>el('i'))),bat=el('div',{class:'pontos batidas'},...Array.from({length:ex.batidas},()=>el('i')));
    area.append(el('p',{class:'legenda',style:'margin-top:0'},`${ex.bpm} batidas por minuto. Primeiro quatro tiques de contagem, depois ${ex.batidas} para tocar junto.${Mic.on?' Abafe as cordas e palhete como um tambor. De fones, o jogo não confunde o tique com o seu toque.':''}`),conta,bat);
    const ini=el('button',{class:'btn'},'Começar'),pal=el('button',{class:'btn primario'},Mic.on?'Ou clique aqui (Espaço)':'Palhetar (Espaço)');
    area.appendChild(el('div',{class:'linha-botoes',style:'margin-top:.8rem'},ini,pal));
    pal.addEventListener('pointerdown',e=>{e.preventDefault();L.toqueRitmo(performance.now(),false);});
    const h=ev=>L.toqueRitmo(ev.t,true);Bus.on('ataque',h);L.offAtaque=()=>{const l=Bus.h.ataque,j=l.indexOf(h);if(j>=0)l.splice(j,1);};
    const R=L.ritmo={ativo:false,toques:[]};
    ini.onclick=()=>{
      ini.disabled=true;Som.init();if(!Som.ctx)return;R.toques=[];R.ativo=true;const bpm=ex.bpm,T=60/bpm,t0=Som.ctx.currentTime+.3,tot=4+ex.batidas;
      $$('i',bat).forEach(x=>x.className='');
      Relogio.iniciar(bpm,n=>{const b=n%4;if(n<4)$$('i',conta).forEach((x,j)=>x.className=j<=b?'on'+(j===0?' um':''):'');
        else{$$('i',conta).forEach(x=>x.className='');$$('i',bat).forEach((x,j)=>x.classList.toggle('vez',j===n-4));}
        if(n===tot-1)setTimeout(()=>{if(L.ritmo!==R)return;R.ativo=false;
          const jan=Mic.on?.15:.13;let hits=0;const bs=$$('i',bat);
          for(let k=0;k<ex.batidas;k++){const tb=t0+(4+k)*T,perto=R.toques.some(t=>Math.abs(t-tb)<jan);bs[k].classList.remove('vez');bs[k].classList.add(perto?'acerto':'falha');if(perto)hits++;}
          const med=R.toques.length?R.toques.map(t=>{const k=Math.round((t-t0)/T);return (t-(t0+k*T))*1000;}).filter(d=>Math.abs(d)<250):[];
          const desvio=med.length?Math.round(med.reduce((a,b)=>a+b,0)/med.length):0;
          const dica=Math.abs(desvio)>40?(desvio>0?` Em média você tocou ${desvio} ms atrasado.`:` Em média você tocou ${-desvio} ms adiantado.`):'';
          const meta=Math.ceil(ex.batidas*.75);
          if(hits>=meta)L.resultado(true,`${hits} de ${ex.batidas} batidas no tempo.${dica}`);
          else if(L.tolera(null)){ini.disabled=false;ini.textContent='Tentar de novo';$('#x-msg').textContent=`${hits} de ${ex.batidas} no tempo. Precisa de ${meta}.${dica} Conte junto em voz alta e tente de novo.`;}
          else L.resultado(false,`${hits} de ${ex.batidas} batidas no tempo; precisava de ${meta}.${dica}`);
        },700);
      },{em:t0,limite:tot});
    };
    ex.tolerancia=1;
  },
  improviso(ex,area,L){
    const box=el('div',{class:'braco-box'});area.appendChild(box);
    const b=L.braco=new Braco(box,{casas:9});b.marcas(marcasPenta);
    const pts=el('div',{class:'pontos'},...Array.from({length:ex.n},()=>el('i')));area.appendChild(pts);
    area.appendChild(el('p',{class:'legenda'},'Qualquer nota marcada vale, em qualquer ordem. Só evite repetir a mesma nota seguida. As vermelhas são Lá.'));
    let n=0,ant=null;ex.tolerancia=1;
    L.aoTocar=ev=>{if(ev.kind!=='note')return;const p=pc(ev.midi);
      if(![9,0,2,4,7].includes(p)){if(ev.src==='clique')b.anel(ev.s,ev.f,false);
        if(L.tolera(ev)){$('#x-msg').textContent=`${nPT(ev.midi)} não é da pentatônica. Fique nas notas marcadas.`;return;}
        L.resultado(false,`${nPT(ev.midi)} ficou fora da pentatônica. As notas dela são Lá, Dó, Ré, Mi e Sol.`);return;}
      if(ev.midi===ant){$('#x-msg').textContent='Troque de nota: a mesma nota seguida não conta.';return;}
      ant=ev.midi;if(ev.src==='clique')b.anel(ev.s,ev.f,true);
      if(n<ex.n){n++;$$('i',pts).forEach((x,j)=>x.className=j<n?'on':'');}
      if(n>=ex.n){if(p===9)L.resultado(true,'Frase resolvida em Lá. Isso é improvisar.');else $('#x-msg').textContent='Agora termine num Lá para a frase soar resolvida.';}
      else $('#x-msg').textContent=`${n} de ${ex.n} notas.`;
    };
    b.cb=ev=>{if(L.estado==='respondendo'&&L.aoTocar)L.aoTocar(ev);};
  },
};

