// Keeps the launcher itself (page, icons) on the device. Online it opens the live app at Google; offline the page goes to the offline app.
const VERSION = 6;
const SHELL = ['index.html', 'manifest.webmanifest', '../icons/icon-192.png', '../icons/icon-512.png', '../icons/apple-touch-icon.png'];
// Offline store of this app only. It is kept in this app's own database, not in the shared browser cache:
// all apps on this web address share that cache, and another app's update could empty it.
const DBN = 'offline ' + new URL(self.registration.scope).pathname;
const db = () => new Promise((ok, no) => { const r = indexedDB.open(DBN, 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, fn) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
const getF = k => tx('readonly', s => s.get(k)).catch(() => undefined), keysF = () => tx('readonly', s => s.getAllKeys()).catch(() => []);
const asRes = f => new Response(f.b, { headers: { 'Content-Type': f.t || 'application/octet-stream' } });
async function putF(k, res) { const e = res.headers.get('etag') || '', t = res.headers.get('content-type') || ''; if (e) { const old = await getF(k); if (old && old.e === e) return; } const b = await res.arrayBuffer(); await tx('readwrite', s => s.put({ b, t, e }, k)); }
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
const keyOf = u => u.pathname.replace(/\/$/, '/index.html');
const save1 = async x => { const u = new URL(x, self.registration.scope), res = await fetch(u.href, { cache: 'no-cache' }); if (!res.ok) throw new Error(x); await putF(keyOf(u), res); };
self.addEventListener('install', e => e.waitUntil(Promise.all(SHELL.map(save1)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pf-den-launcher-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));   // only this app's own old copies
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\/offline\//.test(u.pathname)) return;
  const k = keyOf(u);
  e.respondWith((async () => {
    const hit = await getF(k); if (hit && !navigator.onLine) return asRes(hit);
    const net = fetch(e.request).then(r => { if (r.ok) e.waitUntil(putF(k, r.clone()).catch(() => {})); return r; });
    try { return await (hit ? within(net, 4000) : net); } catch (x) { net.catch(() => {}); return hit ? asRes(hit) : Response.error(); }
  })());
});
