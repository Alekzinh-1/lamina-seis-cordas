/* =====================================================================
   Teoria musical
   ===================================================================== */
const NOTA_PT=['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'];
const NOTA_EN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const SOLTA={1:64,2:59,3:55,4:50,5:45,6:40};            // MIDI das cordas soltas (afinação padrão)
const NOME_CORDA={1:'Mi aguda',2:'Si',3:'Sol',4:'Ré',5:'Lá',6:'Mi grave'};
const LETRA_CORDA={1:'e',2:'B',3:'G',4:'D',5:'A',6:'E'};
const DESCR_CORDA={1:'a mais fina, perto do chão',2:'a segunda mais fina',3:'a terceira de baixo para cima',4:'a terceira de cima para baixo',5:'a segunda mais grossa',6:'a mais grossa, perto do seu rosto'};
const pc=m=>((m%12)+12)%12;
const nPT=m=>NOTA_PT[pc(m)];
const nCompleta=m=>`${NOTA_PT[pc(m)]} (${NOTA_EN[pc(m)]})`;
const midiFreq=m=>440*Math.pow(2,(m-69)/12);
const freqMidi=f=>69+12*Math.log2(f/440);
const casaTxt=f=>f===0?'solta':'casa '+f;

// frets e dedos na ordem corda 6 → corda 1. -1 = não tocar
const ACORDES={
  Em:{nome:'Mi menor', frets:[0,2,2,0,0,0],  dedos:[0,2,3,0,0,0]},
  Am:{nome:'Lá menor', frets:[-1,0,2,2,1,0], dedos:[0,0,2,3,1,0]},
  E: {nome:'Mi maior', frets:[0,2,2,1,0,0],  dedos:[0,2,3,1,0,0]},
  A: {nome:'Lá maior', frets:[-1,0,2,2,2,0], dedos:[0,0,1,2,3,0]},
  D: {nome:'Ré maior', frets:[-1,-1,0,2,3,2],dedos:[0,0,0,1,3,2]},
  G: {nome:'Sol maior',frets:[3,2,0,0,0,3],  dedos:[2,1,0,0,0,3]},
  C: {nome:'Dó maior', frets:[-1,3,2,0,1,0], dedos:[0,3,2,0,1,0]},
};
function pcsAcorde(n){const s=new Set();ACORDES[n].frets.forEach((f,i)=>{if(f>=0)s.add(pc(SOLTA[6-i]+f));});return [...s];}
function marcasAcorde(n){const c=ACORDES[n],m=[];c.frets.forEach((f,i)=>{const s=6-i;if(f>0)m.push({s,f,txt:String(c.dedos[i])});else if(f===0)m.push({s,f:0,txt:'O',cls:'solta'});else m.push({s,f:0,txt:'X',cls:'muda'});});return m;}

const PENTA=[[6,5],[6,8],[5,5],[5,7],[4,5],[4,7],[3,5],[3,7],[2,5],[2,8],[1,5],[1,8]];
const P_AGUDAS=[[1,0],[1,1],[1,3],[2,0],[2,1],[2,3],[3,0],[3,2]];
const P_GRAVES=[[4,0],[4,2],[4,3],[5,0],[5,2],[5,3],[6,0],[6,1],[6,3]];
const ODE=[[1,0],[1,0],[1,1],[1,3],[1,3],[1,1],[1,0],[2,3],[2,1],[2,1],[2,3],[1,0],[1,0],[2,3],[2,3]];
const ODE2=[[1,0],[1,0],[1,1],[1,3],[1,3],[1,1],[1,0],[2,3],[2,1],[2,1],[2,3],[1,0],[2,3],[2,1],[2,1]];
const ESTRELA1=[[2,1],[2,1],[1,3],[1,3],[1,5],[1,5],[1,3]];
const ESTRELA2=[[1,1],[1,1],[1,0],[1,0],[2,3],[2,3],[2,1]];
const MARCHA=[[6,0],[6,3],[5,0],[5,1],[5,0],[6,3],[6,0]];

