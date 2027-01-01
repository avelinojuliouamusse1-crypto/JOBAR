/* Guarda a app no aparelho para abrir sem internet. Muda o número a cada versão. */
const V='jobar-5.0';
const F=['./','css/app.css','manifest.webmanifest','icones/180.png','icones/192.png','icones/512.png','fontes/Manrope.woff2','sons/pato.mp3','sons/sino.mp3','sons/social.mp3','js/lib/qrcode.js','js/lib/jsQR.js',...['0-config','1-dados','2-modelo','2-cerebro','3-pecas','4-vistas','5-paginas','5-notas','6-sinc','7-avisos'].map(x=>`js/${x}.js`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jobar-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{const nav=e.request.mode==='navigate';try{const r=await fetch(e.request);if(r.ok&&!u.search)c.put(nav?'./':e.request,r.clone());return r}catch(x){return(await c.match(nav?'./':e.request))||Response.error()}}))});
