/* =====================================================================
   Mapa: a trilha de lições de cada capítulo
   ===================================================================== */
function proximoPasso(){
  for(let i=0;i<CAPS.length;i++){if(!capLiberado(i))break;const c=CAPS[i],k=proxLicao(c);if(k<3)return ()=>Licao.iniciar(c,k);if(!Save.feitos[c.id])return ()=>comecarCombate(c);}
  return null;
}
function renderMapa(){
  const n=nivel(),a=xpDoNivel(n),b=xpDoNivel(n+1),pct=lim((Save.xp-a)/(b-a),0,1)*100,of=ofensivaViva(),xh=xpHoje(),meta=Save.meta||30;
  $('#ficha').innerHTML=`<span>Nível <b>${n}</b></span><span title="${fmt(Save.xp)} de experiência">Experiência <span class="barra-xp" style="display:inline-block;vertical-align:middle"><i style="width:${pct}%"></i></span></span>`+
    `<span title="Dias seguidos com pelo menos uma lição concluída">Ofensiva <b>${of}</b> ${of===1?'dia':'dias'}</span>`+
    `<span title="Experiência ganha hoje">Meta do dia <span class="barra-xp" style="display:inline-block;vertical-align:middle;width:80px"><i style="width:${lim(xh/meta,0,1)*100}%"></i></span> <b>${Math.min(xh,meta)}</b> de ${meta}</span>`;
  // o recado de Orfeia: o que continuar e o que revisar
  let box=$('#orfeia-diz');if(!box){box=el('div',{class:'orfeia-diz',id:'orfeia-diz'});$('#caminho').before(box);}
  box.innerHTML='';const fr=Memoria.fracos(1)[0],seguir=proximoPasso();
  const txt=fr&&fr.p<.85?`Orfeia acha que você está esquecendo <b>${rotuloItem(fr.k)}</b>: a chance de lembrar agora é de ${Math.round(fr.p*100)}%. Um treino curto resolve.`
    :Object.keys(Save.memoria).length?'Orfeia não vê nada esquecido por enquanto. Siga a trilha.':'Comece pela primeira lição. Cada resposta sua ensina a Orfeia o que você já sabe e o que precisa revisar.';
  box.appendChild(el('p',{html:txt}));
  const bts=el('div',{class:'linha-botoes'});
  if(seguir)bts.appendChild(el('button',{class:'btn primario',onclick:seguir},'Continuar a trilha'));
  if(Object.keys(Save.memoria).length)bts.appendChild(el('button',{class:'btn'+(seguir?'':' primario'),onclick:()=>Licao.iniciarTreino()},'Treino do dia'));
  box.appendChild(bts);
  const ol=$('#caminho');ol.innerHTML='';
  CAPS.forEach((c,i)=>{const lib=capLiberado(i),est=Save.feitos[c.id]?.estrelas||0,L=Save.licoes[c.id]||[0,0,0],prox=lib?proxLicao(c):-1;
    const tr=el('div',{class:'trilha',role:'group','aria-label':`Trilha do capítulo ${i+1}`});
    NOMES_LICAO.forEach((nm,k)=>{const feito=!!L[k],pode=lib&&(k===0||!!L[k-1]||feito);
      if(k>0)tr.appendChild(el('span',{class:'elo'+(L[k-1]?' feito':''),'aria-hidden':'true'}));
      tr.appendChild(el('button',{class:'no'+(feito?' feito':'')+(prox===k?' prox':''),disabled:pode?null:'',onclick:()=>Licao.iniciar(c,k),
        'aria-label':`Lição ${k+1}, ${nm.toLowerCase()}${feito?', concluída':''}`},el('i',{'aria-hidden':'true'},feito?'✓':String(k+1)),el('span',{},nm)));});
    tr.appendChild(el('span',{class:'elo'+(L[2]?' feito':''),'aria-hidden':'true'}));
    const podeLuta=lib&&(!!L[2]||!!est);
    tr.appendChild(el('button',{class:'no luta'+(est?' feito':'')+(prox===3&&!est?' prox':''),disabled:podeLuta?null:'',onclick:()=>comecarCombate(c),
      'aria-label':est?'Luta do capítulo, vencida. Lutar de novo':'Luta do capítulo'},el('i',{'aria-hidden':'true'},el('span',{},est?'✓':'⚔')),el('span',{},est?'Lutar de novo':'Luta')));
    const li=el('li',{class:'cap'+(lib?'':' bloq')+(est?' feito':'')},
      el('span',{class:'num','aria-hidden':'true'},String(i+1)),
      el('div',{},el('h3',{},c.nome),el('p',{},lib?c.aprende:'Vença a luta do capítulo anterior para abrir este.'),lib?tr:null,est?el('div',{html:estrelasHtml(est)}):null),
      el('div',{class:'acoes'},lib?el('button',{class:'teoria',onclick:()=>abrirLicao(c)},'Ler a teoria'):null));
    ol.appendChild(li);});
  const lib=arenaLiberada(),rec=Save.recordeArena;
  ol.appendChild(el('li',{class:'cap arena'+(lib?'':' bloq')},
    el('span',{class:'num','aria-hidden':'true'},'∞'),
    el('div',{},el('h3',{},'A Cripta Sem Fim'),
      el('p',{},lib?'Luta sem fim com tudo o que você já aprendeu. Os inimigos insistem nas notas e acordes em que você mais erra ou demora.':'Vença a luta do capítulo 1 para abrir a cripta.'),
      lib&&rec?el('p',{style:'color:var(--osso-2);margin-top:.2rem'},`Recorde: ${rec} ${rec===1?'sala':'salas'}.`):null),
    el('div',{class:'acoes linha-botoes'},lib?el('button',{class:'btn',onclick:()=>comecarCombate(capArena())},'Entrar na cripta'):null)));
}

