// Scope-specific cache to avoid collisions with other GitHub Pages apps.
const PREFIX = 'treningsapp:' + self.registration.scope + ':';
const CACHE = PREFIX + '326d06b97d75-pwa2';
const base = self.registration.scope;
const entry = new URL('index.html', base).href;
const files = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(p => new URL(p,base).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(files.map(url => new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin || !url.href.startsWith(base)) return;
  if(req.mode==='navigate' && (url.pathname===new URL(base).pathname || url.pathname===new URL(entry).pathname)) {
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try {
        const response=await fetch(req,{cache:'no-cache'});
        if(response.ok) { await cache.put(entry,response.clone()); return response; }
        return (await cache.match(entry)) || response;
      } catch(e) {
        return (await cache.match(entry)) || new Response('Offline. Åpne appen med nettforbindelse først.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());
  } else if(files.includes(url.href)) {
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return (await cache.match(req)) || fetch(req);
    })());
  }
});
