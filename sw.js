// Офлайн-режим: ядро обновляется из сети, картинки берутся из кэша.
const CORE='pdd-core-v1',PACKS='pdd-packs-v1',FONTS='pdd-fonts-v1';
const CORE_FILES=['./','index.html','questions.json','tickets.json','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(CORE_FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{const keep=[CORE,PACKS,FONTS];e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>!keep.includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function cacheFirst(req,name){const c=await caches.open(name);const hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}
async function netFirst(req){const c=await caches.open(CORE);try{const r=await fetch(req,{cache:'no-cache'});if(r.ok)c.put(req,r.clone());return r}catch(e){const hit=await c.match(req,{ignoreSearch:true})||(req.mode==='navigate'&&await c.match('index.html'));if(hit)return hit;throw e}}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 if(u.origin===location.origin){if(/\/p\/\d+\.json$/.test(u.pathname))e.respondWith(cacheFirst(req,PACKS));else e.respondWith(netFirst(req))}
 else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(cacheFirst(req,FONTS))});
