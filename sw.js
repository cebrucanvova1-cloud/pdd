// Офлайн-режим. Сначала отдаём то, что уже есть на телефоне (мгновенно и без сети),
// а свежую версию тихо подкачиваем в фоне, если интернет есть.
const CORE='pdd-core-v2',PACKS='pdd-packs-v1',FONTS='pdd-fonts-v1';
const CORE_FILES=['./','index.html','questions.json','tickets.json','manifest.webmanifest','icon.svg','icon.png'];
// Safari не показывает ответы с переадресацией, поэтому сохраняем «чистую» копию.
const clean=async r=>r.redirected?new Response(await r.blob(),{status:r.status,statusText:r.statusText,headers:r.headers}):r;
const timed=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>Promise.all(CORE_FILES.map(f=>fetch(f,{cache:'reload'}).then(clean).then(r=>{if(r.ok)return c.put(f,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{const keep=[CORE,PACKS,FONTS];e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>!keep.includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function cacheFirst(req,name){const c=await caches.open(name);const hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req,(await clean(r)).clone()).catch(()=>{});return r}
async function core(e){const req=e.request,c=await caches.open(CORE),nav=req.mode==='navigate';
 const key=nav?'index.html':req;
 const hit=nav?(await c.match('index.html')||await c.match('./')):await c.match(req,{ignoreSearch:true});
 const net=fetch(req,{cache:'no-cache'}).then(clean).then(r=>{if(r.ok)return c.put(key,r.clone()).then(()=>r);return r});
 if(hit){e.waitUntil(net.catch(()=>{}));return hit}
 return timed(net,15000)}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 if(u.origin===location.origin){if(/\/p\/\d+\.json$/.test(u.pathname))e.respondWith(cacheFirst(req,PACKS));else e.respondWith(core(e))}
 else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(cacheFirst(req,FONTS).catch(()=>new Response('',{status:503})))});
