// Palco 3D do modo pixel art (protótipo). O Babylon.js desenha o cenário em 3D numa resolução bem baixa,
// ampliada sem suavizar, e passa tudo pela mesma paleta dos lutadores. Lutadores, efeitos e interface
// continuam no Phaser, num canvas transparente por cima. A câmera gira em volta da linha da luta,
// então o que está perto anda para um lado e o fundo para o outro: é isso que dá a profundidade.
const Mundo3D={ativo:false,falhou:false,_p:null,id:null,LARG:320,
  iniciar(){
    if(this._p)return this._p;
    this._p=(async()=>{
      if(!window.BABYLON)await this.carregarBabylon();
      const B=BABYLON,caixa=document.getElementById('luta-jogo');
      const cv=document.createElement('canvas');cv.className='mundo3d';cv.setAttribute('aria-hidden','true');caixa.prepend(cv);this.canvas=cv;
      const motor=this.motor=new B.Engine(cv,false,{antialias:false,stencil:true,preserveDrawingBuffer:false,powerPreference:'high-performance'},false);
      const cena=this.cena=new B.Scene(motor);cena.clearColor=new B.Color4(.05,.04,.06,1);cena.skipPointerMovePicking=true;
      this.montar(B,cena);
      this.ajustar();new ResizeObserver(()=>this.ajustar()).observe(cv);
      motor.runRenderLoop(()=>{if(!this.visivel())return;this.quadro();cena.render();});
      this.ativo=true;
      const A=Arena;if(A.imgFundo)A.imgFundo.setVisible(false);this.palco(A.palcoId||'c1');
    })().catch(e=>{console.warn('Palco 3D indisponível: fica a pintura',e);this.falhou=true;});
    return this._p;
  },
  // o Babylon vem compactado (9 MB viram 2,6 MB): descompacta com o próprio navegador e roda como script
  async carregarBabylon(){
    const fonte=document.getElementById('babylon-gz');if(!fonte)throw new Error('Babylon.js não está embutido');
    const bin=atob(fonte.textContent.trim()),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    const codigo=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    await new Promise((ok,falha)=>{const url=URL.createObjectURL(new Blob([codigo],{type:'text/javascript'})),s=document.createElement('script');s.src=url;
      s.onload=()=>{URL.revokeObjectURL(url);ok();};s.onerror=()=>{URL.revokeObjectURL(url);try{(0,eval)(codigo);ok();}catch(e){falha(e);}};document.head.appendChild(s);});
  },
  visivel(){const b=document.getElementById('batalha');return b&&b.classList.contains('ativa')&&this.canvas.clientWidth>0;},
  // resolução interna fixa em 320 de largura: cada pixel do 3D vira um bloco na tela, como nos sprites
  ajustar(){const w=this.canvas.clientWidth;if(!w)return;this.motor.setHardwareScalingLevel(w/this.LARG);this.motor.resize();},
  cor(hex,k=1){return new BABYLON.Color3(((hex>>16)&255)/255*k,((hex>>8)&255)/255*k,(hex&255)/255*k);},
  // textura desenhada à mão em canvas, sem suavização
  texturaPixel(nome,w,h,pintar,cena){const B=BABYLON,t=new B.DynamicTexture(nome,{width:w,height:h},cena,false,B.Texture.NEAREST_SAMPLINGMODE);
    const c=t.getContext();c.imageSmoothingEnabled=false;pintar(c,w,h);t.update(false);t.hasAlpha=true;return t;},
  montar(B,cena){
    // câmera um pouco acima, olhando levemente para baixo: aparece o chão em perspectiva atrás da luta
    const cam=this.cam=new B.FreeCamera('cam',new B.Vector3(0,2.2,-11),cena);cam.fov=.8;cam.minZ=.3;cam.maxZ=80;
    this.alvo=new B.Vector3(0,1.2,1);cam.setTarget(this.alvo);
    this.amb=new B.HemisphericLight('amb',new B.Vector3(0,1,-.3),cena);this.amb.intensity=.35;
    // luar vindo do fundo e do alto: as colunas jogam sombras compridas para a frente
    const lua=this.lua=new B.DirectionalLight('lua',new B.Vector3(.35,-1,-.55),cena);lua.position=new B.Vector3(-8,20,30);lua.intensity=.55;
    const sg=this.sombras=new B.ShadowGenerator(512,lua);sg.usePercentageCloserFiltering=false;sg.bias=.002;
    cena.fogMode=B.Scene.FOGMODE_EXP2;cena.fogDensity=.032;

    // pintura do lugar, lá no fundo, do tamanho exato do enquadramento original (com sobra para a câmera andar)
    const fundo=this.fundo=B.MeshBuilder.CreatePlane('pintura',{width:60.6*1.18,height:21.96*1.18},cena);
    fundo.position.set(0,4.68,30);
    const mf=new B.StandardMaterial('mPintura',cena);mf.disableLighting=true;mf.fogEnabled=false;mf.backFaceCulling=false;fundo.material=mf;this.mPintura=mf;

    // chão de lajes, molhado: reflete um pouco o luar e as tochas
    this.mChao=new B.StandardMaterial('mChao',cena);this.mChao.specularColor=new B.Color3(.35,.35,.4);this.mChao.specularPower=24;
    const chao=B.MeshBuilder.CreateGround('chao',{width:60,height:44},cena);chao.position.z=11;chao.material=this.mChao;chao.receiveShadows=true;
    // pedra das colunas e arcos
    this.mPedra=new B.StandardMaterial('mPedra',cena);this.mPedra.specularColor=new B.Color3(.08,.08,.1);
    const pecas=[];
    const coluna=(x,z,alt)=>{
      const base=B.MeshBuilder.CreateBox('b',{width:1.5,height:.5,depth:1.5},cena);base.position.set(x,.25,z);
      const fuste=B.MeshBuilder.CreateBox('f',{width:1,height:alt,depth:1},cena);fuste.position.set(x,.5+alt/2,z);
      const capitel=B.MeshBuilder.CreateBox('c',{width:1.5,height:.45,depth:1.5},cena);capitel.position.set(x,.5+alt+.22,z);
      pecas.push(base,fuste,capitel);return .5+alt+.45;};
    // duas fileiras de colunas que somem na névoa, com arcos ligando umas às outras
    const zs=[-1,5,11,17,23],alt=6.5;
    for(const lado of [-1,1]){const x=lado*7.2;let topo=0;
      zs.forEach(z=>{topo=coluna(x,z,alt);});
      for(let i=0;i<zs.length-1;i++){const z0=zs[i],z1=zs[i+1],r=(z1-z0)/2,meio=(z0+z1)/2,pts=[];
        for(let k=0;k<=14;k++){const a=Math.PI*k/14;pts.push(new B.Vector3(x,topo+Math.sin(a)*r*.8,meio-Math.cos(a)*r));}
        pecas.push(B.MeshBuilder.CreateTube('arco',{path:pts,radius:.32,tessellation:6},cena));}
    }
    // primeiro plano: duas colunas enormes cortadas pelas bordas da tela e uma corrente pendurada
    for(const lado of [-1,1]){const f=B.MeshBuilder.CreateBox('frente',{width:1.4,height:14,depth:1.4},cena);f.position.set(lado*5.3,5,-6.2);pecas.push(f);}
    for(let i=0;i<9;i++){const elo=B.MeshBuilder.CreateTorus('elo',{diameter:.34,thickness:.08,tessellation:8},cena);
      elo.position.set(-3.9,5.6-i*.3,-5.2);elo.rotation.set(Math.PI/2,i%2?Math.PI/2:0,0);pecas.push(elo);}
    // lápides e pedras soltas pelo chão, para o chão não ficar liso
    let sem=7;const rnd=()=>(sem=sem*16807%2147483647)/2147483647;
    for(let i=0;i<16;i++){const lado=rnd()<.5?-1:1,x=lado*(3.6+rnd()*6),z=2+rnd()*20,h=.4+rnd()*1.1;
      const p=B.MeshBuilder.CreateBox('lapide',{width:.5+rnd()*.6,height:h,depth:.25},cena);p.position.set(x,h/2,z);p.rotation.y=(rnd()-.5)*.6;p.rotation.z=(rnd()-.5)*.25;pecas.push(p);}
    for(const p of pecas){p.material=this.mPedra;p.receiveShadows=true;sg.addShadowCaster(p);}

    // tochas nas colunas da frente das fileiras: luz que tremula e chama que brilha
    this.mChama=new B.StandardMaterial('mChama',cena);this.mChama.disableLighting=true;
    this.tochas=[];
    for(const [x,z] of [[-6.4,-1],[6.4,-1],[-6.4,11],[6.4,11]]){
      const suporte=B.MeshBuilder.CreateBox('suporte',{width:.25,height:.7,depth:.25},cena);suporte.position.set(x,3.6,z);suporte.material=this.mPedra;
      const chama=B.MeshBuilder.CreateSphere('chama',{diameter:.42,segments:4},cena);chama.position.set(x,4.15,z);chama.material=this.mChama;
      const luz=new B.PointLight('tocha',new B.Vector3(x+Math.sign(-x)*.6,4.2,z-.4),cena);luz.range=11;luz.intensity=.9;
      this.tochas.push({luz,chama,f:Math.random()*10});
    }
    for(const m of [this.mChao,this.mPedra])m.maxSimultaneousLights=6;
    this.brilho=new B.GlowLayer('brilho',cena,{mainTextureRatio:.5,blurKernelSize:16});this.brilho.intensity=.9;this.brilho.addExcludedMesh(fundo);

    // poeira, brasas ou cinzas em profundidade (o Phaser já faz o clima do plano da luta)
    const pt=this.texturaPixel('ponto',2,2,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,2,2);},cena);
    const ps=this.part=new B.ParticleSystem('ar',260,cena);ps.particleTexture=pt;ps.emitter=new B.Vector3(0,0,8);
    ps.minEmitBox=new B.Vector3(-14,0,-8);ps.maxEmitBox=new B.Vector3(14,9,22);
    ps.minSize=.05;ps.maxSize=.12;ps.minLifeTime=4;ps.maxLifeTime=9;ps.emitRate=40;ps.blendMode=B.ParticleSystem.BLENDMODE_ADD;
    ps.direction1=new B.Vector3(-.15,.05,-.1);ps.direction2=new B.Vector3(.15,.25,.1);ps.minEmitPower=.2;ps.maxEmitPower=.5;ps.updateSpeed=.016;
    ps.start();

    this.paleta(B,cam);
  },
  // passa a imagem 3D pela paleta dos sprites, com pontilhado de Bayer: o 3D vira pixel art
  paleta(B,cam){
    B.Effect.ShadersStore.paletaPixelFragmentShader=`precision highp float;
varying vec2 vUV;uniform sampler2D textureSampler;uniform vec2 tam;uniform vec3 cores[${PALETA_PIXEL.length}];uniform float pont;
float b2(vec2 a){a=floor(a);return fract(dot(a,vec2(.5,a.y*.75)));}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
void main(){vec3 c=texture2D(textureSampler,vUV).rgb;
  c+= (b4(vUV*tam)-.47)*pont;
  vec3 m=cores[0];float dm=1e9;
  for(int i=0;i<${PALETA_PIXEL.length};i++){vec3 d=(c-cores[i])*vec3(.9,1.2,.7);float e=dot(d,d);if(e<dm){dm=e;m=cores[i];}}
  gl_FragColor=vec4(m,1.);}`;
    const arr=[];for(const h of PALETA_PIXEL)arr.push(((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255);
    const pp=new B.PostProcess('paleta','paletaPixel',['tam','cores','pont'],null,1,cam,B.Texture.NEAREST_SAMPLINGMODE,this.motor);
    pp.onApply=ef=>{ef.setFloat2('tam',pp.width,pp.height);ef.setArray3('cores',arr);ef.setFloat('pont',.09);};
  },
  // troca o lugar: pintura do fundo, cor da névoa, da pedra, das tochas e do que voa no ar
  palco(id){
    if(!this.cena||this.id===id)return;this.id=id;const B=BABYLON,P=PALCOS[id]||PALCOS.c1,C=CLIMA[id]||CLIMA.c1;
    const src=FUNDOS_IA[id];
    if(src){const t=new B.Texture(src,this.cena,true,true,B.Texture.NEAREST_SAMPLINGMODE);const velha=this.mPintura.emissiveTexture;this.mPintura.emissiveTexture=t;this.mPintura.diffuseTexture=null;if(velha)velha.dispose();}
    const neb=this.cor(P.ceu[1],1.1);this.cena.fogColor=neb;this.cena.clearColor=new B.Color4(neb.r,neb.g,neb.b,1);
    this.amb.diffuse=this.cor(P.ceu[1],2.2);this.amb.groundColor=this.cor(P.ceu[0],1);
    this.lua.diffuse=this.cor(0x9fb0d8);
    this.mPedra.diffuseColor=this.cor(P.pedra,1.6);
    // lajes do chão: desenhadas com as cores da pedra do lugar
    const pedra=P.pedra,esc=(k)=>{const c=this.cor(pedra,k);return `rgb(${c.r*255|0},${c.g*255|0},${c.b*255|0})`;};
    const velho=this.mChao.diffuseTexture;
    const t=this.texturaPixel('lajes'+id,32,32,(c,w,h)=>{c.fillStyle=esc(1.5);c.fillRect(0,0,w,h);
      let s=id.charCodeAt(id.length-1)*31+5;const r=()=>(s=s*16807%2147483647)/2147483647;
      for(let i=0;i<70;i++){c.fillStyle=r()<.5?esc(1.25):esc(1.8);c.fillRect(r()*w|0,r()*h|0,1+(r()*2|0),1);}
      c.fillStyle=esc(.7);for(let y=0;y<h;y+=8){c.fillRect(0,y,w,1);const o=(y/8)%2?0:8;for(let x=o;x<w;x+=16)c.fillRect(x,y,1,8);}},this.cena);
    t.uScale=14;t.vScale=10;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;this.mChao.diffuseTexture=t;if(velho)velho.dispose();
    const luz=this.cor(P.luz);this.mChama.emissiveColor=luz;for(const T of this.tochas)T.luz.diffuse=luz;
    this.part.color1=new B.Color4(luz.r,luz.g,luz.b,.9);this.part.color2=new B.Color4(.8,.78,.9,.5);this.part.colorDead=new B.Color4(0,0,0,0);
    const sobe=C.tipo==='brasas',cai=C.tipo==='cinzas'||C.tipo==='chuva';
    this.part.gravity=new B.Vector3(0,sobe?.25:cai?-.18:0,0);this.part.emitRate=C.tipo==='chuva'?20:sobe?70:40;
  },
  quadro(){
    const t=performance.now(),A=Arena,cam=this.cam;
    // balanço lento + segue o meio da luta + tremida dos golpes do Phaser
    let x=Math.sin(t/4200)*.55,y=2.2+Math.sin(t/5300)*.12;
    if(A.heroi&&A.vilao)x+=((A.heroi.x+A.vilao.x)/2-320)/320*.9;
    const pc=A.cena&&A.cena.cameras&&A.cena.cameras.main;
    if(pc&&pc.shakeEffect&&pc.shakeEffect.isRunning){x+=(Math.random()-.5)*.18;y+=(Math.random()-.5)*.12;}
    cam.position.x+=(x-cam.position.x)*.08;cam.position.y+=(y-cam.position.y)*.08;
    // no impacto a câmera avança um tiquinho
    const zAlvo=performance.now()<(A.paraAte||0)?-10.6:-11;cam.position.z+=(zAlvo-cam.position.z)*.25;
    cam.setTarget(this.alvo);
    for(const T of this.tochas){T.f+=.11+Math.random()*.08;const k=.85+.2*Math.sin(T.f)+.1*Math.sin(T.f*2.7);T.luz.intensity=.9*k;T.chama.scaling.y=.8+.35*k;}
  }
};
