/* =====================================================================
   Navegação de telas e modal
   ===================================================================== */
let telaAtual='titulo',telaAnterior='titulo';
function mostrar(id){
  limpezas.forEach(f=>{try{f();}catch(e){}});limpezas=[];Relogio.parar();
  if(id!==telaAtual)telaAnterior=telaAtual;
  $$('.screen').forEach(s=>s.classList.toggle('ativa',s.id===id));telaAtual=id;
  if(id!=='batalha')Luta.sair();
  window.scrollTo(0,0);
}
function modal({titulo,corpo,botoes=[]}){
  $('#modal-titulo').textContent=titulo;const c=$('#modal-corpo');c.innerHTML='';
  if(typeof corpo==='string')c.innerHTML=corpo;else if(corpo)c.appendChild(corpo);
  const bx=$('#modal-botoes');bx.innerHTML='';
  botoes.forEach(b=>bx.appendChild(el('button',{class:'btn'+(b.primario?' primario':''),onclick:()=>{fecharModal();b.fn&&b.fn();}},b.rotulo)));
  $('#modal').hidden=false;const p=bx.querySelector('button');if(p)p.focus();
}
function fecharModal(){$('#modal').hidden=true;}
const capLiberado=i=>i===0||!!Save.feitos[CAPS[i-1].id];

/* ---------- mapa ---------- */
function irMapa(){mostrar('mapa');renderMapa();}
// renderMapa fica junto da trilha de lições, mais abaixo

let licaoAt={cap:null,p:0};
function abrirLicao(cap,p=0){licaoAt={cap,p};mostrar('licao');renderLicao();}
function renderLicao(){
  limpezas.forEach(f=>{try{f();}catch(e){}});limpezas=[];
  const {cap,p}=licaoAt,sl=cap.slides[p],n=cap.slides.length,i=CAPS.indexOf(cap);
  $('#l-cap').textContent=`Capítulo ${i+1}: ${cap.nome}`;
  $('#l-titulo').textContent=sl.t;$('#l-corpo').innerHTML=sl.b;
  const W=$('#l-widget');W.innerHTML='';W.hidden=!sl.w;if(sl.w)widget(W,sl.w);
  $('#l-pag').textContent=`Página ${p+1} de ${n}`;$('#l-voltar').disabled=p===0;
  $('#l-avancar').textContent=p===n-1?'Voltar à trilha':'Continuar';
  window.scrollTo(0,0);
}
function tocarSequencia(passos,aoPasso,ms=480){
  const ids=passos.map((p,i)=>setTimeout(()=>{Som.nota(SOLTA[p[0]]+p[1]);aoPasso&&aoPasso(i);},i*ms));
  ids.push(setTimeout(()=>aoPasso&&aoPasso(-1),passos.length*ms+200));
  const cancelar=()=>ids.forEach(clearTimeout);limpezas.push(cancelar);return cancelar;
}
function widget(W,w){
  switch(w.w){
    case 'anatomia':W.appendChild(anatomiaSvg());break;
    case 'braco':{const box=el('div',{class:'braco-box'}),leg=el('p',{class:'legenda'},'Toque nas cordas do braço para ouvir.');W.append(box,leg);
      const b=new Braco(box,{casas:w.casas||12});b.marcas(w.marcas||[]);
      b.cb=ev=>{leg.textContent=`Você tocou ${nCompleta(ev.midi)}: corda ${ev.s} (${NOME_CORDA[ev.s]}), ${casaTxt(ev.f)}.`;};
      if(w.tocar){const bt=el('button',{class:'btn',onclick:()=>{tocarSequencia(w.tocar,i=>{if(i>=0){const [s,f]=w.tocar[i];b.vibrar(s);b.anel(s,f,true);}},420);}},'Ouvir o desenho');W.appendChild(el('div',{class:'linha-botoes',style:'margin-top:.6rem'},bt));}
      break;}
    case 'tab':{const box=el('div',{style:'overflow-x:auto'});const des=c=>{box.innerHTML='';box.appendChild(tabSvg(w.notas,c));};des(-1);
      const bt=el('button',{class:'btn',onclick:()=>tocarSequencia(w.notas,i=>des(i))},'Ouvir');
      W.append(box,el('div',{class:'linha-botoes',style:'margin-top:.6rem'},bt));break;}
    case 'acordes':{const row=el('div',{class:'cartas'}),box=el('div',{class:'braco-box',style:'margin-top:1rem'}),leg=el('p',{class:'legenda'});
      const b=new Braco(box,{interativo:true});b.cb=ev=>{leg.textContent=`Você tocou ${nCompleta(ev.midi)}: corda ${ev.s}, ${casaTxt(ev.f)}.`;};
      const ver=n=>{b.marcas(marcasAcorde(n));Som.acorde(ACORDES[n].frets);ACORDES[n].frets.forEach((f,i)=>{if(f>=0)b.vibrar(6-i);});leg.textContent=`${n}, ${ACORDES[n].nome}. O número em cada círculo é o dedo.`;};
      w.nomes.forEach(n=>{const card=el('button',{class:'carta btn',onclick:()=>ver(n),'aria-label':`Ver e ouvir ${n}, ${ACORDES[n].nome}`});card.appendChild(diagramaAcorde(n));card.appendChild(el('span',{class:'nome'},ACORDES[n].nome));row.appendChild(card);});
      W.append(row,box,leg);b.marcas(marcasAcorde(w.nomes[w.nomes.length-1]));leg.textContent='Toque num diagrama para ver o desenho no braço e ouvir.';break;}
    case 'afinador':W.appendChild(el('button',{class:'btn primario',onclick:()=>Afinador.abrir(()=>abrirLicao(licaoAt.cap,licaoAt.p))},'Abrir o afinador'));break;
    case 'notas':{const t=el('table',{class:'tabela-notas'});const ord=[0,2,4,5,7,9,11];
      t.appendChild(el('tr',{},el('th',{},'Nome'),...ord.map(i=>el('td',{},NOTA_PT[i]))));
      t.appendChild(el('tr',{},el('th',{},'Letra'),...ord.map(i=>el('td',{},NOTA_EN[i]))));
      W.appendChild(t);W.appendChild(el('p',{class:'legenda'},'O símbolo ♯ (sustenido) indica a nota meio tom acima: Dó♯ fica entre Dó e Ré.'));break;}
    case 'metronomo':{let bpm=60,ligado=false;const pts=el('div',{class:'pontos'},el('i'),el('i'),el('i'),el('i'));
      const out=el('span',{style:'color:var(--osso-2)'},'60 batidas por minuto');
      const rng=el('input',{type:'range',min:40,max:120,value:60,'aria-label':'Batidas por minuto'});
      const bt=el('button',{class:'btn primario'},'Iniciar metrônomo');
      const parar=()=>{if(ligado)Relogio.parar();ligado=false;bt.textContent='Iniciar metrônomo';$$('i',pts).forEach(x=>x.className='');};
      const iniciar=()=>{ligado=true;Relogio.iniciar(bpm,n=>{const b=n%4;$$('i',pts).forEach((x,j)=>x.className=j===b?'on'+(b===0?' um':''):'');});bt.textContent='Parar';};
      bt.addEventListener('click',()=>ligado?parar():iniciar());
      rng.addEventListener('input',()=>{bpm=+rng.value;out.textContent=`${bpm} batidas por minuto`;if(ligado)iniciar();});
      limpezas.push(parar);
      W.append(el('div',{class:'linha-botoes'},bt,rng,out),pts);break;}
  }
}

