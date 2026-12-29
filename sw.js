// يحفظ كل ملفات التطبيق على الجهاز ليعمل دون اتصال
const CACHE = 'ijazati-v7';
const FILES = ['./', 'rain.jpg', 'manifest.json', 'icon.png', 'icon180.png', 'icon512.png',
  'el-messiri-arabic-500-normal.woff2', 'el-messiri-arabic-700-normal.woff2',
  'el-messiri-latin-500-normal.woff2', 'el-messiri-latin-700-normal.woff2',
  'ibm-plex-sans-arabic-arabic-400-normal.woff2', 'ibm-plex-sans-arabic-arabic-600-normal.woff2',
  'ibm-plex-sans-arabic-latin-400-normal.woff2', 'ibm-plex-sans-arabic-latin-600-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('ijazati') && k !== CACHE);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  // النسخة v6 لا تعرف التحديث، فنعيد فتح صفحتها مرة واحدة لتظهر النسخة الجديدة
  if (old.includes('ijazati-v6')) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(key, { ignoreSearch: true })) || fetch(e.request)));
});
