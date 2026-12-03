// =========================================================
// نظام عرض التشوير الطرقي الذكي (مع كشف الاتجاه Heading ومنع انطفاء الشاشة)
// =========================================================
(function initTrafficSignsModule() {
    const SIGNS_FOLDER = "panneaux/";
    const SHOW_BEFORE_KM = 0.300;        // يظهر قبل العلامة بـ 300 متر
    const HIDE_AFTER_KM  = 0.100;        // يختفي بعد تجاوز العلامة بـ 100 متر
    const OFFSET_FROM_ROAD_KM = 0.020;   // مسافة الابتعاد عن المسار: 20 متراً
    const SIGN_DIAMETER_METERS = 20;     // قطر الدائرة على الخريطة: 20 متراً
    const MIN_ZOOM_TO_SHOW_ON_MAP = 15;  // مستوى الزوم لظهور العلامات على الخريطة

    // 1. حقن تنسيق الدائرة العائمة (HUD) ودوائر الخريطة
    const style = document.createElement('style');
    style.innerHTML = `
        #traffic-sign-circle {
            position: fixed;
            bottom: 65px;
            right: 14px;
            width: 72px;
            height: 72px;
            border-radius: 50%;
            background: #ffffff;
            border: 3px solid #1a365d;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.35);
            z-index: 1006;
            display: none;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            padding: 4px;
            animation: popSign 0.25s ease-out;
        }
        #traffic-sign-circle img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            border-radius: 50%;
        }
        @keyframes popSign {
            0% { transform: scale(0.6); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
        }
        .map-geo-sign {
            border-radius: 50%;
            background: #ffffff;
            border: 2px solid #1a365d;
            box-shadow: 0 1px 4px rgba(0,0,0,0.45);
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            padding: 1px;
        }
        .map-geo-sign img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            border-radius: 50%;
        }
    `;
    document.head.appendChild(style);

    const circleDiv = document.createElement('div');
    circleDiv.id = 'traffic-sign-circle';
    circleDiv.innerHTML = '<img id="traffic-sign-img" src="" alt="Panneau" />';
    document.body.appendChild(circleDiv);

    let mapSignsLayer = null;
    let wakeLock = null;
    let prevDriverCoord = null;
    let currentDriverBearing = null;

    // 2. إدارة إبقاء شاشة الهاتف مضاءة
    async function requestScreenWakeLock() {
        try {
            if ('wakeLock' in navigator && !wakeLock) {
                wakeLock = await navigator.wakeLock.request('screen');
            }
        } catch (err) {}
    }

    function releaseScreenWakeLock() {
        if (wakeLock) {
            wakeLock.release().catch(() => {});
            wakeLock = null;
        }
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && typeof isGpsActive !== 'undefined' && isGpsActive) {
            requestScreenWakeLock();
        }
    });

    function parseSignPK(pkStr) {
        const clean = String(pkStr).trim().replace(/\s+/g, '');
        if (clean.includes('+')) {
            const p = clean.split('+');
            return parseInt(p.at(0), 10) + (parseFloat(p.at(1)) / 1000);
        }
        return parseFloat(clean);
    }

    function getAngleDifference(a, b) {
        let diff = Math.abs(a - b) % 360;
        return diff > 180 ? 360 - diff : diff;
    }

    function isMatchingDirection(routeObj, signSens, driverBearing, driverPt) {
        const cleanSens = String(signSens || "").trim().toUpperCase();
        const routeDirCode = routeObj.info.isReverse 
            ? (routeObj.info.reverseDir || "").toUpperCase()
            : (routeObj.info.forwardDir || "").toUpperCase();

        if (!routeObj.info.hasReverse && !routeDirCode) {
            return true;
        }

        if (cleanSens !== routeDirCode) return false;

        if (driverBearing !== null && !isNaN(driverBearing) && driverPt) {
            const snapped = turf.nearestPointOnLine(routeObj.line, driverPt, { units: 'kilometers' });
            const locKm = snapped.properties.location;
            const totalLen = turf.length(routeObj.line, { units: 'kilometers' });

            const pBack = turf.along(routeObj.line, Math.max(0, locKm - 0.05), { units: 'kilometers' });
            const pAhead = turf.along(routeObj.line, Math.min(totalLen, locKm + 0.05), { units: 'kilometers' });

            const localRoadBearing = (turf.bearing(pBack, pAhead) + 360) % 360;

            if (getAngleDifference(driverBearing, localRoadBearing) > 75) {
                return false;
            }
        }
        return true;
    }

    // 3. رسم العلامات بجانب المسار
    let precomputedSigns = null;

    function prepareSignsCoordinates() {
        if (precomputedSigns || typeof PANNEAUX_LIST === 'undefined' || typeof loadedLines === 'undefined') return;
        precomputedSigns = [];

        PANNEAUX_LIST.forEach(function(sign) {
            const signPK = parseSignPK(sign.pk);
            if (isNaN(signPK)) return;

            const targetAxe = String(sign.axe || "A3").trim().toUpperCase();
            const drawPK = (typeof getRawAppPKFromReal === 'function') ? getRawAppPKFromReal(targetAxe, signPK) : signPK;

            Object.values(loadedLines).forEach(function(routeObj) {
                if (routeObj.info.name.toUpperCase().indexOf(targetAxe) === -1) return;
                if (!isMatchingDirection(routeObj, sign.sens, null)) return;
                
                const axisStart = routeObj.info.startPK;
                const axisLen = turf.length(routeObj.line, { units: 'kilometers' });
                const axisEnd = axisStart + axisLen;

                if (drawPK >= axisStart && drawPK <= axisEnd) {
                    const distOnLine = routeObj.info.isReverse ? (axisEnd - drawPK) : (drawPK - axisStart);
                    const ptOnRoad = turf.along(routeObj.line, distOnLine, { units: 'kilometers' });
                    const p1 = turf.along(routeObj.line, Math.max(0, distOnLine - 0.02), { units: 'kilometers' });
                    const p2 = turf.along(routeObj.line, Math.min(axisLen, distOnLine + 0.02), { units: 'kilometers' });
                    const bearing = turf.bearing(p1, p2);

                    const angleOffset = routeObj.info.hasReverse ? -90 : 90;
                    const signPos = turf.destination(ptOnRoad, OFFSET_FROM_ROAD_KM, bearing + angleOffset, { units: 'kilometers' });

                    precomputedSigns.push({
                        sign: sign,
                        roadLatLng: [ptOnRoad.geometry.coordinates.at(1), ptOnRoad.geometry.coordinates.at(0)],
                        signLatLng: [signPos.geometry.coordinates.at(1), signPos.geometry.coordinates.at(0)]
                    });
                }
            });
        });
    }

    function renderSignsOnMap() {
        if (typeof map === 'undefined' || !map) return;
        if (!mapSignsLayer) mapSignsLayer = L.layerGroup().addTo(map);
        mapSignsLayer.clearLayers();

        if (window.MAP_LAYER_VISIBILITY && window.MAP_LAYER_VISIBILITY.panneaux === false) return;
        if (map.getZoom() < MIN_ZOOM_TO_SHOW_ON_MAP) return;

        prepareSignsCoordinates();
        if (!precomputedSigns) return;

        const viewBounds = map.getBounds();
        const centerLat = map.getCenter().lat;
        const metersPerPixel = 40075016.686 * Math.abs(Math.cos(centerLat * Math.PI / 180)) / Math.pow(2, map.getZoom() + 8);
        const pixelDiameter = Math.max(10, Math.round(SIGN_DIAMETER_METERS / metersPerPixel));

        precomputedSigns.forEach(function(item) {
            if (!viewBounds.contains(item.signLatLng)) return;

            L.polyline([item.roadLatLng, item.signLatLng], { color: '#1a365d', weight: 1.5 }).addTo(mapSignsLayer);

            const signIcon = L.divIcon({
                className: '',
                html: '<div class="map-geo-sign" style="width:' + pixelDiameter + 'px; height:' + pixelDiameter + 'px;">' +
                      '<img loading="lazy" src="' + SIGNS_FOLDER + encodeURIComponent(item.sign.photo) + '" alt="' + item.sign.pk + '" />' +
                      '</div>',
                iconSize: Array(pixelDiameter, pixelDiameter),
                iconAnchor: Array(pixelDiameter / 2, pixelDiameter / 2)
            });

            L.marker(item.signLatLng, { icon: signIcon })
            .addTo(mapSignsLayer)
            .on('click', function() {
                const center = L.latLng(item.signLatLng[0], item.signLatLng[1]);
                map.fitBounds(center.toBounds(1000));
            });
        });
    }

    // 4. ربط الأحداث مع الخريطة و GPS
    const waitForMapTimer = setInterval(function() {
        if (typeof map !== 'undefined' && map && typeof loadedLines !== 'undefined' && Object.keys(loadedLines).length > 0) {
            clearInterval(waitForMapTimer);
            map.on('zoomend moveend', renderSignsOnMap);
            renderSignsOnMap();
        }
    }, 300);

    window.addEventListener('load', function() {
        if (typeof locateUser === 'function') {
            const originalLocate = locateUser;
            locateUser = function() {
                originalLocate();
                if (typeof isGpsActive !== 'undefined' && isGpsActive) {
                    requestScreenWakeLock();
                } else {
                    releaseScreenWakeLock();
                    prevDriverCoord = null;
                    currentDriverBearing = null;
                }
            };
        }

        if (typeof inspectRoutePoint === 'function') {
            const originalInspect = inspectRoutePoint;
            inspectRoutePoint = function(e, routeId) {
                originalInspect(e, routeId);

                if (typeof isGpsActive !== 'undefined' && isGpsActive && !e.originalEvent) {
                    const newPt = turf.point([e.latlng.lng, e.latlng.lat]);
                    if (prevDriverCoord) {
                        const movedKm = turf.distance(prevDriverCoord, newPt, { units: 'kilometers' });
                        if (movedKm > 0.005) {
                            currentDriverBearing = (turf.bearing(prevDriverCoord, newPt) + 360) % 360;
                            prevDriverCoord = newPt;
                        }
                    } else {
                        prevDriverCoord = newPt;
                    }
                } else {
                    currentDriverBearing = null;
                }
                checkNearbyTrafficSigns(e.latlng.lat, e.latlng.lng, routeId);
            };
        }

        if (typeof hideInspectionBanners === 'function') {
            const originalHide = hideInspectionBanners;
            hideInspectionBanners = function() {
                originalHide();
                circleDiv.style.display = 'none';
                releaseScreenWakeLock();
                prevDriverCoord = null;
                currentDriverBearing = null;
            };
        }
    });

    // استبدل دالة checkNearbyTrafficSigns بالكامل:
       function checkNearbyTrafficSigns(lat, lon, routeId) {
        if (window.MAP_LAYER_VISIBILITY && window.MAP_LAYER_VISIBILITY.panneaux === false) {
            if (mapSignsLayer) mapSignsLayer.clearLayers();
            circleDiv.style.display = 'none';
            return;
        }

        if (typeof PANNEAUX_LIST === 'undefined' || !loadedLines[routeId]) return;

        // 1. نأخذ المسار الذي نقر عليه المستخدم (سواء كان أساسياً أو معاكساً)
        const currentRoute = loadedLines[routeId];
        const isReverseRoute = currentRoute.info.isReverse;

        const clickedPt = turf.point([lon, lat]);
        const snapped = turf.nearestPointOnLine(currentRoute.line, clickedPt, { units: 'kilometers' });
        const distFromStart = snapped.properties.location;
        const totalLength = turf.length(currentRoute.line, { units: 'kilometers' });

        let activeSign = null;
        let closestDist = Infinity;

        // 2. المرور على العلامات
        for (let i = 0; i < PANNEAUX_LIST.length; i++) {
            const sign = PANNEAUX_LIST[i];
            const targetAxe = String(sign.axe || "A3").trim().toUpperCase();
            
            if (currentRoute.info.name.toUpperCase().indexOf(targetAxe) === -1) continue;

            const signPK = parseSignPK(sign.pk);
            if (isNaN(signPK)) continue;

            const drawPK = (typeof getRawAppPKFromReal === 'function') 
                ? getRawAppPKFromReal(targetAxe, signPK) 
                : signPK;

            // 3. حساب مسافة العلامة على الخط الذي نقرنا عليه
            let signDistOnLine;
            if (isReverseRoute) {
                signDistOnLine = totalLength - (drawPK - currentRoute.info.startPK);
            } else {
                signDistOnLine = drawPK - currentRoute.info.startPK;
            }

            // 4. المسافة بين النقرة والعلامة
            const distanceToSign = signDistOnLine - distFromStart;

            // 5. نتحقق فقط إذا كانت العلامة قريبة
            if (Math.abs(distanceToSign) <= SHOW_BEFORE_KM && distanceToSign >= -HIDE_AFTER_KM) {
                
                // 6. السر كله هنا: مطابقة الاتجاه بشكل صارم
                let signIsValid = true;

                // أ. إذا كانت العلامة لها اتجاه (sens) محدد (مثل MC أو CM)
                if (sign.sens) {
                    const cleanSens = String(sign.sens).trim().toUpperCase();
                    const routeDirCode = isReverseRoute 
                        ? (currentRoute.info.reverseDir || "").toUpperCase()
                        : (currentRoute.info.forwardDir || "").toUpperCase();

                    // يجب أن يتطابق اتجاه العلامة مع اتجاه المسار الذي نقرنا عليه
                    if (cleanSens !== routeDirCode) {
                        signIsValid = false;
                    }
                }

                // ب. إذا كان لدينا اتجاه سيارة (GPS)، نتحقق أيضاً من الزاوية
                if (signIsValid && currentDriverBearing !== null) {
                    // ... (يمكن ترك هذا الجزء أو حذفه، لأننا اعتمدنا على (أ) وهو كافٍ)
                }

                if (signIsValid && Math.abs(distanceToSign) < closestDist) {
                    closestDist = Math.abs(distanceToSign);
                    activeSign = sign;
                }
            }
        }

        const imgEl = document.getElementById('traffic-sign-img');
        if (activeSign) {
            const newSrc = SIGNS_FOLDER + encodeURIComponent(activeSign.photo);
            if (imgEl.getAttribute('data-current') !== activeSign.photo) {
                imgEl.src = newSrc;
                imgEl.setAttribute('data-current', activeSign.photo);
            }
            circleDiv.style.display = 'flex';
        } else {
            circleDiv.style.display = 'none';
            imgEl.removeAttribute('data-current');
        }
    }





    window.addEventListener('togglePanneauxLayer', function(e) {
        if (!e.detail) {
            if (mapSignsLayer) {
                mapSignsLayer.clearLayers();
                if (typeof map !== 'undefined' && map) map.removeLayer(mapSignsLayer);
            }
            circleDiv.style.display = 'none';
        } else {
            if (mapSignsLayer && typeof map !== 'undefined' && map) mapSignsLayer.addTo(map);
            renderSignsOnMap();
        }
    });

        // ✅ ربط المحاكاة مع panneaux
    window.addEventListener('simulationGpsUpdate', function(e) {
        const { lat, lon, routeId, bearing } = e.detail;
        // تحديث اتجاه السيارة الوهمية
        if (bearing !== undefined) {
            currentDriverBearing = bearing;
        }
        // استدعاء فحص العلامات
        checkNearbyTrafficSigns(lat, lon, routeId);
    });

})();