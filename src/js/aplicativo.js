/* =====================================================================
   Aplicativo instalável (PWA)
   Só vale quando o jogo vem de um site (https ou localhost): aí ele ganha ícone,
   abre em tela cheia e guarda uma cópia para jogar sem internet.
   Aberto como arquivo no computador, nada disso é carregado e o jogo segue igual.
   ===================================================================== */
(function aplicativo(){
  const site=location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1';
  // o protótipo em pixel art não vira aplicativo: não registra o service worker do jogo
  if(!site||typeof MODO_PIXEL!=='undefined')return;
  for(const [rel,href] of [['manifest','manifest.webmanifest'],['icon','icones/icone-192.png'],['apple-touch-icon','icones/icone-180.png']]){
    const l=document.createElement('link');l.rel=rel;l.href=href;document.head.appendChild(l);
  }
  if('serviceWorker' in navigator)addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});
})();
