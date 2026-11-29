// =========================================================
// رسم خط مقوس (Arc) لأقرب مسار مع الملاحة عبر Google Maps (nearest_arc.js)
// =========================================================
(function initNearestRouteArc() {
    let arcLayer = null;

    // 1. حقن تنسيق بطاقة المسافة القابلة للنقر
    const style = document.createElement('style');
    style.innerHTML = `
        .arc-distance-badge {
            background: rgba(26, 54, 93, 0.95);
            color: #ffffff;
            border: 2px solid #ffffff;
            border-radius: 14px;
            padding: 4px 10px;
            font-size: 11px;
            font-weight: bold;
            white-space: nowrap;
            box-shadow: 0 3px 10px rgba(0,0,0,0.4);
            direction: ltr;
            text-align: center;
            cursor: pointer;
            pointer-events: auto;
            transition: transform 0.15s ease, background 0.15s ease;
        }
        .arc-distance-badge:hover {
            background: #dd6b20;
            transform: scale(1.06);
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

    // 3. تحديث القوس وإضافة رابط الملاحة المباشر
    function updateNearestArc(userLat, userLon) {
        if (typeof map === 'undefined' || !map || typeof loadedLines === 'undefined') return;
        if (!arcLayer) arcLayer = L.layerGroup().addTo(map);
        arcLayer.clearLayers();

        const userPt = turf.point([userLon, userLat]);
        let minDistanceKm = Infinity;
        let closestTargetPt = null;
        let closestRouteName = "";

        // الأولوية للبدالات ومنافذ الدخول (Bretelle/Bifurcation/Echangeur) ثم باقي الشبكة
        const allRouteObjs = Object.values(loadedLines);
        const accessRoutes = allRouteObjs.filter(r => !r.info.name.toUpperCase().startsWith('A3'));
        const searchPool = accessRoutes.length > 0 ? allRouteObjs : allRouteObjs;

        searchPool.forEach(function(routeObj) {
            const snapped = turf.nearestPointOnLine(routeObj.line, userPt, { units: 'kilometers' });
            const distKm = snapped.properties.dist;

            if (distKm < minDistanceKm) {
                minDistanceKm = distKm;
                closestTargetPt = snapped;
                closestRouteName = routeObj.info.name.split(' - ').at(0);
            }
        });

        // إخفاء القوس إذا دخل السائق إلى الطريق السيار (أقل من 100 متر)
        if (!closestTargetPt || minDistanceKm < 0.100) return;

        const targetLat = closestTargetPt.geometry.coordinates.at(1);
        const targetLon = closestTargetPt.geometry.coordinates.at(0);

        const arcData = createCurvedArcCoords(
            { lat: userLat, lng: userLon },
            { lat: targetLat, lng: targetLon }
        );

        // رسم القوس المتقطع
        L.polyline(arcData.points, {
            color: '#dd6b20',
            weight: 3.5,
            dashArray: '8, 8',
            opacity: 0.9
        }).addTo(arcLayer);

        // نقطة الوصول على المسار
        L.circleMarker([targetLat, targetLon], {
            radius: 6,
            color: '#ffffff',
            fillColor: '#dd6b20',
            fillOpacity: 1,
            weight: 2
        }).addTo(arcLayer);

        // بطاقة المسافة القابلة للنقر لفتح Google Maps
        const distText = minDistanceKm >= 1 
            ? minDistanceKm.toFixed(1) + ' km' 
            : Math.round(minDistanceKm * 1000) + ' m';

        const badgeIcon = L.divIcon({
            className: '',
            html: '<div class="arc-distance-badge" title="اضغط لفتح الملاحة في Google Maps">🧭 ' + closestRouteName + ' (' + distText + ')</div>',
            iconSize: Array(140, 26),
            iconAnchor: Array(70, 13)
        });

        const badgeMarker = L.marker(arcData.peak, { icon: badgeIcon }).addTo(arcLayer);
        
        // فتح خرائط جوجل للملاحة نحو تلك النقطة عند النقر على البطاقة
        badgeMarker.on('click', function() {
            const navUrl = 'https://' + '://google.com' + targetLat.toFixed(6) + ',' + targetLon.toFixed(6) + '&travelmode=driving';
            window.open(navUrl, '_blank');
        });
    }

    // 4. ربط الميزة مع GPS
    window.addEventListener('load', function() {
        if (typeof locateUser === 'function') {
            const origLocate = locateUser;
            locateUser = function() {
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
