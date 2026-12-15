// Modo pixel art (protótipo): só entra na montagem com "construir.ps1 -Pixel".
// As pinturas embutidas viram pixel art ao carregar a página: reduz em blocos, troca as cores pelas
// de uma paleta única com pontilhado e contorna os lutadores. As imagens originais continuam no código.
const MODO_PIXEL=true;
// 48 cores em rampas; as sombras puxam para o roxo e as luzes para o amarelo, como na pixel art feita à mão
const PALETA_PIXEL=[
  0x0d0a10,0x1a1424,0x2a2038,0x3e3052,0x5a4870,0x7e6a94, // noite
  0x22232e,0x343848,0x4a5062,0x66707e,0x8c96a0,0xb8c0c4, // pedra
  0x102a3a,0x1a4456,0x236a78,0x2fa0a8,0x5fe0e0,0xb4fff4, // névoa e neon frio
  0x142616,0x22401e,0x3a6228,0x5e8a34,0x92b84a,0xd0e88a, // musgo
  0x3a1a10,0x6a2e14,0xa44c1c,0xe07a26,0xf6b04a,0xffe49a, // fogo e lampião
  0x2a0a14,0x4e0f1c,0x801826,0xb8283a,0xe8505a,0xff8f8a, // sangue
  0x2e1a14,0x4e2e20,0x74482e,0xa06a46,0xc8966a,0xecc8a0, // couro e pele
  0x3a0f3a,0x6a1a64,0xa82c96,0xff4fd8,                   // magia
  0xe4d9c0,0xfff4dc                                      // osso e papel
];
const Pixel={feito:false,pronto:null,
  // cor em OKLab, para achar a cor mais parecida do jeito que o olho vê
  lab(r,g,b){const f=c=>(c/=255)<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);r=f(r);g=f(g);b=f(b);
    const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];},
  paleta:null,cache:new Map(),
  maisPerto(r,g,b){
    const k=((r>>3)<<10)|((g>>3)<<5)|(b>>3);let v=this.cache.get(k);if(v!==undefined)return v;
    if(!this.paleta)this.paleta=PALETA_PIXEL.map(c=>{const rgb=[(c>>16)&255,(c>>8)&255,c&255];return {rgb,lab:this.lab(...rgb)};});
    const L=this.lab((r>>3)*8+4,(g>>3)*8+4,(b>>3)*8+4);let melhor=0,dm=1e9;
    this.paleta.forEach((p,i)=>{const d=(L[0]-p.lab[0])**2*1.4+(L[1]-p.lab[1])**2+(L[2]-p.lab[2])**2;if(d<dm){dm=d;melhor=i;}});
    this.cache.set(k,melhor);return melhor;},
  carregar(src){return new Promise((ok,erro)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=erro;im.src=src;});},
  // bloco: tamanho do pixel; pontilhado: força do xadrez de Bayer; contorno: linha escura em volta do recorte
  converter(im,{bloco=2,pontilhado=.5,contorno=false,contraste=1.08}={}){
    const W=im.naturalWidth,H=im.naturalHeight,w=Math.ceil(W/bloco),h=Math.ceil(H/bloco);
    const p=document.createElement('canvas');p.width=w;p.height=h;const cp=p.getContext('2d',{willReadFrequently:true});
    cp.imageSmoothingEnabled=true;cp.imageSmoothingQuality='high';cp.drawImage(im,0,0,w,h);
    const dados=cp.getImageData(0,0,w,h),d=dados.data,B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],amp=34*pontilhado;
    const solido=new Uint8Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;
      if(d[i+3]<110){d[i+3]=0;continue;}solido[y*w+x]=1;d[i+3]=255;
      const t=(B[(y&3)*4+(x&3)]/16-.47)*amp,aj=c=>Math.max(0,Math.min(255,(c-128)*contraste+128+t));
      const c=PALETA_PIXEL[this.maisPerto(aj(d[i]),aj(d[i+1]),aj(d[i+2]))];d[i]=(c>>16)&255;d[i+1]=(c>>8)&255;d[i+2]=c&255;}
    if(contorno)for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(solido[y*w+x])continue;
      const viz=(x>0&&solido[y*w+x-1])||(x<w-1&&solido[y*w+x+1])||(y>0&&solido[(y-1)*w+x])||(y<h-1&&solido[(y+1)*w+x]);
      if(viz){const i=(y*w+x)*4;d[i]=13;d[i+1]=10;d[i+2]=16;d[i+3]=255;}}
    cp.putImageData(dados,0,0);
    const g=document.createElement('canvas');g.width=W;g.height=H;const cg=g.getContext('2d');cg.imageSmoothingEnabled=false;cg.drawImage(p,0,0,w*bloco,h*bloco);
    return g.toDataURL('image/png');},
  async lote(obj,opc){await Promise.all(Object.keys(obj).map(async k=>{try{obj[k]=this.converter(await this.carregar(obj[k]),opc);}catch(e){console.warn('Pixel art: ficou a pintura',k,e);}}));},
  iniciar(){
    const t0=performance.now();
    this.pronto=Promise.all([
      this.lote(SPRITES,{bloco:2,pontilhado:.3,contorno:true,contraste:1.12}),
      this.lote(FUNDOS_IA,{bloco:2,pontilhado:.55}),
      this.lote(RETRATOS,{bloco:2,pontilhado:.45,contraste:1.1}),
    ]).then(()=>{this.feito=true;console.info('Pixel art pronta em',Math.round(performance.now()-t0),'ms');});
    // o palco 3D fica atrás do canvas do Phaser, no mesmo lugar
    const st=document.createElement('style');
    st.textContent='.luta-jogo{position:relative}.luta-jogo canvas{position:relative;z-index:1}.luta-jogo canvas.mundo3d{position:absolute;inset:0;width:100%;height:100%;z-index:0;image-rendering:pixelated;pointer-events:none}#x-cena{image-rendering:pixelated}';
    document.head.appendChild(st);
    this.ligarArena();
  },
  // ganchos na arena: espera a conversão, usa pixels duros nos lutadores e troca a pintura do fundo pelo palco 3D
  ligarArena(){
    const garantir=Arena.garantir,montar=Arena.montar,fundo=Arena.desenharFundo;
    Arena.garantir=function(){
      if(this.jogo||this._esperando)return;
      const ir=()=>{garantir.call(this);if(typeof Mundo3D!=='undefined')Mundo3D.iniciar();};
      if(Pixel.feito)ir();else{this._esperando=true;Pixel.pronto.then(()=>{this._esperando=false;ir();});}
    };
    Arena.montar=function(c){
      montar.call(this,c);
      c.textures.on('addtexture',k=>{if(k.startsWith('sp-')||k.startsWith('ret-'))try{c.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);}catch(e){}});
    };
    // na primeira luta os retratos ainda estão sendo decodificados: espera um pouco antes de apresentar
    const versus=Arena.versus;
    Arena.versus=function(id,nome,chefe,tentativa=0){
      const c=this.cena,ok=c&&c.textures.exists('ret-heroi')&&c.textures.exists('ret-'+id);
      if(!ok&&tentativa<15&&RETRATOS[id]){setTimeout(()=>this.versus(id,nome,chefe,tentativa+1),80);return;}
      versus.call(this,id,nome,chefe);
    };
    Arena.desenharFundo=function(id){
      fundo.call(this,id);
      if(typeof Mundo3D!=='undefined'&&Mundo3D.ativo){if(this.imgFundo)this.imgFundo.setVisible(false);Mundo3D.palco(id);}
    };
  }
};
Pixel.iniciar();
