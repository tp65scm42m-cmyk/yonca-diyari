/* Yonca Diyarı: Paralel Evren — çevrimdışı oynama için önbellek */
const CACHE = 'yonca-diyari-v90';
const CORE = ['./index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Online bölüm hep canlı veriyle çalışsın, önbelleğe girmesin.
  if (/^(firestore|identitytoolkit|securetoken)\.googleapis\.com$/.test(new URL(req.url).hostname)) return;
  // Sürüm bilgisi her zaman ağdan gelsin.
  if (new URL(req.url).pathname.endsWith('/version.json')) return;
  const html = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (html) {
    // Önce ağ: güncelleme varsa hemen gelsin; internet yoksa önbellekteki oyun açılsın.
    // Her sayfa kendi adresiyle saklanır (ana oyun ve /pe2/ birbirine karışmaz).
    const u = new URL(req.url); u.search = ''; u.hash = '';
    if (u.pathname.endsWith('/')) u.pathname += 'index.html';
    const key = u.href;
    e.respondWith(
      // 'no-cache': tarayıcının 10 dakikalık eski kopyası yerine sunucuya sorulur.
      fetch(req, { cache: 'no-cache' }).catch(() => fetch(req))
        .then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(key, cp)); } return res; })
        .catch(() => caches.match(key))
    );
    return;
  }
  // Diğerleri (ikonlar, yazı tipleri): önce önbellek.
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
      return res;
    }))
  );
});
