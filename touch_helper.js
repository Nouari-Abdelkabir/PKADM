// =========================================================
// وحدة توسيع نطاق اللمس والنقر على المسارات في الزوم البعيد (touch_helper.js)
// ملف مستقل تماماً - لا يغير شكل الخطوط ولا يلمس الملفات القديمة
// =========================================================
(function initWideTouchHelper() {
    const TOUCH_RADIUS_PX = 28; // عرض منطقة اللمس غير المرئية بالبكسل (كلما زاد الرقم اتسع نطاق اللمس)

    const waitReady = setInterval(function() {
        if (typeof map === 'undefined' || !map || typeof loadedLines === 'undefined') return;
        if (Object.keys(loadedLines).length === 0) return;
        clearInterval(waitReady);

        const hitAreaLayer = L.layerGroup().addTo(map);

        function buildInvisibleTouchZones() {
            hitAreaLayer.clearLayers();

            Object.keys(loadedLines).forEach(function(rId) {
                const rObj = loadedLines[rId];
                if (!rObj || !rObj.line || !rObj.line.geometry) return;

                // تحويل إحداثيات المسار من [lon, lat] إلى [lat, lon] لـ Leaflet
                const latLngs = rObj.line.geometry.coordinates.map(function(c) {
                    return [c[1], c[0]];
                });

                if (latLngs.length < 2) return;

                // رسم خط شفاف عريض فوق المسار لالتقاط اللمس بسهولة
                const ghostLine = L.polyline(latLngs, {
                    color: '#000000',
                    weight: TOUCH_RADIUS_PX,
                    opacity: 0,           // غير مرئي تماماً
                    interactive: true,
                    bubblingMouseEvents: false
                });

                ghostLine.on('click', function(e) {
                    // 1. إذا كان وضع التعديل أو قياس الدورية مفعلاً، نترك التحكم للأدوات
                    if ((typeof isEditMode !== 'undefined' && isEditMode) ||
                        (typeof isPatrolMode !== 'undefined' && isPatrolMode)) {
                        return;
                    }

                    // 2. إذا كان الزوم بعيداً (أقل من 14)، نقرّب الخريطة بسلاسة إلى مكان اللمس
                    if (map.getZoom() < 14) {
                        map.flyTo(e.latlng, 14, { duration: 0.6 });
                    }

                    // 3. استدعاء دالة النقر الأصلية على المسار لإظهار النقطة الكيلومترية (PK) والاتجاه فوراً
                    if (typeof handleMapClick === 'function') {
                        handleMapClick(e);
                    } else {
                        map.fire('click', {
                            latlng: e.latlng,
                            layerPoint: e.layerPoint,
                            containerPoint: e.containerPoint,
                            originalEvent: e.originalEvent
                        });
                    }
                });

                ghostLine.addTo(hitAreaLayer);
            });
        }

        buildInvisibleTouchZones();

        // إعادة تحديث مناطق اللمس إذا أُعيد رسم المسارات
        if (typeof window.renderAllRoutes === 'function') {
            const origRender = window.renderAllRoutes;
            window.renderAllRoutes = function() {
                origRender.apply(this, arguments);
                setTimeout(buildInvisibleTouchZones, 100);
            };
        }
    }, 400);
})();
