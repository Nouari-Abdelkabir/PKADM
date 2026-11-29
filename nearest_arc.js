// =========================================================
// رسم خط مقوس (Arc) لأقرب مسار مع زوم كلي ذكي وفتح Google Maps (nearest_arc.js)
// =========================================================
(function initNearestRouteArc() {
    let arcLayer = null;
    let hasFittedOverview = false;
    let userTouchedMap = false;

    // 1. حقن تنسيق بطاقة المسافة القابلة للنقر
    const style = document.createElement('style');
    style.innerHTML = `
        .arc-distance-badge {
            background: #1a365d;
            color: #ffffff;
            border: 2px solid #ffffff;
            border-radius: 14px;
            padding: 5px 12px;
            font-size: 12px;
            font-weight: bold;
            white-space: nowrap;
            box-shadow: 0 4px 12px rgba(0,0,0,0.45);
            direction: ltr;
            text-align: center;
            cursor: pointer;
            pointer-events: auto;
            z-index: 2000;
        }
        .arc-distance-badge:active {
            background: #dd6b20;
            transform: scale(0.96);
        }
    `;
    document.head.appendChild(style);

    // 2. حساب نقاط القوس (Quadratic Bézier Curve)
    function createCurvedArcCoords(startLatLng, endLatLng) {
        const lat1 = startLatLng.lat, lon1 = startLatLng.lng;
        const lat2 = endLatLng.lat,   lon2 = endLatLng.lng;

        const midLat = (lat1 + lat2) / 2;
        const midLon = (lon1 + lon2) / 2;

        const dLat = lat2 - lat1;
        const dLon = lon2 - lon1;
        const curvature = 0.22;

        const ctrlLat = midLat - dLon * curvature;
        const ctrlLon = midLon + dLat * curvature;

        const curvePoints = [];
        const steps = 40;
        for (let t = 0; t <= 1.001; t += 1 / steps) {
            const invT = 1 - t;
            const lat = invT * invT * lat1 + 2 * invT * t * ctrlLat + t * t * lat2;
            const lon = invT * invT * lon1 + 2 * invT * t * ctrlLon + t * t * lon2;
            curvePoints.push([lat, lon]);
        }
        return { points: curvePoints, peak: curvePoints[Math.floor(steps / 2)] };
    }

    // 3. تحديث القوس والزوم الكلي
    function updateNearestArc(userLat, userLon) {
        if (typeof map === 'undefined' || !map || typeof loadedLines === 'undefined') return;
        if (!arcLayer) arcLayer = L.layerGroup().addTo(map);
        arcLayer.clearLayers();

        const userPt = turf.point([userLon, userLat]);
        let minDistanceKm = Infinity;
        let closestTargetPt = null;
        let closestRouteName = "";

        Object.values(loadedLines).forEach(function(routeObj) {
            const snapped = turf.nearestPointOnLine(routeObj.line, userPt, { units: 'kilometers' });
            const distKm = snapped.properties.dist;

            if (distKm < minDistanceKm) {
                minDistanceKm = distKm;
                closestTargetPt = snapped;
                closestRouteName = routeObj.info.name.split(' - ').at(0);
            }
        });

        // إذا دخل السائق الطريق السيار (أقل من 100 متر)، نخفي القوس
        if (!closestTargetPt || minDistanceKm < 0.100) {
            hasFittedOverview = false;
            return;
        }

        const targetLat = closestTargetPt.geometry.coordinates.at(1);
        const targetLon = closestTargetPt.geometry.coordinates.at(0);

        const arcData = createCurvedArcCoords(
            { lat: userLat, lng: userLon },
            { lat: targetLat, lng: targetLon }
        );

        // رسم القوس المتقطع
        const arcPolyline = L.polyline(arcData.points, {
            color: '#dd6b20',
            weight: 3.5,
            dashArray: '8, 8',
            opacity: 0.95
        }).addTo(arcLayer);

        // دائرة عند نقطة الالتقاء
        L.circleMarker([targetLat, targetLon], {
            radius: 6,
            color: '#ffffff',
            fillColor: '#dd6b20',
            fillOpacity: 1,
            weight: 2
        }).addTo(arcLayer);

        // زوم كلي ذكي يشمل موقعك + القوس + أقرب مسار مرة واحدة عند الابتعاد
        if (!hasFittedOverview && !userTouchedMap) {
            hasFittedOverview = true;
            const bounds = L.latLngBounds([
                [userLat, userLon],
                [targetLat, targetLon],
                arcData.peak
            ]);
            map.fitBounds(bounds, { padding: Array(55, 55), maxZoom: 14 });
        }

        // بطاقة المسافة القابلة للنقر لفتح Google Maps
        const distText = minDistanceKm >= 1 
            ? minDistanceKm.toFixed(1) + ' km' 
            : Math.round(minDistanceKm * 1000) + ' m';

        const navUrl = 'https://' + '://google.com' + targetLat.toFixed(6) + ',' + targetLon.toFixed(6);

        const badgeIcon = L.divIcon({
            className: '',
            html: '<a href="' + navUrl + '" target="_blank" style="text-decoration:none;">' +
                  '<div class="arc-distance-badge">🧭 ' + closestRouteName + ' (' + distText + ') ➔</div>' +
                  '</a>',
            iconSize: Array(155, 30),
            iconAnchor: Array(77, 15)
        });

        L.marker(arcData.peak, { icon: badgeIcon, interactive: true }).addTo(arcLayer);
    }

    // 4. منع الكاميرا من القفز القسري بمجرد أن يلمس المستخدم الخريطة
    const waitMapLock = setInterval(function() {
        if (typeof map !== 'undefined' && map) {
            clearInterval(waitMapLock);

            // اكتشاف لمس المستخدم للخريطة (سحب أو زوم)
            map.on('dragstart zoomstart', function(e) {
                if (e.originalEvent) {
                    userTouchedMap = true;
                }
            });

            // تجاوز setView القسري أثناء تفعيل GPS إذا كان المستخدم يتصفح الخريطة يدوياً
            const originalSetView = map.setView.bind(map);
            map.setView = function(center, zoom, options) {
                if (typeof isGpsActive !== 'undefined' && isGpsActive && userTouchedMap) {
                    return map; // يحترم حرية المستخدم ولا يعيد الخريطة قسراً
                }
                return originalSetView(center, zoom, options);
            };
        }
    }, 300);

    // 5. إعادة ضبط الحالة عند الضغط على زر GPS
    window.addEventListener('load', function() {
        if (typeof locateUser === 'function') {
            const origLocate = locateUser;
            locateUser = function() {
                userTouchedMap = false;
                hasFittedOverview = false;
                origLocate();
                if (typeof isGpsActive !== 'undefined' && !isGpsActive && arcLayer) {
                    arcLayer.clearLayers();
                }
            };
        }

        setInterval(function() {
            if (typeof isGpsActive !== 'undefined' && isGpsActive && typeof userLocationMarker !== 'undefined' && userLocationMarker) {
                const pos = userLocationMarker.getLatLng();
                updateNearestArc(pos.lat, pos.lng);
            } else if (arcLayer) {
                arcLayer.clearLayers();
            }
        }, 2000);
    });
})();
