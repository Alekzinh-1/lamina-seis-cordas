/* =====================================================================
   A fogueira de Orfeia: treino, escuta, composição e o que ela aprendeu
   ===================================================================== */
function duracaoTxt(d){
  if(d<1/24){const m=Math.max(1,Math.round(d*1440));return `${m} ${m===1?'minuto':'minutos'}`;}
  if(d<1){const h=Math.round(d*24);return `${h} ${h===1?'hora':'horas'}`;}
  const v=d<10?Math.round(d*10)/10:Math.round(d);return `${String(v).replace('.',',')} ${v===1?'dia':'dias'}`;
}
function abrirFogueira(){mostrar('fogueira');renderFogueira();}
function renderFogueira(){
  const R=$('#f-resumo');R.innerHTML='';
  R.appendChild(el('p',{style:'margin:0;font-size:1.15rem;max-width:34em'},'Orfeia, o espírito da Lâmina, descansa aqui. Ela escuta o que você toca, lembra o que você sabe e compõe com as notas que você já domina.'));
  const C=$('#f-conteudo');C.innerHTML='';
  const bloco=(t,txt)=>{const b=el('div',{class:'bloco'},el('h3',{},t));if(txt)b.appendChild(el('p',{},txt));C.appendChild(b);return b;};
  // 1. treino do dia
  const fr=Memoria.fracos(6),b1=bloco('Treino do dia',fr.length?'Os itens que Orfeia acha que você está mais perto de esquecer. A barra é a chance de você lembrar agora; ela cai com o tempo e sobe a cada acerto.':'Faça a primeira lição da trilha. Orfeia começa a anotar o que você sabe a partir das suas respostas.');
  if(fr.length){const g=el('div',{class:'lembra'});fr.forEach(({k,p})=>{const v=Math.round(p*100);
      g.append(el('span',{},rotuloItem(k)),el('span',{class:'barra'},el('i',{class:p<.5?'':p<.8?'medio':'firme',style:`width:${v}%`})),el('span',{class:'pct'},v+'%'));});b1.appendChild(g);}
  b1.appendChild(el('button',{class:'btn primario',onclick:()=>Licao.iniciarTreino()},'Começar o treino'));
  // 2. tocar para Orfeia
  const b2=bloco('Tocar para Orfeia','Toque uma frase curta, nota por nota, e Orfeia transcreve o que ouviu com o Basic Pitch, um modelo aberto de transcrição. Ela descobre o tom, guarda a sua frase para compor no seu estilo e responde com uma frase dela.');
  const arq=el('input',{type:'file',accept:'audio/*',hidden:''});arq.addEventListener('change',()=>{if(arq.files[0])escutarParaOrfeia(arq.files[0]);arq.value='';});
  b2.appendChild(el('div',{class:'linha-botoes'},el('button',{class:'btn primario',onclick:()=>escutarParaOrfeia('mic')},'Tocar por 10 segundos'),el('button',{class:'btn',onclick:()=>arq.click()},'Abrir um arquivo de áudio'),arq));
  b2.appendChild(el('div',{class:'escuta'},el('div',{class:'medidor',hidden:''},el('i',{id:'f-barra'})),el('div',{id:'f-escuta','aria-live':'polite'})));
  // 3. sinfonia
  const b3=bloco('Sinfonia de Orfeia','Oito compassos compostos agora, só com as notas que você já conhece: melodia, acordes e baixo. Ouça e depois aprenda a tocar a melodia, dois compassos por vez.');
  const sfBox=el('div');b3.appendChild(el('button',{class:'btn primario',onclick:()=>comporSinfonia(sfBox)},'Compor uma sinfonia'));b3.appendChild(sfBox);
  // 4. o que ela aprendeu
  const nF=(Save.orfeia.frases||[]).length,nT=Save.orfeia.treinos||0,b4=bloco('O que Orfeia aprendeu');
  b4.appendChild(el('p',{},`Frases suas que ela guardou para compor: ${nF}. Ajustes que ela fez na própria memória a partir das suas respostas: ${nT}.`));
  b4.appendChild(el('p',{},`Pelo que ela mediu até agora, algo que você acertou 3 vezes seguidas fica firme por cerca de ${duracaoTxt(Memoria.tipica(3))}; com 6 acertos, por ${duracaoTxt(Memoria.tipica(6))}. É por isso que o treino do dia muda a cada dia.`));
}
async function escutarParaOrfeia(fonte){
  const out=$('#f-escuta'),barra=$('#f-barra'),med=barra&&barra.parentNode;if(!out)return;
  const prog=p=>{if(med){med.hidden=false;barra.style.width=Math.round(p*100)+'%';}};
  try{
    let dados,sr;
    if(fonte==='mic'){
      if(!Mic.on){ativarMic(ok=>{if(ok)escutarParaOrfeia('mic');else out.textContent='Sem microfone, abra um arquivo de áudio com uma frase tocada.';});return;}
      out.textContent='Preparando o ouvido de Orfeia…';await Ouvido.carregar();
      out.textContent='Toque agora: uma frase curta, nota por nota. Orfeia escuta por 10 segundos.';
      const g=await Gravador.gravar(10,prog);dados=g.dados;sr=g.sr;
    }else{
      out.textContent='Lendo o arquivo…';Som.init();const buf=await Som.ctx.decodeAudioData(await fonte.arrayBuffer());sr=buf.sampleRate;
      const n=Math.min(buf.length,sr*20);dados=new Float32Array(n);
      for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)dados[i]+=d[i]/buf.numberOfChannels;}
      out.textContent='Preparando o ouvido de Orfeia…';await Ouvido.carregar();
    }
    out.textContent='Orfeia está transcrevendo o que ouviu…';prog(0);
    const notas=await Ouvido.transcrever(dados,sr,{progresso:prog});
    const info=Orfeia.entender(notas);
    if(!info||info.seq.length<3){out.textContent=`Orfeia ouviu ${notas.length} ${notas.length===1?'nota':'notas'}: pouco para entender uma frase. Toque pelo menos quatro notas, uma de cada vez, perto do microfone.`;return;}
    Orfeia.aprender(info);const resp=Orfeia.responder(info);
    out.innerHTML='';
    out.appendChild(el('p',{},`Orfeia ouviu ${info.linha.length} notas, em ${nomeTom(info.tom)}. Ela guardou a sua frase e respondeu com esta:`));
    const ch=el('div',{class:'notas-ouvidas','aria-label':'Notas que Orfeia ouviu'});info.linha.slice(0,24).forEach(x=>ch.appendChild(el('span',{},nPT(x.midi))));out.appendChild(ch);
    out.appendChild(el('div',{style:'overflow-x:auto'},tabSvg(resp.map(x=>[x.s,x.f]))));
    out.appendChild(el('div',{class:'linha-botoes',style:'margin-top:.6rem'},
      el('button',{class:'btn',onclick:()=>Tocador.tocar(info.linha.map((x,i)=>({t:x.t-info.linha[0].t,midi:x.midi,g:.5})))},'Ouvir o que você tocou'),
      el('button',{class:'btn primario',onclick:()=>Tocador.tocar(eventosNotas(resp))},'Ouvir a resposta de Orfeia')));
  }catch(e){console.warn(e);out.textContent='Não deu para ouvir: o ouvido de Orfeia não carregou neste navegador, ou o arquivo não é um áudio que ele consiga abrir.';}
  finally{if(med)med.hidden=true;}
}
function comporSinfonia(box){
  Tocador.parar();const sf=Orfeia.sinfonia();box.innerHTML='';
  box.appendChild(el('p',{style:'margin-top:1rem'},`Em ${nomeTom(sf.tom)}, ${sf.bpm} batidas por minuto. Acordes de cada compasso:`));
  const acs=el('div',{class:'acordes-sinf'});sf.compassos.forEach(c=>acs.appendChild(el('span',{},c.acorde)));box.appendChild(acs);
  const tab=el('div',{style:'overflow-x:auto'});const des=i=>{tab.innerHTML='';tab.appendChild(tabSvg(sf.notas.map(x=>[x.s,x.f]),i));};des(-1);box.appendChild(tab);
  const ouvir=el('button',{class:'btn'},'Ouvir');
  ouvir.onclick=()=>{if(Tocador.fn){Tocador.parar();ouvir.textContent='Ouvir';$$('span',acs).forEach(s=>s.className='');des(-1);return;}
    ouvir.textContent='Parar';let k=0;
    Tocador.tocar(Orfeia.eventosSinfonia(sf,c=>$$('span',acs).forEach((s,j)=>s.className=j===c?'atual':''),()=>des(k++)),()=>{ouvir.textContent='Ouvir';$$('span',acs).forEach(s=>s.className='');des(-1);});};
  box.appendChild(el('div',{class:'linha-botoes',style:'margin-top:.6rem'},ouvir,el('button',{class:'btn primario',onclick:()=>{Tocador.parar();Licao.iniciarMelodia(sf);}},'Aprender a tocar')));
}

function abrirGrimorio(){
  mostrar('grimorio');const G=$('#g-conteudo');G.innerHTML='';
  const bloco=(titulo,txt,liberado,monta)=>{const b=el('div',{class:'bloco'},el('h3',{},titulo));if(!liberado){b.appendChild(el('p',{},'Esta página se revela quando você chegar ao capítulo correspondente.'));G.appendChild(b);return;}if(txt)b.appendChild(el('p',{},txt));const w=el('div');b.appendChild(w);monta(w);G.appendChild(b);};
  const chaves=Object.keys(Save.dominio);
  bloco('Seu domínio','Cada círculo mostra quanto você acerta aquela nota, de 0 a 100. Vermelho pede treino, âmbar está chegando lá, verde está dominado. Os inimigos sorteiam mais o que está vermelho.',chaves.length>0,w=>{
    const nivelDom=d=>{const p=precisao(d);return p<.6?'dom0':p<.85?'dom1':'dom2';};
    const marcas=chaves.filter(k=>k[0]==='n').map(k=>{const [s,f]=k.slice(1).split('-').map(Number),d=Save.dominio[k];return {s,f,txt:String(Math.round(precisao(d)*100)),cls:nivelDom(d)};});
    if(marcas.length){const box=el('div',{class:'braco-box'});w.appendChild(box);new Braco(box,{interativo:false}).marcas(marcas);}
    const ac=chaves.filter(k=>k[0]==='a');
    if(ac.length){const lst=el('div',{class:'chips-dom'});ac.forEach(k=>{const d=Save.dominio[k];
      lst.appendChild(el('span',{class:'chip '+nivelDom(d)},el('b',{},k.slice(1)),` ${Math.round(precisao(d)*100)}${d.t?', '+(d.t/1000).toFixed(1).replace('.',',')+' s':''}`));});
      w.appendChild(el('p',{class:'legenda'},'Acordes: domínio de 0 a 100 e tempo médio para montar.'));w.appendChild(lst);}
  });
  if(!chaves.length)G.lastChild.querySelector('p').textContent='Esta página se preenche conforme você luta: cada nota e acorde pedidos pelos inimigos entram aqui.';
  bloco('As seis cordas soltas','Da corda 6 à 1: Mi, Lá, Ré, Sol, Si, Mi. Minha Lâmina Rasga Sombras Sem Medo.',true,w=>widget(w,{w:'braco',marcas:marcasSoltas}));
  bloco('Notas presas nas primeiras casas','Um dedo por casa. Aperte logo atrás do traste.',capLiberado(2),w=>widget(w,{w:'braco',marcas:marcasAgudas.concat(marcasGraves)}));
  bloco('Melodias','Toque em Ouvir e acompanhe na tablatura.',capLiberado(3),w=>{[['Brilha, brilha, estrelinha',ESTRELA1.concat(ESTRELA2)],['Ode à Alegria',ODE],['A Marcha das Catacumbas',MARCHA]].forEach(([n,notas])=>{w.appendChild(el('p',{style:'margin:1rem 0 .3rem;color:var(--osso)'},n));const x=el('div');w.appendChild(x);widget(x,{w:'tab',notas});});});
  const lib=[];if(capLiberado(4))lib.push('Em','Am');if(capLiberado(5))lib.push('E','A','D');if(capLiberado(6))lib.push('G','C');
  bloco('Acordes','Toque num diagrama para ver no braço e ouvir.',lib.length>0,w=>widget(w,{w:'acordes',nomes:lib}));
  bloco('Pentatônica de Lá menor','Casas 5 a 8. As notas em vermelho são Lá.',capLiberado(8),w=>widget(w,{w:'braco',marcas:marcasPenta,tocar:PENTA}));
  bloco('Poderes e recursos','O que você pode usar no meio da luta, além das notas.',true,w=>{
    const ul=el('ul');
    ul.appendChild(el('li',{},el('b',{},'Possessão (tecla E): '),'com metade da barra ou mais, dobra dano e pontos e corta pela metade o dano que você recebe. Barra cheia dura 16 tempos. Com microfone, dispara sozinha quando enche.'));
    ul.appendChild(el('li',{},el('b',{},'Frases de energia: '),'as notas que brilham em azul. Acerte todas de uma frase para ganhar um terço da possessão. Durante a possessão, cada frase completa estende o efeito por 4 tempos.'));
    ul.appendChild(el('li',{},el('b',{},'Multiplicador: '),'a cada 10 golpes seguidos sem errar, os pontos multiplicam, até 4 vezes. Na possessão, o multiplicador dobra.'));
    ul.appendChild(el('li',{},el('b',{},'Chefes: '),'na metade da vida, mudam de fase e passam a ferir mais. A barra deles tem uma marca nesse ponto.'));
    ul.appendChild(el('li',{},el('b',{},'Vidas nas lições: '),'cada lição começa com 5 corações. Cada erro é um golpe da sombra e custa um coração; a questão errada volta no fim da lição para você tentar de novo.'));
    w.appendChild(ul);
    w.appendChild(el('p',{class:'legenda'},'Letras de estilo, da mais baixa para a mais alta:'));
    const l2=el('ul');RANKS.forEach(R=>l2.appendChild(el('li',{},el('span',{style:`color:${R.css}`},R.l),`, ${R.nome}.`)));w.appendChild(l2);
  });
  bloco('Lista de golpes','Cada nota é um golpe e cada acorde é um especial. No tempo exato, o dano sobe um quarto; na possessão, dobra.',true,w=>{
    const ul=el('ul');
    ul.appendChild(el('li',{},el('b',{},'Cordas 6 e 5: '),`golpe pesado, ${DANO_CORDA[6]} de dano.`));
    ul.appendChild(el('li',{},el('b',{},'Cordas 4 e 3: '),`golpe médio, ${DANO_CORDA[4]} de dano.`));
    ul.appendChild(el('li',{},el('b',{},'Cordas 2 e 1: '),`golpe rápido, ${DANO_CORDA[2]} de dano.`));
    SEQUENCIAS.forEach(q=>ul.appendChild(el('li',{},el('b',{},q.nome+': '),q.desc+' Mais 10 de dano.')));
    ul.appendChild(el('li',{},el('b',{},'Aparar: '),'enquanto o inimigo toca, toque a mesma nota ou o mesmo acorde junto com ele, no tempo. O golpe dele é desviado e volta como dano. Com microfone, só vale de fones de ouvido (marque em Ajustes).'));
    w.appendChild(ul);
    const ac=Object.keys(ESPECIAIS).filter(n=>lib.includes(n));
    if(ac.length){const l2=el('ul');ac.forEach(n=>l2.appendChild(el('li',{},el('b',{},`${n}, ${ESPECIAIS[n]}: `),'onda de som com 16 de dano.')));
      w.appendChild(el('p',{class:'legenda'},'Especiais dos acordes que você já aprendeu:'));w.appendChild(l2);}
  });
  bloco('Golpes especiais pela técnica','',true,w=>{w.innerHTML=htmlGolpes(capArena());});
}
function abrirAjustes(){
  const volta=telaAtual;mostrar('ajustes');$('#a-voltar').onclick=()=>{if(volta==='mapa')irMapa();else mostrar('titulo');};
  $$('input[name=entrada]').forEach(r=>r.checked=r.value===Save.ajustes.entrada);
  $('#a-oitava').checked=Save.ajustes.oitava;$('#a-fones').checked=!!Save.ajustes.fones;$('#a-vol').value=Save.ajustes.vol;atualizarBotoesMic();
  textoLatencia();
  let q=0;const f=()=>{if(telaAtual!=='ajustes')return;requestAnimationFrame(f);$('#a-nivel').style.width=Mic.on?lim(Mic.nivel/(Mic.gate*8),0,1)*100+'%':'0';$('#a-nota').textContent=Mic.on&&Mic.nota!=null?nCompleta(Mic.nota):'nenhuma';
    if(Mic.on&&++q%30===0)$('#a-custo').textContent=Mic.modo==='worklet'?'A análise do áudio roda junto com o próprio som, fora da tela, e marca cada toque com precisão de cerca de 3 ms.'
      :`Análise do áudio: ${Mic.custo.toFixed(2).replace('.',',')} ms por quadro de tela.`;};requestAnimationFrame(f);
}
function textoLatencia(){const v=Save.ajustes.latencia;$('#a-latencia-txt').textContent=v?`Atraso medido: ${Math.round(v)} ms.`:'Ainda não medido.';}
// Teste de atraso: 4 tiques de contagem e 8 para tocar junto. A mediana das diferenças vira o atraso.
function medirLatencia(){
  if(!Mic.on){ativarMic(ok=>ok&&medirLatencia());return;}
  const bpm=80,total=12,difs=[];let tempos=[];
  const corpo=el('div',{},el('p',{},'Abafe as cordas com a mão esquerda e palhete junto com cada tique, como um tambor. Os quatro primeiros são só contagem.'),el('div',{class:'pontos',id:'lat-pts'},el('i'),el('i'),el('i'),el('i')),el('p',{id:'lat-txt',style:'color:var(--osso-2)'},'Prepare-se…'));
  modal({titulo:'Medindo o atraso',corpo,botoes:[{rotulo:'Cancelar',fn:()=>{Relogio.parar();off();}}]});
  const off=(()=>{const h=ev=>tempos.push(Som.agoraCtx(ev.t));Bus.on('ataque',h);return ()=>{const l=Bus.h.ataque;l.splice(l.indexOf(h),1);};})();
  const ini=Som.ctx.currentTime+.2;
  Relogio.iniciar(bpm,n=>{const b=n%4,pts=$('#lat-pts');if(pts){pts.classList.toggle('preparo',n<4);$$('i',pts).forEach((x,j)=>x.className=j===b?'on'+(b===0?' um':''):'');}
    const t=$('#lat-txt');if(t)t.textContent=n<4?`Contagem: ${n+1}`:`Toque junto: ${n-3} de 8`;
    if(n===total-1)setTimeout(()=>{Relogio.parar();off();
      for(const te of tempos){const k=Math.round((te-ini)*bpm/60);if(k<4||k>=total)continue;const d=(te-(ini+k*60/bpm))*1000;if(d>-150&&d<450)difs.push(d);}
      if(difs.length<4){modal({titulo:'Não deu para medir',corpo:`<p>O jogo ouviu ${difs.length} de 8 toques. Toque mais forte, perto do microfone, e tente de novo.</p>`,botoes:[{rotulo:'Tentar de novo',primario:true,fn:medirLatencia},{rotulo:'Fechar'}]});return;}
      difs.sort((a,b)=>a-b);const med=lim(difs[difs.length>>1],0,400);Save.ajustes.latencia=med;Save.ajustes.latMedidaCom=Mic.modo;salvar();textoLatencia();
      modal({titulo:'Atraso medido',corpo:`<p>O jogo ouve seus toques ${Math.round(med)} ms depois de você tocar. Esse tempo agora é descontado nas lutas.</p>`,botoes:[{rotulo:'Ok',primario:true}]});},700);
  },{em:ini,limite:total});
}

