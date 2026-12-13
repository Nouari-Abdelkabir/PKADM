// =========================================================
// وحدة توسيع نطاق اللمس والنقر على المسارات في الزوم البعيد (touch_helper.js)
// تمرر النقر مباشرة إلى المسار الأصلي لإظهار علامة الالتقاط و PK فوراً
// =========================================================
(function initWideTouchHelper() {
    const TOUCH_RADIUS_PX = 30; // عرض منطقة اللمس غير المرئية بالبكسل

    const waitReady = setInterval(function() {
        if (typeof map === 'undefined' || !map || typeof loadedLines === 'undefined') return;
        if (Object.keys(loadedLines).length === 0) return;
        clearInterval(waitReady);

        const hitAreaLayer = L.layerGroup().addTo(map);

        function buildInvisibleTouchZones() {
            hitAreaLayer.clearLayers();

            // جمع طبقات الخطوط الأصلية المرسومة على الخريطة لربطها بالخط العريض
            const originalPolylines = [];
            map.eachLayer(function(layer) {
                if (layer instanceof L.Polyline && !(layer instanceof L.Polygon) && layer.options.opacity !== 0) {
                    if (layer.listens && layer.listens('click')) {
                        originalPolylines.push(layer);
                    }
                }
            });

            originalPolylines.forEach(function(origLine) {
                const latLngs = origLine.getLatLngs();
                if (!latLngs || latLngs.length < 2) return;

                // رسم خط شفاف عريض فوق المسار الأصلي لالتقاط اللمس بسهولة
                const ghostLine = L.polyline(latLngs, {
                    color: '#000000',
                    weight: TOUCH_RADIUS_PX,
                    opacity: 0,           // غير مرئي تماماً
                    interactive: true,
                    bubblingMouseEvents: false
                });

                ghostLine.on('click', function(e) {
                    // 1. في وضع التعديل أو قياس الدورية، نمرر الحدث للخريطة
                    if ((typeof isEditMode !== 'undefined' && isEditMode) ||
                        (typeof isPatrolMode !== 'undefined' && isPatrolMode)) {
                        map.fire('click', e);
                        return;
                    }

                    // 2. تمرير حدث النقر مباشرة إلى المسار الأصلي لإظهار علامة الالتقاط و PK
                    origLine.fire('click', {
                        latlng: e.latlng,
                        layerPoint: e.layerPoint,
                        containerPoint: e.containerPoint,
                        originalEvent: e.originalEvent,
                        target: origLine
                    });

                    // 3. إذا كان الزوم بعيداً (أقل من 14)، نقرّب الخريطة بسلاسة إلى مكان الالتقاط
                    if (map.getZoom() < 14) {
                        setTimeout(function() {
                            map.flyTo(e.latlng, 14, { duration: 0.6 });
                        }, 80);
                    }
                });

                ghostLine.addTo(hitAreaLayer);
            });
        }

        // الانتظار لحظة حتى تكتمل رسم جميع المسارات ثم بناء مناطق اللمس
        setTimeout(buildInvisibleTouchZones, 250);

        if (typeof window.renderAllRoutes === 'function') {
            const origRender = window.renderAllRoutes;
            window.renderAllRoutes = function() {
                origRender.apply(this, arguments);
                setTimeout(buildInvisibleTouchZones, 250);
            };
        }
    }, 400);
})();
