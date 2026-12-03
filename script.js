// =========================================================
// script.js — النسخة العامة لمستعمل الطريق (مصححة)
// =========================================================

// ---------- 1. الحالة العامة ----------
let map = null;
let loadedLines = {};
let routePolylines = {};
let savedRoutesCoords = {};
let savedStations = [];
let userLocationMarker = null;
let inspectMarker = null;
let gpsWatchId = null;
let lastGpsPos = null;
let isGpsActive = false;
let currentLang = 'ar';
let autoRotateEnabled = false; // ✅ معطّلة افتراضياً
let lastRotationApplied = 0;

let routesLayer, majorPkLayer, minorPkLayer, superMajorPkLayer, stationsLayer;
let osmLayer = null, satLayer = null;
let currentBaseMap = 'osm';

const MAP_LAYER_VISIBILITY = {
    routes: true,
    pk: true,
    panneaux: true,
    oa: false,
    stations: true,
    compass: false,      // 👈 تأكد أنها false
    autoRotate: false    // 👈 تأكد أن هذه أيضاً مضافة
};
window.MAP_LAYER_VISIBILITY = MAP_LAYER_VISIBILITY;

// ---------- 2. الترجمة ----------
const translations = {
    ar: {
        title: "🛣️ PK ADM",
        gpsBtn: "موقعي",
        gpsActiveBtn: "إخفاء GPS",
        settingsBtn: "إعدادات",
        layersTitle: "الطبقات المعروضة",
        layerRoutes: "مسارات الطريق",
        layerPk: "النقاط الكيلومترية",
        layerPanneaux: "التشوير الطرقي",
        layerOa: "المنشآت الفنية",
        layerStations: "المحطات والاستراحات",
        layerCompass: "البوصلة",
        baseMapTitle: "نوع الخريطة",
        baseSimple: "خريطة عادية",
        baseSat: "قمر صناعي",
        layerAutoRotate: "دوران مع السيارة",
        reverseSuffix: " (اتجاه معاكس)",
        langToggle: "FR"
    },
    fr: {
        title: "🛣️ PK ADM",
        gpsBtn: "Ma position",
        gpsActiveBtn: "Masquer GPS",
        settingsBtn: "Paramètres",
        layersTitle: "Couches affichées",
        layerRoutes: "Tracés autoroute",
        layerPk: "Points kilométriques",
        layerPanneaux: "Signalisation",
        layerOa: "Ouvrages d'art",
        layerStations: "Stations & aires",
        layerCompass: "Boussole",
        baseMapTitle: "Fond de carte",
        baseSimple: "Carte simple",
        baseSat: "Satellite",
        layerAutoRotate: "Rotation auto",
        reverseSuffix: " (Sens opposé)",
        langToggle: "AR"
    }
};

function toggleLanguage() {
    currentLang = (currentLang === 'ar') ? 'fr' : 'ar';
    document.documentElement.dir = (currentLang === 'ar') ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;

    const t = translations[currentLang];
    document.getElementById('app-title').innerText = t.title;
    document.getElementById('lang-btn').innerText = t.langToggle;

    document.querySelectorAll('[data-i18n]').forEach(function(el) {
        const key = el.getAttribute('data-i18n');
        if (t[key]) el.innerText = t[key];
    });

    if (isGpsActive) {
        const s = document.querySelector('#gps-btn span');
        if (s) s.innerText = t.gpsActiveBtn;
    }
    if (map) redrawPkLabels();
}

// ---------- 3. تحميل المكتبات ----------
(function loadLibraries() {
    const badge = document.getElementById('status-badge');
    const cdnBase = 'https://cdn.jsdelivr.net/npm/';

    ['leaflet@1.9.4/dist/leaflet.css'].forEach(function(path) {
        const l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = cdnBase + path;
        document.head.appendChild(l);
    });

    function loadScript(src, onDone, onErr) {
        const s = document.createElement('script');
        s.src = src;
        s.onload = onDone;
        s.onerror = onErr || function() {};
        document.body.appendChild(s);
    }

        // 1. تحميل CSS الخاص بـ leaflet-rotate
    const rotateCss = document.createElement('link');
    rotateCss.rel = 'stylesheet';
    rotateCss.href = cdnBase + 'leaflet-rotate@0.2.8/dist/leaflet-rotate.css';
    document.head.appendChild(rotateCss);

    // 2. تحميل السكربتات بالترتيب
    loadScript(cdnBase + 'leaflet@1.9.4/dist/leaflet.js', function() {
        loadScript(cdnBase + 'leaflet-rotate@0.2.8/dist/leaflet-rotate.js', function() {
            loadScript(cdnBase + '@turf/turf@6/turf.min.js', function() {
                badge.style.background = '#c6f6d5';
                badge.innerText = '✅';
                initApp();
            });
        });
    }, function() {
        badge.style.background = '#fed7d7';
        badge.innerText = '❌';
        alert('فشل تحميل المكتبات. تحقق من اتصالك.');
    });
})();

// ---------- 4. تهيئة الخريطة ----------
function initApp() {
        map = L.map('map', {
            zoomControl: false,
            rotate: true,
            bearing: 0,
            rotateControl: false,
            touchRotate: true,
            shiftKeyRotate: true
        }).setView([31.75, -8.10], 12);

    osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 20
    });

    const esriSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: '© Esri World Imagery',
        maxZoom: 19
    });
    const esriLabels = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19
    });
    satLayer = L.layerGroup([esriSat, esriLabels]);

    osmLayer.addTo(map);

    routesLayer = L.layerGroup().addTo(map);
    superMajorPkLayer = L.layerGroup().addTo(map);
    majorPkLayer = L.layerGroup().addTo(map);
    minorPkLayer = L.layerGroup();
    stationsLayer = L.layerGroup().addTo(map);

    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    map.on('click', function() {
        map.closePopup();
    });

    // ✅ 1) ارسم المسارات مرة واحدة
    renderRoutesOnly(false);

    // ✅ 2) ارسم نقاط PK مرة واحدة
    redrawPkLabels();

    // ✅ 3) ارسم المحطات
    loadStations();

    // ✅ 4) عند الزوم: لا تعيد رسم المسارات، فقط نقاط PK والمحطات
    map.on('zoomend', function() {
        updatePkVisibility();
        redrawPkLabels();          // تحديث حجم النقاط
        refreshAllStations();      // تحديث حجم الشعارات
        if (typeof renderSignsOnMap === 'function') renderSignsOnMap();
        if (typeof renderOuvragesArtOnMap === 'function') renderOuvragesArtOnMap();
    });

    map.on('moveend', function() {
        if (typeof renderSignsOnMap === 'function') renderSignsOnMap();
        if (typeof renderOuvragesArtOnMap === 'function') renderOuvragesArtOnMap();
    });

        if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(pos) { 
                // ✅ إذا تم تحديد الموقع، نفتح الخريطة بمستوى زوم 9 (نطاق 50 كم تقريباً)
                map.setView([pos.coords.latitude, pos.coords.longitude], 12); 
            },
            function() { 
                // ✅ في حال رفض المستخدم أو فشل التحديد، نفتح الخريطة على إعداد افتراضي بزوم 9
                map.setView([31.75, -8.10], 12); 
            },
            { timeout: 5000, maximumAge: 60000 }
        );
    }

    updatePkVisibility();
}

// ---------- 5. رسم المسارات فقط ----------
function renderRoutesOnly(fitMap) {
    if (!routesLayer) return;
    routesLayer.clearLayers();
    loadedLines = {};
    routePolylines = {};

    if (MAP_LAYER_VISIBILITY.routes === false) return;

    const revText = translations[currentLang].reverseSuffix;
    let allBounds = L.latLngBounds([]);

    allRoutes.forEach(function(route) {
        const forwardName = route.forwardDir ? (route.name + ' - ' + route.forwardDir) : route.name;
        const activeCoords = route.coords;
        const turfLine = turf.lineString(activeCoords);

        loadedLines[route.id] = {
            line: turfLine,
            info: { ...route, name: forwardName },
            coords: activeCoords
        };

        const latLngs = activeCoords.map(function(pt) { return [pt[1], pt[0]]; });
        const poly = L.polyline(latLngs, { color: route.color || '#2b6cb0', weight: 5 })
            .addTo(routesLayer)
            .on('click', function(e) { inspectRoutePoint(e, route.id); });
        poly.bindTooltip(forwardName, { sticky: true });
        routePolylines[route.id] = poly;
        allBounds.extend(poly.getBounds());

        if (route.hasReverse) {
            const offsetLine = turf.lineOffset(turfLine, route.offsetDist || 0.015, { units: 'kilometers' });
            const coordsRev = [...offsetLine.geometry.coordinates].reverse();
            const turfRevLine = turf.lineString(coordsRev);
            const revId = route.id + '_rev';
            const reverseName = route.reverseDir ? (route.name + ' - ' + route.reverseDir) : (route.name + revText);

            loadedLines[revId] = {
                line: turfRevLine,
                info: { ...route, name: reverseName, isReverse: true },
                coords: coordsRev
            };

            const revColor = route.reverseColor || '#e53e3e';
            const latLngsRev = coordsRev.map(function(pt) { return [pt[1], pt[0]]; });
            L.polyline(latLngsRev, { color: revColor, weight: 5 })
             .addTo(routesLayer)
             .on('click', function(e) { inspectRoutePoint(e, revId); });
        }
    });

    if (fitMap && allBounds.isValid()) map.fitBounds(allBounds);
}

// ---------- 6. رسم نقاط PK فقط (دالة مستقلة) ----------
function redrawPkLabels() {
    if (!map) return;

    superMajorPkLayer.clearLayers();
    majorPkLayer.clearLayers();
    minorPkLayer.clearLayers();

    if (MAP_LAYER_VISIBILITY.pk === false || MAP_LAYER_VISIBILITY.routes === false) return;

    const currentZoom = map.getZoom();

    // ✅ حجم النقاط حسب الزوم (أصغر في البعيد، أكبر في القريب)
        // ✅ حجم النقاط: النقاط البيضاء صغيرة وثابتة، والملونة تكبر قليلاً مع الزوم
    let baseRadius = 1.5; // حجم ثابت وصغير جداً للنقاط البيضاء (PK العادية)
    
    let majorRadius = 3;
    if (currentZoom >= 10) majorRadius = 4;
    if (currentZoom >= 13) majorRadius = 5;

    let superMajorRadius = 4;
    if (currentZoom >= 10) superMajorRadius = 5;
    if (currentZoom >= 13) superMajorRadius = 6;
    

    // ✅ الخط حسب الزوم (أصغر في البعيد)
    let fontSize;
    if (currentZoom <= 8) fontSize = '8px';
    else if (currentZoom <= 10) fontSize = '9px';
    else if (currentZoom <= 12) fontSize = '10px';
    else fontSize = '11px';

    Object.values(loadedLines).forEach(function(routeObj) {
        if (routeObj.info.isReverse) return;

        const route = routeObj.info;
        const turfLine = routeObj.line;
        const totalLength = turf.length(turfLine, { units: 'kilometers' });
        const step = route.pkInterval || 1;
        const dir = route.labelDir || 'top';
        const offsetVal = (dir === 'right') ? [6, 0] : (dir === 'left') ? [-6, 0] : [0, -4];

        for (let km = 0; km <= totalLength; km += step) {
            const cleanKm = Math.round(km * 100) / 100;
            const realPK = Math.round((route.startPK + cleanKm) * 100) / 100;

            let drawDistKm = cleanKm;
            if (typeof getRawAppPKFromReal === 'function') {
                const calibratedAppPK = getRawAppPKFromReal(route.name, realPK);
                drawDistKm = Math.max(0, Math.min(totalLength, calibratedAppPK - route.startPK));
            }

            const pt = turf.along(turfLine, drawDistKm, { units: 'kilometers' });
            const lon = pt.geometry.coordinates[0];
            const lat = pt.geometry.coordinates[1];

            let targetLayer = minorPkLayer;
            let isSuperMajor = false, isMajor = false;

            if (route.hasReverse) {
                if (realPK % 50 === 0 || cleanKm === 0) {
                    targetLayer = superMajorPkLayer; isSuperMajor = true;
                } else if (realPK % 10 === 0) {
                    targetLayer = majorPkLayer; isMajor = true;
                }
            }

            const radius = isSuperMajor ? superMajorRadius : isMajor ? majorRadius : baseRadius;

            L.circleMarker([lat, lon], {
                radius: radius,
                color: '#1a202c',
                fillColor: isSuperMajor ? '#ef4444' : isMajor ? '#ecc94b' : '#ffffff',
                fillOpacity: 1,
                weight: 1
            })
            .addTo(targetLayer)
            .bindTooltip('PK ' + realPK, {
                permanent: route.hasReverse,
                direction: dir,
                offset: offsetVal,
                className: 'pk-label'
            });
        }
    });

    // ✅ ضبط حجم خط الـ tooltips بعد الرسم
    setTimeout(function() {
        document.querySelectorAll('.pk-label').forEach(function(lbl) {
            lbl.style.fontSize = fontSize;
            lbl.style.padding = '1px 4px';
        });
    }, 20);

    updatePkVisibility();
}

// ---------- 7. التحكم في ظهور طبقات PK ----------
function updatePkVisibility() {
    if (!map) return;
    const currentZoom = map.getZoom();
    const pkVisible = MAP_LAYER_VISIBILITY.pk !== false;

    if (pkVisible) {
        if (!map.hasLayer(superMajorPkLayer)) map.addLayer(superMajorPkLayer);
        if (currentZoom >= 9) {
            if (!map.hasLayer(majorPkLayer)) map.addLayer(majorPkLayer);
        } else {
            if (map.hasLayer(majorPkLayer)) map.removeLayer(majorPkLayer);
        }
        if (currentZoom >= 13) {
            if (!map.hasLayer(minorPkLayer)) map.addLayer(minorPkLayer);
        } else {
            if (map.hasLayer(minorPkLayer)) map.removeLayer(minorPkLayer);
        }
    } else {
        [superMajorPkLayer, majorPkLayer, minorPkLayer].forEach(function(l) {
            if (map.hasLayer(l)) map.removeLayer(l);
        });
    }
}

// ---------- 8. فحص نقطة على المسار ----------
function inspectRoutePoint(e, routeId) {
    if (e.originalEvent) L.DomEvent.stopPropagation(e);
    if (map.getZoom() < 11 && e.originalEvent) {
        map.fitBounds(L.latLng(e.latlng.lat, e.latlng.lng).toBounds(5000));
        return;
    }
    const selected = loadedLines[routeId];
    if (!selected) return;

    const clickedPt = turf.point([e.latlng.lng, e.latlng.lat]);
    const snapped = turf.nearestPointOnLine(selected.line, clickedPt, { units: 'kilometers' });

    const distFromStart = snapped.properties.location;
    const totalLength = turf.length(selected.line, { units: 'kilometers' });
    const startPK = selected.info.startPK;

    let exactPK = selected.info.isReverse
        ? (startPK + totalLength - distFromStart)
        : (startPK + distFromStart);

    if (typeof getCalibratedPK === 'function') {
        exactPK = getCalibratedPK(selected.info.name, exactPK);
    }

    const kmPart = Math.floor(exactPK);
    const meterPart = Math.round((exactPK - kmPart) * 1000);
    const pkString = 'PK ' + kmPart + '+' + String(meterPart).padStart(3, '0');

    const snapLon = snapped.geometry.coordinates[0].toFixed(6);
    const snapLat = snapped.geometry.coordinates[1].toFixed(6);

    document.getElementById('pk-display-text').innerText = pkString + ' (' + selected.info.name + ')';
    document.getElementById('gps-display-text').innerText = snapLat + ', ' + snapLon;
    document.getElementById('pk-top-banner').style.display = 'flex';
    document.getElementById('gps-bottom-banner').style.display = 'flex';

    if (inspectMarker) map.removeLayer(inspectMarker);
    inspectMarker = L.circleMarker([snapLat, snapLon], {
        radius: 7, color: '#ffffff', fillColor: '#10b981', fillOpacity: 1, weight: 2
    }).addTo(map);
}

// ---------- 9. GPS + SOS ----------
const DISPATCH_ZONES = [
    { minPK: 34.000, maxPK: 242.200, phone: "212667822774" },
    { minPK: 242.201, maxPK: 450.000, phone: "212662053193" }
];
const DEFAULT_CENTER_PHONE = "212618160586";

function getDispatchPhoneForLocation(lat, lon, closestRouteId) {
    let referencePK = null;
    const selected = loadedLines[closestRouteId];
    if (selected && selected.info.name.indexOf('A3') !== -1) {
        const snap = turf.nearestPointOnLine(selected.line, turf.point([lon, lat]), { units: 'kilometers' });
        const dist = snap.properties.location;
        const len = turf.length(selected.line, { units: 'kilometers' });
        referencePK = selected.info.isReverse
            ? (selected.info.startPK + len - dist)
            : (selected.info.startPK + dist);
    } else {
        const a3Sections = Object.values(loadedLines).filter(function(r) {
            return r.info.name.indexOf('A3') !== -1 && !r.info.isReverse;
        });
        let minSnapDist = Infinity;
        a3Sections.forEach(function(sec) {
            const snap = turf.nearestPointOnLine(sec.line, turf.point([lon, lat]), { units: 'kilometers' });
            if (snap.properties.dist < minSnapDist) {
                minSnapDist = snap.properties.dist;
                referencePK = sec.info.startPK + snap.properties.location;
            }
        });
    }
    if (referencePK !== null && !isNaN(referencePK)) {
        for (let i = 0; i < DISPATCH_ZONES.length; i++) {
            if (referencePK >= DISPATCH_ZONES[i].minPK && referencePK <= DISPATCH_ZONES[i].maxPK) {
                return DISPATCH_ZONES[i].phone;
            }
        }
    }
    return DEFAULT_CENTER_PHONE;
}

function hideInspectionBanners() {
    document.getElementById('pk-top-banner').style.display = 'none';
    document.getElementById('gps-bottom-banner').style.display = 'none';
    document.getElementById('sos-sms-btn').style.display = 'none';
    document.getElementById('sos-wa-btn').style.display = 'none';

    if (inspectMarker) { map.removeLayer(inspectMarker); inspectMarker = null; }
    if (userLocationMarker) { map.removeLayer(userLocationMarker); userLocationMarker = null; }

    if (gpsWatchId !== null) { navigator.geolocation.clearWatch(gpsWatchId); gpsWatchId = null; }
    lastGpsPos = null;

    if (isGpsActive) {
        isGpsActive = false;
        const gpsBtn = document.getElementById('gps-btn');
        gpsBtn.classList.remove('active', 'waiting-conditions');
        const s = gpsBtn.querySelector('span');
        if (s) s.innerText = translations[currentLang].gpsBtn;
    }
}

function locateUser() {
    const gpsBtn = document.getElementById('gps-btn');
    if (isGpsActive) { hideInspectionBanners(); return; }
    if (!navigator.geolocation) { alert("GPS غير مدعوم"); return; }

    isGpsActive = true;
    gpsBtn.classList.add('waiting-conditions');
    gpsBtn.querySelector('span').innerText = "⏳ ...";

    gpsWatchId = navigator.geolocation.watchPosition(function(pos) {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;
        let speedKmh = 0;
                // ✅ تطبيق الدوران التلقائي إذا كان مفعّلاً
        if (autoRotateEnabled && speedKmh > 10 && typeof map.setBearing === 'function') {
            if (lastGpsPos) {
                const prevPt = turf.point([lastGpsPos.lon, lastGpsPos.lat]);
                const currPt = turf.point([lon, lat]);
                const distKm = turf.distance(prevPt, currPt, { units: 'kilometers' });
                if (distKm > 0.01) { // تحرك أكثر من 10 أمتار
                    const bearing = (turf.bearing(prevPt, currPt) + 360) % 360;
                    const diff = Math.abs(bearing - lastRotationApplied);
                    const angleDiff = diff > 180 ? 360 - diff : diff;
                    
                    // نغير الزاوية فقط إذا تغيرت أكثر من 10 درجات (لنعومة الحركة)
                    if (angleDiff > 10) {
                        map.setBearing(bearing);
                        lastRotationApplied = bearing;
                    }
                }
            }
        }

        if (pos.coords.speed !== null && pos.coords.speed >= 0) {
            speedKmh = pos.coords.speed * 3.6;
        } else if (lastGpsPos) {
            const distKm = turf.distance(turf.point([lastGpsPos.lon, lastGpsPos.lat]), turf.point([lon, lat]), { units: 'kilometers' });
            const timeHours = (pos.timestamp - lastGpsPos.timestamp) / 3600000;
            if (timeHours > 0) speedKmh = distKm / timeHours;
        }
        lastGpsPos = { lat: lat, lon: lon, timestamp: pos.timestamp };

        map.setView([lat, lon], 15);
        if (userLocationMarker) map.removeLayer(userLocationMarker);
        userLocationMarker = L.marker([lat, lon]).addTo(map);

                // ✅ 1. البحث السريع عن أقرب مسار
                // ✅ 1. البحث السريع عن أقرب مسار
        let closestRouteId = null, minDistanceKm = Infinity;
        const userPt = turf.point([lon, lat]);
        
        Object.keys(loadedLines).forEach(function(id) {
            const snap = turf.nearestPointOnLine(loadedLines[id].line, userPt, { units: 'kilometers' });
            if (snap.properties.dist < minDistanceKm) {
                minDistanceKm = snap.properties.dist;
                closestRouteId = id;
            }
        });

        // ✅ 2. منع القفز بين المسارات المتقاربة (إذا كنا لا نزال على المسار السابق)
        if (currentRouteId && loadedLines[currentRouteId]) {
            const snapOld = turf.nearestPointOnLine(loadedLines[currentRouteId].line, userPt, { units: 'kilometers' });
            if (snapOld.properties.dist < 0.025) { // إذا كنا على بعد أقل من 25 متراً من المسار السابق
                closestRouteId = currentRouteId;   // نبقى عليه ولا نغيره
                minDistanceKm = snapOld.properties.dist;
            }
        }
        
        const distanceMeters = minDistanceKm * 1000;

        // ✅ 3. تحديث الموقع (هذا هو الاستدعاء الوحيد)
        if (closestRouteId) {
            currentRouteId = closestRouteId;
            inspectRoutePoint({ latlng: { lat: lat, lng: lon } }, closestRouteId);
        }

        const smsBtn = document.getElementById('sos-sms-btn');
        const waBtn = document.getElementById('sos-wa-btn');
        const isStopped = speedKmh <= 5;
        const isInsideHighway = distanceMeters <= 200;
        const isGoodAccuracy = accuracy <= 100;

        if (isStopped && isInsideHighway && isGoodAccuracy && closestRouteId) {
            gpsBtn.classList.remove('waiting-conditions');
            gpsBtn.classList.add('active');
            gpsBtn.querySelector('span').innerText = translations[currentLang].gpsActiveBtn;

            const pkInfo = document.getElementById('pk-display-text').innerText;
            const mapsLink = 'https://maps.google.com/?q=' + lat.toFixed(6) + ',' + lon.toFixed(6);
            const messageText = "🚨 Demande d'assistance Autoroute:\n" +
                                "• Position: " + pkInfo + "\n" +
                                "• GPS: " + lat.toFixed(6) + ", " + lon.toFixed(6) + "\n" +
                                "• Lien: " + mapsLink;
            const encodedMsg = encodeURIComponent(messageText);
            const targetPhone = getDispatchPhoneForLocation(lat, lon, closestRouteId);

            smsBtn.href = "sms:+" + targetPhone + "?body=" + encodedMsg;
            waBtn.href = "https://wa.me/" + targetPhone + "?text=" + encodedMsg;
            smsBtn.style.display = 'inline-flex';
            waBtn.style.display = 'inline-flex';
        } else {
            smsBtn.style.display = 'none';
            waBtn.style.display = 'none';
        }
    }, function() {
        alert("تعذر الوصول لإشارة GPS.");
        hideInspectionBanners();
    }, {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000
    });
}

// ---------- 10. المحطات ----------
const LOGO_CONFIG = {
    folder: "image/",
    zoomSmallSize: 18,
    zoomMediumSize: 30,
    zoomLargeSize: 44,
    lineOffsetKm: 0.25
};

function loadStations() {
    const localSt = JSON.parse(localStorage.getItem('myHighwayStations')) || [];
    savedStations = (typeof defaultStations !== 'undefined' && localSt.length === 0) ? [...defaultStations] : localSt;
    refreshAllStations();
}

function getLogoSizeForZoom(zoom) {
    if (zoom < 12) return LOGO_CONFIG.zoomSmallSize;
    if (zoom <= 14) return LOGO_CONFIG.zoomMediumSize;
    return LOGO_CONFIG.zoomLargeSize;
}

function refreshAllStations() {
    if (!stationsLayer) return;
    stationsLayer.clearLayers();
    if (MAP_LAYER_VISIBILITY.stations === false) return;

    const currentSize = map ? getLogoSizeForZoom(map.getZoom()) : LOGO_CONFIG.zoomMediumSize;

    savedStations.forEach(function(st) {
        // ---------- 1. إعادة حساب الإحداثيات من المسار (الأكثر موثوقية) ----------
        let finalLat = null;
        let finalLon = null;

        // إذا كانت المحطة مرتبطة بمسار معروف، احسب الموقع من PK
        if (st.routeId && loadedLines[st.routeId] && st.numericPK) {
            const routeObj = loadedLines[st.routeId];
            const axisLen = turf.length(routeObj.line, { units: 'kilometers' });
            const distOnLine = routeObj.info.isReverse
                ? (axisLen - (st.numericPK - routeObj.info.startPK))
                : (st.numericPK - routeObj.info.startPK);

            if (distOnLine >= 0 && distOnLine <= axisLen) {
                const pt = turf.along(routeObj.line, distOnLine, { units: 'kilometers' });
                finalLon = pt.geometry.coordinates[0];
                finalLat = pt.geometry.coordinates[1];
            }
        }

        // إذا فشل الحساب من المسار، استخدم الإحداثيات المخزنة (مع تحقق صارم)
        if (finalLat === null || finalLon === null) {
            const isValidLat = typeof st.lat === 'number' && !isNaN(st.lat) && Math.abs(st.lat) <= 90;
            const isValidLon = typeof st.lon === 'number' && !isNaN(st.lon) && Math.abs(st.lon) <= 180;
            if (isValidLat && isValidLon) {
                finalLat = st.lat;
                finalLon = st.lon;
            }
        }

        // إذا لم نتمكن من تحديد الموقع، تجاهل المحطة
        if (finalLat === null || finalLon === null) {
            console.warn('⚠️ محطة بدون إحداثيات صالحة، تم تجاهلها:', st);
            return;
        }

        // ---------- 2. حساب موقع اللوغو (إذا وُجد) ----------
        const displayPK = st.formattedPK || ('PK ' + st.km);
        const rName = st.routeName || st.direction;
        const cleanPopupHtml = '<b>' + st.name + '</b><br>' + 'المسار: ' + rName + '<br>' + 'الموقع: <b>' + displayPK + '</b>';

        if (st.logo && st.logo.length > 0) {
            // حساب زاوية الطريق لإزاحة اللوغو
            let targetLat = finalLat + 0.001;
            let targetLon = finalLon + 0.001;

            if (st.routeId && loadedLines[st.routeId] && st.numericPK) {
                const routeObj = loadedLines[st.routeId];
                const axisLen = turf.length(routeObj.line, { units: 'kilometers' });
                const distOnLine = routeObj.info.isReverse
                    ? (axisLen - (st.numericPK - routeObj.info.startPK))
                    : (st.numericPK - routeObj.info.startPK);

                if (distOnLine >= 0 && distOnLine <= axisLen) {
                    const pt1 = turf.along(routeObj.line, Math.max(0, distOnLine - 0.02), { units: 'kilometers' });
                    const pt2 = turf.along(routeObj.line, Math.min(axisLen, distOnLine + 0.02), { units: 'kilometers' });
                    const bearing = turf.bearing(pt1, pt2);
                    const basePt = turf.point([finalLon, finalLat]);
                    const sidePt = turf.destination(basePt, LOGO_CONFIG.lineOffsetKm, bearing - 90, { units: 'kilometers' });
                    targetLon = sidePt.geometry.coordinates[0];
                    targetLat = sidePt.geometry.coordinates[1];
                }
            }

            // نقطة على المسار
            L.circleMarker([finalLat, finalLon], {
                radius: 4, color: '#1a365d', fillColor: '#ecc94b', fillOpacity: 1, weight: 2
            }).addTo(stationsLayer);

            // خط الربط
            L.polyline([[finalLat, finalLon], [targetLat, targetLon]], {
                color: '#1a365d', weight: 2, dashArray: '4, 4'
            }).addTo(stationsLayer);

            // أيقونة اللوغو
            const logoIcon = L.divIcon({
                className: '',
                html: '<div class="station-logo-wrapper" style="width:' + currentSize + 'px; height:' + currentSize + 'px;">' +
                      '<img src="' + LOGO_CONFIG.folder + st.logo + '" alt="' + st.name + '" onerror="this.parentElement.innerHTML=\'⛽\'" />' +
                      '</div>',
                iconSize: [currentSize, currentSize],
                iconAnchor: [currentSize / 2, currentSize / 2]
            });

            L.marker([targetLat, targetLon], { icon: logoIcon })
            .addTo(stationsLayer)
            .bindPopup(cleanPopupHtml)
            .on('click', function() {
                // ✅ الزوم على الموقع المحسوب (وليس المخزن)
                const center = L.latLng(finalLat, finalLon);
                map.fitBounds(center.toBounds(1000), { maxZoom: 16 });
            });
        } else {
            // محطة بدون لوغو
            L.marker([finalLat, finalLon])
             .addTo(stationsLayer)
             .bindPopup(cleanPopupHtml)
             .on('click', function() {
                 const center = L.latLng(finalLat, finalLon);
                 map.fitBounds(center.toBounds(1000), { maxZoom: 16 });
             });
        }
    });
}

// ---------- 11. الإعدادات ----------
function toggleSettingsDrawer() {
    const drawer = document.getElementById('settings-drawer');
    drawer.classList.toggle('collapsed');
}

// ✅ إغلاق الإعدادات عند النقر في أي مكان خارجها
document.addEventListener('click', function(event) {
    const drawer = document.getElementById('settings-drawer');
    const settingsBtn = document.getElementById('settings-btn');
    
    // إذا كانت النافذة مفتوحة
    if (drawer && !drawer.classList.contains('collapsed')) {
        // إذا لم يكن النقر داخل النافذة نفسها، ولم يكن على زر الإعدادات
        if (!drawer.contains(event.target) && !settingsBtn.contains(event.target)) {
            drawer.classList.add('collapsed');
        }
    }
});

function toggleMapLayer(layerKey, isChecked) {
    MAP_LAYER_VISIBILITY[layerKey] = isChecked;

    if (layerKey === 'routes') {
        if (isChecked) {
            if (!map.hasLayer(routesLayer)) map.addLayer(routesLayer);
            renderRoutesOnly(false);
            redrawPkLabels();
        } else {
            if (map.hasLayer(routesLayer)) map.removeLayer(routesLayer);
            [superMajorPkLayer, majorPkLayer, minorPkLayer].forEach(function(l) {
                if (map.hasLayer(l)) map.removeLayer(l);
            });
        }
    }
    if (layerKey === 'pk') {
        redrawPkLabels();
    }
    if (layerKey === 'stations') {
        if (isChecked) {
            if (!map.hasLayer(stationsLayer)) map.addLayer(stationsLayer);
            refreshAllStations();
        } else {
            if (map.hasLayer(stationsLayer)) map.removeLayer(stationsLayer);
        }
    }
    if (layerKey === 'panneaux') {
    // ✅ إرسال حدث مخصص لإخفاء/إظهار طبقة التشوير فوراً
    window.dispatchEvent(new CustomEvent('togglePanneauxLayer', { detail: isChecked }));
}
    if (layerKey === 'oa' && typeof renderOuvragesArtOnMap === 'function') {
        renderOuvragesArtOnMap();
    }
    if (layerKey === 'compass') {
        window.dispatchEvent(new CustomEvent('toggleCompassLayer', { detail: isChecked }));
    }
    if (layerKey === 'autoRotate') {
        autoRotateEnabled = isChecked;
        if (!isChecked && typeof map !== 'undefined' && map && typeof map.setBearing === 'function') {
            map.setBearing(0); // العودة للشمال عند الإيقاف
        }
    }
}

function switchBaseMap(type) {
    if (type === 'osm') {
        if (map.hasLayer(satLayer)) map.removeLayer(satLayer);
        if (!map.hasLayer(osmLayer)) osmLayer.addTo(map);
    } else {
        if (map.hasLayer(osmLayer)) map.removeLayer(osmLayer);
        if (!map.hasLayer(satLayer)) satLayer.addTo(map);
    }
    currentBaseMap = type;
}