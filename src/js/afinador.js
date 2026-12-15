/* =====================================================================
   Afinador
   ===================================================================== */
const Afinador={alvo:null,auto:true,voltar:null,suave:null,ponteiro:null,
  abrir(voltar){this.voltar=voltar||irMapa;mostrar('afinador');this.montar();atualizarBotoesMic();
    const f=()=>{if(telaAtual!=='afinador')return;requestAnimationFrame(f);this.atualizar();};requestAnimationFrame(f);},
  montar(){
    const s=$('#af-svg');s.innerHTML='';
    for(let c=-50;c<=50;c+=10){const a=(c/50)*60*Math.PI/180,r1=c===0?150:160,r2=178;
      sv('line',{x1:200+Math.sin(a)*r1,y1:205-Math.cos(a)*r1,x2:200+Math.sin(a)*r2,y2:205-Math.cos(a)*r2,stroke:c===0?'#76a893':'#6f6658','stroke-width':c===0?4:2},s);}
    const t1=sv('text',{x:52,y:210,fill:'#ab9f8b','font-size':15,'text-anchor':'middle'},s);t1.textContent='grave';
    const t2=sv('text',{x:348,y:210,fill:'#ab9f8b','font-size':15,'text-anchor':'middle'},s);t2.textContent='aguda';
    this.ponteiro=sv('line',{x1:200,y1:205,x2:200,y2:55,stroke:'#e9a13b','stroke-width':3.5,'stroke-linecap':'round',style:'transition:transform .12s;transform-origin:200px 205px'},s);
    sv('circle',{cx:200,cy:205,r:8,fill:'#e9a13b'},s);
    const box=$('#af-cordas');box.innerHTML='';
    for(let k=6;k>=1;k--){const b=el('button',{class:'btn','aria-pressed':String(this.alvo===k),onclick:()=>{this.alvo=k;this.auto=false;Som.nota(SOLTA[k],0,.6);this.marcar();}},el('big',{},LETRA_CORDA[k].toUpperCase()),el('small',{},`Corda ${k}, ${NOME_CORDA[k]}`));b.dataset.k=k;box.appendChild(b);}
    this.marcar();
  },
  marcar(){$$('#af-cordas button').forEach(b=>b.setAttribute('aria-pressed',String(!this.auto&&+b.dataset.k===this.alvo)));$('#af-auto').setAttribute('aria-pressed',String(this.auto));},
  atualizar(){
    const est=$('#af-estado');
    if(!Mic.on){est.className='estado';est.textContent='Ative o microfone para o afinador ouvir você. Sem microfone, toque a nota de referência e ajuste de ouvido até soarem iguais.';$('#af-nota').textContent='–';return;}
    if(performance.now()-Mic.freqEm>350){est.className='estado';est.textContent='Toque uma corda solta e deixe soar.';return;}
    const f=Mic.freqVivo,mf=freqMidi(f);let s=this.alvo;
    // modo automático com trava (ideia do Tuner do guitar-audio-kit): só troca de corda depois de 8 quadros seguidos apontando para outra
    if(this.auto||!s){let melhor=1e9,perto=1;for(let k=1;k<=6;k++){const d=Math.abs(mf-SOLTA[k]);if(d<melhor){melhor=d;perto=k;}}
      const longe=this.trava&&Math.abs(mf-SOLTA[this.trava])>3.5;   // claramente outra corda: troca na hora
      if(!this.trava||(perto!==this.trava&&longe)){this.trava=perto;this.troca=0;this.suave=null;}
      else if(perto!==this.trava){if(++this.troca>=8){this.trava=perto;this.troca=0;this.suave=null;}}else this.troca=0;
      s=this.trava;}
    const cents=1200*Math.log2(f/midiFreq(SOLTA[s]));this.suave=this.suave==null?cents:this.suave*.7+cents*.3;
    const c=lim(this.suave,-50,50);this.ponteiro.style.transform=`rotate(${c/50*60}deg)`;
    $('#af-nota').textContent=nCompleta(Math.round(mf));
    // "afinada" só depois de 0,4 s seguidos dentro de ±5 cents, para a mensagem não piscar
    const agora=performance.now();if(Math.abs(this.suave)<5){if(!this.okDesde)this.okDesde=agora;}else this.okDesde=0;
    if(Math.abs(cents)>350){est.className='estado';est.textContent=`Longe da nota. Confira se está tocando a corda ${s} (${NOME_CORDA[s]}).`;}
    else if(Math.abs(this.suave)<5){if(agora-this.okDesde>400){est.className='estado ok';est.textContent=`Corda ${s} afinada.`;}else{est.className='estado';est.textContent=`Corda ${s} quase lá…`;}}
    else if(this.suave<0){est.className='estado';est.textContent=`Corda ${s} grave demais: estique um pouco a corda girando a tarraxa.`;}
    else{est.className='estado';est.textContent=`Corda ${s} aguda demais: afrouxe um pouco a corda.`;}
  },
};

/* =====================================================================
   Grimório e ajustes
   ===================================================================== */
