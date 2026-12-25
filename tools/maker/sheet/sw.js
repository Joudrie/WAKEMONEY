// Keeps the question sheet on the phone so it opens with no signal. It answers from the phone first and gets the newest one for next time.
const KEEP = 'sheet-1', FILES = ['./', 'known.json', 'styles.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(KEEP).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' }))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('sheet-') && k != KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method != 'GET' || new URL(r.url).origin != location.origin) return; const key = r.mode == 'navigate' ? './' : r;
  e.respondWith(caches.open(KEEP).then(async c => { const was = await c.match(key), now = fetch(r).then(x => { if (x.ok) c.put(key, x.clone()); return x; }); if (!was) return now; e.waitUntil(now.catch(() => { })); return was; }));
});
