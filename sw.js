const CACHE='4j-vault-static-v1';
const ASSETS=['./','./index.html','./styles.css','./app.js','./crypto.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('4j-vault-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
   const u=new URL(e.request.url);
   if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
   const paths=ASSETS.map(a=>new URL(a,self.registration.scope).href);
   if(!paths.includes(u.href))return;
   e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
