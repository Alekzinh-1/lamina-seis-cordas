/* Service worker da Lâmina de Seis Cordas.
   Guarda o jogo no aparelho para abrir rápido e funcionar sem internet.
   A versão muda a cada montagem (construir.ps1); quando muda, o navegador baixa o jogo novo
   em segundo plano e ele passa a valer na próxima vez que o jogo for aberto. */
const VERSAO='4073c607e486';
const CACHE='lamina-'+VERSAO;
const ARQUIVOS=['./','lamina-seis-cordas.html','manifest.webmanifest','icones/icone-180.png','icones/icone-192.png','icones/icone-512.png','icones/icone-mascara-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lamina-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

// primeiro a cópia guardada; sem ela, a rede (e o que vier da rede fica guardado)
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // o protótipo em pixel art muda à parte e é pesado: sempre vem da rede, sem ficar guardado
  if(new URL(r.url).pathname.endsWith('prototipo-pixel.html'))return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(g=>g||fetch(r).then(resp=>{
    if(resp.ok&&resp.type==='basic')c.put(r,resp.clone());
    return resp;
  }))));
});
