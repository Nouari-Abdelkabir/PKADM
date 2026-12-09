const CACHE_NAME = 'pk-adm-live-cache-v10';

// 1. التثبيت الفوري وتجاوز الانتظار لكي لا تعلق أي نسخة قديمة
self.addEventListener('install', function(event) {
    self.skipWaiting();
});

// 2. مسح أي كاش قديم والسيطرة الفورية على جميع الصفحات المفتوحة
self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// 3. استراتيجية (Network-First): يجلب التحديثات دائماً من الإنترنت، ويستخدم الكاش عند انقطاع الشبكة فقط
self.addEventListener('fetch', function(event) {
    // تجاهل الروابط الخارجية (مثل خرائط OpenStreetMap) وتركها للمتصفح
    if (!event.request.url.startsWith(self.location.origin)) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then(function(networkResponse) {
                // إذا نجح الاتصال بالإنترنت، نحفظ النسخة الجديدة في الكاش ونعرضها للمستخدم فوراً
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then(function(cache) {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            })
            .catch(function() {
                // إذا كان المستخدم في منطقة بدون إنترنت على الطريق السيار، نعرض النسخة المحفوظة
                return caches.match(event.request);
            })
    );
});

