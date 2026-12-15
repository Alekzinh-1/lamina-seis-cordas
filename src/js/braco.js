/* =====================================================================
   Braço da guitarra (SVG interativo)
   ===================================================================== */
class Braco{
  constructor(host,op={}){
    this.op=Object.assign({interativo:true,casas:12,modo:'nota'},op);
    this.host=host;this.forma=[0,0,0,0,0,0];this.cb=null;this.montar();
  }
  x(n){const C=this.op.casas;return n<=0?62:62+918*(1-Math.pow(2,-n/12))/(1-Math.pow(2,-C/12));}
  cx(f){return f===0?38:(this.x(f-1)+this.x(f))/2;}
  y(s){return 25+(s-1)*30;}
  montar(){
    const C=this.op.casas,svg=sv('svg',{viewBox:'0 0 1000 204',class:'braco',role:'img','aria-label':'Braço da guitarra. A corda 1 fica em cima.'});
    sv('rect',{x:62,y:10,width:918,height:170,class:'madeira'},svg);
    for(const n of [3,5,7,9])if(n<=C)sv('circle',{cx:this.cx(n),cy:95,r:6,class:'marcador'},svg);
    if(C>=12){sv('circle',{cx:this.cx(12),cy:65,r:6,class:'marcador'},svg);sv('circle',{cx:this.cx(12),cy:125,r:6,class:'marcador'},svg);}
    for(let n=1;n<=C;n++){sv('line',{x1:this.x(n),y1:10,x2:this.x(n),y2:180,class:'traste'},svg);const t=sv('text',{x:this.cx(n),y:198,class:'num-casa'},svg);t.textContent=n;}
    sv('rect',{x:57,y:8,width:9,height:174,class:'pestana-b'},svg);
    this.linhas={};
    for(let s=1;s<=6;s++){
      const t=sv('text',{x:6,y:this.y(s),class:'rot-corda'},svg);t.textContent=LETRA_CORDA[s];
      this.linhas[s]=sv('line',{x1:22,y1:this.y(s),x2:1000,y2:this.y(s),class:'corda','stroke-width':.9+(s-1)*.42},svg);
    }
    this.gMarcas=sv('g',{class:'marcas'},svg);this.gForma=sv('g',{class:'forma'},svg);this.gFlash=sv('g',{class:'flash'},svg);
    if(this.op.interativo){
      const g=sv('g',{},svg);
      for(let s=1;s<=6;s++)for(let f=0;f<=C;f++){
        const x0=f===0?0:this.x(f-1)+(f===1?4:0),x1=this.x(f);
        const r=sv('rect',{x:x0,y:this.y(s)-15,width:x1-x0,height:30,class:'celula'},g);
        const tt=sv('title',{},r);tt.textContent=`Corda ${s}, ${casaTxt(f)}: ${nCompleta(SOLTA[s]+f)}`;
        r.addEventListener('pointerdown',e=>{e.preventDefault();this.toque(s,f,e);});
      }
      // gestos de técnica (só no braço da luta): arrastar pela corda, balançar e atravessar a corda
      if(this.op.arrastar){
        svg.addEventListener('contextmenu',e=>e.preventDefault());
        svg.addEventListener('pointermove',e=>this.gesto(e));
        const fim=()=>{this.arr=null;};svg.addEventListener('pointerup',fim);svg.addEventListener('pointercancel',fim);
      }
    }
    this.host.innerHTML='';this.host.appendChild(svg);this.svg=svg;
  }
  pontoSvg(e){const p=this.svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=this.svg.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0};}
  casaEm(x){if(x<62)return 0;for(let f=1;f<=this.op.casas;f++)if(x<this.x(f))return f;return this.op.casas;}
  gesto(e){
    const A=this.arr;if(!A||this.op.modo!=='nota'||!this.cb)return;const p=this.pontoSvg(e);
    // deslize: a casa sob o ponteiro mudou, na mesma corda
    const f2=this.casaEm(p.x);
    if(f2!==A.f&&f2>0&&!A.puxou){A.f=f2;this.vibrar(A.s);this.cb({kind:'note',midi:SOLTA[A.s]+f2,s:A.s,f:f2,t:performance.now(),src:'clique',legato:true});}
    // puxada: atravessar mais de meia corda para cima ou para baixo
    if(!A.puxou&&!A.vib&&Math.abs(p.y-A.y0)>=17){A.puxou=true;this.cb({kind:'tec',tipo:'puxada',src:'clique'});}
    // vibrato: balançar de leve (inversões de pelo menos 5 unidades)
    if(A.dir>0){if(p.y>A.ext)A.ext=p.y;else if(A.ext-p.y>=5){A.rev++;A.dir=-1;A.ext=p.y;}}
    else{if(p.y<A.ext)A.ext=p.y;else if(p.y-A.ext>=5){A.rev++;A.dir=1;A.ext=p.y;}}
    if(!A.vib&&!A.puxou&&A.rev>=4){A.vib=true;this.cb({kind:'tec',tipo:'vibrato',carga:Math.min(1,.5+(performance.now()-A.t)/2000),src:'clique'});}
  }
  toque(s,f,e){
    Som.init();
    if(this.op.modo==='forma'){
      const i=6-s;
      if(f===0)this.forma[i]=this.forma[i]===0?-1:0;else this.forma[i]=this.forma[i]===f?0:f;
      this.desenharForma();
      if(this.forma[i]>=0){if(!this.op.mudo)Som.nota(SOLTA[s]+this.forma[i]);this.vibrar(s);}
    }else{
      if(!this.op.mudo)Som.nota(SOLTA[s]+f);this.vibrar(s);
      const forte=!!(e&&e.shiftKey),abafado=!!(e&&(e.altKey||e.button===2));
      if(this.op.arrastar&&e){const y=this.pontoSvg(e).y;this.arr={s,f,y0:y,ext:y,dir:1,rev:0,t:performance.now()};try{this.svg.setPointerCapture(e.pointerId);}catch(_){}}
      if(this.cb)this.cb({kind:'note',midi:SOLTA[s]+f,s,f,t:performance.now(),src:'clique',forte,abafado});
    }
  }
  palhetar(){
    Som.init();if(!this.op.mudo)Som.acorde(this.forma);
    for(let i=0;i<6;i++)if(this.forma[i]>=0)this.vibrar(6-i);
    if(this.cb)this.cb({kind:'shape',frets:[...this.forma],t:performance.now(),src:'clique'});
  }
  soltar(){this.forma=[0,0,0,0,0,0];this.desenharForma();}
  desenharForma(){
    this.gForma.innerHTML='';if(this.op.modo!=='forma')return;
    for(let i=0;i<6;i++){const s=6-i,f=this.forma[i];
      if(f>0){const g=sv('g',{class:'du'},this.gForma);sv('circle',{cx:this.cx(f),cy:this.y(s),r:10},g);}
      else{const g=sv('g',{class:'du '+(f<0?'x':'o')},this.gForma);const t=sv('text',{x:this.cx(0),y:this.y(s)},g);t.textContent=f<0?'X':'O';}
    }
  }
  marcas(lista){
    this.gMarcas.innerHTML='';
    for(const m of lista||[]){const g=sv('g',{class:'mk '+(m.cls||'')},this.gMarcas);
      sv('circle',{cx:this.cx(m.f),cy:this.y(m.s),r:13.5},g);
      if(m.txt){const t=sv('text',{x:this.cx(m.f),y:this.y(m.s)},g);t.textContent=m.txt;}}
  }
  anel(s,f,bom){const c=sv('circle',{cx:this.cx(f),cy:this.y(s),r:10,class:'anel '+(bom?'bom':'mau')},this.gFlash);setTimeout(()=>c.remove(),650);}
  vibrar(s){const l=this.linhas[s];if(!l)return;l.classList.remove('vibra');void l.getBoundingClientRect();l.classList.add('vibra');}
  modo(m){this.op.modo=m;this.desenharForma();}
}

/* ---------- diagramas, tablaturas, filas ---------- */
function diagramaAcorde(nome,tam=1){
  const c=ACORDES[nome],svg=sv('svg',{viewBox:'0 0 130 168',width:130*tam,height:168*tam,class:'diag',role:'img','aria-label':`Diagrama do acorde ${nome}, ${c.nome}`});
  const x0=20,dx=18,y0=44,dy=24;
  const t=sv('text',{x:65,y:13,class:'t'},svg);t.textContent=nome;
  sv('rect',{x:x0-1,y:y0-4,width:dx*5+2,height:5,fill:'#dacfb5'},svg);
  for(let k=1;k<=5;k++)sv('line',{x1:x0,y1:y0+k*dy,x2:x0+5*dx,y2:y0+k*dy,'stroke-width':1.2},svg);
  for(let i=0;i<6;i++)sv('line',{x1:x0+i*dx,y1:y0,x2:x0+i*dx,y2:y0+5*dy,'stroke-width':.8+(5-i)*.25},svg);
  c.frets.forEach((f,i)=>{const x=x0+i*dx;
    if(f<0){const tx=sv('text',{x,y:y0-14,class:'xo'},svg);tx.textContent='X';}
    else if(f===0){sv('circle',{cx:x,cy:y0-14,r:4.5,fill:'none',stroke:'#ab9f8b','stroke-width':1.4},svg);}
    else{sv('circle',{cx:x,cy:y0+(f-.5)*dy,r:8,class:'dd'},svg);const tx=sv('text',{x,y:y0+(f-.5)*dy,class:'dt'},svg);tx.textContent=c.dedos[i];}
  });
  return svg;
}
function tabSvg(notas,cursor=-1){
  const n=notas.length,W=44+n*40,svg=sv('svg',{viewBox:`0 0 ${W} 122`,width:W,class:'tab',role:'img','aria-label':'Tablatura'});
  for(let s=1;s<=6;s++){const y=12+(s-1)*19;sv('line',{x1:26,y1:y,x2:W-6,y2:y},svg);const t=sv('text',{x:12,y,class:'le'},svg);t.textContent=LETRA_CORDA[s];}
  notas.forEach((p,i)=>{const s=p.s??p[0],f=p.f??p[1],x=48+i*40,y=12+(s-1)*19;
    const g=sv('g',{class:'n'+(i===cursor?' atual':i<cursor?' feito':'')},svg);
    sv('rect',{x:x-11,y:y-10,width:22,height:20,rx:3},g);const t=sv('text',{x,y},g);t.textContent=f;});
  return svg;
}
function filaAcordes(passos,atual,res){
  const d=el('div',{class:'fila-acordes'});
  passos.forEach((n,i)=>{let c='';if(res&&res[i]===true)c='feito';else if(res&&res[i]===false)c='falhou';else if(!res&&i<atual)c='feito';if(i===atual)c='atual';d.appendChild(el('span',{class:c},n));});
  return d;
}
function estrelasHtml(n){let s='';for(let i=0;i<3;i++)s+=i<n?'★':'<span class="apagada">★</span>';return `<span class="estrelas" aria-label="${n} de 3 estrelas">${s}</span>`;}

/* ---------- desenho da anatomia ---------- */
function anatomiaSvg(){
  const svg=sv('svg',{viewBox:'0 0 920 300',style:'width:100%;max-width:920px;display:block',role:'img','aria-label':'Partes do instrumento: cabeça e tarraxas, pestana, trastes, casas, braço, corpo, boca e ponte.'});
  const cor={corpo:'#4a3426',braco:'#2e2219',cab:'#3a2a1f',linha:'#e9a13b',txt:'#e4d9c0'};
  sv('ellipse',{cx:620,cy:150,rx:92,ry:100,fill:cor.corpo},svg);
  sv('ellipse',{cx:770,cy:150,rx:122,ry:128,fill:cor.corpo},svg);
  sv('circle',{cx:640,cy:150,r:34,fill:'#140f12'},svg);
  sv('rect',{x:790,y:132,width:16,height:36,rx:3,fill:'#1d1512'},svg);
  sv('path',{d:'M20 118 L122 128 L122 172 L20 182 Z',fill:cor.cab},svg);
  for(let i=0;i<3;i++){sv('circle',{cx:40+i*30,cy:108,r:8,fill:'#8d8473'},svg);sv('circle',{cx:40+i*30,cy:192,r:8,fill:'#8d8473'},svg);}
  sv('rect',{x:122,y:128,width:420,height:44,fill:cor.braco},svg);
  sv('rect',{x:118,y:126,width:7,height:48,fill:'#dacfb5'},svg);
  const tr=n=>125+500*(1-Math.pow(2,-n/12));
  for(let n=1;n<=14;n++)sv('line',{x1:tr(n),y1:128,x2:tr(n),y2:172,stroke:'#90877a','stroke-width':2},svg);
  for(let s=0;s<6;s++){const y=133+s*6.8;sv('line',{x1:122,y1:y,x2:798,y2:y,stroke:'#cdbf9e','stroke-width':.6+s*.25},svg);
    const px=40+(s%3)*30,py=s<3?118:182;sv('line',{x1:px,y1:py,x2:122,y2:y,stroke:'#cdbf9e','stroke-width':.5},svg);}
  const rot=(x1,y1,x2,y2,tx,ty,txt,anc='start')=>{sv('line',{x1,y1,x2,y2,stroke:cor.linha,'stroke-width':1},svg);sv('circle',{cx:x1,cy:y1,r:3,fill:cor.linha},svg);
    const t=sv('text',{x:tx,y:ty,fill:cor.txt,'font-size':15,'text-anchor':anc},svg);t.textContent=txt;};
  rot(70,120,70,52,30,42,'Cabeça e tarraxas');
  rot(121,174,121,240,121,258,'Pestana','middle');
  rot(tr(3),128,tr(3),66,tr(3)-10,56,'Trastes');
  rot((tr(4)+tr(5))/2,170,(tr(4)+tr(5))/2,270,(tr(4)+tr(5))/2-8,290,'Casa: o espaço entre dois trastes');
  rot(470,150,470,90,470,80,'Braço','middle');
  rot(640,160,640,268,640,288,'Boca (violão) ou captadores (guitarra)','middle');
  rot(800,40,800,20,800,14,'Corpo','middle');
  rot(806,150,868,96,870,88,'Ponte');
  return svg;
}

