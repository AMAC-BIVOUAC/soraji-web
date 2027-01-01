// Garde le jeu dans le téléphone et le renouvelle à chaque version.
const V='soraji-142'
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('soraji-')&&k!==V)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.headers.has('range'))return
 e.respondWith((async()=>{
  const c=await caches.open(V),g=await c.match(r,{ignoreSearch:true});if(g)return g
  const n=await fetch(r.url,{cache:'no-cache'});if(n.status===200)e.waitUntil(c.put(r,n.clone()).catch(()=>{}));return n
 })())
})
