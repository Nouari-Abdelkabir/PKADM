const CACHE_NAME = 'autoroute-pr-tracker-v4';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
    './style.css',
    './script.js',
    './routes.js',
    './settings.js',
    './panneaux_data.js',
    './panneaux.js',
    './oa_data.js',
    './oa.js',
    './compass.js'
];

// تثبيت النسخة الجديدة وتخزين الملفات المتاحة بشكل آمن
self.addEventListener('install', function(event) {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return Promise.allSettled(
                ASSETS_TO_CACHE.map(url => cache.add(url).catch(() => {}))
            );
        })
    );
});

// حذف النسخ القديمة من الذاكرة تلقائياً
self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            );
        })
    );
    return self.clients.claim();
});

// عدم اعتراض خرائط الإنترنت الخارجية، وتشغيل ملفات التطبيق محلياً عند انقطاع الشبكة
self.addEventListener('fetch', function(event) {
    if (!event.request.url.startsWith(self.location.origin)) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(function(response) {
            return response || fetch(event.request);
        })
    );
});
