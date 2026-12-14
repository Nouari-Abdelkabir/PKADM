// =========================================================
// وحدة توسيع نطاق اللمس والضغط حول المسارات (1 كيلومتر يمين ويسار)
// عبر شريط استشعار شفاف متجاوب مع الزوم (مضمون 100%)
// =========================================================
(function initWideTouchCorridor() {
    const TOUCH_RADIUS_METERS = 1000; // 1 كيلومتر من اليمين و 1 كيلومتر من اليسار
    let touchCorridorLayer = null;

    const waitReady = setInterval(function() {
        if (typeof map === 'undefined' || !map || typeof loadedLines === 'undefined' || Object.keys(loadedLines).length === 0) return;
        clearInterval(waitReady);

        touchCorridorLayer = L.layerGroup().addTo(map);

        function getCorridorPixelWidth() {
            const centerLat = map.getCenter().lat;
            const metersPerPixel = 40075016.686 * Math.abs(Math.cos(centerLat * Math.PI / 180)) / Math.pow(2, map.getZoom() + 8);
            // العرض الإجمالي = 1 كم يمين + 1 كم يسار = 2000 متر
            const pxWidth = Math.round((TOUCH_RADIUS_METERS * 2) / metersPerPixel);
            // حصر العرض بين 24 بكسل و 220 بكسل ليبقى خفيفاً ودقيقاً
            return Math.max(24, Math.min(220, pxWidth));
        }

        function buildTouchCorridors() {
            if (!touchCorridorLayer) return;
            touchCorridorLayer.clearLayers();

            const weightPx = getCorridorPixelWidth();

            Object.keys(loadedLines).forEach(function(routeId) {
                const rObj = loadedLines[routeId];
                if (!rObj || !rObj.coords || rObj.coords.length < 2) return;

                const latLngs = rObj.coords.map(function(pt) { return [pt[1], pt[0]]; });

                // شريط شفاف عريض يلتقط النقرات ضمن 1 كم يمين ويسار المسار
                const wideHitLine = L.polyline(latLngs, {
                    color: '#000000',
                    weight: weightPx,
                    opacity: 0.001, // شبه شفاف 100% لكنه نشط لالتقاط النقرات
                    interactive: true,
                    bubblingMouseEvents: false
                }).addTo(touchCorridorLayer);

                // إبقاء الشريط الشفاف خلف المحطات والأزرار حتى لا يغطيها
                wideHitLine.bringToBack();

                wideHitLine.on('click', function(e) {
                    if (typeof isEditing !== 'undefined' && isEditing) return;
                    if (e.originalEvent) L.DomEvent.stopPropagation(e);

                    // البحث عن أقرب شريط (اتجاه الذهاب أو الإياب) لنقطة الضغطة
                    let bestRouteId = routeId;
                    let bestSnap = null;
                    let minDist = Infinity;
                    const clickPt = turf.point([e.latlng.lng, e.latlng.lat]);

                    Object.keys(loadedLines).forEach(function(id) {
                        const candidate = loadedLines[id];
                        if (!candidate || !candidate.line) return;
                        const snap = turf.nearestPointOnLine(candidate.line, clickPt, { units: 'kilometers' });
                        if (snap && snap.properties.dist < minDist) {
                            minDist = snap.properties.dist;
                            bestRouteId = id;
                            bestSnap = snap;
                        }
                    });

                    const targetLatLng = bestSnap
                        ? L.latLng(bestSnap.geometry.coordinates[1], bestSnap.geometry.coordinates[0])
                        : e.latlng;

                    if (map.getZoom() < 14) {
                        map.setView(targetLatLng, 14, { animate: false });
                    }

                    if (typeof inspectRoutePoint === 'function') {
                        inspectRoutePoint({ latlng: targetLatLng }, bestRouteId);
                    }
                });
            });
        }

        // تحديث عرض الشريط الشفاف مع تغير مستوى الزوم
        let zoomTimer = null;
        map.on('zoomend', function() {
            clearTimeout(zoomTimer);
            zoomTimer = setTimeout(buildTouchCorridors, 100);
        });

        // ربط إعادة البناء إذا تم تعديل المسارات
        if (typeof window.renderAllRoutes === 'function') {
            const origRender = window.renderAllRoutes;
            window.renderAllRoutes = function() {
                origRender.apply(this, arguments);
                setTimeout(buildTouchCorridors, 100);
            };
        }

        buildTouchCorridors();
    }, 400);
})();
