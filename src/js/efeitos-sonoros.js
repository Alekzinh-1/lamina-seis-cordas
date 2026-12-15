/* =====================================================================
   ZzFX v1.3.0, Copyright (c) 2019 Frank Force, licença MIT (https://github.com/KilledByAPixel/ZzFX).
   Só o gerador de amostras, adaptado para tocar pelo áudio do jogo. Gera os efeitos sonoros por código.
   ===================================================================== */
function zzfxAmostras(sampleRate,volume=1,randomness=.05,frequency=220,attack=0,sustain=0,release=.1,shape=0,shapeCurve=1,slide=0,deltaSlide=0,pitchJump=0,pitchJumpTime=0,repeatTime=0,noise=0,modulation=0,bitCrush=0,delay=0,sustainVolume=1,decay=0,tremolo=0,filter=0){
  let PI2=Math.PI*2,sign=v=>v<0?-1:1,startSlide=slide*=500*PI2/sampleRate/sampleRate,
    startFrequency=frequency*=(1+randomness*2*Math.random()-randomness)*PI2/sampleRate,
    b=[],t=0,tm=0,i=0,j=1,r=0,c=0,s=0,f,length,
    quality=2,w=PI2*Math.abs(filter)*2/sampleRate,cos=Math.cos(w),alpha=Math.sin(w)/2/quality,
    a0=1+alpha,a1=-2*cos/a0,a2=(1-alpha)/a0,b0=(1+sign(filter)*cos)/2/a0,b1=-(sign(filter)+cos)/a0,b2=b0,x2=0,x1=0,y2=0,y1=0;
  attack=attack*sampleRate+9;decay*=sampleRate;sustain*=sampleRate;release*=sampleRate;delay*=sampleRate;
  deltaSlide*=500*PI2/sampleRate**3;modulation*=PI2/sampleRate;pitchJump*=PI2/sampleRate;pitchJumpTime*=sampleRate;
  repeatTime=repeatTime*sampleRate|0;volume*=.3;
  for(length=attack+decay+sustain+release+delay|0;i<length;b[i++]=s*volume){
    if(!(++c%(bitCrush*100|0))){
      s=shape?shape>1?shape>2?shape>3?Math.sin(t*t):Math.max(Math.min(Math.tan(t),1),-1):1-(2*t/PI2%2+2)%2:1-4*Math.abs(Math.round(t/PI2)-t/PI2):Math.sin(t);
      s=(repeatTime?1-tremolo+tremolo*Math.sin(PI2*i/repeatTime):1)*sign(s)*(Math.abs(s)**shapeCurve)*
        (i<attack?i/attack:i<attack+decay?1-((i-attack)/decay)*(1-sustainVolume):i<attack+decay+sustain?sustainVolume:i<length-delay?(length-i-delay)/release*sustainVolume:0);
      s=delay?s/2+(delay>i?0:(i<length-delay?1:(length-i)/delay)*b[i-delay|0]/2/volume):s;
      if(filter)s=y1=b2*x2+b1*(x2=x1)+b0*(x1=s)-a2*y2-a1*(y2=y1);}
    f=(frequency+=slide+=deltaSlide)*Math.cos(modulation*tm++);t+=f+f*noise*Math.sin(i**5);
    if(j&&++j>pitchJumpTime){frequency+=pitchJump;startFrequency+=pitchJump;j=0;}
    if(repeatTime&&!(++r%repeatTime)){frequency=startFrequency;slide=startSlide;j=j||1;}}
  return b;
}
// Efeitos da luta (parâmetros do ZzFX). Ficam mudos quando o microfone está ligado sem fones.
const Sfx={cache:new Map(),
  P:{rank:[1.1,0,520,.01,.06,.28,1,1.6,,,520,.06,,,,,,.8,.03],
     possessao:[1.6,0,90,.04,.35,.6,2,1.8,-3,,,,,.5,6,.15,.08,.7,.1],
     estrela:[1,0,880,.01,.08,.35,0,1.2,,,440,.05,.05,,,,,.7,.03],
     morte:[2,0,55,.08,.7,1.4,4,2,-1.5,,,,,.9,,.3,.18,.5,.2],
     fase2:[2,0,70,.05,.55,.9,3,2.5,,,,,.12,.5,10,.3,,.6],
     // golpes especiais, revanche, postura quebrada, aviso do golpe vermelho, ira cheia e crítico
     especial:[1.4,0,200,.01,.12,.45,2,1.8,4,,300,.05,,.15,,.1,.04,.7,.05],
     revanche:[2,0,110,.02,.25,.7,3,2.2,6,,220,.08,.06,.3,4,.15,.06,.6,.1],
     quebra:[1.8,0,160,.01,.08,.8,4,2,-8,,,,,.6,,.2,.12,.5,.15],
     aviso:[1,0,980,.005,.04,.12,1,1.4,,,-280,.04,.05,,,,,.6],
     ira:[1.5,0,60,.06,.4,.7,3,2.4,2,,,,.1,.4,8,.25,.08,.6,.1],
     critico:[2,0,90,.005,.1,.9,4,2.4,-4,,480,.03,,.5,,.25,.1,.5,.1],
     // lições: acerto, golpe recebido, coração partido e lição concluída
     certo:[.9,0,660,.01,.05,.22,0,1.3,,,330,.06,,,,,,.8,.02],
     golpe:[1.4,0,120,.01,.06,.25,3,1.6,-6,,,,,.3,,.2,.05,.6],
     coracao:[1,0,300,.01,.12,.4,2,1.4,-12,,,,.08,,,.1,,.7],
     concluiu:[1,0,523,.02,.2,.6,0,1.2,,,262,.12,.1,,,,,.8,.05]},
  tocar(nome,vol=1){
    if(!Som.ctx||ecoNoMic()||Orfeia.gravando)return;const c=Som.ctx;let b=this.cache.get(nome);
    if(!b){const d=zzfxAmostras(c.sampleRate,...this.P[nome]);b=c.createBuffer(1,Math.max(1,d.length),c.sampleRate);b.getChannelData(0).set(d);this.cache.set(nome,b);}
    const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(Som.mestre);s.start();}
};

