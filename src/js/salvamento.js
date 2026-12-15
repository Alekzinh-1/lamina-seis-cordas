/* =====================================================================
   Salvamento
   ===================================================================== */
const CHAVE='laminaSeisCordas.v1';
const Save=(()=>{const base={xp:0,feitos:{},dominio:{},recordeArena:0,licoes:{},memoria:{},orfeia:{frases:[],theta:null},ofensiva:{dias:0,ultimo:''},hoje:{dia:'',xp:0},meta:30,ajustes:{entrada:'clique',oitava:true,vol:.8,gate:.012,fluxo:0,latencia:0,fones:false},iniciado:false};
  let d=null;try{d=JSON.parse(localStorage.getItem(CHAVE));}catch(e){}
  if(!d)return base;
  // saves antigos: ecos, frascos e implantes saíram do jogo
  ['ecos','mancha','implantes','equipados','frascoNivel'].forEach(k=>delete d[k]);
  const s=Object.assign(base,d,{ajustes:Object.assign(base.ajustes,d.ajustes||{})});
  // quem já venceu capítulos não precisa refazer as lições deles
  for(const id in s.feitos)if(!s.licoes[id])s.licoes[id]=[1,1,1];
  return s;})();
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(Save));}catch(e){}}
const nivel=()=>1+Math.floor(Math.sqrt(Save.xp/80));
const xpDoNivel=n=>80*(n-1)*(n-1);
const vigorMax=()=>100+(nivel()-1)*10;
// Domínio: acertos, tentativas e tempo médio de resposta de cada nota e acorde.
// Os inimigos sorteiam com mais frequência o que você mais erra ou demora (repetição espaçada simples).
const chaveNota=(s,f)=>`n${s}-${f}`,chaveAcorde=n=>`a${n}`;
function registrar(chave,ok,ms){const d=Save.dominio[chave]||(Save.dominio[chave]={n:0,ok:0,t:0});d.n++;if(ok){d.ok++;if(ms>0)d.t=d.t?Math.round(d.t*.7+ms*.3):Math.round(ms);}salvar();}
const precisao=d=>d?(d.ok+1)/(d.n+2):.5;
function pesoItem(chave){const d=Save.dominio[chave];if(!d)return 2;let w=1+3*(1-precisao(d));if(d.t>4000)w+=1;if(d.n<3)w+=.5;return w;}
function sorteiaPeso(lista,chave,evitar){
  const ops=lista.length>1&&evitar!=null?lista.filter(x=>chave(x)!==evitar):lista;
  let tot=0;const ws=ops.map(x=>{const w=pesoItem(chave(x));tot+=w;return w;});
  let r=Math.random()*tot;for(let i=0;i<ops.length;i++){r-=ws[i];if(r<=0)return ops[i];}return ops[ops.length-1];
}

