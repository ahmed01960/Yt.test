/* sw.js — صفحة اختبار التفريغ. بيحفظ الصفحة والمكتبة (jsdelivr) بس. ملفات النموذج بيحفظها transformers.js نفسه في Cache Storage باسم transformers-cache.
 * بيمسح بس الكاشات اللي أسماؤها بتبدأ بـ asr-test- (ماتلمسش كاشات تانية على نفس الدومين). */
const PAGE = 'asr-test-page-v4', LIB = 'asr-test-lib-v1';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(PAGE).then((c) => c.addAll(['./', 'index.html'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.indexOf('asr-test-') === 0 && k !== PAGE && k !== LIB).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.origin === location.origin && r.mode === 'navigate') { /* الصفحة: الشبكة أولًا (التحديثات تظهر)، وأوفلاين من الكاش */
    e.respondWith(fetch(r, { cache: 'no-store' }).then((n) => { const cp = n.clone(); caches.open(PAGE).then((c) => c.put('index.html', cp)); return n; }).catch(() => caches.match('index.html')));
    return;
  }
  if (u.hostname === 'cdn.jsdelivr.net') { /* المكتبة وملفات onnxruntime/wasm: الكاش أولًا */
    e.respondWith(caches.open(LIB).then((c) => c.match(r).then((hit) => hit || fetch(r).then((n) => { if (n.ok) c.put(r, n.clone()); return n; }))));
  }
});
