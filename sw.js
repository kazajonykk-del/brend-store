const C='ts-v12',F=['index.html','style.css','theme.css','glass.css','app.js','extras.js','extras2.js','extras3.js','extras4.js','extras5.js','extras6.js','extras7.js','tg.js','qrcode.js','icon.svg','manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.url.includes('api.php')||r.url.includes('ai.php'))return;
 e.respondWith(fetch(r).then(x=>{const k=x.clone();caches.open(C).then(c=>c.put(r,k));return x}).catch(()=>caches.match(r)))});
