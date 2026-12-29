/* Legt die App-Dateien auf dem Gerät ab, damit sie ohne Internet startet.
   Deine Einträge kommen hier nicht vor: Sie liegen in der Datenbank auf dem Gerät. */
/* Der Name darf nicht mit "mein-alltag-" anfangen: Die erste App räumt alles weg, was so heißt */
const FASSUNG='alltag-zwei-6b0da3367150',DATEIEN=["./", "bild/icon-180.png", "bild/icon-192.png", "bild/icon-512.png", "pdf/pdf.js", "pdf/pdf.worker.js", "schrift/display-ext.woff2", "schrift/display.woff2", "schrift/text-ext.woff2", "schrift/text.woff2", "manifest.webmanifest"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(FASSUNG);
  await Promise.all(DATEIEN.map(async u=>{const r=await fetch(new Request(u,{cache:'reload'}));if(!r.ok||r.redirected)throw Error(u);
    /* Nur eine Startseite annehmen, die zu dieser Fassung gehört */
    if(u==='./'&&!(await r.clone().text()).includes(FASSUNG))throw Error('alte Fassung');await c.put(u,r)}));
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('alltag-zwei-')&&k!==FASSUNG)await caches.delete(k);
  await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{const c=await caches.open(FASSUNG);
    return await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||fetch(e.request)})())});
