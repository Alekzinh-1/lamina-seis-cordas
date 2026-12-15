// Neon de cada palco: a cidade gótica foi religada com tubos de gás e cabos
const NEON={c1:0x5fe6ff,c2:0xff4fd8,c3:0x5fe6ff,c4:0xff4fd8,c5:0x6effc8,c6:0x5fe6ff,c7:0xff4fd8,c8:0x5fe6ff,c9:0xff2b4a,arena:0x9b6bff};
// halo de cor em volta do lutador (a luz forte passa pelo filtro de brilho da câmera)
function desenharAura(g,L,agora,cor,a,w){
  const J=juntas(L,L.pose(agora),agora),S=L.traje.escala||1;
  const seg=(p,q,lw)=>{g.lineStyle((lw+w*2)*S,cor,a);g.lineBetween(p.x,p.y,q.x,q.y);g.fillStyle(cor,a);g.fillCircle(q.x,q.y,(lw/2+w)*S*.9);};
  if(!L.traje.flutua){seg(J.q,J.jT,8);seg(J.jT,J.pT,7);seg(J.q,J.jF,8);seg(J.jF,J.pF,7);}
  seg(J.q,J.ombro,15);seg(J.ombro,J.cT,7);seg(J.cT,J.mT,6);seg(J.ombro,J.cF,7);seg(J.cF,J.mF,6);
  g.fillStyle(cor,a);g.fillCircle(J.cab.x,J.cab.y,(11+w)*S);
}
const Arena={jogo:null,cena:null,pronta:false,tAnim:0,paraAte:0,lentoAte:0,
  // congelamento no impacto (hit-stop): os lutadores param por alguns milissegundos, como nos fliperamas
  impacto(ms){this.paraAte=Math.max(this.paraAte,performance.now()+ms);},
  garantir(){
    if(this.jogo)return;const self=this;
    class CenaArena extends Phaser.Scene{
      constructor(){super('arena');}
      create(){self.cena=this;self.montar(this);self.pronta=true;if(self.aoPronto){const f=self.aoPronto;self.aoPronto=null;f();}}
      update(){self.quadro(this);}
    }
    this.jogo=new Phaser.Game({type:Phaser.AUTO,parent:'luta-jogo',width:W_ARENA,height:H_ARENA,pixelArt:true,roundPixels:true,backgroundColor:'#120e16',transparent:typeof MODO_PIXEL!=='undefined',
      scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_HORIZONTALLY},audio:{noAudio:true},banner:false,scene:[CenaArena]});
  },
  quando(f){if(this.pronta)f();else this.aoPronto=f;},
  txt(c,x,y,t,tam,cor,extra={}){return c.add.text(x,y,t,Object.assign({fontFamily:SERIF,fontSize:tam+'px',color:cor,stroke:'#0d0a10',strokeThickness:Math.max(2,tam/6)},extra)).setResolution(3);},
  montar(c){
    this.gFundo=c.add.graphics().setDepth(0);this.gPub=c.add.graphics().setDepth(1);this.gLut=c.add.graphics().setDepth(2);
    this.gFx=c.add.graphics().setDepth(3);this.gTab=c.add.graphics().setDepth(4);this.gHud=c.add.graphics().setDepth(5);
    this.tNomeJ=this.txt(c,16,43,'Você',13,'#e4d9c0').setDepth(6);this.tNomeI=this.txt(c,W_ARENA-16,36,'',13,'#e4d9c0').setOrigin(1,0).setDepth(6);
    this.tTempo=this.txt(c,W_ARENA/2,8,'99',24,'#e9a13b').setOrigin(.5,0).setDepth(6);
    this.tCombo=this.txt(c,18,72,'',22,'#ffcf7a').setDepth(6).setAlpha(0);
    this.tJulg=this.txt(c,LINHA_GOLPE+40,TAB_Y0-22,'',15,'#ffcf7a').setOrigin(.5).setDepth(7).setAlpha(0);
    this.tFase=this.txt(c,W_ARENA-12,TAB_Y0-24,'',12,'#ab9f8b').setOrigin(1,0).setDepth(6);
    this.tFaixa=this.txt(c,W_ARENA/2,118,'',40,'#e9a13b',{strokeThickness:7}).setOrigin(.5).setDepth(8).setAlpha(0);
    this.tSub=this.txt(c,W_ARENA/2,154,'',15,'#e4d9c0').setOrigin(.5).setDepth(8).setAlpha(0);
    this.tFuria=this.txt(c,16,44,'',10,'#ffcf7a').setDepth(6);
    this.pool=[];for(let i=0;i<96;i++)this.pool.push(this.txt(c,0,0,'',11,'#1d1307',{stroke:'#1d1307',strokeThickness:0}).setOrigin(.5).setDepth(5).setVisible(false));
    this.rotulos=[1,2,3,4,5,6].map(s=>this.txt(c,10,TAB_Y(s),LETRA_CORDA[s],11,'#ab9f8b').setOrigin(.5).setDepth(6));
    this.parts=[];this.arcos=[];this.ondas=[];this.flashA=0;this.vidaJ=1;this.vidaI=1;this.fantJ=1;this.fantI=1;
    this.heroi=new Lutador(HEROI,200,1);this.vilao=new Lutador(INIMIGOS.carnical,440,-1);
    // estilo (letra), placar, ecos e a tela de queda
    this.tRank=this.txt(c,W_ARENA-18,54,'',40,'#ffcf7a',{fontStyle:'italic bold',strokeThickness:6}).setOrigin(1,0).setDepth(6).setAlpha(0);
    this.tRankNome=this.txt(c,W_ARENA-18,100,'',11,'#e4d9c0',{fontStyle:'italic'}).setOrigin(1,0).setDepth(6).setAlpha(0);
    // golpes especiais: nome do golpe, aviso do golpe vermelho, ira e postura
    this.tGolpe=this.txt(c,24,92,'',22,'#ffcf7a',{fontStyle:'italic bold',strokeThickness:5}).setDepth(7).setAlpha(0);
    this.tAviso=this.txt(c,440,CHAO-138,'!',34,'#ff2b4a',{fontStyle:'bold',strokeThickness:6}).setOrigin(.5).setDepth(7).setAlpha(0);
    this.tIra=this.txt(c,140,33,'',10,'#ff8a8a').setDepth(6);
    this.tPost=this.txt(c,W_ARENA-140,24,'',10,'#ffe28a').setOrigin(1,0).setDepth(6);
    this.choques=[];this.cortes=[];this.feixes=[];this.luas=[];
    // apresentação de cada luta: retratos pintados (gerados uma vez e embutidos)
    for(const id in RETRATOS){try{c.textures.addBase64('ret-'+id,RETRATOS[id]);}catch(e){console.warn('Retrato indisponível',id,e);}}
    // lutadores pintados: filtro suave (o jogo usa pixels duros, mas os sprites giram e encolhem)
    c.textures.on('addtexture',k=>{if(k.startsWith('sp-'))try{c.textures.get(k).setFilter(Phaser.Textures.FilterMode.LINEAR);}catch(e){}});
    for(const k in SPRITES){try{c.textures.addBase64('sp-'+k,SPRITES[k]);}catch(e){console.warn('Sprite indisponível',k,e);}}
    this.sprPool=[];for(let i=0;i<18;i++)this.sprPool.push(c.add.image(0,0,'__DEFAULT').setVisible(false));
    this.gVs=c.add.graphics().setDepth(9).setAlpha(0);
    this.vsJ=c.add.image(150,124,'__DEFAULT').setDepth(9.1).setAlpha(0);this.vsI=c.add.image(490,124,'__DEFAULT').setDepth(9.1).setAlpha(0);
    this.tVsJ=this.txt(c,150,212,'Você',16,'#e4d9c0').setOrigin(.5).setDepth(9.2).setAlpha(0);
    this.tVsI=this.txt(c,490,212,'',16,'#e4d9c0').setOrigin(.5).setDepth(9.2).setAlpha(0);
    this.tVs=this.txt(c,W_ARENA/2,124,'contra',30,'#e9a13b',{fontStyle:'italic',strokeThickness:6}).setOrigin(.5).setDepth(9.2).setAlpha(0);
    this.tPlacar=this.txt(c,W_ARENA/2,37,'',12,'#e4d9c0').setOrigin(.5,0).setDepth(6);
    this.tMorte=this.txt(c,W_ARENA/2,104,'Silenciado',58,'#e0473b',{strokeThickness:0,fontStyle:'italic'}).setOrigin(.5).setDepth(10).setAlpha(0);
    this.tMorteSub=this.txt(c,W_ARENA/2,148,'',13,'#e4d9c0',{strokeThickness:3}).setOrigin(.5).setDepth(10).setAlpha(0);
    this.gChuva=c.add.graphics().setDepth(1.5);this.gAura=c.add.graphics().setDepth(1.8);
    this.gLuz=c.add.graphics().setDepth(1.2).setBlendMode(Phaser.BlendModes.ADD);
    this.gotas=poucoMov?[]:Array.from({length:70},()=>({x:Math.random()*W_ARENA,y:Math.random()*CHAO,v:260+Math.random()*160}));
    this.morteEm=0;this.barril=1;this.rankPop=0;
    this.filtros(c);
    // cenários pintados (gerados uma vez e embutidos): entram no lugar do desenho quando a textura fica pronta
    this.imgFundo=c.add.image(0,0,'__DEFAULT').setOrigin(0,0).setDepth(-1).setVisible(false);
    c.textures.on('addtexture',k=>{if(k==='fundo-'+this.palcoId)this.desenharFundo(this.palcoId);});
    for(const id in FUNDOS_IA){try{c.textures.addBase64('fundo-'+id,FUNDOS_IA[id]);}catch(e){console.warn('Cenário indisponível',id,e);}}
    this.desenharFundo('c1');
  },
  // Filtros da câmera do Phaser 4 (só com WebGL): brilho nas luzes fortes, cor, distorção de impacto e vinheta
  filtros(c){
    this.fx=null;
    try{
      if(c.renderer.type!==Phaser.WEBGL)return;const cam=c.cameras.main,F={};
      F.brilho=cam.filters.internal.addParallelFilters();F.brilho.top.addThreshold(.62,1);F.brilho.top.addBlur(1,2,2,1);
      F.brilho.blend.blendMode=Phaser.BlendModes.ADD;F.brilho.blend.amount=.45;
      F.cor=cam.filters.internal.addColorMatrix();F.barril=cam.filters.internal.addBarrel(1);
      F.vinheta=cam.filters.external.addVignette(.5,.4,1,.32);
      this.fx=F;
    }catch(e){console.warn('Filtros indisponíveis',e);this.fx=null;}
  },
  desenharFundo(id){
    const g=this.gFundo,P=PALCOS[id]||PALCOS.c1;this.palco=P;if(this.palcoId!==id||!this.clima)this.prepararClima(id);this.palcoId=id;g.clear();
    const tex='fundo-'+id;this.comImagem=!!(this.cena&&this.cena.textures.exists(tex));
    if(this.imgFundo){this.imgFundo.setVisible(this.comImagem);if(this.comImagem)this.imgFundo.setTexture(tex).setDisplaySize(W_ARENA,TAB_Y0-30);}
    if(this.comImagem){this.neon=P.luz;g.fillStyle(0x0d0a10,1);g.fillRect(0,TAB_Y0-30,W_ARENA,H_ARENA-TAB_Y0+30);g.fillStyle(P.luz,.35);g.fillRect(0,TAB_Y0-30,W_ARENA,1);return;}
    const mist=(a,b,t)=>{const c=k=>Math.round(lerp((a>>k)&255,(b>>k)&255,t));return (c(16)<<16)|(c(8)<<8)|c(0);};
    const N=P.luz;this.neon=N;let sem=id.charCodeAt(id.length-1)*97+13;const rnd=()=>(sem=sem*16807%2147483647)/2147483647;
    for(let i=0;i<12;i++){g.fillStyle(mist(P.ceu[0],P.ceu[1],i/11),1);g.fillRect(0,i*20,W_ARENA,21);}
    g.fillStyle(0xe4d9c0,.85);g.fillCircle(520,64,20);g.fillStyle(P.ceu[0],1);g.fillCircle(528,58,18);
    // cidade distante: torres góticas com janelas acesas à luz de vela
    const fundoC=mist(P.ceu[1],0x000000,.45);
    for(let x=-10;x<W_ARENA;){const w=18+rnd()*26,h=40+rnd()*70,y=CHAO-40-h;g.fillStyle(fundoC,1);g.fillRect(x,y,w,h+40);
      if(rnd()<.5)g.fillTriangle(x,y,x+w,y,x+w/2,y-14-rnd()*22);
      for(let k=0;k<5;k++){if(rnd()<.45){g.fillStyle(rnd()<.6?N:P.luz,.35+rnd()*.35);g.fillRect(x+3+rnd()*(w-6),y+6+rnd()*(h-10),2,3);}}
      x+=w+2+rnd()*10;}
    g.fillStyle(N,.06);g.fillRect(0,CHAO-60,W_ARENA,60);
    g.fillStyle(escurecer(P.pedra,.7),1);[[30,70],[90,40],[150,90],[480,60],[560,30],[610,80]].forEach(([x,h])=>{g.fillRect(x,CHAO-60-h,26,h+60);g.fillTriangle(x-4,CHAO-60-h,x+30,CHAO-60-h,x+13,CHAO-90-h);});
    g.fillStyle(P.pedra,1);for(const x of [96,272,368,544]){g.fillRect(x-10,70,20,CHAO-70);g.fillRect(x-14,64,28,8);}
    g.lineStyle(10,P.pedra,1);g.beginPath();g.arc(184,140,88,Math.PI,0);g.strokePath();g.beginPath();g.arc(456,140,88,Math.PI,0);g.strokePath();
    g.fillStyle(escurecer(P.pedra,.55),1);g.fillRect(0,CHAO,W_ARENA,TAB_Y0-30-CHAO);
    g.lineStyle(1,escurecer(P.pedra,.8),1);for(let x=-200;x<W_ARENA+200;x+=40)g.lineBetween(W_ARENA/2+(x-W_ARENA/2)*.55,CHAO,x,TAB_Y0-30);
    // chão molhado: reflexo das luzes em faixas
    g.fillStyle(N,.1);g.fillRect(0,CHAO,W_ARENA,1);g.fillStyle(N,.05);g.fillRect(0,CHAO+3,W_ARENA,2);
    for(const x of [96,272,368,544]){g.fillStyle(N,.07);g.fillRect(x-8,CHAO+1,16,TAB_Y0-31-CHAO);}
    g.fillStyle(0x0d0a10,1);g.fillRect(0,TAB_Y0-30,W_ARENA,H_ARENA-TAB_Y0+30);
    g.fillStyle(N,.35);g.fillRect(0,TAB_Y0-30,W_ARENA,1);
  },
  // runas gravadas nos pilares: brilham fracas, como brasa respirando
  desenharNeon(gp,real){
    const P=this.palco||PALCOS.c1,N=P.luz;
    const fl=k=>.55+.25*Math.sin(real/700+k*2.1);
    // fio de brasa nos arcos
    gp.lineStyle(1.5,N,.4*fl(1));gp.beginPath();gp.arc(184,140,92,Math.PI*1.05,-.05);gp.strokePath();
    gp.lineStyle(1.5,N,.4*fl(2));gp.beginPath();gp.arc(456,140,92,Math.PI*1.05,-.05);gp.strokePath();
    // runa da esquerda: uma colcheia; da direita: uma lâmina
    gp.lineStyle(2,N,.7*fl(3));gp.strokeCircle(36,162,6);gp.lineBetween(42,162,42,130);gp.lineBetween(42,130,50,138);
    gp.lineStyle(2,N,.7*fl(4));gp.lineBetween(600,126,600,164);gp.lineBetween(592,154,608,154);gp.lineBetween(600,164,600,172);
  },
  preparar({traje,nome,palco,chefe}){
    this.desenharFundo(palco);this.vilao=new Lutador(traje,440,-1);this.heroi=new Lutador(HEROI,200,1);
    this.tNomeI.setText(nome).setColor(chefe?'#ffcf7a':'#e4d9c0');this.vidaJ=this.vidaI=this.fantJ=this.fantI=1;this.parts=[];this.arcos=[];this.ondas=[];
    this.chefe=!!chefe;this.emFase2=false;this.morteEm=0;this.lentoAte=0;this.barril=1;
    if(this.tMorte){this.tMorte.setAlpha(0);this.tMorteSub.setAlpha(0);this.tRank.setAlpha(0);this.tRankNome.setAlpha(0);}
    this.choques=[];this.cortes=[];this.feixes=[];this.luas=[];this.amb=[];this.empurra=null;this.dash=null;this.recuo=null;this.avisoEm=0;this.quebraEm=0;
    if(this.tAviso){this.tAviso.setAlpha(0);this.tGolpe.setAlpha(0);}
  },
  /* ---------- apresentação da luta (retratos frente a frente) ---------- */
  versus(id,nome,chefe){
    const c=this.cena;if(!c||!this.gVs)return;
    const ok=k=>c.textures.exists(k),objs=[this.gVs,this.vsJ,this.vsI,this.tVsJ,this.tVsI,this.tVs];
    objs.forEach(o=>c.tweens.killTweensOf(o));
    const g=this.gVs;g.clear();g.fillStyle(0x0d0a10,.97);g.fillRect(0,28,W_ARENA,204);
    g.fillStyle(0xe9a13b,.55);g.fillRect(0,28,W_ARENA,1);g.fillRect(0,231,W_ARENA,1);
    // faixa diagonal entre os retratos, como um corte de lâmina
    g.fillStyle(chefe?0x5a1a18:0x2a1d14,.9);g.fillTriangle(W_ARENA/2-34,231,W_ARENA/2+6,28,W_ARENA/2+34,28);g.fillTriangle(W_ARENA/2-34,231,W_ARENA/2-6,231,W_ARENA/2+34,28);
    g.lineStyle(2,0x0d0a10,1);g.strokeRect(85,43,130,162);g.strokeRect(425,43,130,162);
    g.lineStyle(1,chefe?0xffcf7a:0xab9f8b,.9);g.strokeRect(84,42,132,164);g.strokeRect(424,42,132,164);
    g.setAlpha(1);
    if(ok('ret-heroi'))this.vsJ.setTexture('ret-heroi');if(ok('ret-'+id))this.vsI.setTexture('ret-'+id);
    this.vsJ.setAlpha(ok('ret-heroi')?1:0);this.vsI.setAlpha(ok('ret-'+id)?1:0);
    this.tVsI.setText(chefe?`${nome}, chefe`:nome).setColor(chefe?'#ffcf7a':'#e4d9c0').setAlpha(1);this.tVsJ.setAlpha(1);this.tVs.setAlpha(1).setScale(1);
    if(!poucoMov){
      this.vsJ.x=-80;this.vsI.x=W_ARENA+80;this.tVsJ.x=-80;this.tVsI.x=W_ARENA+80;
      c.tweens.add({targets:[this.vsJ,this.tVsJ],x:150,duration:340,ease:'Back.Out'});
      c.tweens.add({targets:[this.vsI,this.tVsI],x:490,duration:340,ease:'Back.Out',delay:90});
      this.tVs.setScale(2.4).setAlpha(0);c.tweens.add({targets:this.tVs,scale:1,alpha:1,duration:260,delay:320,ease:'Cubic.Out'});
    }else{this.vsJ.x=this.tVsJ.x=150;this.vsI.x=this.tVsI.x=490;}
    c.tweens.add({targets:objs,alpha:0,delay:1900,duration:320});
  },
  /* ---------- golpes especiais pela técnica ---------- */
  nomeGolpe(txt,cor){const c=this.cena;if(!c)return;c.tweens.killTweensOf(this.tGolpe);
    this.tGolpe.setText(txt).setColor(cor).setAlpha(1).setX(poucoMov?24:-60);
    if(!poucoMov)c.tweens.add({targets:this.tGolpe,x:24,duration:200,ease:'Back.Out'});
    c.tweens.add({targets:this.tGolpe,alpha:0,delay:1100,duration:400});},
  especial(tipo,dano,revanche){
    const T=TECNICAS[tipo],cor=revanche?0xff2b4a:T.cor,css=corCss(cor),h=this.heroi,v=this.vilao,ag=this.tAnim;
    this.nomeGolpe(revanche?`${T.nome}, revanche`:T.nome,css);
    h.fazer(tipo==='deslize'?'medio':tipo==='abafado'?'leve':'especial',ag);
    if(revanche){this.flashA=.5;this.barril=poucoMov?1:1.12;this.faiscas(h.x,CHAO-60,0xff2b4a,30,1.6);}
    const acerta=(k=1,mostrar=true)=>{if(!this.cena)return;v.fazer('dano',this.tAnim);v.pisca=this.tAnim;
      this.faiscas(v.x-8,CHAO-62,cor,Math.round(16*k),1.2*k);this.impacto(Math.round(60*k));
      if(mostrar)this.numero(v.x,CHAO-112,'−'+dano,css);if(!poucoMov)this.cena.cameras.main.shake(140*k,.007*k);};
    if(tipo==='acento'){
      // Martelo de Ferro: onda de choque e o inimigo recua
      setTimeout(()=>{acerta(1.5);this.choques.push({x:v.x-10,y:CHAO-60,ini:this.tAnim,cor,r:54});this.choques.push({x:v.x-10,y:CHAO-60,ini:this.tAnim+70,cor:0xffffff,r:34});
        this.empurra={ini:this.tAnim,d:34};},200);
    }else if(tipo==='abafado'){
      // Rajada Surda: três cortes secos em sequência
      [0,95,190].forEach((ms,i)=>setTimeout(()=>{if(!this.cena)return;h.fazer(i===1?'medio':'leve',this.tAnim);
        this.cortes.push({x:v.x-8,y:CHAO-62+(i-1)*14,ini:this.tAnim,cor,ang:(i-1)*.6});acerta(.7,i===2);},120+ms));
    }else if(tipo==='deslize'){
      // Passo Fantasma: atravessa o inimigo deixando rastros e volta
      this.dash={ini:ag,dur:420,cor};setTimeout(()=>acerta(1.1),200);
    }else if(tipo==='vibrato'){
      // Lâmina Trêmula: feixe ondulado da guitarra até o inimigo
      this.feixes.push({ini:ag+150,dur:520,cor});setTimeout(()=>acerta(1.2),330);
    }else if(tipo==='puxada'){
      // Uivo Partido: meia-lua que sobe e corta
      this.luas.push({ini:ag+180,dur:380,cor});setTimeout(()=>acerta(1.6),520);
    }
  },
  aviso(){const c=this.cena;if(!c)return;this.avisoEm=performance.now();this.vilao.fazer('provoca',this.tAnim);
    c.tweens.killTweensOf(this.tAviso);this.tAviso.setPosition(this.vilao.x,CHAO-138).setAlpha(1).setScale(poucoMov?1:1.8);
    if(!poucoMov)c.tweens.add({targets:this.tAviso,scale:1,duration:180,ease:'Back.Out'});
    c.tweens.add({targets:this.tAviso,alpha:0,delay:520,duration:240});},
  quebra(){const v=this.vilao;this.quebraEm=performance.now();v.fazer('dano',this.tAnim);v.pisca=this.tAnim;this.impacto(120);this.flashA=.3;
    this.faiscas(v.x,CHAO-90,0xffcf7a,36,1.5);this.choques.push({x:v.x,y:CHAO-60,ini:this.tAnim,cor:0xffcf7a,r:64});
    if(!poucoMov&&this.cena)this.cena.cameras.main.shake(260,.012);},
  critico(dano){const h=this.heroi,v=this.vilao;h.fazer('especial',this.tAnim);this.nomeGolpe('Golpe crítico','#ffe28a');
    setTimeout(()=>{if(!this.cena)return;const r=performance.now();this.paraAte=r+120;if(!poucoMov)this.lentoAte=r+650;
      v.fazer('dano',this.tAnim);v.pisca=this.tAnim;this.flashA=.6;this.barril=poucoMov?1:1.14;
      [0,60,120].forEach((d,i)=>this.choques.push({x:v.x-6,y:CHAO-62,ini:this.tAnim+d,cor:i===1?0xffffff:0xffcf7a,r:40+i*18}));
      this.faiscas(v.x-8,CHAO-62,0xffe28a,44,2.1);this.numero(v.x,CHAO-118,'−'+dano,'#ffe28a');this.empurra={ini:this.tAnim,d:44};
      if(!poucoMov)this.cena.cameras.main.shake(320,.016);},260);},
  golpeForte(dano,chip){const h=this.heroi,v=this.vilao;v.fazer('chute',this.tAnim);
    setTimeout(()=>{if(!this.cena)return;
      if(chip){h.fazer('guarda',this.tAnim);this.faiscas(h.x+20,CHAO-66,0xff8a8a,14,1);this.numero(h.x,CHAO-104,'−'+dano,'#f0a59f');this.impacto(70);
        setTimeout(()=>{if(h.anim==='guarda')h.anim='parado';},220);return;}
      h.fazer('dano',this.tAnim);h.pisca=this.tAnim;this.impacto(130);this.flashV=.45;this.recuo={ini:this.tAnim,d:-30,dur:420};
      this.faiscas(h.x+6,CHAO-62,0xff2b4a,28,1.6);this.choques.push({x:h.x+6,y:CHAO-62,ini:this.tAnim,cor:0xff2b4a,r:44});
      this.numero(h.x,CHAO-108,'−'+dano,'#ff5a6e');if(!poucoMov)this.cena.cameras.main.shake(240,.014);},150);},
  esquiva(){const h=this.heroi;this.vilao.fazer(Math.random()<.5?'soco':'chute',this.tAnim);this.recuo={ini:this.tAnim,d:-42,dur:360,fant:true};
    this.faiscas(h.x,CHAO-50,0x9ff6ff,12,.8);},
  subiuRank(r){const c=this.cena;if(!c)return;const R=RANKS[r];this.tRank.setText(R.l).setColor(R.css);this.rankPop=performance.now();
    if(r>=4&&!poucoMov)this.barril=Math.max(this.barril,1.04);if(r>=4)this.faiscas(W_ARENA-40,72,R.cor,14,.8);},
  possessao(){this.barril=poucoMov?1:1.08;this.flashA=.25;const h=this.heroi;this.faiscas(h.x,CHAO-60,0xff4fd8,34,1.6);this.heroi.fazer('provoca',this.tAnim);
    if(!poucoMov&&this.cena)this.cena.cameras.main.shake(160,.006);},
  energia(){this.faiscas(LINHA_GOLPE,TAB_Y(3.5),0x9ff6ff,24,1.2);this.flashTab=performance.now();},
  fase2(){this.emFase2=true;this.flashA=.4;this.barril=poucoMov?1:1.1;this.faiscas(this.vilao.x,CHAO-70,0xff2b4a,40,1.8);
    this.vilao.fazer('provoca',this.tAnim);if(!poucoMov&&this.cena)this.cena.cameras.main.shake(400,.012);},
  morte(){this.morteEm=performance.now();this.tMorteSub.setText('Orfeia anotou onde você tropeçou');},
  faixa(t,sub='',cor='#e9a13b',dur=1300){
    const c=this.cena;if(!c)return;[this.tFaixa,this.tSub].forEach(x=>c.tweens.killTweensOf(x));
    this.tFaixa.setText(t).setColor(cor).setAlpha(1).setScale(poucoMov?1:1.6);this.tSub.setText(sub).setAlpha(sub?1:0);
    if(!poucoMov)c.tweens.add({targets:this.tFaixa,scale:1,duration:220,ease:'Back.Out'});
    c.tweens.add({targets:[this.tFaixa,this.tSub],alpha:0,delay:dur,duration:300});
  },
  julgar(txt,cor){const c=this.cena;if(!c)return;c.tweens.killTweensOf(this.tJulg);this.tJulg.setText(txt).setColor(cor).setAlpha(1).setY(TAB_Y0-22);
    c.tweens.add({targets:this.tJulg,y:TAB_Y0-34,alpha:0,delay:250,duration:350});},
  numero(x,y,txt,cor){const c=this.cena;if(!c)return;const t=this.txt(c,x,y,txt,16,cor).setOrigin(.5).setDepth(7);
    c.tweens.add({targets:t,y:y-30,alpha:0,duration:700,onComplete:()=>t.destroy()});},
  faiscas(x,y,cor,n=12,forca=1){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(40+Math.random()*120)*forca;this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,vida:.35+Math.random()*.3,ini:.6,cor});}},
  // golpe do jogador: anima, cria o arco de corte e as faíscas no inimigo
  golpeHeroi(tipo,dano,grau,especial){
    this.heroi.fazer(especial?'especial':tipo,this.tAnim);
    const alvo=this.vilao,hx=alvo.x,hy=CHAO-62;
    setTimeout(()=>{if(!this.cena)return;
      if(especial){this.ondas.push({x:this.heroi.x+30,y:CHAO-60,v:520,ini:this.tAnim,cor:this.palco.luz,dano,acertou:false});return;}
      this.vilao.fazer('dano',this.tAnim);this.arcos.push({x:hx-10,y:hy,r:tipo==='pesado'?34:tipo==='medio'?26:18,ini:this.tAnim,cor:grau==='perfeito'?0xffcf7a:0xe4d9c0});
      this.impacto((tipo==='pesado'?75:tipo==='medio'?50:30)+(grau==='perfeito'?20:0));
      this.faiscas(hx-8,hy,grau==='perfeito'?0xffcf7a:0xe4d9c0,tipo==='pesado'?18:10,tipo==='pesado'?1.4:1);
      this.numero(hx,hy-40,'−'+dano,grau==='perfeito'?'#ffcf7a':'#e4d9c0');
      if(tipo==='pesado'&&!poucoMov)this.cena.cameras.main.shake(120,.006);this.vilao.pisca=this.tAnim;
    },(especial?.42:DUR_ANIM[tipo]*.4)*1000);
  },
  golpeVilao(dano){
    this.vilao.fazer(Math.random()<.5?'soco':'chute',this.tAnim);
    setTimeout(()=>{if(!this.cena)return;this.heroi.fazer('dano',this.tAnim);this.heroi.pisca=this.tAnim;this.impacto(60);
      this.faiscas(this.heroi.x+6,CHAO-62,0xe0574d,14,1.1);this.numero(this.heroi.x,CHAO-104,'−'+dano,'#f0a59f');
      if(!poucoMov)this.cena.cameras.main.shake(160,.008);this.flashA=.25;},110);
  },
  ataqueBloqueado(){const agora=this.tAnim;this.vilao.fazer(Math.random()<.5?'soco':'chute',agora);this.heroi.fazer('guarda',agora);
    setTimeout(()=>{this.faiscas(this.heroi.x+20,CHAO-66,0x9fc3e8,6,.7);if(this.heroi.anim==='guarda')this.heroi.anim='parado';},140);},
  batida(n){this.batidaEm=performance.now();this.batidaN=n;},
  // aparo: o herói desvia o golpe com a guitarra e devolve na hora
  aparar(dano){
    this.vilao.fazer(Math.random()<.5?'soco':'chute',this.tAnim);this.heroi.fazer('guarda',this.tAnim);
    setTimeout(()=>{if(!this.cena)return;this.faiscas(this.heroi.x+34,CHAO-70,0x9fc3e8,20,1.3);this.arcos.push({x:this.heroi.x+34,y:CHAO-70,r:22,ini:this.tAnim,cor:0x9fc3e8});
      this.impacto(80);this.heroi.fazer('medio',this.tAnim);},90);
    setTimeout(()=>{if(!this.cena)return;this.vilao.fazer('dano',this.tAnim);this.vilao.pisca=this.tAnim;
      this.numero(this.vilao.x,CHAO-104,'−'+dano,'#9fc3e8');if(!poucoMov)this.cena.cameras.main.shake(90,.005);},190);
  },
  nocaute(quem){const L=quem==='inimigo'?this.vilao:this.heroi,O=quem==='inimigo'?this.heroi:this.vilao,ag=this.tAnim;
    L.fazer('ko',ag);setTimeout(()=>O.fazer('vitoria',this.tAnim),500);const r=performance.now();this.paraAte=r+140;if(!poucoMov)this.lentoAte=r+1100;this.faiscas(L.x,CHAO-60,0xffcf7a,30,1.8);
    if(!poucoMov)this.cena.cameras.main.shake(300,.012);this.flashA=.6;},
  quadro(c){
    const real=performance.now(),dtR=Math.min(.05,(real-(this.ult||real))/1000);this.ult=real;
    // relógio das animações: para no impacto e anda em câmera lenta no nocaute
    const kA=real<this.paraAte?0:real<this.lentoAte?.3:1,dt=dtR*kA;this.tAnim+=dtR*1000*kA;const agora=this.tAnim;
    const L=typeof Luta!=='undefined'?Luta:null,tA=L&&L.musica?L.agora():Som.ctx?Som.agoraCtx():0;
    const possuido=!!(L&&L.furiaAte&&tA<L.furiaAte&&!L.acabou);
    // balanço no tempo da música, como em jogos de ritmo
    const fb=this.batidaEm?Math.max(0,1-(real-this.batidaEm)/220):0;this.heroi.bob=this.vilao.bob=poucoMov?0:fb*2.5;
    // cenário desenhado por código (sem a pintura): público e velas; com a pintura: luz e névoa do lugar
    const gp=this.gPub;gp.clear();if(this.gLuz)this.gLuz.clear();
    if(!this.comImagem){gp.fillStyle(0x0d0a10,.9);for(let i=0;i<22;i++){const x=12+i*29,y=CHAO-6-(i%3)*3-(((i+(this.batidaN||0))%2)?fb*4:0);gp.fillCircle(x,y-10,6);gp.fillRect(x-8,y-4,16,10);}
      const lz=this.palco?this.palco.luz:0xe9a13b;for(const x of [96,544]){const f=4+Math.random()*2;gp.fillStyle(lz,.18);gp.fillCircle(x,92,16);gp.fillStyle(lz,.9);gp.fillTriangle(x-4,96,x+4,96,x+(Math.random()-.5)*2,96-f*2.4);}
      this.desenharNeon(gp,real);}
    else this.atmosfera(gp,real,fb);
    // clima de cada palco: chuva, poeira na luz, brasas, vaga-lumes ou cinzas
    this.desenharClima(this.gChuva,dtR,real);
    const ga=this.gAura;ga.clear();this.sprI=0;
    // halos: herói em brasa; possuído em magenta, com rastros; chefe na segunda fase em vermelho
    const h=this.heroi,v=this.vilao;
    // deslocamentos dos golpes: recuo do inimigo, avanço do Passo Fantasma, recuo do herói
    const curva=u=>u<.2?u/.2:1-(u-.2)/.8;let dxV=0,dxH=0;
    if(this.empurra){const u=(agora-this.empurra.ini)/520;if(u>=1)this.empurra=null;else if(u>0)dxV=this.empurra.d*curva(u);}
    if(this.dash){const u=(agora-this.dash.ini)/this.dash.dur;if(u>=1)this.dash=null;else if(u>0)dxH=Math.sin(u*Math.PI)*(440-200+24);}
    if(this.recuo){const u=(agora-this.recuo.ini)/this.recuo.dur;if(u>=1)this.recuo=null;else if(u>0)dxH+=this.recuo.d*curva(u);}
    v.x=440+dxV;h.x=200+dxH;
    if(this.dash||(this.recuo&&this.recuo.fant)){const cor=this.dash?this.dash.cor:0x9ff6ff;
      for(const [lag,a] of [[90,.18],[45,.3]]){const fan=Object.assign(Object.create(Lutador.prototype),h,{traje:{...h.traje,alfa:a},x:h.x-(this.dash?24:-10)*(lag/45)});this.fantasma(ga,fan,Math.max(0,agora-lag),cor);}
      this.aura(ga,h,agora,cor,.35,2);}
    const quebrado=!!(L&&L.quebrado&&L.quebrado()&&!L.acabou);
    if(quebrado)this.aura(ga,v,agora,0xffcf7a,.35+.2*Math.sin(real/80),3);
    else if(this.avisoEm&&real-this.avisoEm<700)this.aura(ga,v,agora,0xff2b4a,.55*(1-(real-this.avisoEm)/700),4);
    if(possuido){
      for(const [lag,a,dx] of [[160,.16,-14],[80,.26,-7]]){const fan=Object.assign(Object.create(Lutador.prototype),h,{traje:{...h.traje,alfa:a},x:h.x+dx});this.fantasma(ga,fan,Math.max(0,agora-lag),0xff4fd8);}
      this.aura(ga,h,agora,0xff4fd8,.5+.15*Math.sin(real/70),3);}
    else this.aura(ga,h,agora,0xffcf7a,.12,2);
    this.aura(ga,v,agora,this.emFase2?0xff2b4a:(this.palco?this.palco.luz:0xe9a13b),this.emFase2?.45+.15*Math.sin(real/90):.14,this.emFase2?3:2);
    // lutadores
    const g=this.gLut;g.clear();
    this.sombras(ga,[this.vilao,this.heroi],agora);for(const F of [this.vilao,this.heroi]){const claro=F.pisca&&agora-F.pisca<70;this.lutador(g,F,agora,claro,F===this.heroi?2.02:2);}
    // efeitos
    const fx=this.gFx;fx.clear();
    if(possuido&&!poucoMov&&Math.random()<.5)this.parts.push({x:h.x+(Math.random()-.5)*30,y:CHAO-20-Math.random()*60,vx:(Math.random()-.5)*20,vy:-60-Math.random()*60,vida:.5,ini:.5,cor:0xff4fd8});
    this.parts=this.parts.filter(p=>(p.vida-=dt)>0);for(const p of this.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;fx.fillStyle(p.cor,Math.min(1,p.vida*2.5));fx.fillRect(p.x,p.y,2.5,2.5);}
    this.arcos=this.arcos.filter(a=>agora-a.ini<220);for(const a of this.arcos){const u=(agora-a.ini)/220;fx.lineStyle(4*(1-u)+1,a.cor,1-u);fx.beginPath();fx.arc(a.x,a.y,a.r*(.7+u*.5),-1.9,0.9);fx.strokePath();}
    this.ondas=this.ondas.filter(o=>{const x=o.x+(agora-o.ini)/1000*o.v;if(!o.acertou&&x>=this.vilao.x-20){o.acertou=true;this.vilao.fazer('dano',agora);this.vilao.pisca=agora;
        this.faiscas(this.vilao.x-10,CHAO-60,o.cor,26,1.6);this.numero(this.vilao.x,CHAO-110,'−'+o.dano,'#ffcf7a');if(!poucoMov)c.cameras.main.shake(200,.01);this.flashA=.3;this.impacto(90);}
      for(let k=0;k<3;k++){fx.lineStyle(3,o.cor,.9-k*.25);fx.beginPath();fx.arc(x-k*12,CHAO-60,22+k*6,-1,1);fx.strokePath();}return x<this.vilao.x+30;});
    this.desenharAmbiente(fx,dt,real);
    this.desenharEspeciais(fx,agora,real,quebrado);
    if(this.flashA>0){fx.fillStyle(0xffffff,this.flashA);fx.fillRect(0,0,W_ARENA,TAB_Y0-30);this.flashA=Math.max(0,this.flashA-dt*2.5);}
    if(this.flashV>0){fx.fillStyle(0xb0101e,this.flashV);fx.fillRect(0,0,W_ARENA,TAB_Y0-30);this.flashV=Math.max(0,this.flashV-dtR*2.2);}
    // vida baixa: as bordas pulsam em vermelho, no ritmo de um coração
    if(L&&L.musica&&!L.acabou&&L.hp/L.hpMax<.3){const bat=Math.pow(Math.max(0,Math.sin(real/260)),6),a=.18+.22*bat;
      for(let k=0;k<6;k++){fx.lineStyle(6,0x9a0a1a,a*(1-k/6));fx.strokeRect(3+k*6,3+k*6,W_ARENA-6-k*12,TAB_Y0-36-k*12);}}
    // queda: escurece e escreve devagar
    if(this.morteEm){const u=lim((real-this.morteEm-500)/1400,0,1);fx.fillStyle(0x000000,.55*u);fx.fillRect(0,0,W_ARENA,TAB_Y0-30);
      this.tMorte.setAlpha(u).setScale(1+.06*(1-u));this.tMorteSub.setAlpha(lim(u*2-1,0,1));}
    this.atualizarFiltros(real,dtR,possuido);
    this.desenharHud(L,tA,dtR);this.desenharTab(L,tA);
    if(this.sprPool)for(let i=this.sprI;i<this.sprPool.length;i++)if(this.sprPool[i].visible)this.sprPool[i].setVisible(false);
  },
  /* ---------- atmosfera dos palcos pintados ---------- */
  prepararClima(id){
    const C=this.clima=CLIMA[id]||CLIMA.c1,n={chuva:70,poeira:42,brasas:34,vagalumes:16,cinzas:46}[C.tipo]||0;
    this.gotas=poucoMov?[]:Array.from({length:n},()=>({x:Math.random()*W_ARENA,y:Math.random()*CHAO,v:C.tipo==='chuva'?260+Math.random()*160:6+Math.random()*16,f:Math.random()*TAU,r:.6+Math.random()*1.1}));
  },
  atmosfera(gp,real,fb){
    const P=this.palco||PALCOS.c1,C=this.clima||CLIMA.c1,luz=C.cor||P.luz,gl=this.gLuz;
    // fachos de luz vindos do alto, respirando devagar
    if(gl&&C.raios)C.raios.forEach((x0,i)=>{const pul=.75+.25*Math.sin(real/1700+i*2.1),inc=18+i*7;
      for(const [w0,w1,a] of [[10,40,.075],[18,66,.045],[28,100,.025]]){gl.fillStyle(luz,a*pul);gl.fillPoints([{x:x0-w0,y:0},{x:x0+w0,y:0},{x:x0+inc+w1,y:CHAO},{x:x0+inc-w1,y:CHAO}],true);}});
    // poça de luz no chão, sob a luta
    if(gl){gl.fillStyle(luz,.05+.03*fb);gl.fillEllipse(W_ARENA/2,CHAO+2,560,26);gl.fillStyle(luz,.05);gl.fillEllipse(W_ARENA/2,CHAO+2,300,12);}
    // névoa rasteira em três faixas que andam em velocidades diferentes
    for(let k=0;k<3;k++){const vel=18+k*11,off=(real/1000*vel+k*210)%260,y=CHAO-2-k*9;gp.fillStyle(C.nevoa||0x9a94b0,.045-.01*k);
      for(let x=-260+off;x<W_ARENA+260;x+=260){gp.fillEllipse(x,y,250,16+k*6);gp.fillEllipse(x+120,y+3,180,10+k*4);}}
  },
  desenharClima(gc,dt,real){
    gc.clear();const C=this.clima||CLIMA.c1,P=this.palco||PALCOS.c1,G=this.gotas;if(!G.length)return;
    if(C.tipo==='chuva'){gc.lineStyle(1,0x9fc3e8,.22);for(const d of G){d.y+=d.v*dt;d.x-=d.v*.18*dt;if(d.y>CHAO){d.y=-10;d.x=Math.random()*(W_ARENA+60);gc.fillStyle(0x9fc3e8,.25);gc.fillRect(d.x,CHAO-1,3,1);}gc.lineBetween(d.x,d.y,d.x+2,d.y-9);}return;}
    for(const d of G){d.f+=dt;
      if(C.tipo==='brasas'){d.y-=d.v*1.6*dt;d.x+=Math.sin(d.f*1.3)*.4;if(d.y<-4){d.y=CHAO;d.x=Math.random()*W_ARENA;}const a=.5+.5*Math.sin(real/90+d.f*7);gc.fillStyle(C.cor||0xff8a3c,.75*a);gc.fillRect(d.x,d.y,1.6,1.6);}
      else if(C.tipo==='vagalumes'){d.x+=Math.sin(d.f*.7)*.5;d.y+=Math.cos(d.f*.5)*.35;if(d.y>CHAO-4)d.y=CHAO-60;const a=Math.max(0,Math.sin(d.f*1.6));gc.fillStyle(0xd8ff8a,.18*a);gc.fillCircle(d.x,d.y,4);gc.fillStyle(0xeaffb0,.9*a);gc.fillCircle(d.x,d.y,1.2);}
      else if(C.tipo==='cinzas'){d.y+=d.v*.9*dt;d.x+=Math.sin(d.f*1.1)*.5-.15;if(d.y>CHAO){d.y=-4;d.x=Math.random()*(W_ARENA+40);}gc.fillStyle(C.cor?0x7a4040:0x8a8a94,.55);gc.fillRect(d.x,d.y,d.r*1.6,d.r);}
      else{d.y+=Math.sin(d.f*.6)*.12;d.x+=d.v*.25*dt;if(d.x>W_ARENA+4)d.x=-4;
        // poeira só aparece quando passa pela luz
        const perto=(C.raios||[W_ARENA/2]).some(x0=>Math.abs(d.x-(x0+d.y/CHAO*25))<30+d.y/CHAO*50);gc.fillStyle(P.luz,perto?.55:.12);gc.fillCircle(d.x,d.y,d.r);}}
  },
  /* ---------- lutadores pintados na arena ---------- */
  // pega uma imagem livre do conjunto e posiciona conforme a pose do quadro
  sprite(b,{alpha=1,tint=null,modo='mult',escala=1,depth=2,dx=0}={}){
    const im=this.sprPool&&this.sprPool[this.sprI++];if(!im)return null;
    im.setTexture(b.chave).setOrigin(b.flip?1-b.ax:b.ax,1).setPosition(b.x+dx,b.y).setRotation(b.ang)
      .setScale(b.sx*escala,b.sy*escala).setFlipX(b.flip).setAlpha(b.alfa*alpha).setDepth(depth).setVisible(true);
    if(tint==null)im.clearTint();else im.setTint(tint).setTintMode(modo==='fill'?Phaser.TintModes.FILL:Phaser.TintModes.MULTIPLY);
    return im;
  },
  pose(L,agora){const b=poseBoneco(L,agora);return b&&this.cena&&this.cena.textures.exists(b.chave)?b:null;},
  // luz do palco nos personagens: um toque da cor do cenário para eles não parecerem recortados
  luzPalco(){const P=this.palco||PALCOS.c1,m=(a,b,t)=>{const c=k=>Math.round(lerp((a>>k)&255,(b>>k)&255,t));return (c(16)<<16)|(c(8)<<8)|c(0);};return m(0xffffff,P.luz,.14);},
  lutador(g,L,agora,claro,depth){
    const b=this.pose(L,agora);if(!b){desenharLutador(g,L,agora,claro);return;}
    this.sprite(b,{depth,tint:claro?0xfff4dc:this.luzPalco(),modo:claro?'fill':'mult',alpha:claro?.95:1});
    this.ambiente(L,b,agora);
  },
  fantasma(g,F,agora,cor){const b=this.pose(F,agora);if(!b){desenharLutador(g,F,agora,false);return;}
    this.sprite(b,{depth:1.85,tint:cor,modo:'fill',alpha:1});},
  // contorno brilhante: duas cópias chapadas na cor, um pouco maiores, atrás do personagem
  aura(g,L,agora,cor,a,w){const b=this.pose(L,agora);if(!b){desenharAura(g,L,agora,cor,a,w);return;}
    const k=w/2;this.sprite(b,{depth:1.9,tint:cor,modo:'fill',alpha:a*.9,escala:1+.035*k});this.sprite(b,{depth:1.89,tint:cor,modo:'fill',alpha:a*.45,escala:1+.075*k});},
  sombras(g,Fs,agora){for(const F of Fs){const b=this.pose(F,agora);const w=b?b.w*.62:46,alt=b&&b.voa?.55:1;
    g.fillStyle(0x000000,.42*alt);g.fillEllipse(F.x,CHAO+1,w*alt,7*alt);g.fillStyle(0x000000,.25*alt);g.fillEllipse(F.x,CHAO+1,w*1.4*alt,11*alt);}},
  // partículas próprias de cada personagem (moscas no carniçal, brasas no lobo, névoa no espectro…)
  ambiente(L,b,agora){
    const J=JEITO[L.traje.sp],p=J&&J.part;if(!p||poucoMov||L.anim==='ko'||Math.random()>p.n)return;
    const x=b.x+(Math.random()-.5)*b.w*.6,y=b.y-Math.random()*b.h*.9,A=this.amb||(this.amb=[]);if(A.length>160)return;
    const v={brasa:[0,-28,1.6],fumaca:[4,-14,2.2],esporo:[0,-10,2.4],mosca:[0,0,1.8],nevoa:[-6,-4,1.6],poeira:[0,30,1.1]}[p.tipo];
    A.push({x,y,vx:v[0]+(Math.random()-.5)*12,vy:v[1]*(.6+Math.random()*.8),vida:v[2],ini:v[2],tipo:p.tipo,cor:p.cor,cx:b.x,cy:b.y-b.h*.6,fase:Math.random()*TAU});
  },
  desenharAmbiente(fx,dt,real){
    const A=this.amb;if(!A||!A.length)return;
    this.amb=A.filter(q=>(q.vida-=dt)>0);
    for(const q of this.amb){const u=1-q.vida/q.ini,a=Math.sin(Math.min(1,u)*Math.PI);
      if(q.tipo==='mosca'){q.fase+=dt*9;q.x=q.cx+Math.cos(q.fase)*18+Math.sin(q.fase*2.3)*6;q.y=q.cy+Math.sin(q.fase*1.4)*14;fx.fillStyle(q.cor,.9*a);fx.fillRect(q.x,q.y,2,1.5);continue;}
      q.x+=q.vx*dt+(q.tipo==='esporo'||q.tipo==='brasa'?Math.sin(real/300+q.fase)*.3:0);q.y+=q.vy*dt;
      if(q.tipo==='nevoa'||q.tipo==='fumaca'){fx.fillStyle(q.cor,(q.tipo==='nevoa'?.16:.22)*a);fx.fillCircle(q.x,q.y,3+u*9);}
      else if(q.tipo==='brasa'){const pis=.6+.4*Math.sin(real/60+q.fase);fx.fillStyle(q.cor,a*pis);fx.fillRect(q.x,q.y,2,2);fx.fillStyle(q.cor,.25*a);fx.fillCircle(q.x+1,q.y+1,3);}
      else{fx.fillStyle(q.cor,.7*a);fx.fillCircle(q.x,q.y,q.tipo==='esporo'?1.6:1.2);}}
  },
  desenharEspeciais(fx,agora,real,quebrado){
    const v=this.vilao,h=this.heroi;
    // ondas de choque
    this.choques=this.choques.filter(s=>{const u=(agora-s.ini)/340;if(u<0)return true;if(u>=1)return false;
      fx.lineStyle(5*(1-u)+1,s.cor,1-u);fx.strokeCircle(s.x,s.y,s.r*(.25+u*.9));return true;});
    // cortes secos (abafado)
    this.cortes=this.cortes.filter(s=>{const u=(agora-s.ini)/200;if(u<0)return true;if(u>=1)return false;
      const L2=30*(.4+u),cx=Math.cos(s.ang)*L2,cy=Math.sin(s.ang)*L2;fx.lineStyle(4*(1-u)+1,s.cor,1-u);fx.lineBetween(s.x-cx,s.y-cy,s.x+cx,s.y+cy);
      fx.lineStyle(1.5,0xffffff,(1-u)*.8);fx.lineBetween(s.x-cx*.7,s.y-cy*.7,s.x+cx*.7,s.y+cy*.7);return true;});
    // feixe ondulado (vibrato): a onda corre da guitarra até o inimigo
    this.feixes=this.feixes.filter(f=>{const u=(agora-f.ini)/f.dur;if(u<0)return true;if(u>=1)return false;
      const x0=h.x+26,x1=v.x-12,y0=CHAO-58,alc=Math.min(1,u*2.2),fim=x0+(x1-x0)*alc,amp=10*(1-u*.6);
      for(const [lw,a,cor] of [[6,.35*(1-u),f.cor],[2.5,.95*(1-u),f.cor],[1,1-u,0xffffff]]){fx.lineStyle(lw,cor,a);fx.beginPath();fx.moveTo(x0,y0);
        for(let x=x0;x<=fim;x+=4)fx.lineTo(x,y0+Math.sin((x-x0)/9-agora/40)*amp*Math.sin(Math.PI*(x-x0)/(x1-x0||1)));fx.strokePath();}
      return true;});
    // meia-lua (puxada): sobe em arco e corta
    this.luas=this.luas.filter(l=>{const u=(agora-l.ini)/l.dur;if(u<0)return true;if(u>=1.25)return false;const k=Math.min(1,u);
      const x=lerp(h.x+30,v.x,k),y=CHAO-30-Math.sin(k*Math.PI)*70-k*20,a=u>1?1-(u-1)/.25:1,r=26+k*10,rot=-1.2+k*2.4;
      fx.lineStyle(7,l.cor,.35*a);fx.beginPath();fx.arc(x,y,r,rot-1.3,rot+1.3);fx.strokePath();
      fx.lineStyle(3,l.cor,.95*a);fx.beginPath();fx.arc(x,y,r,rot-1.2,rot+1.2);fx.strokePath();
      fx.lineStyle(1.2,0xffffff,a);fx.beginPath();fx.arc(x,y,r-2,rot-1,rot+1);fx.strokePath();return true;});
    // atordoado: estrelas girando sobre a cabeça do inimigo
    if(quebrado){const cx=v.x,cy=CHAO-132;for(let i=0;i<3;i++){const a=real/260+i*TAU/3,x=cx+Math.cos(a)*16,y=cy+Math.sin(a)*5;
      fx.fillStyle(0xffe28a,.9);fx.fillTriangle(x,y-4,x-3.5,y+2.5,x+3.5,y+2.5);fx.fillTriangle(x,y+4.5,x-3.5,y-1.5,x+3.5,y-1.5);}}
  },
  atualizarFiltros(real,dt,possuido){
    const F=this.fx;this.barril=Math.max(1,this.barril-dt*.35);if(!F)return;
    F.barril.amount=this.barril;
    const m=F.cor.colorMatrix;m.reset();
    if(this.morteEm){const u=lim((real-this.morteEm)/900,0,1);m.saturate(-.6*u,true);m.brightness(1-.2*u,true);}
    else if(possuido){m.saturate(.25,true);m.hue(8*Math.sin(real/180),true);}
    else if(this.emFase2){m.saturate(.15,true);m.hue(-6,true);}
    F.brilho.blend.amount=possuido?.8:this.emFase2?.65:.45;
  },
  desenharHud(L,tA,dt){
    const g=this.gHud;g.clear();if(!L||!L.musica)return;
    const vj=lim(L.hp/L.hpMax,0,1),vi=lim(L.ihp/L.ihpMax,0,1);
    this.vidaJ=lerp(this.vidaJ,vj,.25);this.vidaI=lerp(this.vidaI,vi,.25);this.fantJ=Math.max(this.vidaJ,this.fantJ-dt*.35);this.fantI=Math.max(this.vidaI,this.fantI-dt*.35);
    const bw=250,bh=12,y=12;
    const barra=(x,v,f,esq)=>{g.fillStyle(0x0d0a10,1);g.fillRect(x-2,y-2,bw+4,bh+4);g.fillStyle(0x3a1414,1);g.fillRect(x,y,bw,bh);
      g.fillStyle(0xe0574d,1);esq?g.fillRect(x+bw*(1-f),y,bw*f,bh):g.fillRect(x,y,bw*f,bh);
      g.fillStyle(v>.3?0xe9a13b:0xe0574d,1);esq?g.fillRect(x+bw*(1-v),y,bw*v,bh):g.fillRect(x,y,bw*v,bh);
      g.fillStyle(0xffffff,.25);esq?g.fillRect(x+bw*(1-v),y,bw*v,3):g.fillRect(x,y,bw*v,3);
      g.lineStyle(1,0xe4d9c0,.7);g.strokeRect(x-2,y-2,bw+4,bh+4);};
    barra(16,this.vidaJ,this.fantJ,true);barra(W_ARENA-16-bw,this.vidaI,this.fantI,false);
    // chefe: marca na metade da barra, onde ele muda de fase
    if(this.chefe){const xm=W_ARENA-16-bw+bw*.5;g.fillStyle(this.emFase2?0xff2b4a:0xffcf7a,1);g.fillRect(xm-1,y-4,2,bh+8);}
    // possessão: a barra fica magenta; a metade é marcada porque dali já dá para ativar
    const fu=lim(L.furia/100,0,1),furioso=L.possuido&&L.possuido(tA)&&!L.acabou;
    const restoP=furioso?lim((L.furiaAte-tA)/(16*L.beatS),0,1):fu;
    g.fillStyle(0x0d0a10,1);g.fillRect(16,y+bh+5,120,5);g.fillStyle(furioso?0xff4fd8:fu>=.5?0xd23aa8:0x6a2a5a,1);g.fillRect(16,y+bh+5,120*restoP,5);
    g.fillStyle(0xe4d9c0,.6);g.fillRect(16+60,y+bh+4,1,7);
    this.tFuria.setPosition(140,y+bh+1).setText(furioso?'Possuído':fu>=1?'Possessão cheia':fu>=.5&&!Mic.on?'E: possessão':'');
    // ira (enche com o dano recebido) e postura do inimigo (enche com os seus acertos)
    const ira=lim((L.ira||0)/100,0,1),pIra=ira>=1?.6+.4*Math.sin(performance.now()/90):1;
    g.fillStyle(0x0d0a10,1);g.fillRect(16,y+bh+12,120,4);g.fillStyle(ira>=1?0xff2b4a:0x9a2a2a,pIra);g.fillRect(16,y+bh+12,120*ira,4);
    const tI=ira>=1?'Ira: revanche pronta':ira>0?'Ira':'';if(this.tIra.text!==tI)this.tIra.setText(tI);this.tIra.setPosition(140,y+bh+12);
    const qb=L.quebrado&&L.quebrado(),po=qb?1:lim((L.postura||0)/100,0,1),xP=W_ARENA-16-120;
    g.fillStyle(0x0d0a10,1);g.fillRect(xP,y+bh+5,120,5);g.fillStyle(qb?0xffe28a:po>.75?0xffcf7a:0xb08a3a,qb?.6+.4*Math.sin(performance.now()/70):1);g.fillRect(xP+120*(1-po),y+bh+5,120*po,5);
    const tP=qb?'Atordoado':po>0?'Postura':'';if(this.tPost.text!==tP)this.tPost.setText(tP);this.tPost.setPosition(xP-4,y+bh+1);
    const resta=Math.max(0,Math.ceil(L.fimT-tA));this.tTempo.setText(L.fimT?String(Math.min(99,resta)):'99');
    if(L.combo>=3){this.tCombo.setText(`${L.combo} golpes`).setAlpha(1);}else this.tCombo.setAlpha(Math.max(0,this.tCombo.alpha-dt*3));
    // placar com multiplicador de sequência
    const mu=L.mult?L.mult():1;this.tPlacar.setText(`${fmt(L.placar||0)}${mu>1?'   ×'+mu:''}`).setColor(mu>=4?'#ff4fd8':mu>1?'#ffcf7a':'#e4d9c0');
    // estilo: letra grande, nome e o quanto falta para cair
    const es=L.estilo||0;
    if(es>0&&!L.acabou){const r=L.estiloRank(),R=RANKS[r],frac=(es-r*100)/100;
      if(this.tRank.text!==R.l)this.tRank.setText(R.l);this.tRank.setColor(R.css).setAlpha(1);this.tRankNome.setText(R.nome).setAlpha(.9);
      const pop=Math.max(0,1-(performance.now()-this.rankPop)/260);this.tRank.setScale(1+.35*pop);
      const bx=W_ARENA-18-70,by=116;g.fillStyle(0x0d0a10,.9);g.fillRect(bx-1,by-1,72,5);g.fillStyle(R.cor,1);g.fillRect(bx,by,70*lim(r===6?es/700:frac,0,1),3);}
    else{this.tRank.setAlpha(Math.max(0,this.tRank.alpha-dt*2));this.tRankNome.setAlpha(this.tRank.alpha);}
  },
  desenharTab(L,tA){
    const g=this.gTab;g.clear();this.pool.forEach(t=>t.setVisible(false));let pi=0;
    const usa=(x,y,txt,cor)=>{const t=this.pool[pi++];if(!t)return;t.setPosition(x,y).setText(txt).setColor(cor).setVisible(true);};
    // cordas e linha de golpe
    for(let s=1;s<=6;s++){g.lineStyle(.8+(s-1)*.3,0x6f6658,.9);g.lineBetween(20,TAB_Y(s),W_ARENA,TAB_Y(s));}
    if(!L||!L.musica)return;
    const pxs=L.pxPorSeg,x=t=>LINHA_GOLPE+(t-tA)*pxs,xMax=W_ARENA+30;
    // compassos e zonas de vez
    for(const z of L.zonas){const x0=x(z.t0),x1=x(z.t1);if(x1<0||x0>xMax)continue;
      g.fillStyle(z.quem==='inimigo'?0x5a1a18:0x4a3214,.28);g.fillRect(Math.max(20,x0),TAB_Y0-10,Math.min(xMax,x1)-Math.max(20,x0),TAB_DY*5+20);}
    for(const t of L.compassos){const xx=x(t);if(xx<20||xx>xMax)continue;g.lineStyle(1,0x4a4250,1);g.lineBetween(xx,TAB_Y0-10,xx,TAB_Y(6)+10);}
    const pulso=1+.25*Math.max(0,1-((performance.now()-(this.batidaEm||0))/180));
    const possuido=L.possuido&&L.possuido(tA)&&!L.acabou,corLinha=possuido?0xff4fd8:0xe9a13b;
    const fe=Math.max(0,1-(performance.now()-(this.flashTab||0))/350);if(fe>0){g.fillStyle(0x9ff6ff,.35*fe);g.fillRect(LINHA_GOLPE-14,TAB_Y0-12,28,TAB_DY*5+24);}
    g.lineStyle(3*pulso,corLinha,.9);g.lineBetween(LINHA_GOLPE,TAB_Y0-12,LINHA_GOLPE,TAB_Y(6)+12);
    const dica=L.dicaAtiva();
    const desenharNota=(n,dono)=>{const xx=x(n.t);if(xx<LINHA_GOLPE-40||xx>xMax)return;
      const en=dono==='jogador'&&n.energia&&!n.res;
      const corpo=dono==='inimigo'?(n.forte?0xd0213a:0x8a2a24):n.res==='errou'?0x4a4250:n.res?0x76a893:en?0x9ff6ff:0xe9a13b,alfa=n.res&&n.res!=='errou'?Math.max(0,1-(tA-n.t)*3):1;
      const yN=n.acorde||n.livre||n.rotulo?TAB_Y(3.5):TAB_Y(n.s);
      // golpe vermelho do inimigo: anel pulsando e um "!" em cima
      if(dono==='inimigo'&&n.forte&&!n.aparado&&alfa>.2){const pu=.5+.5*Math.sin(performance.now()/80);g.lineStyle(2,0xff2b4a,.5+.5*pu);g.strokeCircle(xx,yN,n.acorde?18:12+pu*2);usa(xx,TAB_Y0-17,'!','#ff5a6e');}
      // sinal de técnica: o desenho diz como tocar
      if(n.tec&&alfa>.2){const T=TECNICAS[n.tec],cc=T.cor,css=corCss(cc);
        if(n.acorde){const ss=ACORDES[n.acorde].frets.map((f,i)=>f>=0?6-i:0).filter(Boolean);usa(xx,TAB_Y(Math.min(...ss))-19,T.sinal,css);}
        else{const y=yN;if((!n.res||n.res==='errou')&&!n.rotulo&&!n.livre){g.lineStyle(2,cc,.85);g.strokeCircle(xx,y,11);}
          if(n.tec==='deslize'){g.lineStyle(2,cc,.9);g.lineBetween(xx-26,y+5,xx-11,y-2);usa(xx-31,y,String(n.de),css);}
          else if(n.tec==='vibrato'){g.lineStyle(2,cc,.9);g.beginPath();g.moveTo(xx+11,y);for(let k=0;k<=28;k+=2)g.lineTo(xx+11+k,y+Math.sin(k/2.2)*3);g.strokePath();}
          else if(n.tec==='puxada'){g.lineStyle(2,cc,.9);g.beginPath();g.moveTo(xx+10,y);g.lineTo(xx+18,y-2);g.lineTo(xx+21,y-12);g.strokePath();g.fillStyle(cc,.9);g.fillTriangle(xx+21,y-17,xx+17,y-10,xx+25,y-10);}
          usa(xx,y-(n.s===1||n.rotulo?17:15),T.sinal,css);}}
      if(en){const pu=.5+.5*Math.sin(performance.now()/110+n.t*7),yy=n.acorde||n.livre||n.rotulo?TAB_Y(3.5):TAB_Y(n.s);g.lineStyle(2,0x9ff6ff,.45+.45*pu);g.strokeCircle(xx,yy,n.acorde||n.rotulo?16:12+pu*2);}
      if(n.acorde){const ss=ACORDES[n.acorde].frets.map((f,i)=>f>=0?6-i:0).filter(Boolean),y0=TAB_Y(Math.min(...ss))-9,y1=TAB_Y(Math.max(...ss))+9;
        g.fillStyle(0x0d0a10,alfa);g.fillRoundedRect(xx-12,y0-2,24,y1-y0+4,6);g.fillStyle(corpo,alfa);g.fillRoundedRect(xx-10,y0,20,y1-y0,5);
        if(alfa>.2)usa(xx,(y0+y1)/2,n.acorde,dono==='inimigo'?'#f4ecd8':'#1d1307');return;}
      if(n.livre){g.fillStyle(corpo,alfa);g.fillTriangle(xx,TAB_Y(1)-6,xx-10,TAB_Y(3.5),xx+10,TAB_Y(3.5));g.fillTriangle(xx,TAB_Y(6)+6,xx-10,TAB_Y(3.5),xx+10,TAB_Y(3.5));
        if(alfa>.2)usa(xx,TAB_Y(3.5),'★','#1d1307');return;}
      if(n.rotulo){const y=TAB_Y(3.5);g.fillStyle(0x0d0a10,alfa);g.fillRoundedRect(xx-32,y-10,64,20,8);g.fillStyle(corpo,alfa);g.fillRoundedRect(xx-30,y-8,60,16,7);
        if(alfa>.2)usa(xx,y,n.rotulo,'#1d1307');return;}
      const y=TAB_Y(n.s);g.fillStyle(0x0d0a10,alfa);g.fillCircle(xx,y,9);g.fillStyle(corpo,alfa);g.fillCircle(xx,y,7.5);
      if(alfa>.2){usa(xx,y,String(n.f),'#1d1307');if(dica&&dono==='jogador'&&!n.res)usa(xx,y-14,nPT(n.midi),'#ffcf7a');}};
    for(const n of L.notasIni)desenharNota(n,'inimigo');
    for(const n of L.notas)desenharNota(n,'jogador');
  },
};
