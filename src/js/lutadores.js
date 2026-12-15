/* =====================================================================
   Arena de arcade (Phaser 4)
   640 x 360 em pixel art. Em cima, as barras de vida; no meio, os lutadores;
   embaixo, a tablatura que corre da direita para a esquerda até a linha de golpe.
   ===================================================================== */
const W_ARENA=640,H_ARENA=360,CHAO=226,LINHA_GOLPE=78,TAB_Y0=262,TAB_DY=16;
const TAB_Y=s=>TAB_Y0+(s-1)*TAB_DY;
const lerp=(a,b,t)=>a+(b-a)*t;
const hexCss=c=>'#'+c.toString(16).padStart(6,'0');
// poses: ângulos em graus (0 = para baixo, positivo = para a frente)
const POSE0={dx:0,dy:0,agacha:0,tronco:0,cabeca:0,bF:60,cF:70,bT:20,cT:80,pF:14,jF:-12,pT:-14,jT:-8,rot:0};
const ANIMS={
  parado:[[0,{}]],
  guarda:[[0,{bF:85,cF:95,bT:60,cT:95,tronco:-4,agacha:4}]],
  leve:[[0,{bT:20,cT:80}],[.35,{bT:55,cT:20,tronco:6,dx:4}],[1,{}]],
  medio:[[0,{}],[.4,{bF:95,cF:5,bT:70,cT:30,tronco:14,dx:14,pF:30,jF:-20}],[1,{}]],
  pesado:[[0,{}],[.35,{bF:165,cF:10,bT:150,cT:20,tronco:-10,agacha:-4}],[.6,{bF:85,cF:0,bT:70,cT:10,tronco:22,dx:16,agacha:6,pF:34,jF:-30}],[1,{}]],
  especial:[[0,{}],[.4,{bF:170,cF:0,bT:160,cT:10,tronco:-14,agacha:-8,dy:-10}],[.7,{bF:95,cF:0,bT:80,cT:0,tronco:18,dx:18}],[1,{}]],
  soco:[[0,{}],[.4,{bF:92,cF:0,tronco:12,dx:12,pF:26,jF:-18}],[1,{}]],
  chute:[[0,{}],[.4,{pF:85,jF:0,tronco:-12,bF:40,cF:90,dx:6}],[1,{}]],
  dano:[[0,{tronco:-22,cabeca:-15,dx:-10,bF:40,bT:10}],[1,{}]],
  provoca:[[0,{}],[.5,{bF:150,cF:30,cabeca:-10}],[1,{}]],
  ko:[[0,{tronco:-20,dx:-10}],[.5,{rot:-80,dx:-40,dy:-10}],[1,{rot:-90,dx:-50,dy:0}]],
  vitoria:[[0,{}],[.5,{bF:170,cF:0,bT:165,cT:0,dy:-6}],[1,{bF:170,cF:0,bT:165,cT:0,dy:0}]],
  beber:[[0,{}],[.3,{bF:160,cF:150,cabeca:-28,tronco:-8,agacha:3}],[.8,{bF:160,cF:150,cabeca:-28,tronco:-8,agacha:3}],[1,{}]],
};
const DUR_ANIM={leve:.18,medio:.26,pesado:.36,especial:.6,soco:.24,chute:.3,dano:.28,provoca:.6,ko:.8,vitoria:.6,beber:.7};
class Lutador{
  constructor(traje,x,dir){this.traje=traje;this.x=x;this.dir=dir;this.anim='parado';this.ini=0;this.fixo=false;this.bob=0;this.pisca=0;}
  fazer(a,agora){if(this.fixo&&a!=='ko'&&a!=='vitoria')return;this.anim=a;this.ini=agora;if(a==='ko'||a==='vitoria')this.fixo=true;}
  pose(agora){
    const kf=ANIMS[this.anim],dur=DUR_ANIM[this.anim]||1;let u=(agora-this.ini)/1000/dur;
    if(u>=1&&!this.fixo&&this.anim!=='guarda'&&this.anim!=='parado'){this.anim='parado';return {...POSE0};}
    u=Math.min(1,Math.max(0,u));let a=kf[0],b=kf[kf.length-1];
    for(let i=0;i<kf.length-1;i++)if(u>=kf[i][0]&&u<=kf[i+1][0]){a=kf[i];b=kf[i+1];break;}
    const t=b[0]>a[0]?(u-a[0])/(b[0]-a[0]):1,e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,P={};
    for(const k in POSE0){const va=a[1][k]??POSE0[k],vb=b[1][k]??POSE0[k];P[k]=lerp(va,vb,e);}
    return P;
  }
}
function juntas(L,P,agora){
  const T=L.traje,S=T.escala||1,dir=L.dir,rad=Math.PI/180;
  const flut=T.flutua?Math.sin(agora/400)*4-10:0;
  const q={x:L.x+P.dx*dir*S,y:CHAO+flut+P.dy-(48-P.agacha)*S+L.bob};
  const pt=(o,len,a)=>({x:o.x+Math.sin(a*rad)*len*S*dir,y:o.y+Math.cos(a*rad)*len*S});
  const inc=P.tronco+(T.curva||0);
  const ombro=pt(q,30,180-inc),pesc=pt(q,34,180-inc),cab=pt(pesc,10,180-inc-P.cabeca);
  const cF=pt(ombro,17,P.bF),mF=pt(cF,16,P.bF+P.cF),cT=pt(ombro,17,P.bT),mT=pt(cT,16,P.bT+P.cT);
  const jF=pt(q,24,P.pF),pF=pt(jF,24,P.pF+P.jF),jT=pt(q,24,P.pT),pT=pt(jT,24,P.pT+P.jT);
  const J={q,ombro,pesc,cab,cF,mF,cT,mT,jF,pF,jT,pT};
  if(P.rot){const piv={x:L.x+P.dx*dir*S,y:CHAO},a=P.rot*rad*dir,c=Math.cos(a),s=Math.sin(a);
    for(const k in J){const p=J[k],dx=p.x-piv.x,dy=p.y-piv.y;J[k]={x:piv.x+dx*c-dy*s,y:piv.y+dx*s+dy*c};}}
  return J;
}
function escurecer(c,f){const r=(c>>16)&255,g=(c>>8)&255,b=c&255;return (Math.round(r*f)<<16)|(Math.round(g*f)<<8)|Math.round(b*f);}
function desenharLutador(g,L,agora,claro){
  const T=L.traje,P=L.pose(agora),J=juntas(L,P,agora),S=T.escala||1,dir=L.dir,A=T.alfa||1;
  const contorno=0x0d0a10,branco=claro?.9:0;
  const cor=c=>claro?0xf4ecd8:c;
  const membro=(a,b,w,c)=>{g.lineStyle((w+3)*S,contorno,A);g.lineBetween(a.x,a.y,b.x,b.y);g.lineStyle(w*S,cor(c),A);g.lineBetween(a.x,a.y,b.x,b.y);};
  // capa e asas ficam atrás de tudo
  if(T.capa||T.manto){const sw=Math.sin(agora/300)*4;g.fillStyle(cor(escurecer(T.detalhe,.7)),A);
    g.fillTriangle(J.ombro.x-6*dir,J.ombro.y,J.ombro.x+4*dir,J.ombro.y,J.q.x-(22+sw)*dir*S,CHAO-2+(T.manto?0:-8));}
  if(T.asas){const ab=Math.sin(agora/180)*6;g.fillStyle(cor(escurecer(T.pele,.6)),A);
    g.fillTriangle(J.ombro.x,J.ombro.y+4,J.ombro.x-46*dir*S,J.ombro.y-30-ab,J.ombro.x-30*dir*S,J.ombro.y+18);
    g.fillTriangle(J.ombro.x,J.ombro.y+4,J.ombro.x-30*dir*S,J.ombro.y-38-ab,J.ombro.x-14*dir*S,J.ombro.y+10);}
  // perna e braço de trás (mais escuros)
  if(!T.flutua){membro(J.q,J.jT,8,escurecer(T.roupa,.7));membro(J.jT,J.pT,7,escurecer(T.roupa,.7));}
  membro(J.ombro,J.cT,7,escurecer(T.pele,.75));membro(J.cT,J.mT,6,escurecer(T.pele,.75));
  // tronco
  if(T.flutua){g.fillStyle(cor(T.roupa),A*.85);const b=J.q,w=16*S;g.fillTriangle(b.x-w,b.y-6,b.x+w,b.y-6,b.x-dir*10,b.y+34+Math.sin(agora/200)*3);}
  membro(J.q,J.ombro,15,T.roupa);
  if(T.manto){g.fillStyle(cor(T.roupa),A);g.fillTriangle(J.q.x-14*S,J.q.y-6,J.q.x+14*S,J.q.y-6,J.q.x,CHAO-2);g.fillTriangle(J.q.x-14*S,CHAO-2,J.q.x+14*S,CHAO-2,J.q.x,J.q.y);}
  g.lineStyle(3*S,cor(T.detalhe),A);g.lineBetween(J.q.x-6*S,J.q.y-4,J.q.x+6*S,J.q.y-4);
  if(!T.flutua&&!T.manto){membro(J.q,J.jF,8,T.roupa);membro(J.jF,J.pF,7,T.roupa);g.fillStyle(cor(contorno),A);g.fillRect(J.pF.x-4*S+(dir>0?2:-2),J.pF.y-3,9*S,4*S);}
  // cabeça
  const h=J.cab,r=9*S;g.fillStyle(contorno,A);g.fillCircle(h.x,h.y,r+2);g.fillStyle(cor(T.pele),A);g.fillCircle(h.x,h.y,r);
  desenharCabeca(g,T,h,r,dir,agora,A,cor);
  // olhos brilhando
  g.fillStyle(claro?0xffffff:T.olho,1);g.fillRect(h.x+(3*dir)*S-1,h.y-2*S,3*S,2*S);
  // braço da frente e arma
  membro(J.ombro,J.cF,7,T.pele);membro(J.cF,J.mF,6,T.pele);
  desenharArma(g,T,J,dir,S,agora,A,cor,contorno);
  return J;
}
function desenharCabeca(g,T,h,r,dir,agora,A,cor){
  switch(T.cabeca){
    case 'cabelo':g.fillStyle(cor(0x1d1612),A);g.fillCircle(h.x-2*dir,h.y-3,r);const v=Math.sin(agora/250)*2;
      g.fillTriangle(h.x-2*dir,h.y-6,h.x-(r+12)*dir,h.y+10+v,h.x-4*dir,h.y+8);break;
    case 'capuz':g.fillStyle(cor(T.roupa),A);g.fillTriangle(h.x-r-3,h.y+r,h.x+r+3,h.y+r,h.x-4*dir,h.y-r-10);g.fillStyle(0x0d0a10,A);g.fillCircle(h.x+2*dir,h.y+1,r*.65);break;
    case 'chapeu':g.fillStyle(cor(T.roupa),A);g.fillRect(h.x-r-6,h.y-r+1,2*r+12,4);g.fillTriangle(h.x-r+1,h.y-r+2,h.x+r-1,h.y-r+2,h.x-10*dir,h.y-r-22);break;
    case 'chifres':g.lineStyle(4,cor(0xd8ccae),A);g.beginPath();g.moveTo(h.x-4,h.y-r+2);g.lineTo(h.x-10*dir,h.y-r-10);g.lineTo(h.x-4*dir,h.y-r-16);g.strokePath();
      g.beginPath();g.moveTo(h.x+4,h.y-r+2);g.lineTo(h.x+2*dir,h.y-r-12);g.strokePath();break;
    case 'coroa':g.fillStyle(cor(0xd9a441),A);g.fillRect(h.x-r,h.y-r-2,2*r,5);for(let i=0;i<4;i++)g.fillTriangle(h.x-r+i*r/1.5,h.y-r-1,h.x-r+i*r/1.5+5,h.y-r-1,h.x-r+i*r/1.5+2.5,h.y-r-10);break;
    case 'elmo':g.fillStyle(cor(T.pele),A);g.fillRect(h.x-r-1,h.y-r-1,2*r+2,2*r);g.fillStyle(0x0d0a10,A);g.fillRect(h.x-r+(dir>0?4:0),h.y-2,r*2-4,3);
      g.fillStyle(cor(T.detalhe),A);g.fillTriangle(h.x-2,h.y-r-1,h.x+2,h.y-r-1,h.x-16*dir,h.y-r-6+Math.sin(agora/220)*2);break;
    case 'caveira':g.fillStyle(0x0d0a10,A);g.fillRect(h.x+(dir>0?0:-6),h.y-3,6,4);g.fillRect(h.x-2,h.y+4,5,2);break;
    case 'lobo':g.fillStyle(cor(T.pele),A);g.fillTriangle(h.x,h.y-2,h.x,h.y+6,h.x+16*dir,h.y+3);g.fillTriangle(h.x-6,h.y-r+2,h.x-2,h.y-r+2,h.x-5*dir,h.y-r-9);g.fillTriangle(h.x+2,h.y-r+2,h.x+6,h.y-r+2,h.x+4*dir,h.y-r-9);break;
    case 'careca':g.fillStyle(cor(escurecer(T.pele,.8)),A);g.fillRect(h.x-r+2,h.y+3,2*r-4,2);break;
  }
}
function desenharArma(g,T,J,dir,S,agora,A,cor,contorno){
  const m=J.mF;
  switch(T.arma){
    case 'guitarra':{ // a guitarra-machado: corpo na mão de trás, braço passando pela mão da frente
      const a=J.mT,b=J.mF,dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,vx=-uy,vy=ux;
      const P=(u,v)=>({x:a.x+ux*u+vx*v,y:a.y+uy*u+vy*v});
      const fim=P(l+20,0);g.lineStyle(6,contorno,1);g.lineBetween(a.x,a.y,fim.x,fim.y);g.lineStyle(3,cor(0x3a2a20),1);g.lineBetween(a.x,a.y,fim.x,fim.y);
      const c1=[P(-16,-10),P(-6,-14),P(6,-7),P(6,7),P(-6,13),P(-20,9),P(-24,-2)];g.fillStyle(contorno,1);g.fillPoints(c1.map(p=>({x:p.x+(p.x>a.x?1:-1),y:p.y+(p.y>a.y?1:-1)})),true);
      g.fillStyle(cor(0xa3302a),1);g.fillPoints(c1,true);g.fillStyle(cor(0xe4d9c0),1);const pc1=P(-6,0);g.fillCircle(pc1.x,pc1.y,2.5);
      const hd=P(l+20,0),hd2=P(l+28,-5);g.lineStyle(5,cor(0xe9a13b),1);g.lineBetween(hd.x,hd.y,hd2.x,hd2.y);
      membroSimples(g,J.mT,3,T.pele);break;}
    case 'garras':g.lineStyle(2,cor(0xe4d9c0),A);for(let i=-1;i<=1;i++)g.lineBetween(m.x,m.y,m.x+9*dir,m.y+i*4-3);break;
    case 'espada':{const ang=Math.atan2(J.mF.y-J.cF.y,J.mF.x-J.cF.x),ex=m.x+Math.cos(ang)*34,ey=m.y+Math.sin(ang)*34;
      g.lineStyle(5,contorno,A);g.lineBetween(m.x,m.y,ex,ey);g.lineStyle(3,cor(0xcfd8e0),A);g.lineBetween(m.x,m.y,ex,ey);g.lineStyle(3,cor(T.detalhe),A);g.lineBetween(m.x-4,m.y+4,m.x+4,m.y-4);break;}
    case 'lanca':g.lineStyle(3,cor(0x6d5a40),A);g.lineBetween(m.x-20*dir,m.y+20,m.x+30*dir,m.y-26);g.fillStyle(cor(0xd8ccae),A);g.fillTriangle(m.x+30*dir,m.y-26,m.x+24*dir,m.y-20,m.x+40*dir,m.y-36);break;
    case 'orbe':{const pul=3+Math.sin(agora/150)*1.5;g.fillStyle(T.olho,.35);g.fillCircle(m.x+3*dir,m.y-4,pul+5);g.fillStyle(T.olho,1);g.fillCircle(m.x+3*dir,m.y-4,pul);break;}
    case 'cajado':g.lineStyle(3,cor(0x4a3a2a),A);g.lineBetween(m.x,m.y+26,m.x+4*dir,m.y-30);g.fillStyle(T.olho,1);g.fillCircle(m.x+4*dir,m.y-32,4+Math.sin(agora/180));break;
  }
}
function membroSimples(g,p,r,c){g.fillStyle(c,1);g.fillCircle(p.x,p.y,r);}

/* ---------- Lutadores pintados: duas poses por personagem, animadas por código ----------
   A pose de base respira e se inclina com o esqueleto da animação; nos golpes entra a pose de ataque.
   Cada personagem tem um jeito próprio: ritmo da respiração, tremor, flutuação e partículas. */
for(const k in INIMIGOS)INIMIGOS[k].sp=k;HEROI.sp='heroi';
const JEITO={
  heroi:{resp:.014,ritmo:520},
  carnical:{resp:.03,ritmo:260,tremor:1.4,part:{tipo:'mosca',cor:0x1d1a14,n:.12}},
  espectro:{resp:.018,ritmo:760,part:{tipo:'nevoa',cor:0xbfe0ff,n:.45}},
  sentinela:{resp:.004,ritmo:1000,part:{tipo:'brasa',cor:0xff6a3c,n:.04}},
  cultista:{resp:.012,ritmo:640,part:{tipo:'fumaca',cor:0x6a5a6a,n:.22}},
  bruxa:{resp:.02,ritmo:450,part:{tipo:'esporo',cor:0xb8ff6a,n:.3}},
  gargula:{resp:.004,ritmo:1200,part:{tipo:'poeira',cor:0x9a90a8,n:.14}},
  lobo:{resp:.026,ritmo:330,part:{tipo:'brasa',cor:0xff8a3c,n:.5}},
  cavaleiro:{resp:.007,ritmo:880},
  rei:{resp:.009,ritmo:980,part:{tipo:'brasa',cor:0xff3b2f,n:.35}},
};
const GOLPES_ANIM={leve:1,medio:1,pesado:1,especial:1,soco:1,chute:1};
// onde e como desenhar o sprite neste quadro (ou null se o personagem não tem sprite)
function poseBoneco(L,agora){
  const T=L.traje;if(!T.sp||typeof SPRITES_INFO==='undefined')return null;
  const J=JEITO[T.sp]||JEITO.heroi,P=L.pose(agora),dir=L.dir,rad=Math.PI/180;
  const u=(agora-L.ini)/1000/(DUR_ANIM[L.anim]||1),golpe=!!GOLPES_ANIM[L.anim]&&u>.08&&u<.86;
  const pose=golpe?'ataque':'base',info=SPRITES_INFO[T.sp+'-'+pose];if(!info)return null;
  const calmo=L.anim==='parado'||L.anim==='guarda',resp=calmo?Math.sin(agora/J.ritmo+(dir>0?0:1.7)):0;
  const tre=J.tremor&&calmo?(Math.sin(agora/37)*Math.sin(agora/91))*J.tremor:0;
  const flut=T.flutua?Math.sin(agora/400)*4-9:0;
  const sy=(1-P.agacha/140)*(1+resp*J.resp),sx=(1+P.agacha/300)*(1-resp*J.resp*.5);
  const ang=((golpe?P.tronco*.12:P.tronco*.38)+(P.cabeca||0)*.12+P.rot)*dir*rad;
  let y=CHAO+flut+P.dy+L.bob*.6;if(P.rot)y-=Math.abs(Math.sin(P.rot*rad))*info[0]*.32;
  return {chave:'sp-'+T.sp+'-'+pose,w:info[0],h:info[1],ax:info[2],x:L.x+P.dx*dir+tre,y,ang,sx,sy,flip:dir<0,alfa:T.alfa||1,voa:!!T.flutua||P.dy<-2};
}
// versão em canvas 2D (cena das lições)
const imgsBoneco={};
function bonecoCanvas(c,L,agora,escala=1){
  const b=poseBoneco(L,agora);if(!b)return false;
  let im=imgsBoneco[b.chave];if(!im){im=imgsBoneco[b.chave]=new Image();im.src=SPRITES[b.chave.slice(3)];}
  if(!im.complete||!im.naturalWidth)return false;
  c.save();c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(b.x,CHAO+1,b.w*.34*escala,3.5,0,0,TAU);c.fill();
  c.translate(b.x,b.y);c.rotate(b.ang);c.scale(b.sx*escala*(b.flip?-1:1),b.sy*escala);c.globalAlpha=b.alfa;
  c.drawImage(im,-b.ax*b.w,-b.h,b.w,b.h);c.restore();return true;
}

// clima e luz de cada palco pintado: tipo de partícula, fachos de luz (posição x) e cor da névoa
const CLIMA={c1:{tipo:'poeira',raios:[150,470]},c2:{tipo:'chuva',nevoa:0x7a8aa0},c3:{tipo:'poeira',raios:[120,330,520]},
  c4:{tipo:'brasas',raios:[320],cor:0xffb347},c5:{tipo:'vagalumes',nevoa:0x8aa880},c6:{tipo:'chuva',nevoa:0x8a8070},
  c7:{tipo:'cinzas',raios:[320]},c8:{tipo:'brasas',cor:0xff7a3c,nevoa:0x806060},c9:{tipo:'cinzas',raios:[250,400],cor:0xff5a4a,nevoa:0x6a4050},
  arena:{tipo:'poeira',raios:[200,460],nevoa:0x7aa090}};
const PALCOS={ // cores do fundo por capítulo
  c1:{ceu:[0x1a1520,0x2a1f2e],pedra:0x2e2633,luz:0xe9a13b},c2:{ceu:[0x141822,0x24303e],pedra:0x29303a,luz:0x9fc3e8},
  c3:{ceu:[0x1c1418,0x3a1f1c],pedra:0x33262a,luz:0xffb347},c4:{ceu:[0x151a14,0x26331f],pedra:0x2a3326,luz:0xb8ff6a},
  c5:{ceu:[0x1a1520,0x332244],pedra:0x2e2638,luz:0xc69cff},c6:{ceu:[0x1f1410,0x4a2616],pedra:0x3a2a22,luz:0xff8a3c},
  c7:{ceu:[0x16141f,0x2c2a40],pedra:0x2a2833,luz:0xe8f0ff},c8:{ceu:[0x1f1212,0x4a1c1c],pedra:0x3a2224,luz:0xff5a3c},
  c9:{ceu:[0x120c12,0x3b0f14],pedra:0x241a20,luz:0xff3b2f},arena:{ceu:[0x0f0d12,0x22202a],pedra:0x24212b,luz:0x76a893},
};
