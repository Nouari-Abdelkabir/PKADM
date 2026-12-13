// =========================================================
// وحدة توسيع نطاق اللمس السريعة والخفيفة (touch_helper.js)
// بدون طبقات إضافية ثقيلة وبدون أي تعارض مع النقر على المحطات
// =========================================================
(function initFastTouchHelper() {
    const TOUCH_RADIUS_PX = 32; // نطاق اللمس بالبكسل حول أي مسار

    const waitReady = setInterval(function() {
        if (typeof map === 'undefined' || !map) return;
        clearInterval(waitReady);

        // مستمع خفيف لنقر الخريطة يبحث عن أقرب مسار ضمن 32 بكسل فقط إذا لم يتم النقر على محطة
        map.on('click', function(e) {
            // 1. تجاهل إذا كان المستخدم في وضع التعديل أو قياس الدورية
            if ((typeof isEditMode !== 'undefined' && isEditMode) ||
                (typeof isPatrolMode !== 'undefined' && isPatrolMode)) {
                return;
            }

            // 2. تجاهل فوري إذا كانت النقرة على محطة أو زر أو نافذة منبثقة (منع أي تجمد)
            const origTarget = e.originalEvent ? e.originalEvent.target : null;
            if (origTarget && (
                origTarget.closest('.leaflet-marker-icon') ||
                origTarget.closest('.leaflet-popup') ||
                origTarget.closest('button') ||
                origTarget.closest('select') ||
                origTarget.closest('input')
            )) {
                return;
            }

            // 3. إيجاد أقرب خط مسار مرسوم ضمن نطاق 32 بكسل من مكان اللمس
            const clickPt = map.latLngToContainerPoint(e.latlng);
            let closestLine = null;
            let minPixelDist = TOUCH_RADIUS_PX;

            map.eachLayer(function(layer) {
                if (layer instanceof L.Polyline && !(layer instanceof L.Polygon) && layer.options.opacity !== 0) {
                    if (!layer.listens || !layer.listens('click')) return;

                    const latLngs = layer.getLatLngs();
                    if (!latLngs || latLngs.length < 2) return;

                    for (let i = 0; i < latLngs.length - 1; i++) {
                        const p1 = map.latLngToContainerPoint(latLngs[i]);
                        const p2 = map.latLngToContainerPoint(latLngs[i + 1]);
                        const dist = L.LineUtil.pointToSegmentDistance(clickPt, p1, p2);
                        if (dist < minPixelDist) {
                            minPixelDist = dist;
                            closestLine = layer;
                        }
                    }
                }
            });

            // 4. إذا لمس المستخدم بجانب مسار (وليس فوقه مباشرة)، نمرر له النقر ونقرب الزوم بسلاسة
            if (closestLine && minPixelDist > 3) {
                closestLine.fire('click', {
                    latlng: e.latlng,
                    layerPoint: e.layerPoint,
                    containerPoint: e.containerPoint,
                    originalEvent: e.originalEvent,
                    target: closestLine
                });

                if (map.getZoom() < 14) {
                    map.setView(e.latlng, 14, { animate: false }); // انتقال فوري بدون أنيميشن ثقيل
                }
            }
        });
    }, 400);
})();
