const CACHE_NAME = 'autoroute-pr-tracker-v3';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json',
    './icon-192.png',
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

// تثبيت النسخة الجديدة وتفعيلها فوراً دون انتظار
self.addEventListener('install', function(event) {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// حذف الذاكرة القديمة (v1) تلقائياً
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
        return; // يترك صور الخرائط والأقمار الصناعية تتحمل مباشرة من الإنترنت
    }

    event.respondWith(
        caches.match(event.request).then(function(response) {
            return response || fetch(event.request);
        })
    );
});


