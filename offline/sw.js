// Offline copy: the whole app is kept on the device, so it opens without internet.
// Opens from the saved copy at once; when online, quietly fetches any newer version for next time.
const VERSION = 17;
const SHELL = ['index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
// Screenshot reader (about 9 MB): saved in the background, so reading screenshots also works without internet
const EXTRA = ['ocr/tesseract.min.js', 'ocr/worker.min.js', 'ocr/tesseract-core-simd-lstm.wasm.js', 'ocr/eng.traineddata'];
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
self.addEventListener('activate', e => { Promise.all(EXTRA.map(async x => { if (!(await getF(keyOf(new URL(x, self.registration.scope))))) await save1(x); })).catch(() => {}); e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pf-offline-')).map(x => caches.delete(x)))).then(() => self.clients.claim())); });   // only this app's own old copies
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const k = e.request.mode === 'navigate' ? keyOf(new URL('index.html', self.registration.scope)) : keyOf(u);
  e.respondWith((async () => {
    const hit = await getF(k), net = fetch(e.request.mode === 'navigate' ? self.registration.scope + 'index.html' : u.href, { cache: 'no-cache' }).then(async r => { if (r.ok) e.waitUntil(putF(k, r.clone()).catch(() => {})); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return asRes(hit); }
    return (await net) || new Response('Offline and not saved yet: open this app once while online.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  })());
});
