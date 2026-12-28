// 電波がないときも開けるように、アプリの部品をしまっておく係。
// つながるときは必ず新しいものを取りに行くので、更新もすぐ届く。ログインや記録の通信(supabase.co)にはさわらない。
const BOX = 'daimon1-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const PARTS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('daimon1-') && n !== BOX).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !(u.origin === location.origin || PARTS.includes(u.hostname))) return;
  const key = r.mode === 'navigate' ? './' : r;
  const net = () => fetch(r).then(a => {
    if (a.ok || a.type === 'opaque') { const b = a.clone(); e.waitUntil(caches.open(BOX).then(c => c.put(key, b))); }
    return a;
  });
  // 版が決まっている部品は、しまってあるものを先に使う
  e.respondWith(PARTS.includes(u.hostname) ? caches.match(key).then(a => a || net()) : net().catch(() => caches.match(key).then(a => a || Response.error())));
});
