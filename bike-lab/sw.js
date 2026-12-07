/* Bike Lab service worker: pages network-first (fresh), everything else cached after first use so the app opens offline. */
const V='svbl-v11';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','manifest.webmanifest']).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('svbl-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/bike-lab/')&&!/\/(18-install|27-install|icon)/.test(u.pathname))return;
 if(r.headers.has('range'))return;
 e.respondWith((async()=>{const c=await caches.open(V);const nav=r.mode==='navigate';
  if(nav){try{const f=await fetch(r);if(f.ok)c.put(r,f.clone());return f}catch(x){return (await c.match(r,{ignoreSearch:true}))||(await c.match('index.html'))||Response.error()}}
  const hit=await c.match(r,{ignoreSearch:true});const net=fetch(r).then(f=>{if(f.ok)c.put(r,f.clone());return f}).catch(()=>hit);return hit||net})())});
