// Keep the same registration URL so the original service worker can update.
// A new worker waits for old tabs to close; never force an open vault to update.
const CACHE='lifevault-static-v2.0.0';
const ASSETS=['./','./index.html','./styles-v2.css','./app-v2.js','./crypto-v2.js','./model-v2.js','./manifest.webmanifest','./lifevault-icon-192.png','./lifevault-icon-512.png'];
const URLS=ASSETS.map(a=>new URL(a,self.registration.scope).href);
const HOME=new URL('./index.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Delete previous LifeVault cache only; do not touch other GitHub Pages projects.
 for(const cache of await caches.keys())if(cache==='4j-vault-static-v1'||(cache.startsWith('lifevault-static-')&&cache!==CACHE))await caches.delete(cache);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url), scope=new URL(self.registration.scope);
 if(event.request.method!=='GET'||u.origin!==scope.origin)return;
 if(event.request.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===new URL(HOME).pathname)){
   event.respondWith((async()=>{try {const response=await fetch(event.request);if(response.ok)return response;throw Error('Unavailable')}catch{return (await caches.open(CACHE)).match(HOME)}})());return;
 }
 if(URLS.includes(u.href))event.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(event.request))||fetch(event.request)})());
});
