// =========================================================
// نظام عرض التشوير الطرقي الذكي (مع كشف الاتجاه Heading ومنع انطفاء الشاشة)
// =========================================================
(function initTrafficSignsModule() {
    const SIGNS_FOLDER = "panneaux/";
    const SHOW_BEFORE_KM = 0.300;        // يظهر قبل العلامة بـ 300 متر
    const HIDE_AFTER_KM  = 0.300;        // يختفي بعد تجاوز العلامة بـ 100 متر
    const OFFSET_FROM_ROAD_KM = 0.020;   // مسافة الابتعاد عن المسار: 20 متراً
    const SIGN_DIAMETER_METERS = 20;     // قطر الدائرة على الخريطة: 20 متراً
    const MIN_ZOOM_TO_SHOW_ON_MAP = 15;  // مستوى الزوم لظهور العلامات على الخريطة

    // 1. حقن تنسيق الدائرة العائمة (HUD) ودوائر الخريطة
    const style = document.createElement('style');
    style.innerHTML = `
        #traffic-sign-circle {
            position: fixed;
            bottom: 65px; /* تم النقل من الأعلى إلى أسفل يمين الشاشة */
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
    
    
    

    // 2. إدارة إبقاء شاشة الهاتف مضاءة (Screen Wake Lock) أثناء القيادة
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

    // إعادة تفعيل قفل الشاشة إذا عاد السائق للتطبيق بعد تصغيره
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

    // حساب الفرق بين زاويتين (0 إلى 180 درجة)
    function getAngleDifference(a, b) {
        let diff = Math.abs(a - b) % 360;
        return diff > 180 ? 360 - diff : diff;
    }

    // التحقق من تطابق اتجاه السائق (سواء من GPS Heading أو من المسار المختار بالماوس)
    // التحقق من تطابق اتجاه السائق بدقة على المقطع المحلي (100 متر حول السيارة)
    function isMatchingDirection(routeObj, signSens, driverBearing, driverPt) {
        const cleanSens = String(signSens || "").trim().toUpperCase();
        const routeDirCode = routeObj.info.isReverse 
            ? (routeObj.info.reverseDir || "").toUpperCase()
            : (routeObj.info.forwardDir || "").toUpperCase();

        // إذا كان المسار باتجاه واحد (وصلة بدال) ولم يُحدد له forwardDir
        if (!routeObj.info.hasReverse && !routeDirCode) {
            return true;
        }

        if (cleanSens !== routeDirCode) return false;

        // إذا توفرت زاوية حركة السيارة الفعلية (Heading)، نقارنها باتجاه الطريق في نفس مكان السيارة بالضبط
        if (driverBearing !== null && !isNaN(driverBearing) && driverPt) {
            const snapped = turf.nearestPointOnLine(routeObj.line, driverPt, { units: 'kilometers' });
            const locKm = snapped.properties.location;
            const totalLen = turf.length(routeObj.line, { units: 'kilometers' });

            // أخذ نقطتين قريبتين جداً حول موقع السيارة (50م قبل و 50م بعد) لمعرفة زاوية المنعرج الحالي بدقة
            const pBack = turf.along(routeObj.line, Math.max(0, locKm - 0.05), { units: 'kilometers' });
            const pAhead = turf.along(routeObj.line, Math.min(totalLen, locKm + 0.05), { units: 'kilometers' });

            const localRoadBearing = (turf.bearing(pBack, pAhead) + 360) % 360;

            // إذا كان الفرق أقل من 75 درجة فالسائق يسير في نفس اتجاه هذا الشريط قطعاً
            if (getAngleDifference(driverBearing, localRoadBearing) > 75) {
                return false;
            }
        }
        return true;
    }


    // 3. رسم العلامات بجانب المسار بحجم ثابت على الأرض (قطر 20 متر)
       let precomputedSigns = null;

        // دالة مساعدة للتحقق من تطابق اسم المحور بدقة (تمنع خلط A3 مع A301)
    function isExactAxeMatch(routeFullName, targetAxe) {
        const cleanRoute = String(routeFullName || "").split(' - ')[0].trim().toUpperCase();
        const cleanTarget = String(targetAxe || "").trim().toUpperCase();
        return cleanRoute === cleanTarget;
    }

    function prepareSignsCoordinates() {
        if (precomputedSigns || typeof PANNEAUX_LIST === 'undefined' || typeof loadedLines === 'undefined') return;
        precomputedSigns = [];

        PANNEAUX_LIST.forEach(function(sign) {
            const signPK = parseSignPK(sign.pk);
            if (isNaN(signPK)) return;

            const targetAxe = String(sign.axe || "A3").trim().toUpperCase();
            const cleanSens = String(sign.sens || "").trim().toUpperCase();
            const drawPK = (typeof getRawAppPKFromReal === 'function') ? getRawAppPKFromReal(targetAxe, signPK) : signPK;

            Object.values(loadedLines).forEach(function(routeObj) {
                // 1. مطابقة اسم المحور أو البدال بدقة تامة
                if (!isExactAxeMatch(routeObj.info.name, targetAxe)) return;

                // 2. مطابقة رمز الاتجاه (sens) مع forwardDir أو reverseDir في routes.js
                const routeDirCode = routeObj.info.isReverse 
                    ? (routeObj.info.reverseDir || "").trim().toUpperCase()
                    : (routeObj.info.forwardDir || "").trim().toUpperCase();

                if (routeObj.info.hasReverse) {
                    if (cleanSens !== routeDirCode) return;
                } else {
                    if (routeDirCode && cleanSens && cleanSens !== routeDirCode) return;
                }

                const axisStart = routeObj.info.startPK;
                const axisLen = turf.length(routeObj.line, { units: 'kilometers' });
                const axisEnd = axisStart + axisLen;

                if (drawPK >= axisStart && drawPK <= axisEnd) {
                    // حساب المسافة من بداية الخط المرسوم فعلياً على الخريطة
                    const distOnLine = routeObj.info.isReverse ? (axisEnd - drawPK) : (drawPK - axisStart);
                    const ptOnRoad = turf.along(routeObj.line, distOnLine, { units: 'kilometers' });

                    // حساب زاوية تقدم السائق على هذا الشريط تحديداً (من الخلف للأمام)
                    const p1 = turf.along(routeObj.line, Math.max(0, distOnLine - 0.02), { units: 'kilometers' });
                    const p2 = turf.along(routeObj.line, Math.min(axisLen, distOnLine + 0.02), { units: 'kilometers' });
                    const bearing = turf.bearing(p1, p2);

                   

                                        // +90 تضع العلامة دائماً على يمين السائق الفعلي في أي مسار
                                        // -90 للمسارات الثنائية (تخرج للخارج على يمين كل اتجاه)
                    // +90 للمسارات الأحادية (تكون على يمين السائق في الوصلات والبدالات)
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

        const viewBounds = map.getBounds(); // إطار الشاشة الحالي فقط
        const centerLat = map.getCenter().lat;
        const metersPerPixel = 40075016.686 * Math.abs(Math.cos(centerLat * Math.PI / 180)) / Math.pow(2, map.getZoom() + 8);
        const pixelDiameter = Math.max(10, Math.round(SIGN_DIAMETER_METERS / metersPerPixel));

        precomputedSigns.forEach(function(item) {
            // لا يرسم إلا العلامات الظاهرة داخل شاشة المستخدم حالياً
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

            L.marker(item.signLatLng, { icon: signIcon }).addTo(mapSignsLayer);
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

                // حساب اتجاه حركة السيارة (Heading) إذا كان GPS مفعلاً
                if (typeof isGpsActive !== 'undefined' && isGpsActive && !e.originalEvent) {
                    const newPt = turf.point([e.latlng.lng, e.latlng.lat]);

                    // 1. الأولوية القصوى: زاوية البوصلة الحقيقية من مستشعر GPS الهاتف
                    if (typeof window.realGpsHeading === 'number' && !isNaN(window.realGpsHeading)) {
                        currentDriverBearing = window.realGpsHeading;
                        prevDriverCoord = newPt;
                    } 
                    // 2. البديل (للمحاكاة أو الهواتف القديمة): حساب الزاوية بعد قطع 25 متراً لمنع الاهتزاز
                    else if (prevDriverCoord) {
                        const movedKm = turf.distance(prevDriverCoord, newPt, { units: 'kilometers' });
                        if (movedKm >= 0.025) {
                            currentDriverBearing = (turf.bearing(prevDriverCoord, newPt) + 360) % 360;
                            prevDriverCoord = newPt;
                        }
                    } else {
                        prevDriverCoord = newPt;
                    }
                } else {
                    // في حالة النقر اليدوي بالماوس للتجربة، نلغي قيد زاوية الحركة
                    prevDriverCoord = null;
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
                window.realGpsHeading = null;
            };
        }
    });

    let prevDriverPK = null;
    let prevDriverAxe = null;
    let detectedSensCode = null; // يخزن رمز الاتجاه الفعلي (MA, AM, CM, MC, TA, AT...)

    function checkNearbyTrafficSigns(lat, lon, routeId) {
        if (window.MAP_LAYER_VISIBILITY && window.MAP_LAYER_VISIBILITY.panneaux === false) {
            if (mapSignsLayer) mapSignsLayer.clearLayers();
            circleDiv.style.display = 'none';
            return;
        }

        if (typeof PANNEAUX_LIST === 'undefined' || !loadedLines[routeId]) return;

        const clickedPt = turf.point([lon, lat]);
        const baseId = routeId.replace('_rev', '');
        const fwdRoute = loadedLines[baseId] || loadedLines[routeId];
        const revRoute = loadedLines[baseId + '_rev'];

        // 1. حساب الـ PK الحالي على المحور الأساسي
        const snapBase = turf.nearestPointOnLine(fwdRoute.line, clickedPt, { units: 'kilometers' });
        const currentBasePK = fwdRoute.info.startPK + snapBase.properties.location;
        const currentAxe = String(fwdRoute.info.name || "").split(' - ').at(0).trim().toUpperCase();

        // 2. كشف رمز الاتجاه الصحيح أثناء القيادة (GPS) بناءً على تزايد أو تناقص الـ PK
        if (typeof isGpsActive !== 'undefined' && isGpsActive && fwdRoute.info.hasReverse && revRoute) {
            if (prevDriverAxe === currentAxe && prevDriverPK !== null) {
                const pkDiff = currentBasePK - prevDriverPK;
                if (Math.abs(pkDiff) >= 0.015) { // تحرك أكثر من 15 متراً
                    const isIncreasingPK = (pkDiff > 0);

                    // قائمة المسارات التي سُجّلت رموزها بعكس اتجاه تزايد الكيلومترات (PK)
                    const invertedAxes = [
                        "A3",
                        "A301",
                        "PÉNÉTRANTE TARGA",
                        "PÉNÉTRANTE TAMNASOURTE",
                        "PÉNÉTRANTE LOUDAYA",
                        "PÉNÉTRANTE CHICHAOUA"
                    ];

                    if (invertedAxes.includes(currentAxe)) {
                        if (currentAxe === "A3") {
                            detectedSensCode = isIncreasingPK
                                ? (currentBasePK < 198.5 ? "CM" : "MA")
                                : (currentBasePK < 198.5 ? "MC" : "AM");
                        } else {
                            // في الـ Pénétrantes المقلوبة: تزايد الـ PK يأخذ reverseDir وتناقصه يأخذ forwardDir
                            detectedSensCode = isIncreasingPK
                                ? String(fwdRoute.info.reverseDir || "").trim().toUpperCase()
                                : String(fwdRoute.info.forwardDir || "").trim().toUpperCase();
                        }
                    } else {
                        detectedSensCode = isIncreasingPK
                            ? String(fwdRoute.info.forwardDir || "").trim().toUpperCase()
                            : String(fwdRoute.info.reverseDir || "").trim().toUpperCase();
                    }

                    prevDriverPK = currentBasePK;
                }
            } else {
                prevDriverAxe = currentAxe;
                prevDriverPK = currentBasePK;
                detectedSensCode = null;
            }
        } else {
            prevDriverPK = null;
            prevDriverAxe = null;
            detectedSensCode = null;
        }

        // تحديد الرمز المستهدف (إما المكتشف من GPS أو من الشريط المنقور عليه بالماوس)
        const clickedRoute = loadedLines[routeId];
        const targetSens = detectedSensCode || (clickedRoute.info.isReverse
            ? String(clickedRoute.info.reverseDir || "").trim().toUpperCase()
            : String(clickedRoute.info.forwardDir || "").trim().toUpperCase());

        let activeSign = null;
        let closestDist = Infinity;

        // 3. البحث عن العلامة المطابقة لرمز الاتجاه targetSens
        for (let i = 0; i < PANNEAUX_LIST.length; i++) {
            const sign = PANNEAUX_LIST[i];
            const targetAxe = String(sign.axe || "A3").trim().toUpperCase();
            if (currentAxe !== targetAxe) continue;

            if (sign.sens) {
                const cleanSens = String(sign.sens).trim().toUpperCase();
                if (cleanSens !== targetSens) continue;
            }

            const signPK = parseSignPK(sign.pk);
            if (isNaN(signPK)) continue;

            const drawPK = (typeof getRawAppPKFromReal === 'function')
                ? getRawAppPKFromReal(targetAxe, signPK)
                : signPK;

            // حساب المسافة المتبقية للوصول للوحة حسب اتجاه السير
            let isForwardMovement = !clickedRoute.info.isReverse;
            if (detectedSensCode) {
                const revCode = String(fwdRoute.info.reverseDir || "").trim().toUpperCase();
                const invertedAxes = ["A3", "A301", "PÉNÉTRANTE TARGA", "PÉNÉTRANTE TAMNASOURTE", "PÉNÉTRANTE LOUDAYA", "PÉNÉTRANTE CHICHAOUA"];
                isForwardMovement = invertedAxes.includes(currentAxe)
                    ? (detectedSensCode === revCode)
                    : (detectedSensCode !== revCode);
            }

            const distanceToSign = isForwardMovement
                ? (drawPK - currentBasePK)
                : (currentBasePK - drawPK);

            // تحديد نطاق الرؤية حسب نوع المسار (للطريق السيار الرئيسي كما هو، و 80م/20م للبدالات فقط)
            const isRampOrShort = !fwdRoute.info.hasReverse;
            const dynamicShowBefore = isRampOrShort ? 0.100 : SHOW_BEFORE_KM;
            const dynamicHideAfter  = isRampOrShort ? 0.020 : HIDE_AFTER_KM;

            if (distanceToSign <= dynamicShowBefore && distanceToSign >= -dynamicHideAfter) {
                if (Math.abs(distanceToSign) < closestDist) {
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


})();

 
