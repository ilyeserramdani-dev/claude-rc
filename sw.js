/* Adminia : fonctionnement hors ligne de la version en ligne. Numéro de version : 2026120901 */
const C='adminia-2026120901',BASE=['./','manifest.webmanifest','icones/icone-180.png','icones/icone-192.png','icones/icone-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){if(u.pathname.includes('/maj/'))return;const k=r.mode==='navigate'?'./':r;
  e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(k,cp))}return res})
   .catch(()=>caches.match(k,{ignoreSearch:true}).then(m=>m||caches.match('./'))));return}
 if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com')
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res})))});
