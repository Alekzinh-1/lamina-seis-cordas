/* =====================================================================
   Tela inicial: cordas que vibram ao passar o dedo
   ===================================================================== */
function montarHeroi(){
  const svg=$('#heroi-svg'),linhas=[];
  for(let i=0;i<6;i++){const y=12+i*19.2;linhas.push({y,s:i+1,el:sv('line',{x1:-40,y1:y,x2:1040,y2:y},svg)});}
  const area=$('#heroi-cordas');let yAnt=null;
  const posY=e=>{const r=area.getBoundingClientRect();return (e.clientY-r.top)/r.height*120;};
  const tocar=l=>{if(!Som.pronto())return;Som.nota(SOLTA[l.s],0,.4);l.el.classList.remove('vibra');void l.el.getBoundingClientRect();l.el.classList.add('vibra');};
  area.addEventListener('pointerdown',e=>{Som.init();const y=posY(e);let m=null,d=99;for(const l of linhas){const dd=Math.abs(l.y-y);if(dd<d){d=dd;m=l;}}setTimeout(()=>m&&tocar(m),30);yAnt=y;});
  area.addEventListener('pointermove',e=>{const y=posY(e);if(yAnt!=null)for(const l of linhas){if((yAnt-l.y)*(y-l.y)<0)tocar(l);}yAnt=y;});
  area.addEventListener('pointerleave',()=>{yAnt=null;});
}

/* =====================================================================
   Ligações
   ===================================================================== */
function inicio(){
  montarHeroi();
  $('#t-comecar').textContent=Save.iniciado?'Continuar a jornada':'Começar a jornada';
  $('#t-comecar').onclick=()=>{Som.init();
    if(Save.iniciado){irMapa();return;}
    modal({titulo:'Como você vai tocar?',corpo:'<p>Com um violão ou guitarra de verdade, o jogo escuta você pelo microfone. Sem instrumento, você toca clicando no braço da tela e aprende os desenhos do mesmo jeito.</p><p style="color:var(--osso-2)">Dá para trocar depois em Ajustes.</p>',
      botoes:[{rotulo:'Usar meu instrumento',primario:true,fn:()=>ativarMic(ok=>{Save.iniciado=true;salvar();if(ok)calibrarComAviso(()=>Licao.iniciar(CAPS[0],0));else Licao.iniciar(CAPS[0],0);})},
              {rotulo:'Tocar clicando na tela',fn:()=>{Save.ajustes.entrada='clique';Save.iniciado=true;salvar();Licao.iniciar(CAPS[0],0);}}]});
  };
  $('#t-ajustes').onclick=abrirAjustes;
  $('#m-afinador').onclick=()=>Afinador.abrir(irMapa);$('#m-grimorio').onclick=abrirGrimorio;$('#m-ajustes').onclick=abrirAjustes;
  $('#m-titulo').onclick=()=>{$('#t-comecar').textContent=Save.iniciado?'Continuar a jornada':'Começar a jornada';mostrar('titulo');};
  $('#g-voltar').onclick=irMapa;
  $('#l-mapa').onclick=irMapa;
  $('#l-voltar').onclick=()=>{if(licaoAt.p>0){licaoAt.p--;renderLicao();}};
  $('#l-avancar').onclick=()=>{const n=licaoAt.cap.slides.length;if(licaoAt.p<n-1){licaoAt.p++;renderLicao();}else irMapa();};
  $('#af-voltar').onclick=()=>Afinador.voltar&&Afinador.voltar();
  $('#af-auto').onclick=()=>{Afinador.auto=true;Afinador.marcar();};
  $('#af-mic').onclick=()=>ativarMic();
  $('#a-mic').onclick=()=>ativarMic();
  $('#ouv-ligar').onclick=()=>ativarMic();
  $('#a-calibrar').onclick=()=>{if(!Mic.on)ativarMic(ok=>ok&&calibrarComAviso());else calibrarComAviso();};
  $$('input[name=entrada]').forEach(r=>r.addEventListener('change',()=>{Save.ajustes.entrada=r.value;salvar();if(r.value==='mic'&&!Mic.on)ativarMic();if(r.value==='clique'&&Mic.on){Mic.desligar();atualizarBotoesMic();}}));
  $('#a-oitava').onchange=e=>{Save.ajustes.oitava=e.target.checked;salvar();};
  $('#a-fones').onchange=e=>{Save.ajustes.fones=e.target.checked;salvar();};
  $('#a-latencia').onclick=medirLatencia;
  const pulso=()=>{requestAnimationFrame(pulso);Relogio.quadro();};requestAnimationFrame(pulso);
  $('#a-vol').oninput=e=>Som.volume(+e.target.value);
  $('#a-apagar').onclick=()=>modal({titulo:'Apagar todo o progresso?',corpo:'<p>Capítulos vencidos, estrelas e experiência serão apagados deste navegador. Não dá para desfazer.</p>',
    botoes:[{rotulo:'Cancelar',primario:true},{rotulo:'Apagar progresso',fn:()=>{Save.xp=0;Save.feitos={};Save.iniciado=false;Save.recordeArena=0;Save.licoes={};Save.memoria={};Save.dominio={};Save.orfeia={frases:[],theta:null};Save.ofensiva={dias:0,ultimo:''};Save.hoje={dia:'',xp:0};salvar();Orfeia.treinar();$('#t-comecar').textContent='Começar a jornada';modal({titulo:'Progresso apagado',corpo:'<p>A jornada recomeça do zero.</p>',botoes:[{rotulo:'Ok',primario:true}]});}}]});
  $('#b-pausa').onclick=()=>Luta.pausar();
  $('#b-dica').onclick=()=>Luta.dica();
  $('#b-possessao').onclick=()=>Luta.possessao();
  $('#b-forte').onclick=()=>Luta.armar('forte');$('#b-abafar').onclick=()=>Luta.armar('abafado');
  $('#m-fogueira').onclick=abrirFogueira;$('#f-voltar').onclick=irMapa;
  Licao.ligar();
  $('#b-palhetar').onclick=()=>Luta.braco.palhetar();
  $('#b-limpar').onclick=()=>Luta.braco.soltar();
  Bus.on('entrada',ev=>{if(telaAtual==='batalha')Luta.entrada(ev);else if(telaAtual==='exercicio')Licao.entradaMic(ev);});
  Orfeia.treinar();
  document.addEventListener('keydown',e=>{
    if(!$('#modal').hidden){if(e.key==='Escape'&&Luta.pausado){fecharModal();Luta.continuar();}return;}
    if(telaAtual==='exercicio'){Licao.tecla(e);return;}
    if(telaAtual!=='batalha')return;
    if(e.key===' '&&Luta.braco&&Luta.braco.op.modo==='forma'){e.preventDefault();if(!e.repeat)Luta.braco.palhetar();}
    else if(e.key==='h'||e.key==='H')Luta.dica();
    else if(e.key==='e'||e.key==='E')Luta.possessao();
    else if((e.key==='f'||e.key==='F')&&!Mic.on)Luta.armar('forte');
    else if((e.key==='a'||e.key==='A')&&!Mic.on)Luta.armar('abafado');
    else if(e.key==='Escape')Luta.pausar();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&telaAtual==='batalha'&&Luta.ativo&&!Luta.pausado)Luta.pausar();});
  atualizarBotoesMic();
}
inicio();
