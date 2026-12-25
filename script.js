

// 1. قاموس الترجمة (عربي / فرنسي)
let currentLang = 'ar';
const translations = {
    ar: {
        title: "🛣️ PK-ADM",
        gpsBtn: "موقعي",
        gpsActiveBtn: "إخفاء GPS",
        toolsBtn: "الأدوات",
        addStationTitle: "إضافة / تعديل محطة",
        routeLabel: "المسار / البدال:",
        pkLabel: "النقطة الكيلومترية (PK):",
        nameLabel: "اسم المحطة / المنشأة:",
        addBtn: "إضافة للخريطة",
        updateBtn: "حفظ التعديل",
        cancelBtn: "إلغاء التعديل",
        routeToolsTitle: "أدوات المسار والبيانات",
        editRouteBtn: "تعديل مسار الطريق",
        saveRouteBtn: "حفظ المسار المعدّل",
        downloadCoordsBtn: "تحميل إحداثيات المسار",
        exportCsvBtn: "تصدير إلى Excel (CSV)",
        savedStationsTitle: "المحطات المسجلة",
        clearAllBtn: "مسح الكل",
        reverseSuffix: " (اتجاه معاكس)",
        popupRoute: "المسار: ",
        popupLoc: "الموقع: ",
        langToggle: "AR",
        
        patrolTitle: "مسار الدورية وحساب الكيلومترات",
        selectSegmentAxis: "اختر المحور / البدال:",
        fromPkLabel: "من (PK):",
        toPkLabel: "إلى (PK):",
        addSegBtn: "إضافة مقطع للدورية",
        totalMileageLabel: "المسافة الإجمالية:",
        startCarBtn: "تحريك السيارة",
        pauseCarBtn: "إيقاف مؤقت",
        exportPatrolBtn: "تصدير تقرير الكيلومترات",
        lockBtn: "قفل الأدوات",
        clearPatrolBtn: "مسح مسار الدورية",

    },
    fr: {
        title: "🛣️ PK-ADM",
        gpsBtn: "Ma Localisation",
        gpsActiveBtn: "Masquer GPS",
        toolsBtn: "Outils",
        addStationTitle: "Ajouter / Modifier un point",
        routeLabel: "Axe / Échangeur :",
        pkLabel: "Point Kilométrique (PK) :",
        nameLabel: "Nom de l'ouvrage / station :",
        addBtn: "Ajouter sur la carte",
        updateBtn: "Enregistrer modif.",
        cancelBtn: "Annuler",
        routeToolsTitle: "Outils d'axe et données",
        editRouteBtn: "Modifier le tracé",
        saveRouteBtn: "Enregistrer le tracé",
        downloadCoordsBtn: "Télécharger coordonnées",
        exportCsvBtn: "Exporter vers Excel (CSV)",
        savedStationsTitle: "Points enregistrés",
        clearAllBtn: "Tout effacer",
        reverseSuffix: " (Sens opposé)",
        popupRoute: "Axe : ",
        popupLoc: "Position : ",
        langToggle: "FR",
        patrolTitle: "Circuit Patrouille & Kilométrage",
        selectSegmentAxis: "Choisir l'axe / bretelle :",
        fromPkLabel: "De (PK) :",
        toPkLabel: "À (PK) :",
        addSegBtn: "Ajouter un tronçon",
        totalMileageLabel: "Distance totale :",
        startCarBtn: "Lancer le véhicule",
        pauseCarBtn: "Pause",
        lockBtn: "Verrouiller",
        exportPatrolBtn: "Exporter bilan km",
        clearPatrolBtn: "Vider le circuit",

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

    // تحديث النصوص الديناميكية
    if (isGpsActive) {
        document.querySelector('#gps-btn span').innerText = t.gpsActiveBtn;
    }
    if (editingStationIndex !== null) {
        document.querySelector('#save-station-btn span').innerText = t.updateBtn;
    }
    if (isEditing) {
        document.querySelector('#edit-route-btn span').innerText = t.saveRouteBtn;
    }

    renderAllRoutes(false);
    refreshAllStations();
}

// دوال فتح وطي القوائم
const ADMIN_PASSWORD = (window.APP_SECRETS && window.APP_SECRETS.adminPassword) 
    ? window.APP_SECRETS.adminPassword 
    : null; // إذا لم يوجد ملف secrets.js، يُغلق الدخول نهائياً

// =========================================================
// إعدادات حجم شعارات باحات الاستراحة (Logos) وطول خط الربط
// =========================================================
const LOGO_CONFIG = {
    folder: "image/",       // اسم مجلد الصور
    zoomSmallSize: 18,      // حجم الصورة عند الزوم البعيد
    zoomMediumSize: 30,     // حجم الصورة عند الزوم المتوسط
    zoomLargeSize: 44,      // حجم الصورة عند الزوم القريب
    lineOffsetKm: 0.25      // <-- غيّر هذا الرقم لتحديد طول الخط (0.25 = 250 متر، 0.15 = 150 متر)
};

let isAdminUnlocked = false; // يُعاد ضبطه تلقائياً إلى false مع كل تحديث للصفحة (F5)

function toggleControlDrawer() {
    const drawer = document.getElementById('control-drawer');
    const isOpening = drawer.classList.contains('collapsed');

    if (isOpening && !isAdminUnlocked) {
        if (!ADMIN_PASSWORD) {
            alert(currentLang === 'ar' ? "🔒 وضع الإدارة معطّل في هذه النسخة." : "🔒 Mode admin désactivé.");
            return;
        }

        const promptMsg = (currentLang === 'ar') 
            ? "🔒 أدخل كلمة المرور للوصول إلى الأدوات:" 
            : "🔒 Entrez le mot de passe pour accéder aux outils :";
            
        const enteredPass = prompt(promptMsg);

        if (enteredPass !== ADMIN_PASSWORD) {
            if (enteredPass !== null) {
                alert(currentLang === 'ar' ? "❌ كلمة المرور غير صحيحة!" : "❌ Mot de passe incorrect !");
            }
            return;
        }

        isAdminUnlocked = true; // فتح الجلسة الحالية فقط
    }

    drawer.classList.toggle('collapsed');
}

// دالة قفل القائمة وتأمينها فوراً بكلمة المرور
function lockAdminDrawer() {
    isAdminUnlocked = false;
    document.getElementById('control-drawer').classList.add('collapsed');
}




// دالة عامة لفتح وطي أي قسم داخل القائمة
function toggleAccordion(contentId, btnElement) {
    const content = document.getElementById(contentId);
    const arrow = btnElement.querySelector('.arrow');
    content.classList.toggle('collapsed');
    if (arrow) {
        arrow.innerText = content.classList.contains('collapsed') ? '▼' : '▲';
    }
}


// 2. تحميل المكتبات
// 2. تحميل المكتبات (مع إضافة مكتبة قراءة الإكسل SheetJS)
(function loadLibraries() {
    const badge = document.getElementById('status-badge');
    [
        'https:/' + '/cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',
        'https:/' + '/cdn.jsdelivr.net/npm/@geoman-io/leaflet-geoman-free@2.16.0/dist/leaflet-geoman.css'
    ].forEach(function(href) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
    });

    const leafletScript = document.createElement('script');
    leafletScript.src = 'https:/' + '/cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
    leafletScript.onload = function() {
        const turfScript = document.createElement('script');
        turfScript.src = 'https:/' + '/cdn.jsdelivr.net/npm/@turf/turf@6/turf.min.js';
        turfScript.onload = function() {
            const geomanScript = document.createElement('script');
            geomanScript.src = 'https:/' + '/cdn.jsdelivr.net/npm/@geoman-io/leaflet-geoman-free@2.16.0/dist/leaflet-geoman.min.js';
                        geomanScript.onload = function() {
                const xlsxScript = document.createElement('script');
                xlsxScript.src = 'https:/' + '/cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
                xlsxScript.onload = function() {
                    badge.style.background = '#c6f6d5';
                    badge.innerText = '✅';
                    initApp();
                };
                xlsxScript.onerror = function() {
                    // خادم بديل في حال حجب jsDelivr
                    const backupXlsx = document.createElement('script');
                    backupXlsx.src = 'https:/' + '/://cloudflare.com';
                    backupXlsx.onload = function() {
                        badge.style.background = '#c6f6d5';
                        badge.innerText = '✅';
                        initApp();
                    };
                    document.body.appendChild(backupXlsx);
                };
                document.body.appendChild(xlsxScript);
            };

            document.body.appendChild(geomanScript);
        };
        document.body.appendChild(turfScript);
    };
    document.body.appendChild(leafletScript);
})();


let map, stationsLayer, savedStations, superMajorPkLayer, majorPkLayer, mediumPkLayer, minorPkLayer, routesLayer;
let minorPkPointsData = [];
let loadedLines = {};
let routePolylines = {};
let isEditing = false;
let currentlyEditingId = null;
let inspectMarker = null;
let isGpsActive = false;
let userMapPauseUntil = 0; // وقت انتهاء إيقاف التتبع التلقائي للكاميرا

let userLocationMarker = null;
let editingStationIndex = null;
let isFirstGpsFix = true;


let savedRoutesCoords = JSON.parse(localStorage.getItem('customAllRoutesCoords')) || {};

function initApp() {
    map = L.map('map').setView([32.8, -6.5], 6);

    
    // 1. الخريطة العادية (OpenStreetMap)
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 20
    }).addTo(map);

       // 2. صور الأقمار الصناعية المجانية (Esri World Imagery) + أسماء المدن والطرق
    const esriSat = L.tileLayer([
        'https:/', 'server.arcgisonline.com', 'ArcGIS', 'rest', 'services',
        'World_Imagery', 'MapServer', 'tile', '{z}', '{y}', '{x}'
    ].join('/'), {
        attribution: '© Esri World Imagery',
        maxZoom: 19
    });

    const esriLabels = L.tileLayer([
        'https:/', 'server.arcgisonline.com', 'ArcGIS', 'rest', 'services',
        'Reference', 'World_Boundaries_and_Places', 'MapServer', 'tile', '{z}', '{y}', '{x}'
    ].join('/'), {
        maxZoom: 19
    });


    const satelliteLayer = L.layerGroup([esriSat, esriLabels]);

    // 3. زر التبديل في أعلى يسار الخريطة
    L.control.layers({
        "🗺️ simple": osmLayer,
        "🛰️ Satellete": satelliteLayer
    }, null, { position: 'topleft' }).addTo(map);


    routesLayer = L.layerGroup().addTo(map);
    majorPkLayer = L.layerGroup().addTo(map);
    minorPkLayer = L.layerGroup();
    stationsLayer = L.layerGroup().addTo(map);
    superMajorPkLayer = L.layerGroup().addTo(map);
    majorPkLayer = L.layerGroup().addTo(map);
    mediumPkLayer = L.layerGroup(); // 👈 أضف هذا السطر لطبقة الـ 5 كم
    minorPkLayer = L.layerGroup();


     renderAllRoutes(false);
     // فتح الخريطة على النظرة العامة للشبكة الوطنية عند البداية
    map.setView([32.35, -7.45], 7);


    const localSt = JSON.parse(localStorage.getItem('myHighwayStations')) || [];
    savedStations = (typeof defaultStations !== 'undefined' && localSt.length === 0) ? [...defaultStations] : localSt;
    refreshAllStations();

    // 👇 ضع الكود الجديد هنا (مباشرة قبل map.on('zoomend'...))
    map.on('dragstart zoomstart', function() {
        if (isGpsActive) {
            userMapPauseUntil = Date.now() + 8000; // 8000 = 8 ثوانٍ
        }
    });

    map.on('zoomend', updatePkVisibility);
    map.on('moveend', updatePkVisibility);
            map.on('click', function(e) {
        const clickedPt = turf.point([e.latlng.lng, e.latlng.lat]);
        let closestRouteId = null;
        let closestPoint = null;
        let minDistKm = Infinity;

        // البحث عن أقرب مسار لنقطة ضغط المستخدم
        Object.keys(loadedLines).forEach(function(id) {
            const item = loadedLines[id];
            const snap = turf.nearestPointOnLine(item.line, clickedPt, { units: 'kilometers' });
            if (snap.properties.dist < minDistKm) {
                minDistKm = snap.properties.dist;
                closestPoint = snap.geometry.coordinates;
                closestRouteId = id;
            }
        });

        // 1. إذا كانت الخريطة بعيدة (Zoom أقل من 11) وضغط ضمن 25 كم: نقرّب إليه أولاً
        if (map.getZoom() < 11 && closestPoint && minDistKm <= 25) {
            const targetLatLng = L.latLng(closestPoint.at(1), closestPoint.at(0));
            map.fitBounds(targetLatLng.toBounds(3000));
            return;
        }

        // 2. إذا ضغط المستخدم ضمن 1 كيلومتر (يمين أو يسار أي مسار): نظهر النقطة في المستطيل فوراً
        if (closestRouteId && closestPoint && minDistKm <= 1.0) {
            const snapLatLng = L.latLng(closestPoint.at(1), closestPoint.at(0));
            inspectRoutePoint({ latlng: snapLatLng }, closestRouteId);
            return;
        }

        // 3. إذا ضغط بعيداً بأكثر من 1 كم عن أي مسار: نخفي الأشرطة كالمعتاد
        hideInspectionBanners();
    });


    updatePkVisibility();
}

function renderAllRoutes(fitMap) {
    routesLayer.clearLayers();
    majorPkLayer.clearLayers();
    if (mediumPkLayer) mediumPkLayer.clearLayers(); // 👈 أضف هذا السطر
    minorPkLayer.clearLayers();
    minorPkPointsData = [];
    loadedLines = {};
    routePolylines = {};

    const selectMenu = document.getElementById('direction');
    const previousSelection = selectMenu.value;
    selectMenu.innerHTML = '';

    let allBounds = L.latLngBounds([]);
    const revText = translations[currentLang].reverseSuffix;

    allRoutes.forEach(function(route) {
        if (window.MAP_LAYER_VISIBILITY && window.MAP_LAYER_VISIBILITY.echangeurs === false && route.name !== 'A3') return;

        const forwardName = route.forwardDir ? (route.name + ' - ' + route.forwardDir) : route.name;
        const activeCoords = savedRoutesCoords[route.id] || route.coords;
        const turfLine = turf.lineString(activeCoords);
        
        loadedLines[route.id] = { 
            line: turfLine, 
            info: { ...route, name: forwardName }, 
            coords: activeCoords 
        };

        const latLngs = activeCoords.map(function(pt) { return [pt.at(1), pt.at(0)]; });
        const poly = L.polyline(latLngs, { color: route.color, weight: 5 })
            .addTo(routesLayer)
            .on('click', function(e) { inspectRoutePoint(e, route.id); });
            
        poly.bindTooltip(forwardName, { sticky: true });
        routePolylines[route.id] = poly;
        allBounds.extend(poly.getBounds());

        const opt = document.createElement('option');
        opt.value = route.id;
        opt.innerText = forwardName;
        selectMenu.appendChild(opt);

        if (route.hasReverse) {
            // يقرأ المسافة الخاصة بكل طريق (بالكيلومتر)، أو يستخدم 0.015 كم (15 متراً) كافتراضي
            const laneOffsetKm = (typeof route.offsetKm === 'number') ? route.offsetKm : 0.015;
            const offsetLine = turf.lineOffset(turfLine, laneOffsetKm, { units: 'kilometers' });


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
            const latLngsRev = coordsRev.map(function(pt) { return [pt.at(1), pt.at(0)]; });
            L.polyline(latLngsRev, { color: revColor, weight: 5 })
             .addTo(routesLayer)
             .on('click', function(e) { inspectRoutePoint(e, revId); });

            const optRev = document.createElement('option');
            optRev.value = revId;
            optRev.innerText = reverseName;
            selectMenu.appendChild(optRev);
        }

        const totalLength = turf.length(turfLine, { units: 'kilometers' });
        const step = (route.pkInterval && route.pkInterval > 0) ? route.pkInterval : 1;
        const dir = route.labelDir || 'top';
        const offsetVal = (dir === 'right') ? Array(6, 0) : (dir === 'left') ? Array(-6, 0) : Array(0, -4);

        for (let km = 0; km <= totalLength; km += step) {
            const cleanKm = Math.round(km * 100) / 100;
            const realPK = Math.round((route.startPK + cleanKm) * 100) / 100;

            // حساب المسافة المصححة على الخريطة لكي ينتقل المربع الأزرق إلى مكانه الحقيقي
            let drawDistKm = cleanKm;
            if (typeof window.getRawAppPKFromReal === 'function') {
                const calibratedAppPK = window.getRawAppPKFromReal(route.name, realPK);
                drawDistKm = Math.max(0, Math.min(totalLength, calibratedAppPK - route.startPK));
            }

            const pt = turf.along(turfLine, drawDistKm, { units: 'kilometers' });




            const lon = pt.geometry.coordinates.at(0);
            const lat = pt.geometry.coordinates.at(1);
           

            // تصنيف النقطة إلى 4 مستويات حسب الرقم الكيلومتري
            let targetLayer = minorPkLayer;
            let isSuperMajor = false;
            let isMajor = false;
            let isMedium = false;

            if (route.hasReverse) {
                // للطريق السيار الرئيسي
                if (realPK % 50 === 0 || cleanKm === 0) {
                    targetLayer = superMajorPkLayer; // كل 50 كم (تظهر دائماً)
                    isSuperMajor = true;
                } else if (realPK % 10 === 0) {
                    targetLayer = majorPkLayer;      // كل 10 كم (من زوم 10)
                    isMajor = true;
                } else if (realPK % 5 === 0) {
                    targetLayer = mediumPkLayer;     // كل 5 كم (من زوم 13)
                    isMedium = true;
                }
            } else {
                // للبدالات القصيرة: تظهر فقط عند التقريب الشديد
                targetLayer = minorPkLayer;
            }
           

            if (targetLayer === minorPkLayer) {
                // حفظ البيانات فقط دون إنشاء عنصر ثقيل على الخريطة الآن
                minorPkPointsData.push({
                    lat: lat,
                    lon: lon,
                    label: 'PK ' + realPK,
                    permanent: Boolean(route.hasReverse),
                    dir: dir,
                    offset: offsetVal
                });
            } else {
                // رسم النقاط الرئيسية (5 كم، 10 كم، 50 كم) كالمعتاد لأن عددها قليل وخفيف
                L.circleMarker([lat, lon], {
                    radius: isSuperMajor ? 2.5 : isMajor ? 2 : 1.5,
                    color: '#1a202c',
                    fillColor: isSuperMajor ? '#ef4444' : isMajor ? '#ecc94b' : '#38bdf8',
                    fillOpacity: 1,
                    weight: 0.9
                })
                .addTo(targetLayer)
                .bindTooltip('PK ' + realPK, {
                    permanent: route.hasReverse,
                    direction: dir,
                    offset: offsetVal,
                    className: 'pk-label'
                });
            }


        }

    });

    if (previousSelection && loadedLines[previousSelection]) {
        selectMenu.value = previousSelection;
    }
    if (fitMap && allBounds.isValid()) map.fitBounds(allBounds);
    updatePkVisibility();
}

function updatePkVisibility() {
    const currentZoom = map.getZoom();

    // 1. طبقة الـ 50 كم: تظهر دائماً
    if (!map.hasLayer(superMajorPkLayer)) map.addLayer(superMajorPkLayer);

    // 2. طبقة الـ 10 كم: تظهر من زوم 10 فما فوق
    if (currentZoom >= 10) {
        if (!map.hasLayer(majorPkLayer)) map.addLayer(majorPkLayer);
    } else {
        if (map.hasLayer(majorPkLayer)) map.removeLayer(majorPkLayer);
    }

    // 3. طبقة الـ 5 كم: تظهر من زوم 13 فما فوق
    if (currentZoom >= 13) {
        if (!map.hasLayer(mediumPkLayer)) map.addLayer(mediumPkLayer);
    } else {
        if (map.hasLayer(mediumPkLayer)) map.removeLayer(mediumPkLayer);
    }

    // 4. الطبقة التفصيلية (كل 1 كم والبدالات): تظهر من زوم 15 فما فوق
        // 4. الطبقة التفصيلية (كل 1 كم والبدالات): ترسم النقاط الظاهرة داخل الشاشة فقط من زوم 14
    minorPkLayer.clearLayers();
    if (currentZoom >= 14) {
        if (!map.hasLayer(minorPkLayer)) map.addLayer(minorPkLayer);
        const viewBounds = map.getBounds().pad(0.15);

        for (let i = 0; i < minorPkPointsData.length; i++) {
            const p = minorPkPointsData[i];
            if (viewBounds.contains([p.lat, p.lon])) {
                L.circleMarker([p.lat, p.lon], {
                    radius: 1.2,
                    color: '#1a202c',
                    fillColor: '#ffffff',
                    fillOpacity: 1,
                    weight: 0.9
                })
                .addTo(minorPkLayer)
                .bindTooltip(p.label, {
                    permanent: p.permanent,
                    direction: p.dir,
                    offset: p.offset,
                    className: 'pk-label'
                });
            }
        }
    } else {
        if (map.hasLayer(minorPkLayer)) map.removeLayer(minorPkLayer);
    }



    // تغيير حجم الشعارات والخطوط بـ CSS فقط بدون مسح وإعادة رسم المحطات
    const container = map.getContainer();
    if (container) {
        container.classList.remove('zoom-lvl-small', 'zoom-lvl-mid', 'zoom-lvl-large');
        if (currentZoom < 12) {
            container.classList.add('zoom-lvl-small');
        } else if (currentZoom <= 14) {
            container.classList.add('zoom-lvl-mid');
        } else {
            container.classList.add('zoom-lvl-large');
        }
    }
}




// فحص نقطة على الشريطين وعرض الأشرطة العلوية والسفلية
function inspectRoutePoint(e, routeId) {
    if (e.originalEvent) L.DomEvent.stopPropagation(e);
     // إذا كانت الخريطة بعيدة جداً، نقرّب أولاً لمجال 50 كم حول مكان الضغطة
    if (map.getZoom() < 11 && e.originalEvent) {
        map.fitBounds(L.latLng(e.latlng.lat, e.latlng.lng).toBounds(3000));
        return;
    }
    const selected = loadedLines[routeId];
    if (!selected) return;

    const clickedPt = turf.point([e.latlng.lng, e.latlng.lat]);
    const snapped = turf.nearestPointOnLine(selected.line, clickedPt, { units: 'kilometers' });

    // استخدام الخط الأساسي (بدون _rev) لحساب المسافة الكيلومترية الموحدة للشريطين معاً
    const baseId = routeId.replace('_rev', '');
    const baseRoute = loadedLines[baseId] || selected;
    const baseSnapped = turf.nearestPointOnLine(baseRoute.line, clickedPt, { units: 'kilometers' });

    const distFromStart = baseSnapped.properties.location;
    const startPK = baseRoute.info.startPK;
    let exactPK = startPK + distFromStart;

    if (typeof getCalibratedPK === 'function') {
        exactPK = getCalibratedPK(selected.info.name, exactPK);
    }


    const kmPart = Math.floor(exactPK);
    const meterPart = Math.round((exactPK - kmPart) * 1000);
    const pkString = 'PK ' + kmPart + '+' + String(meterPart).padStart(3, '0');

    const snapLon = snapped.geometry.coordinates.at(0).toFixed(6);
    const snapLat = snapped.geometry.coordinates.at(1).toFixed(6);

    document.getElementById('pk-display-text').innerText = pkString + ' (' + selected.info.name + ')';
    document.getElementById('gps-display-text').innerText = snapLat + ', ' + snapLon;
    
    document.getElementById('pk-top-banner').style.display = 'flex';
    document.getElementById('gps-bottom-banner').style.display = 'flex';

    if (inspectMarker) map.removeLayer(inspectMarker);
    inspectMarker = L.circleMarker([snapLat, snapLon], {
        radius: 7, color: '#ffffff', fillColor: '#10b981', fillOpacity: 1, weight: 2
    }).addTo(map);
}

// ضع هنا رقم هاتف مركز المراقبة أو الدورية (بصيغة دولية بدون + للواتساب، وبـ + للـ SMS)
// 1. جدول توجيه البلاغات حسب النقطة الكيلومترية على المحور الرئيسي A3
const DISPATCH_ZONES = [
    {
        zoneName: "المركز 1 (مقطع PK 34+000 إلى PK 199+000)",
        minPK: 34.000,
        maxPK: 199.000,
        phone: "212667822774" // الرقم الأول بصيغة دولية (2126...)
    },
    {
        zoneName: "المركز 2 (مقطع PK 199+001 إلى PK 450+000)",
        minPK: 199.001,
        maxPK: 450.000,
        phone: "212662053193" // الرقم الثاني بصيغة دولية (2126...)
    }
];

// رقم احتياطي في حال كان الموقع خارج النطاقين أعلاه (مثلاً بين PK 0 و PK 34)
const DEFAULT_CENTER_PHONE = "212618160586";

// دالة ذكية تحدد رقم الهاتف المناسب لموقع المستخدم (حتى لو كان داخل بدال أو Pénétrante)
function getDispatchPhoneForLocation(lat, lon, routeId) {
    const PHONE_CENTER_1 = "212667822774"; // المركز 1: PK 0 -> 199 + A301 + البدالات ومداخل الباحات الشمالية
    const PHONE_CENTER_2 = "212662053193"; // المركز 2: PK 199 -> 450 + تامنصورت + البدالات ومداخل الباحات و Voie accès الجنوبية

    if (routeId && loadedLines[routeId]) {
        const rName = String(loadedLines[routeId].info.name || "").toUpperCase();

        // 1. استثناءات صريحة للمركز 2 (من 199 إلى أكادير: أسماء المناطق وأرقام PK فقط دون أسماء شركات الوقود العامة)
        const center2Keywords = [
            "TAMNASOURTE", "TAMANSOURT",
            "TARGA", "VOIE ACCE TARGA",
            "LOUDAYA", "CHICHAOUA",
            "IMINTANOUTE", "ARGANA", "AMSKROUD", "AGADIR",
            "227", "278"
        ];
        if (center2Keywords.some(kw => rName.includes(kw))) {
            return PHONE_CENTER_2;
        }

        // 2. استثناءات صريحة للمركز 1 (من 0 إلى 199 + A301: أسماء المناطق وأرقام PK فقط)
        const center1Keywords = [
            "A301", "PALMERAIE", "SETTAT", "BENGUERIR", "SKHOUR", "MACHRAA", "BEN ABOU", "BERCHID",
            "JBILAT", "194", "153"
        ];
        if (center1Keywords.some(kw => rName.includes(kw))) {
            return PHONE_CENTER_1;
        }
    }

    // 3. القياس الجغرافي المرجعي على محور A3 الرئيسي لأي مدخل باحة أو ممر غير مسمى
    const userPt = turf.point([lon, lat]);
    let referencePK = null;
    let minA3Dist = Infinity;

    Object.values(loadedLines).forEach(function(rObj) {
        const axe = String(rObj.info.name || "").split(' - ')[0].trim().toUpperCase();
        if (axe === "A3" && !rObj.info.isReverse) {
            const snap = turf.nearestPointOnLine(rObj.line, userPt, { units: 'kilometers' });
            if (snap.properties.dist < minA3Dist) {
                minA3Dist = snap.properties.dist;
                referencePK = rObj.info.startPK + snap.properties.location;
            }
        }
    });

    // من PK 0 إلى 199.000 -> المركز 1 | من بعد 199.000 إلى 450 -> المركز 2
    if (referencePK !== null) {
        return (referencePK <= 199.000) ? PHONE_CENTER_1 : PHONE_CENTER_2;
    }

    return PHONE_CENTER_1;
}



let gpsWatchId = null;
let lastGpsPos = null;

function hideInspectionBanners() {
    document.getElementById('pk-top-banner').style.display = 'none';
    document.getElementById('gps-bottom-banner').style.display = 'none';

    // إخفاء أزرار طلب المساعدة دائماً عند الإغلاق
    document.getElementById('sos-sms-btn').style.display = 'none';
    document.getElementById('sos-wa-btn').style.display = 'none';

    if (inspectMarker) { map.removeLayer(inspectMarker); inspectMarker = null; }
    if (userLocationMarker) { map.removeLayer(userLocationMarker); userLocationMarker = null; }
    
    if (gpsWatchId !== null) {
        navigator.geolocation.clearWatch(gpsWatchId);
        gpsWatchId = null;
    }
    lastGpsPos = null;

    if (isGpsActive) {
        isGpsActive = false;
        const gpsBtn = document.getElementById('gps-btn');
        gpsBtn.classList.remove('active');
        gpsBtn.querySelector('span').innerText = translations[currentLang].gpsBtn;
        gpsBtn.classList.remove('active', 'waiting-conditions');

    }
}

function locateUser() {
    const gpsBtn = document.getElementById('gps-btn');
    if (isGpsActive) {
        hideInspectionBanners();
        return;
    }
    if (!navigator.geolocation) {
        alert("GPS non supporté / غير مدعوم");
        return;
    }

    isGpsActive = true;
    isFirstGpsFix = true; // 👈 أضف هذا السطر هنا
    gpsBtn.classList.add('waiting-conditions');
    gpsBtn.querySelector('span').innerText = "⏳ ...";

    gpsWatchId = navigator.geolocation.watchPosition(function(pos) {
        if (pos.coords && pos.coords.heading !== null && !isNaN(pos.coords.heading)) {
            window.realGpsHeading = pos.coords.heading;
        }
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;

        // تجاهل الإشارات التقريبية البعيدة (أكثر من 100 متر) قبل تحريك الخريطة
        if (accuracy > 100) {
            gpsBtn.querySelector('span').innerText = "⏳ GPS (" + Math.round(accuracy) + "m)...";
            return;
        }

        let speedKmh = 0;
        if (pos.coords.speed !== null && pos.coords.speed >= 0) {
            speedKmh = pos.coords.speed * 3.6;
        } else if (lastGpsPos) {
            const distKm = turf.distance(turf.point([lastGpsPos.lon, lastGpsPos.lat]), turf.point([lon, lat]), { units: 'kilometers' });
            const timeHours = (pos.timestamp - lastGpsPos.timestamp) / 3600000;
            if (timeHours > 0) speedKmh = distKm / timeHours;
        }
        lastGpsPos = { lat: lat, lon: lon, timestamp: pos.timestamp };

        // في أول ضغطة يقرّب الزوم إلى 15، وبعدها يتتبع بنعومة دون تغيير الزوم اليدوي
        if (isFirstGpsFix) {
            map.setView([lat, lon], 16);
            isFirstGpsFix = false;
        } else if (Date.now() > userMapPauseUntil) {
            map.panTo([lat, lon], { animate: true });
        }

        if (userLocationMarker) map.removeLayer(userLocationMarker);
        userLocationMarker = L.marker([lat, lon]).addTo(map);

        let closestRouteId = null;
        let minDistanceKm = Infinity;
        const userPt = turf.point([lon, lat]);

        Object.keys(loadedLines).forEach(function(id) {
            const snap = turf.nearestPointOnLine(loadedLines[id].line, userPt, { units: 'kilometers' });
            if (snap.properties.dist < minDistanceKm) {
                minDistanceKm = snap.properties.dist;
                closestRouteId = id;
            }
        });

        const distanceMeters = minDistanceKm * 1000;

        if (closestRouteId) {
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
            const mapsLink = 'https://google.com' + lat.toFixed(6) + ',' + lon.toFixed(6);
            const messageText = "🚨 Demande d'assistance Autoroute:\n" +
                                "• Position: " + pkInfo + "\n" +
                                "• GPS: " + lat.toFixed(6) + ", " + lon.toFixed(6) + "\n" +
                                "• Lien: " + mapsLink;

            const encodedMsg = encodeURIComponent(messageText);
            const targetPhone = getDispatchPhoneForLocation(lat, lon, closestRouteId);

            smsBtn.href = "sms:+" + targetPhone + "?body=" + encodedMsg;
            // بناء رابط الواتساب مع الشرطة المائلة (/) بعد wa.me
            const baseWaUrl = ["https:", "", "wa.me", targetPhone].join("/");
            smsBtn.href = "sms:+" + targetPhone + "?body=" + encodedMsg;
            waBtn.href = baseWaUrl + "?text=" + encodedMsg;
            
            smsBtn.style.display = 'inline-flex';
            waBtn.style.display = 'inline-flex';
        } else {
            smsBtn.style.display = 'none';
            waBtn.style.display = 'none';
        }

    }, function() {
        alert("تعذر الوصول لإشارة GPS، يرجى تفعيل الموقع في الهاتف.");
        hideInspectionBanners();
    }, {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000
    });
}


function copyText(elementId) {
    const textToCopy = document.getElementById(elementId).innerText;
    navigator.clipboard.writeText(textToCopy);
}

// تعديل وحفظ المسار بالماوس
function toggleEditRoute() {
    const btn = document.getElementById('edit-route-btn');
    let selectedId = document.getElementById('direction').value.replace('_rev', '');

    if (!isEditing) {
        isEditing = true;
        currentlyEditingId = selectedId;
        btn.classList.add('active');
        btn.querySelector('span').innerText = translations[currentLang].saveRouteBtn;
        routePolylines[currentlyEditingId].pm.enable({ allowSelfIntersection: true, snappable: false });
        toggleControlDrawer();
    } else {
        isEditing = false;
        btn.classList.remove('active');
        btn.querySelector('span').innerText = translations[currentLang].editRouteBtn;

        const targetPoly = routePolylines[currentlyEditingId];
        targetPoly.pm.disable();

        const newLatLngs = targetPoly.getLatLngs();
        savedRoutesCoords[currentlyEditingId] = newLatLngs.map(function(ll) { return [ll.lng, ll.lat]; });
        localStorage.setItem('customAllRoutesCoords', JSON.stringify(savedRoutesCoords));

        currentlyEditingId = null;
        renderAllRoutes(false);
    }
}

function downloadRouteCoords() {
    let selectedId = document.getElementById('direction').value.replace('_rev', '');
    const routeData = loadedLines[selectedId];
    if (!routeData) return;

    let lines = [];
    for (let i = 0; i < routeData.coords.length; i += 3) {
        const chunk = routeData.coords.slice(i, i + 3).map(function(pt) {
            return '[' + pt.at(0) + ', ' + pt.at(1) + ']';
        });
        lines.push('            ' + chunk.join(', '));
    }

    const blob = new Blob([lines.join(',\n')], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "coords_" + selectedId + ".txt";
    link.click();
}

// إدارة المحطات (إضافة + تعديل + حذف من القائمة الجانبية فقط)
function parsePkInput(rawInput) {
    const cleaned = rawInput.trim().replace(/\s+/g, '');
    if (cleaned.includes('+')) {
        const parts = cleaned.split('+');
        if (parts.length !== 2) return NaN;
        const km = parseInt(parts.at(0), 10);
        const meters = parseFloat(parts.at(1));
        if (isNaN(km) || isNaN(meters) || meters < 0 || meters >= 1000) return NaN;
        return km + (meters / 1000);
    }
    return parseFloat(cleaned);
}

function formatPkDisplay(numericPK) {
    const kmPart = Math.floor(numericPK);
    const meterPart = Math.round((numericPK - kmPart) * 1000);
    return 'PK ' + kmPart + '+' + String(meterPart).padStart(3, '0');
}

function addOrUpdateStation() {
    const routeId = document.getElementById('direction').value;
    const rawPkInput = document.getElementById('pk').value;
    const name = document.getElementById('stationName').value.trim();
    const logoFile = document.getElementById('stationLogo').value.trim();
    const numericPK = parsePkInput(rawPkInput);

    if (isNaN(numericPK) || !name) return;

    const selected = loadedLines[routeId];
    const maxKm = turf.length(selected.line, { units: 'kilometers' });
    const startPK = selected.info.startPK;
    const endPK = Math.round((startPK + maxKm) * 1000) / 1000;

    // تحويل الـ PK الواقعي المدخل إلى مسافة الخريطة المعايَرة
    const cleanAxe = String(selected.info.name || "").split(' - ').at(0).trim().toUpperCase();
    const calibratedPK = (typeof window.getRawAppPKFromReal === 'function')
        ? window.getRawAppPKFromReal(cleanAxe, numericPK)
        : numericPK;

    if (calibratedPK < startPK || calibratedPK > endPK) {
        alert(formatPkDisplay(startPK) + " ➔ " + formatPkDisplay(endPK));
        return;
    }

    const distanceOnLine = selected.info.isReverse ? (endPK - calibratedPK) : (calibratedPK - startPK);
    const point = turf.along(selected.line, distanceOnLine, { units: 'kilometers' });
    const lon = point.geometry.coordinates.at(0);
    const lat = point.geometry.coordinates.at(1);

    // حساب زاوية الطريق
    const nextDist = Math.min(maxKm, distanceOnLine + 0.05);
    const prevDist = Math.max(0, distanceOnLine - 0.05);
    const pt1 = turf.along(selected.line, prevDist, { units: 'kilometers' });
    const pt2 = turf.along(selected.line, nextDist, { units: 'kilometers' });
    const roadBearing = turf.bearing(pt1, pt2);

    // 👇 ضع الكود الجديد هنا (استبدل به سطر const sidePoint القديم)
    const customOffsetKm = (editingStationIndex !== null && typeof savedStations[editingStationIndex].offsetKm === 'number')
        ? savedStations[editingStationIndex].offsetKm
        : LOGO_CONFIG.lineOffsetKm;

    // إخراج الخط نحو الخارج نحو الباحة
    const finalAngle = roadBearing - 90;    
    const sidePoint = turf.destination(point, LOGO_CONFIG.lineOffsetKm, finalAngle, { units: 'kilometers' });
    const logoLon = sidePoint.geometry.coordinates.at(0);
    const logoLat = sidePoint.geometry.coordinates.at(1);

    const stationObj = { 
        routeId: routeId, 
        routeName: selected.info.name, 
        numericPK: numericPK,
        formattedPK: formatPkDisplay(numericPK),
        name: name,
        logo: logoFile,
        offsetKm: customOffsetKm, // 👈 أضف هذا السطر هنا لحفظ المسافة المخصصة
        lat: lat, 
        lon: lon,
        logoLat: logoLat,
        logoLon: logoLon
    };

    if (editingStationIndex !== null) {
        savedStations[editingStationIndex] = stationObj;
        cancelStationEdit();
    } else {
        savedStations.push(stationObj);
    }

    localStorage.setItem('myHighwayStations', JSON.stringify(savedStations));
    refreshAllStations();

    document.getElementById('pk').value = '';
    document.getElementById('stationName').value = '';
    document.getElementById('stationLogo').value = '';
    map.setView([lat, lon], 15);
}



// رسم المحطات بنوافذ نظيفة (بدون أزرار تعديل وحذف على الخريطة)
function getLogoSizeForZoom(zoom) {
    if (zoom < 12) return LOGO_CONFIG.zoomSmallSize;
    if (zoom <= 14) return LOGO_CONFIG.zoomMediumSize;
    return LOGO_CONFIG.zoomLargeSize;
}
function getLogoSizeForZoom(zoom) {
    if (zoom < 12) return LOGO_CONFIG.zoomSmallSize;
    if (zoom <= 14) return LOGO_CONFIG.zoomMediumSize;
    return LOGO_CONFIG.zoomLargeSize;
}

// دالة ذكية لترجمة أسماء المحطات والمسارات تلقائياً عند اختيار اللغة العربية
function translateStationOrRouteName(text) {
    if (!text || currentLang !== 'ar') return text;

    let translated = String(text);

    // 1. ترجمة أنواع المنشآت والمحاور
    const terms = [
        [/Gare de péage1/gi, "محطة الأداء 1"],
        [/Gare de péage2/gi, "محطة الأداء 2"],
        [/Gare de péage/gi, "محطة الأداء"],
        [/Station de Service/gi, "محطة الإستراحة"],
        [/Echangeur de|Echangeur d'|Echangeur/gi, " بدّال"],
        [/Bifurcation de|Bifurcation/gi, "مفترق الطرق السيار"],
        [/Pénétrante/gi, "وصلة"],
        [/Tunel-Tube2|Tunel Tube2/gi, "نفق - أنبوب 2"],
        [/Tunel-Tube1|Tunel Tube1/gi, "نفق - أنبوب 1"],
        [/Tunel/gi, "نفق"],
        [/Bretelle/gi, "ممر"],

        // 2. ترجمة أسماء المدن والمناطق  Nouaceur Aéroport Mohammed V
        [/Targa/gi, "تاركة"],
        [/Tamnasourte|Tamansourt/gi, "تامنصورت"],
        [/Loudaya/gi, "الأوداية"],
        [/Chichaoua/gi, "شيشاوة"],
        [/Amskroud/gi, "أمسكرود"],
        [/Imintanoute/gi, "إمنتانوت"],
        
        [/Argana/gi, "أركانة "],
        [/Benguerir/gi, "ابن جرير"],
        [/Skhour Rhamna/gi, "صخور الرحامنة"],
        [/Machraa Ben Abou/gi, "مشرع بن عبو"],
        [/Settat Centre/gi, "وسط سطات "],
        [/Settat Nord/gi, "شمال سطات "],
        [/Berchid Est/gi, "شرق برشيد "],
        [/Berchid Nord Entrée/gi, "شمال برشيد "],
        [/Berchid Nord/gi, "شمال برشيد "],
        [/Nouaceur Aéroport Mohammed V/gi, "النواصر مطار محمد الخامس "],
        [/ Aéroport Mohammed V/gi, " مطار محمد الخامس "],
        [/Khourebga/gi, "خريبكة"],
        [/Sidi Maarouf/gi, "سيدي معروف"],
        [/Bouskoura Nord/gi, "شمال بوسكورة "],
        [/Bouskoura Sud/gi, "جنوب بوسكورة "],
        [/Bouskoura/gi, "بوسكورة "],
        [/Nouaceur/gi, "النواصر"],
        [/Palmeraie/gi, "النخيل"],
        [/Jbilat/gi, "الجبيلات"],
        [/vers Agadir/gi, "نحو أكادير"],
        [/vers Taroudant/gi, "نحو تارودانت"],

        // 3. ترجمة شركات الإستراحة   
        [/Vivo-Energy/gi, "فيفو إنيرجي"],
        [/Afriquia/gi, "إفريقيا"],
        [/Petromin/gi, "بترومين"],
        [/Petrom/gi, "بتروم"],
        
        [/Winxo/gi, "وينكسو"],
        [/Total/gi, "طوطال"],
        [/Ola/gi, "أولا"]
    ];

    terms.forEach(function(pair) {
        translated = translated.replace(pair[0], pair[1]);
    });

    return translated;
}

function refreshAllStations() {
    stationsLayer.clearLayers();
    const listContainer = document.getElementById('stations-list-container');
    document.getElementById('stations-count').innerText = savedStations.length;
    if (listContainer) listContainer.innerHTML = '';

    const t = translations[currentLang];
    const currentSize = map ? getLogoSizeForZoom(map.getZoom()) : LOGO_CONFIG.zoomMediumSize;

    savedStations.forEach(function(st, index) {
        // فحص إعدادات الإظهار والإخفاء حسب نوع المنشأة في الاسم
        if (window.MAP_LAYER_VISIBILITY) {
            const lowerName = (st.name || '').toLowerCase();
            if (!window.MAP_LAYER_VISIBILITY.gare && (lowerName.includes('gare') || lowerName.includes('péage') || lowerName.includes('peage'))) return;
            if (!window.MAP_LAYER_VISIBILITY.echangeur && (lowerName.includes('echangeur') || lowerName.includes('bifurcation'))) return;
            if (!window.MAP_LAYER_VISIBILITY.stationService && (lowerName.includes('station') || lowerName.includes('aire') || lowerName.includes('service'))) return;
        }

        const displayPK = st.formattedPK || ('PK ' + st.km);
        const rName = translateStationOrRouteName(st.routeName || st.direction); // 👈 ترجمة اسم المسار
        const sName = translateStationOrRouteName(st.name);                        // 👈 ترجمة اسم المحطة
        const cleanPopupHtml = '<b>' + sName + '</b><br>' + t.popupRoute + rName + '<br>' + t.popupLoc + '<b dir="ltr">' + displayPK + '</b>';


         // 👇 استبدل الأسطر الثلاثة الأولى داخل هذا الشرط بهذا الكود 👇
        // إذا كانت المحطة تحتوي على صورة لوغو
        if (st.logo && st.logo.length > 0) {
            let targetLat = st.logoLat || (st.lat + 0.001);
            let targetLon = st.logoLon || (st.lon + 0.001);

            // حساب موقع اللوغو عمودياً على المسار دائماً حسب offsetKm (أو الافتراضي 0.25 كم)
            const effectiveOffsetKm = (typeof st.offsetKm === 'number') ? st.offsetKm : LOGO_CONFIG.lineOffsetKm;

            if (st.routeId && loadedLines[st.routeId] && typeof st.numericPK === 'number') {
                const rObj = loadedLines[st.routeId];
                const len = turf.length(rObj.line, { units: 'kilometers' });
                const cleanAxe = String(rObj.info.name || "").split(' - ')[0].trim().toUpperCase();
                const calPK = (typeof window.getRawAppPKFromReal === 'function')
                    ? window.getRawAppPKFromReal(cleanAxe, st.numericPK)
                    : st.numericPK;

                const d = rObj.info.isReverse ? (len - (calPK - rObj.info.startPK)) : (calPK - rObj.info.startPK);
                if (d >= 0 && d <= len) {
                    const p1 = turf.along(rObj.line, Math.max(0, d - 0.02), { units: 'kilometers' });
                    const p2 = turf.along(rObj.line, Math.min(len, d + 0.02), { units: 'kilometers' });
                    const sidePt = turf.destination(turf.point([st.lon, st.lat]), effectiveOffsetKm, turf.bearing(p1, p2) - 90, { units: 'kilometers' });
                    targetLon = sidePt.geometry.coordinates[0];
                    targetLat = sidePt.geometry.coordinates[1];
                }
            }

            // 1. نقطة ارتكاز صغيرة على مسار الطريق السيار
            L.circleMarker([st.lat, st.lon], {
                radius: 4,
                color: '#1a365d',
                fillColor: '#ecc94b',
                fillOpacity: 1,
                weight: 2
            }).addTo(stationsLayer);

            // 2. خط الربط (Leader Line) بين النقطة على الطريق وصورة اللوغو
            L.polyline([[st.lat, st.lon], [targetLat, targetLon]], {
                color: '#1a365d',
                weight: 2,
                dashArray: '4, 4'
            }).addTo(stationsLayer);

            // 3. أيقونة الشعار (Logo) المتجاوبة مع الزوم
            const logoIcon = L.divIcon({
                className: '',
                html: '<div class="station-logo-wrapper" style="width:' + currentSize + 'px; height:' + currentSize + 'px;">' +
                      '<img src="' + LOGO_CONFIG.folder + st.logo + '" alt="' + st.name + '" onerror="this.parentElement.innerHTML=\'⛽\'" />' +
                      '</div>',
                iconSize: Array(currentSize, currentSize),
                iconAnchor: Array(currentSize / 2, currentSize / 2)
            });

            L.marker([targetLat, targetLon], { icon: logoIcon })
             .addTo(stationsLayer)
             .bindPopup(cleanPopupHtml, { autoPan: false })
             .on('click', function(e) {
                 L.DomEvent.stopPropagation(e);
                 if (map.getZoom() < 16) {
                     map.setView([targetLat, targetLon], 16, { animate: false });
                 }
             });

        } else {
            // محطة عادية بدون شعار (دبوس افتراضي)
            L.marker([st.lat, st.lon]).addTo(stationsLayer).bindPopup(cleanPopupHtml);
        }

        // تحديث القائمة الجانبية
        if (listContainer) {
            const row = document.createElement('div');
            row.className = 'station-item-row';
            
            const infoSpan = document.createElement('span');
            infoSpan.style.cursor = 'pointer';
            infoSpan.innerHTML = '<b>' + st.name + '</b> (' + displayPK + ')';
            infoSpan.onclick = function() { map.setView([st.lat, st.lon], 17); };

            const btnGroup = document.createElement('div');
            const editBtn = document.createElement('button');
            editBtn.className = 'mini-icon-btn';
            editBtn.style.background = '#3182ce';
            editBtn.innerText = '✏️';
            editBtn.onclick = function() { startEditStation(index); };

            const delBtn = document.createElement('button');
            delBtn.className = 'mini-icon-btn';
            delBtn.style.background = '#e53e3e';
            delBtn.style.marginRight = '3px';
            delBtn.innerText = '🗑️';
            delBtn.onclick = function() { deleteSingleStation(index); };

            btnGroup.appendChild(editBtn);
            btnGroup.appendChild(delBtn);
            row.appendChild(infoSpan);
            row.appendChild(btnGroup);
            listContainer.appendChild(row);
        }
    });
}

function startEditStation(index) {
    const st = savedStations[index];
    editingStationIndex = index;

    const formContent = document.getElementById('station-form-content');
    const formBtn = document.getElementById('station-form-accordion-btn');
    if (formContent.classList.contains('collapsed')) {
        formContent.classList.remove('collapsed');
        formBtn.querySelector('.arrow').innerText = '▲';
    }

    if (st.routeId && loadedLines[st.routeId]) {
        document.getElementById('direction').value = st.routeId;
    }
    document.getElementById('pk').value = (st.formattedPK || ('PK ' + st.km)).replace('PK ', '');
    document.getElementById('stationName').value = st.name;
    document.getElementById('stationLogo').value = st.logo || '';

    const saveBtn = document.getElementById('save-station-btn');
    saveBtn.style.backgroundColor = '#dd6b20';
    saveBtn.querySelector('span').innerText = translations[currentLang].updateBtn;
    document.getElementById('cancel-edit-btn').style.display = 'block';
}

function cancelStationEdit() {
    editingStationIndex = null;
    document.getElementById('pk').value = '';
    document.getElementById('stationName').value = '';
    document.getElementById('stationLogo').value = '';

    const saveBtn = document.getElementById('save-station-btn');
    saveBtn.style.backgroundColor = '#38a169';
    saveBtn.querySelector('span').innerText = translations[currentLang].addBtn;
    document.getElementById('cancel-edit-btn').style.display = 'none';
}


function deleteSingleStation(index) {
    savedStations.splice(index, 1);
    localStorage.setItem('myHighwayStations', JSON.stringify(savedStations));
    if (editingStationIndex === index) cancelStationEdit();
    refreshAllStations();
}

function clearStations() {
    localStorage.removeItem('myHighwayStations');
    savedStations = [];
    cancelStationEdit();
    refreshAllStations();
}

function exportToCSV() {
    if (savedStations.length === 0) return;
    let csvContent = "Nom / الاسم,Axe / المسار,PK+M,Latitude,Longitude\n";
    savedStations.forEach(function(st) {
        const rName = st.routeName || st.direction;
        const displayPK = st.formattedPK || ('PK ' + st.km);
        csvContent += '"' + st.name + '","' + rName + '","' + displayPK + '",' + st.lat + ',' + st.lon + "\n";
    });

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "autoroute_points.csv";
    link.click();
}


// =========================================================
// نظام إدارة مسارات الدوريات وحساب الكيلومترات وتحريك السيارة
// =========================================================
let patrolSegments = JSON.parse(localStorage.getItem('savedPatrolCircuit')) || [];
let patrolHighlightLayer = null;
let combinedPatrolLine = null;
let carMarker = null;
let carAnimationTimer = null;
let carTraveledKm = 0;
let isCarRunning = false;

// تحديث قائمة المحاور داخل قسم الدورية عند تحميل الخريطة
const originalRenderAllRoutes = renderAllRoutes;
renderAllRoutes = function(fitMap) {
    originalRenderAllRoutes(fitMap);
    const patrolSelect = document.getElementById('patrol-route-select');
    const mainSelect = document.getElementById('direction');
    if (patrolSelect && mainSelect) {
        patrolSelect.innerHTML = mainSelect.innerHTML;
    }
    if (!patrolHighlightLayer && map) {
        patrolHighlightLayer = L.layerGroup().addTo(map);
    }
    rebuildPatrolCircuit();
};

// إضافة مقطع جديد لمسار الدورية
function addPatrolSegment() {
    const routeId = document.getElementById('patrol-route-select').value;
    const rawStart = document.getElementById('patrol-start-pk').value;
    const rawEnd = document.getElementById('patrol-end-pk').value;

    const startVal = parsePkInput(rawStart);
    const endVal = parsePkInput(rawEnd);

    if (isNaN(startVal) || isNaN(endVal)) {
        alert("يرجى إدخال نقطتي البداية والنهاية بصيغة صحيحة (مثلاً: 199+000)");
        return;
    }

    const selected = loadedLines[routeId];
    const maxKm = turf.length(selected.line, { units: 'kilometers' });
    const axisMinPK = selected.info.startPK;
    const axisMaxPK = Math.round((axisMinPK + maxKm) * 1000) / 1000;

    if (startVal < axisMinPK || startVal > axisMaxPK || endVal < axisMinPK || endVal > axisMaxPK) {
        alert("النقاط يجب أن تكون ضمن حدود هذا المحور: " + formatPkDisplay(axisMinPK) + " ➔ " + formatPkDisplay(axisMaxPK));
        return;
    }

    const distanceKm = Math.abs(endVal - startVal);
    if (distanceKm === 0) {
        alert("نقطة البداية والنهاية متطابقتان!");
        return;
    }

    patrolSegments.push({
        routeId: routeId,
        routeName: selected.info.name,
        startPK: startVal,
        endPK: endVal,
        distanceKm: distanceKm
    });

    saveAndRefreshPatrol();
    // تعبئة خانة البداية التالية تلقائياً بنهاية المقطع السابق لتسهيل الربط
    document.getElementById('patrol-start-pk').value = formatPkDisplay(endVal).replace('PK ', '');
    document.getElementById('patrol-end-pk').value = '';
}

// تعديل سريع لنقطة النهاية أو البداية عند وقوع حادث
function editPatrolSegment(index) {
    const seg = patrolSegments[index];
    const newStartRaw = prompt("تعديل نقطة البداية (PK) للمقطع " + seg.routeName + ":", formatPkDisplay(seg.startPK).replace('PK ', ''));
    if (newStartRaw === null) return;
    const newEndRaw = prompt("تعديل نقطة النهاية (PK) (مثلاً عند مكان الحادث):", formatPkDisplay(seg.endPK).replace('PK ', ''));
    if (newEndRaw === null) return;

    const sVal = parsePkInput(newStartRaw);
    const eVal = parsePkInput(newEndRaw);
    if (isNaN(sVal) || isNaN(eVal)) return alert("صيغة غير صحيحة");

    const selected = loadedLines[seg.routeId];
    const maxKm = turf.length(selected.line, { units: 'kilometers' });
    const axisMinPK = selected.info.startPK;
    const axisMaxPK = Math.round((axisMinPK + maxKm) * 1000) / 1000;

    if (sVal < axisMinPK || sVal > axisMaxPK || eVal < axisMinPK || eVal > axisMaxPK) {
        return alert("خارج حدود المحور (" + formatPkDisplay(axisMinPK) + " ➔ " + formatPkDisplay(axisMaxPK) + ")");
    }

    seg.startPK = sVal;
    seg.endPK = eVal;
    seg.distanceKm = Math.abs(eVal - sVal);
    saveAndRefreshPatrol();
}

function deletePatrolSegment(index) {
    patrolSegments.splice(index, 1);
    saveAndRefreshPatrol();
}

function clearPatrolCircuit() {
    resetCarSimulation();
    patrolSegments = [];
    saveAndRefreshPatrol();
}

function saveAndRefreshPatrol() {
    localStorage.setItem('savedPatrolCircuit', JSON.stringify(patrolSegments));
    rebuildPatrolCircuit();
}

// بناء المسار المجمع ورسمه وحساب الكيلومترات الإجمالية
function rebuildPatrolCircuit() {
    if (!patrolHighlightLayer) return;
    patrolHighlightLayer.clearLayers();
    resetCarSimulation();

    const listEl = document.getElementById('patrol-segments-list');
    const totalEl = document.getElementById('total-patrol-km');
    if (listEl) listEl.innerHTML = '';

    let totalKm = 0;
    let allCircuitCoords = [];

    patrolSegments.forEach(function(seg, index) {
        totalKm += seg.distanceKm;
        const selected = loadedLines[seg.routeId];
        if (!selected) return;

        // استخراج الجزء الهندسي للمقطع من الخط الأصلي
        const axisStart = selected.info.startPK;
        const axisLen = turf.length(selected.line, { units: 'kilometers' });
        
        let d1 = selected.info.isReverse ? (axisStart + axisLen - seg.startPK) : (seg.startPK - axisStart);
        let d2 = selected.info.isReverse ? (axisStart + axisLen - seg.endPK) : (seg.endPK - axisStart);

        d1 = Math.max(0, Math.min(axisLen, d1));
        d2 = Math.max(0, Math.min(axisLen, d2));

        let slicedCoords = [];
        if (d1 !== d2) {
            const minD = Math.min(d1, d2);
            const maxD = Math.max(d1, d2);
            const sliced = turf.lineSliceAlong(selected.line, minD, maxD, { units: 'kilometers' });
            slicedCoords = sliced.geometry.coordinates;
            if (d1 > d2) slicedCoords.reverse();
        }

        if (slicedCoords.length > 0) {
            allCircuitCoords = allCircuitCoords.concat(slicedCoords);
            const latLngs = slicedCoords.map(function(pt) { return [pt.at(1), pt.at(0)]; });
            // رسم خط متقطع لامع يوضح مسار الدورية النشط
            L.polyline(latLngs, { color: '#10b981', weight: 7, opacity: 0.75, dashArray: '10, 8' }).addTo(patrolHighlightLayer);
        }

        // عرض المقطع في القائمة مع زر تعديل سريع للحوادث
        if (listEl) {
            const row = document.createElement('div');
            row.className = 'station-item-row';
            
            const txt = document.createElement('span');
            txt.innerHTML = '<b>' + (index + 1) + '. ' + seg.routeName + '</b><br>' +
                            formatPkDisplay(seg.startPK) + ' ➔ ' + formatPkDisplay(seg.endPK) + 
                            ' (<span style="color:#2b6cb0; font-weight:bold;">' + seg.distanceKm.toFixed(3) + ' km</span>)';

            const btns = document.createElement('div');
            const editB = document.createElement('button');
            editB.className = 'mini-icon-btn';
            editB.style.background = '#3182ce';
            editB.innerText = '✏️';
            editB.title = 'تعديل عند وقوع حادث';
            editB.onclick = function() { editPatrolSegment(index); };

            const delB = document.createElement('button');
            delB.className = 'mini-icon-btn';
            delB.style.background = '#e53e3e';
            delB.style.marginRight = '3px';
            delB.innerText = '🗑️';
            delB.onclick = function() { deletePatrolSegment(index); };

            btns.appendChild(editB);
            btns.appendChild(delB);
            row.appendChild(txt);
            row.appendChild(btns);
            listEl.appendChild(row);
        }
    });

    if (totalEl) totalEl.innerText = totalKm.toFixed(3) + ' km';

    if (allCircuitCoords.length >= 2) {
        combinedPatrolLine = turf.lineString(allCircuitCoords);
        // وضع السيارة في نقطة الانطلاق
        const startPt = allCircuitCoords.at(0);
        placeCarAt(startPt.at(1), startPt.at(0));
    } else {
        combinedPatrolLine = null;
        if (carMarker) { map.removeLayer(carMarker); carMarker = null; }
    }
}

function placeCarAt(lat, lon) {
    if (!carMarker) {
        const icon = L.divIcon({
            html: '<div class="patrol-car-icon">🚓</div>',
            className: '',
            iconSize: Array(26, 26),
            iconAnchor: Array(13, 13)
        });
        carMarker = L.marker([lat, lon], { icon: icon, zIndexOffset: 2000 }).addTo(map);
    } else {
        carMarker.setLatLng([lat, lon]);
    }
}

// تشغيل وإيقاف محاكاة حركة السيارة
function toggleCarSimulation() {
    if (!combinedPatrolLine) {
        alert("يرجى إضافة مقطع واحد على الأقل لمسار الدورية أولاً.");
        return;
    }

    const btn = document.getElementById('play-car-btn');
    const t = translations[currentLang];

    if (isCarRunning) {
        isCarRunning = false;
        clearInterval(carAnimationTimer);
        btn.querySelector('span').innerText = t.startCarBtn;
        btn.style.backgroundColor = '#805ad5';
    } else {
        isCarRunning = true;
        btn.querySelector('span').innerText = t.pauseCarBtn;
        btn.style.backgroundColor = '#dd6b20';

        const totalCircuitKm = turf.length(combinedPatrolLine, { units: 'kilometers' });
        const speedStepKm = 0.08; // سرعة الحركة على الخريطة (80 متر كل جزء من الثانية)

        carAnimationTimer = setInterval(function() {
            carTraveledKm += speedStepKm;
            if (carTraveledKm >= totalCircuitKm) {
                carTraveledKm = totalCircuitKm;
                toggleCarSimulation(); // إيقاف عند الوصول لنهاية الدورية
            }

            const pt = turf.along(combinedPatrolLine, carTraveledKm, { units: 'kilometers' });
            const lon = pt.geometry.coordinates.at(0);
            const lat = pt.geometry.coordinates.at(1);
            placeCarAt(lat, lon);

            document.getElementById('car-live-status').innerText = 
                'المسافة المقطوعة: ' + carTraveledKm.toFixed(2) + ' / ' + totalCircuitKm.toFixed(2) + ' km';
        }, 100);
    }
}

function resetCarSimulation() {
    isCarRunning = false;
    clearInterval(carAnimationTimer);
    carTraveledKm = 0;
const btn = document.getElementById('play-car-btn');
if (btn) {
btn.querySelector('span').innerText = translations[currentLang].startCarBtn;
btn.style.backgroundColor = '#805ad5';
}
document.getElementById('car-live-status').innerText = '';
if (combinedPatrolLine) {
const startPt = combinedPatrolLine.geometry.coordinates.at(0);
placeCarAt(startPt.at(1), startPt.at(0));
}
}
function exportPatrolCSV() {
if (patrolSegments.length === 0) return;
let csvContent = "الترتيب,المحور / البدال,من PK,إلى PK,المسافة (كم)\n";
let sum = 0;
patrolSegments.forEach(function(seg, i) {
sum += seg.distanceKm;
csvContent += (i + 1) + ',"' + seg.routeName + '","' + formatPkDisplay(seg.startPK) + '","' + formatPkDisplay(seg.endPK) + '",' + seg.distanceKm.toFixed(3) + "\n";
});
csvContent += ',,,"المجموع الإجمالي",' + sum.toFixed(3) + "\n";
const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
const link = document.createElement("a");
link.href = URL.createObjectURL(blob);
link.download = "تقرير_كيلومترات_الدورية.csv";
link.click();
}



// =========================================================
// وحدة استيراد وتدقيق ملفات Excel/CSV ورسم المعادلات على الخريطة
// =========================================================
let auditedRows = [];
let currentFilter = 'ALL';
let excelRouteLayer = null;

// القوالب القياسية للمركبات M1 إلى M6 (تُستخدم تلقائياً إذا كانت الخانة فارغة)
const standardFormulas = {
    'M1': '(65-33+2)*2',
    'M2': '(104-52+3)*2',
    'M3': '(160-104+3)*2',
    'M4': '(213-160+2)*2',
    'M5': '(232-198+2)*2',
    'M6': '(282-232+3)*2'
};

function toggleExcelDrawer() {
    document.getElementById('excel-drawer').classList.toggle('collapsed');
    if (!excelRouteLayer && map) {
        excelRouteLayer = L.layerGroup().addTo(map);
    }
}

// قراءة ملف Excel أو CSV
// قراءة ملف Excel أو CSV مع التحقق من جاهزية المكتبة
function handleExcelUpload(event) {
    const file = event.target.files.item(0);
    if (!file) return;

    if (typeof XLSX === 'undefined') {
        alert("⏳ مكتبة قراءة الإكسل (SheetJS) لم تكتمل بعد أو أن الرابط محجوب. يرجى الانتظار ثانية والمحاولة مجدداً.");
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            auditedRows = [];
            workbook.SheetNames.forEach(function(sheetName) {
                const sheet = workbook.Sheets[sheetName];
                const jsonRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
                parseSheetRows(jsonRows, sheetName);
            });

            if (auditedRows.length === 0) {
                alert("⚠️ تم فتح الملف بنجاح، ولكن لم يتم العثور على صفوف مركبات (M1, M2, M3...). تأكد من وجود عمود باسم 'mobile'.");
            }

            renderExcelTable();
        } catch (err) {
            alert("❌ حدث خطأ أثناء قراءة الملف: " + err.message);
        }
    };
    reader.readAsArrayBuffer(file);
    // تفريغ قيمة المدخل للسماح بإعادة اختيار نفس الملف مرة أخرى
    event.target.value = '';
}


// استخراج صفوف العمليات الصالحة وتجاهل الهوامش والجداول الفارغة
function parseSheetRows(rows, sheetName) {
    let headerIdx = -1;
    let colMap = {};

    for (let i = 0; i < rows.length; i++) {
        const r = rows.at(i).map(c => String(c).trim().toLowerCase());
        if (r.includes('mobile') && (r.includes('date') || r.includes('poste'))) {
            headerIdx = i;
            r.forEach(function(colName, idx) {
                if (colName.includes('opérateur') || colName.includes('operateur')) colMap.op = idx;
                if (colName === 'poste') colMap.poste = idx;
                if (colName === 'date') colMap.date = idx;
                if (colName === 'marque') colMap.marque = idx;
                if (colName === 'mobile') colMap.mobile = idx;
                if (colName === 'matricule') colMap.matricule = idx;
                if (colName.includes('départ') || colName.includes('début')) colMap.cStart = idx;
                if (colName.includes('fin')) colMap.cEnd = idx;
                if (colName.includes('réel')) colMap.reel = idx;
                if (colName.includes('détail')) colMap.detail = idx;
                if (colName.includes('observation')) colMap.obs = idx;
            });
            continue;
        }

        if (headerIdx !== -1 && i > headerIdx) {
            const row = rows.at(i);
            const mobile = String(row[colMap.mobile] || '').trim().toUpperCase();
            // التحقق أن الصف يخص مركبة (M1, M2, M3, M4, M5, M6...)
            if (/^M\d+/.test(mobile)) {
                const cStart = parseFloat(row[colMap.cStart]) || 0;
                const cEnd = parseFloat(row[colMap.cEnd]) || 0;
                const reel = parseFloat(row[colMap.reel]) || (cEnd - cStart);
                let formula = String(row[colMap.detail] || '').trim();
                const obs = String(row[colMap.obs] || '').trim();

                // إذا كانت المعادلة فارغة، نضع القالب القياسي للمركبة تلقائياً
                if (!formula && standardFormulas[mobile]) {
                    formula = standardFormulas[mobile];
                }

                const calc = evaluateFormulaStats(formula, reel);

                auditedRows.push({
                    sheet: sheetName,
                    op: row[colMap.op] || '',
                    poste: row[colMap.poste] || '',
                    date: formatExcelDate(row[colMap.date]),
                    marque: row[colMap.marque] || '',
                    mobile: mobile,
                    matricule: row[colMap.matricule] || '',
                    cStart: cStart,
                    cEnd: cEnd,
                    reel: reel,
                    formula: formula,
                    theorique: calc.theorique,
                    ecart: calc.ecart,
                    kmComp: calc.kmComp,
                    obs: obs
                });
            }
        }
    }
}

function formatExcelDate(val) {
    if (typeof val === 'number') {
        const d = new Date((val - 25569) * 86400 * 1000);
        return d.toISOString().split('T').at(0);
    }
    return String(val || '').trim();
}

// حساب المسافة النظرية والفارق و KM à Comptabiliser بدقة من المعادلة
function evaluateFormulaStats(formula, reel) {
    let theorique = 0;
    try {
        // تنظيف المعادلة وحسابها بأمان (تدعم الجمع والضرب والأقواس)
        const safeExpr = formula.replace(/[^0-9+\-*/().]/g, '');
        if (safeExpr) {
            theorique = Math.round(Function('"use strict";return (' + safeExpr + ')')());
        }
    } catch (e) {
        theorique = 0;
    }
    const ecart = theorique - reel;
    const kmComp = Math.min(reel, theorique);
    return { theorique: theorique, ecart: ecart, kmComp: kmComp };
}

function filterExcelRows(filterType, btnEl) {
    currentFilter = filterType;
    document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    renderExcelTable();
}

function renderExcelTable() {
    const tbody = document.getElementById('excel-table-body');
    tbody.innerHTML = '';

    let totalReel = 0, totalTheo = 0, totalComp = 0, visibleCount = 0;

    auditedRows.forEach(function(item, index) {
        const isAnomaly = Math.abs(item.ecart) > 4 || item.obs.length > 0;
        
        if (currentFilter === 'ANOMALY' && !isAnomaly) return;
        if (currentFilter !== 'ALL' && currentFilter !== 'ANOMALY' && item.mobile !== currentFilter) return;

        visibleCount++;
        totalReel += item.reel;
        totalTheo += item.theorique;
        totalComp += item.kmComp;

        const tr = document.createElement('tr');
        if (Math.abs(item.ecart) > 5) tr.className = 'row-danger';
        else if (Math.abs(item.ecart) > 2 || item.obs) tr.className = 'row-warning';
        else tr.className = 'row-ok';

        tr.innerHTML = 
            '<td>' + item.date + '</td>' +
            '<td>' + item.poste + '</td>' +
            '<td><b>' + item.mobile + '</b></td>' +
            '<td>' + item.reel + '</td>' +
            '<td><b>' + item.theorique + '</b></td>' +
            '<td style="color:' + (item.ecart < -4 ? '#c53030' : '#2d3748') + '; font-weight:bold;">' + item.ecart + '</td>' +
            '<td style="color:#2b6cb0; font-weight:bold;">' + item.kmComp + '</td>' +
            '<td><input type="text" class="formula-input" value="' + item.formula + '" onchange="updateRowFormula(' + index + ', this.value)" /></td>' +
            '<td style="text-align:right; max-width:200px;">' + item.obs + '</td>' +
            '<td><button class="mini-icon-btn" style="background:#3182ce;" onclick="drawFormulaOnMap(' + index + ', this)">🗺️</button></td>';

        tbody.appendChild(tr);
    });

    document.getElementById('excel-summary-bar').innerHTML = 
        '<span>عدد السجلات المعروضة: ' + visibleCount + '</span>' +
        '<span>Réel: ' + totalReel + ' km | Théorique: ' + totalTheo + ' km | <b style="color:#2f855a;">KM à Comptabiliser: ' + totalComp + ' km</b></span>';
}

// تحديث المعادلة يدوياً في الجدول وإعادة الحساب ورسمها فوراً
function updateRowFormula(index, newFormula) {
    const item = auditedRows[index];
    item.formula = newFormula.trim();
    const calc = evaluateFormulaStats(item.formula, item.reel);
    item.theorique = calc.theorique;
    item.ecart = calc.ecart;
    item.kmComp = calc.kmComp;
    renderExcelTable();
    drawFormulaOnMap(index);
}

// تفكيك معادلة Détail de calcul ورسم مقاطعها على الخريطة (مثل 232-198+2)
function drawFormulaOnMap(index, btnEl) {
    if (!excelRouteLayer) excelRouteLayer = L.layerGroup().addTo(map);
    excelRouteLayer.clearLayers();

    document.querySelectorAll('#excel-table-body tr').forEach(r => r.classList.remove('row-selected'));
    if (btnEl) btnEl.closest('tr').classList.add('row-selected');

    const item = auditedRows[index];
    
    // جلب جميع مقاطع الطريق السيار A3 (سواء من 0-198 أو من 199-282)
    const highwaySections = Object.values(loadedLines).filter(r => r.info.hasReverse && !r.info.isReverse && r.info.name === 'A3');
    if (highwaySections.length === 0) return;

    const regex = /\((\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/g;
    let match;
    let drawnAny = false;
    let drawnBounds = L.latLngBounds([]);

    while ((match = regex.exec(item.formula)) !== null) {
        const pkA = parseFloat(match.at(1));
        const pkB = parseFloat(match.at(2));
        const minPK = Math.min(pkA, pkB);
        const maxPK = Math.max(pkA, pkB);

        // البحث عن المقطع المناسب الذي يغطي هذه النقاط الكيلومترية
        highwaySections.forEach(function(section) {
            const axisStart = section.info.startPK;
            const axisLen = turf.length(section.line, { units: 'kilometers' });
            const axisEnd = axisStart + axisLen;

            if (maxPK >= axisStart && minPK <= axisEnd) {
                const clampedStart = Math.max(axisStart, minPK) - axisStart;
                const clampedEnd = Math.min(axisEnd, maxPK) - axisStart;

                if (clampedEnd > clampedStart) {
                    const sliced = turf.lineSliceAlong(section.line, clampedStart, clampedEnd, { units: 'kilometers' });
                    const latLngs = sliced.geometry.coordinates.map(pt => [pt.at(1), pt.at(0)]);
                    
                    const poly = L.polyline(latLngs, { color: '#d97706', weight: 8, opacity: 0.85 }).addTo(excelRouteLayer);
                    drawnBounds.extend(poly.getBounds());
                    
                    L.circleMarker(latLngs.at(0), { radius: 6, color: '#000', fillColor: '#10b981', fillOpacity: 1 })
                     .addTo(excelRouteLayer).bindTooltip('PK ' + minPK, { permanent: true });
                    L.circleMarker(latLngs.at(-1), { radius: 6, color: '#000', fillColor: '#ef4444', fillOpacity: 1 })
                     .addTo(excelRouteLayer).bindTooltip('1/2 Tour PK ' + maxPK, { permanent: true });
                    
                    drawnAny = true;
                }
            }
        });
    }

    if (drawnAny && drawnBounds.isValid()) {
        map.fitBounds(drawnBounds, { padding: [50, 50] });
    } else {
        alert("نقاط PK في هذه المعادلة (" + item.formula + ") خارج نطاق المقاطع المرسومة حالياً.");
    }
}



// تصدير الجدول المدقق إلى ملف Excel جاهز
function exportAuditedExcel() {
if (auditedRows.length === 0) return alert("لا توجد بيانات لتصديرها");
const exportData = auditedRows.map(r => ({
'Opérateur': r.op,
'Poste': r.poste,
'Date': r.date,
'Marque': r.marque,
'Mobile': r.mobile,
'Matricule': r.matricule,
'Compteur Départ': r.cStart,
'Compteur Fin': r.cEnd,
'Parcouru Réel': r.reel,
'Parcouru Théorique': r.theorique,
'Ecart': r.ecart,
'KM à Comptabiliser': r.kmComp,
'Détail de calcul': r.formula,
'Observations': r.obs
}));
const ws = XLSX.utils.json_to_sheet(exportData);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "DETAIL_CALCUL_VERIFIE");
XLSX.writeFile(wb, "Detail_Calcul_Verifie.xlsx");
}

// تفعيل التحديث التلقائي والعمل بدون إنترنت (Offline Mode)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('./sw.js').then(function(reg) {
            // فحص وجود تحديثات جديدة في كل مرة يفتح فيها المستخدم التطبيق
            reg.update();
        }).catch(function() {});

        // إعادة تحميل الصفحة تلقائياً بمجرد تفعيل نسخة جديدة من التطبيق
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', function() {
            if (!refreshing) {
                refreshing = true;
                window.location.reload();
            }
        });
    });
}


// بدلاً من حساب logoLat و logoLon يدوياً، أضف هذا الزر السريع في قائمة الأدوات ليقوم بتحميل ملف stations.js جاهزاً بجميع المحطات والشعارات التي أضفتها على الخريطة

function downloadStationsFile() {
    const content = "const defaultStations = " + JSON.stringify(savedStations, null, 4) + ";\n";
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "defaultStations.txt";
    link.click();
}


// إضافة قسم تحميل التطبيق القابل للطي (نسخة بالإنترنت + نسخة بدون إنترنت)
(function addApkDownloadSection() {
    const onlineApkUrl = "https://github.com/Nouari-Abdelkabir/PKADM/releases/download/v1.0/PK-ADM.apk";
    const offlineApkUrl = "https://github.com/Nouari-Abdelkabir/PK-ADM-offline/releases/download/v1.0-offline/PK-ADM-Offline.apk";

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
                  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const waitSettings = setInterval(function() {
        const futureSlot = document.getElementById('future-settings-sections');
        if (!futureSlot || document.getElementById('apk-download-section')) return;
        clearInterval(waitSettings);

        const wrapper = document.createElement('div');
        wrapper.id = 'apk-download-section';
        wrapper.style.cssText = 'margin: 6px 0; width: 100%;';

        // 1. الزر الرئيسي القابل للطي
        const accBtn = document.createElement('button');
        accBtn.type = 'button';
        accBtn.className = 'settings-accordion-btn';

        const titleSpan = document.createElement('span');
        const arrowSpan = document.createElement('span');
        arrowSpan.className = 'arrow';
        arrowSpan.textContent = '▼';

        accBtn.appendChild(titleSpan);
        accBtn.appendChild(arrowSpan);

        // 2. المحتوى الداخلي (يبدأ مخفياً بـ display: none)
        const accContent = document.createElement('div');
        accContent.className = 'settings-accordion-content collapsed';
        accContent.style.cssText = 'display: none; padding: 8px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; margin-top: 4px; flex-direction: column; gap: 7px;';

        function createDownloadLink(url, fileName, bgGradient, iconEmoji) {
            const link = document.createElement('a');
            link.href = isIOS ? '#install-ios' : url;
            if (!isIOS) link.setAttribute('download', fileName);
            link.style.cssText = 'display: flex; align-items: center; justify-content: space-between; width: 100%; background: ' + bgGradient + '; color: #ffffff; padding: 9px 11px; border-radius: 7px; text-decoration: none; font-weight: bold; font-size: 12.5px; box-shadow: 0 2px 4px rgba(0,0,0,0.15); cursor: pointer; box-sizing: border-box;';

            const leftSpan = document.createElement('span');
            leftSpan.style.cssText = 'display: flex; align-items: center; gap: 7px;';

            const badgeIcon = document.createElement('span');
            badgeIcon.textContent = iconEmoji;

            const labelSpan = document.createElement('span');
            leftSpan.appendChild(badgeIcon);
            leftSpan.appendChild(labelSpan);

            const downArrow = document.createElement('span');
            downArrow.textContent = isIOS ? '📲' : '⬇️';

            link.appendChild(leftSpan);
            link.appendChild(downArrow);

            link.addEventListener('click', function(e) {
                const frNow = (document.documentElement.dir === 'ltr' || (typeof currentLang !== 'undefined' && currentLang === 'fr'));
                if (isIOS) {
                    e.preventDefault();
                    alert(frNow
                        ? "📲 Installation sur iPhone / iPad :\n1. Ouvrez ce lien dans Safari.\n2. Appuyez sur Partager (⬆️) en bas.\n3. Choisissez « Sur l'écran d'accueil »."
                        : "📲 التثبيت على آيفون (iPhone) :\n1. افتح الرابط في متصفح Safari.\n2. اضغط على زر المشاركة (⬆️) أسفل الشاشة.\n3. اختر «إضافة إلى الصفحة الرئيسية»."
                    );
                } else {
                    setTimeout(function() {
                        alert(frNow
                            ? "📥 Téléchargement de " + fileName + " démarré !\nAppuyez sur « Ouvrir » puis « Installer »."
                            : "📥 بدأ تحميل " + fileName + "...\nبعد اكتمال التحميل اضغط على «فتح» ثم «تثبيت»."
                        );
                    }, 400);
                }
            });

            return { link: link, labelSpan: labelSpan };
        }

        const onlineItem = createDownloadLink(
            onlineApkUrl,
            'PK-ADM.apk',
            'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
            '🌐'
        );

        const offlineItem = createDownloadLink(
            offlineApkUrl,
            'PK-ADM-Offline.apk',
            'linear-gradient(135deg, #0f766e 0%, #115e59 100%)',
            '📴'
        );

        accContent.appendChild(onlineItem.link);
        accContent.appendChild(offlineItem.link);

        // حدث الفتح والطي المباشر
        accBtn.addEventListener('click', function() {
            const isHidden = (accContent.style.display === 'none');
            accContent.style.display = isHidden ? 'flex' : 'none';
            accContent.classList.toggle('collapsed', !isHidden);
            arrowSpan.textContent = isHidden ? '▲' : '▼';
        });

        function updateDownloadTexts() {
            const fr = (document.documentElement.dir === 'ltr' || (typeof currentLang !== 'undefined' && currentLang === 'fr'));
            titleSpan.textContent = fr ? '📲 Télécharger l\'application' : '📲 تحميل التطبيق';
            onlineItem.labelSpan.textContent = fr ? 'Application avec Internet' : 'حمّل التطبيق بالإنترنت';
            offlineItem.labelSpan.textContent = fr ? 'Application sans Internet (Offline)' : 'حمّل التطبيق بلا إنترنت';
        }

        updateDownloadTexts();

        wrapper.appendChild(accBtn);
        wrapper.appendChild(accContent);
        futureSlot.prepend(wrapper);

        const langBtn = document.getElementById('lang-btn');
        if (langBtn) {
            langBtn.addEventListener('click', function() {
                setTimeout(updateDownloadTexts, 50);
            });
        }
    }, 400);
})();


// =========================================================
// ميزة خاصة بالحاسوب فقط: إرسال رابط التطبيق للمستعمل عبر WhatsApp / SMS
// =========================================================
// =========================================================
// ميزة خاصة بالحاسوب فقط: إرسال رابط التطبيق للمستعمل (عربي / فرنسي)
// =========================================================
(function initDesktopShareAppFeature() {
    const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                           (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isMobileDevice) return;

    const APP_WEB_URL = ["https:", "", "nouari-abdelkabir.github.io", "PKADM", ""].join("/");
    const APP_APK_URL = ["https:", "", "github.com", "Nouari-Abdelkabir", "PKADM", "releases", "download", "v1.0", "PK-ADM.apk"].join("/");

    function isFrenchActive() {
        return (document.documentElement.dir === 'ltr' ||
                document.documentElement.lang === 'fr' ||
                (typeof window.currentLang !== 'undefined' && window.currentLang === 'fr'));
    }

    function formatMoroccanPhone(rawPhone) {
        let digits = String(rawPhone || "").replace(/\D/g, '');
        if (digits.startsWith('00')) digits = digits.slice(2);
        if (digits.startsWith('0') && digits.length === 10) {
            digits = '212' + digits.slice(1);
        } else if ((digits.startsWith('6') || digits.startsWith('7')) && digits.length === 9) {
            digits = '212' + digits;
        }
        return digits;
    }

    const waitHeader = setInterval(function() {
        const gpsBtn = document.getElementById('gps-btn');
        if (!gpsBtn) return;

        const langBtn = document.getElementById('lang-btn');
        const targetBar = langBtn ? langBtn.parentElement : gpsBtn.parentElement;
        if (!targetBar || document.getElementById('desktop-send-app-btn')) return;

        clearInterval(waitHeader);

        const shareBtn = document.createElement('button');
        shareBtn.id = 'desktop-send-app-btn';
        shareBtn.type = 'button';
        shareBtn.style.cssText = 'background: #0284c7; color: #ffffff; border: none; border-radius: 6px; padding: 5px 8px; font-size: 12px; font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);';

        targetBar.appendChild(shareBtn);

        const modalOverlay = document.createElement('div');
        modalOverlay.id = 'desktop-share-modal';
        modalOverlay.style.cssText = 'display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.55); z-index: 9999; align-items: center; justify-content: center;';

        const modalBox = document.createElement('div');
        modalBox.style.cssText = 'background: #ffffff; width: 340px; max-width: 92%; border-radius: 12px; padding: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.35); border-top: 4px solid #0284c7; font-family: Arial, sans-serif;';

        const headerRow = document.createElement('div');
        headerRow.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;';

        const title = document.createElement('b');
        title.id = 'share-modal-title';
        title.style.cssText = 'font-size: 14px; color: #1a365d;';

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.style.cssText = 'background: #e53e3e; color: #fff; border: none; border-radius: 6px; padding: 2px 8px; cursor: pointer; font-weight: bold;';
        closeBtn.textContent = '✕';

        headerRow.appendChild(title);
        headerRow.appendChild(closeBtn);

        const desc = document.createElement('p');
        desc.id = 'share-modal-desc';
        desc.style.cssText = 'font-size: 12px; color: #4a5568; margin: 0 0 10px 0; line-height: 1.5;';

        const phoneInput = document.createElement('input');
        phoneInput.type = 'tel';
        phoneInput.id = 'target-user-phone';
        phoneInput.dir = 'ltr';
        phoneInput.style.cssText = 'width: 100%; padding: 9px 10px; border: 1.5px solid #cbd5e0; border-radius: 8px; font-size: 15px; font-weight: bold; text-align: center; margin-bottom: 12px; box-sizing: border-box;';

        const btnsRow = document.createElement('div');
        btnsRow.style.cssText = 'display: flex; gap: 8px;';

        const waSendBtn = document.createElement('button');
        waSendBtn.type = 'button';
        waSendBtn.style.cssText = 'flex: 1; background: #16a34a; color: #ffffff; border: none; border-radius: 8px; padding: 9px; font-weight: bold; font-size: 13px; cursor: pointer;';

        const smsSendBtn = document.createElement('button');
        smsSendBtn.type = 'button';
        smsSendBtn.style.cssText = 'flex: 1; background: #2563eb; color: #ffffff; border: none; border-radius: 8px; padding: 9px; font-weight: bold; font-size: 13px; cursor: pointer;';

        btnsRow.appendChild(waSendBtn);
        btnsRow.appendChild(smsSendBtn);

        modalBox.appendChild(headerRow);
        modalBox.appendChild(desc);
        modalBox.appendChild(phoneInput);
        modalBox.appendChild(btnsRow);
        modalOverlay.appendChild(modalBox);
        document.body.appendChild(modalOverlay);

        function applyShareLanguage() {
            const fr = isFrenchActive();
            shareBtn.textContent = fr ? '📲 Envoyer' : '📲 إرسال';
            shareBtn.title = fr ? "Envoyer le lien de l'application à l'usager" : 'إرسال رابط التطبيق إلى هاتف مستعمل الطريق';
            modalBox.style.direction = fr ? 'ltr' : 'rtl';
            modalBox.style.textAlign = fr ? 'left' : 'right';
            title.textContent = fr ? "📲 Envoyer l'application (Localisation)" : '📲 إرسال التطبيق لتحديد موقع المستعمل';
            desc.textContent = fr
                ? "Saisissez le numéro de téléphone de l'usager pour lui envoyer le lien de l'application (Android / iPhone) :"
                : 'أدخل رقم هاتف المستعمل لإرسال رابط التطبيق (Android / iPhone) لكي يرسل لك موقعه الدقيق:';
            phoneInput.placeholder = fr ? 'Ex : 0661234567' : 'مثلاً: 0661234567';
            waSendBtn.textContent = fr ? '💬 WhatsApp' : '💬 إرسال WhatsApp';
            smsSendBtn.textContent = fr ? '📩 SMS' : '📩 إرسال SMS';
        }

        applyShareLanguage();

        if (langBtn) {
            langBtn.addEventListener('click', function() {
                setTimeout(applyShareLanguage, 50);
            });
        }

        shareBtn.addEventListener('click', function() {
            applyShareLanguage();
            modalOverlay.style.display = 'flex';
            phoneInput.focus();
        });

        closeBtn.addEventListener('click', function() {
            modalOverlay.style.display = 'none';
        });

        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) modalOverlay.style.display = 'none';
        });

        function buildMessage() {
            if (isFrenchActive()) {
                return "🚨 Référentiel Kilométrique Autoroute (PK-ADM) :\n" +
                       "Pour déterminer votre position exacte et nous l'envoyer, veuillez ouvrir le lien ou installer l'application :\n\n" +
                       "🌐 Lien direct (iPhone / Android) :\n" + APP_WEB_URL + "\n\n" +
                       "📲 Télécharger l'application Android (APK) :\n" + APP_APK_URL + "\n\n" +
                       "Une fois ouvert, appuyez sur « 📍 Ma position » puis envoyez votre position par WhatsApp ou SMS.";
            }
            return "🚨 المرجع الكيلومتري للطريق السيار (PK-ADM) :\n" +
                   "لتحديد موقعك بدقة وإرساله إلينا، يرجى فتح الرابط أو تثبيت التطبيق:\n\n" +
                   "🌐 رابط التطبيق المباشر (iPhone / Android):\n" + APP_WEB_URL + "\n\n" +
                   "📲 تحميل تطبيق Android (APK):\n" + APP_APK_URL + "\n\n" +
                   "بعد الفتح، اضغط على زر «📍 موقعي» ثم أرسل موقعك عبر WhatsApp أو SMS.";
        }

        waSendBtn.addEventListener('click', function() {
            const formattedPhone = formatMoroccanPhone(phoneInput.value);
            if (formattedPhone.length < 11) {
                alert(isFrenchActive() ? "Veuillez saisir un numéro valide (Ex : 0661234567)" : "يرجى إدخال رقم هاتف صحيح (مثلاً: 0661234567)");
                return;
            }
            const baseWa = ["https:", "", "wa.me", formattedPhone].join("/");
            const url = baseWa + "?text=" + encodeURIComponent(buildMessage());
            window.open(url, '_blank');
            modalOverlay.style.display = 'none';
        });

        smsSendBtn.addEventListener('click', function() {
            const formattedPhone = formatMoroccanPhone(phoneInput.value);
            if (formattedPhone.length < 11) {
                alert(isFrenchActive() ? "Veuillez saisir un numéro valide (Ex : 0661234567)" : "يرجى إدخال رقم هاتف صحيح (مثلاً: 0661234567)");
                return;
            }
            const url = "sms:+" + formattedPhone + "?body=" + encodeURIComponent(buildMessage());
            window.location.href = url;
            modalOverlay.style.display = 'none';
        });
    }, 400);
})();

// =========================================================
// ميزة خاصة بالحاسوب فقط: جولة تفاعلية موجهة لشرح الأزرار (عربي / فرنسي)
// =========================================================
(function initDesktopGuidedTourFeature() {
    const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                           (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isMobileDevice) return; // يظهر على الحاسوب فقط

    const STEP_DURATION_MS = 5000; // مدة بقاء الشرح عند كل زر (5 ثوانٍ)

    function isFrenchActive() {
        return (document.documentElement.dir === 'ltr' ||
                document.documentElement.lang === 'fr' ||
                (typeof window.currentLang !== 'undefined' && window.currentLang === 'fr'));
    }

    // خطوات الجولة مرتبة حسب ظهور الأزرار على الشاشة
    const tourSteps = [
        {
            selector: "#gps-btn",
            arTitle: "📍 زر موقعي (GPS)",
            arDesc: "يحدد موقعك الحالي بدقة على الطريق السيار ويعرض النقطة الكيلومترية (PK) والاتجاه، ويُفعّل أزرار إرسال موقع الاستغاثة.",
            frTitle: "📍 Bouton Ma position (GPS)",
            frDesc: "Localise votre position exacte sur l'autoroute, affiche le PK et le sens, et active les boutons SOS."
        },
        {
            selector: "#lang-btn",
            arTitle: "🌐 زر تبديل اللغة (AR / FR)",
            arDesc: "يحوّل واجهة التطبيق بالكامل وأسماء المحطات والمنشآت والتقارير بين العربية والفرنسية فوراً.",
            frTitle: "🌐 Bouton de langue (AR / FR)",
            frDesc: "Bascule instantanément toute l'interface, les noms des stations et les rapports entre le français et l'arabe."
        },
        {
            selector: "#desktop-send-app-btn",
            arTitle: "📲 زر إرسال التطبيق",
            arDesc: "يتيح لك إدخال رقم هاتف مستعمل الطريق وإرسال رابط التطبيق ونسخة الأندرويد (APK) عبر WhatsApp أو SMS لكي يرسل لك موقعه.",
            frTitle: "📲 Bouton Envoyer l'application",
            frDesc: "Permet d'envoyer le lien direct et l'application Android (APK) par WhatsApp ou SMS à un usager pour recevoir sa position."
        },
        {
            selector: "#tools-btn, .menu-btn, [onclick*='toggleDrawer'], [onclick*='Tools']",
            arTitle: "☰ قائمة الأدوات والإعدادات",
            arDesc: "تفتح لوحة التحكم الكاملة: إظهار/إخفاء التشوير والمنشآت، تحميل التطبيق، مسار الدورية، واستخراج البيانات.",
            frTitle: "☰ Menu Outils et Paramètres",
            frDesc: "Ouvre le panneau de contrôle : affichage des couches, téléchargement de l'application, patrouille et extraction de données."
        },
        {
            selector: "#excel-import-btn, input[type='file'][accept*='xlsx'], .excel-panel-toggle, #toggle-excel-btn",
            arTitle: "📂 استيراد وتدقيق ملفات Excel",
            arDesc: "يستورد جداول التدخلات والدوريات (M1 إلى M6 والحوادث) لمطابقة النقاط الكيلومترية ورسم مساراتها على الخريطة.",
            frTitle: "📂 Importation et audit Excel",
            frDesc: "Importe les fichiers d'interventions et patrouilles (M1 à M6, accidents) pour vérifier les PK et tracer les trajets."
        }
    ];

    let currentStepIndex = 0;
    let tourTimer = null;
    let activeHighlightedEl = null;
    let isTourRunning = false;

    const style = document.createElement('style');
    style.textContent = [
        ".tour-highlight-target { position: relative !important; z-index: 10002 !important; box-shadow: 0 0 0 4px #f59e0b, 0 0 20px rgba(245, 158, 11, 0.9) !important; border-radius: 8px !important; transition: box-shadow 0.3s ease !important; }",
        "#tour-backdrop { display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); z-index: 10000; }",
        "#tour-tooltip-card { display: none; position: fixed; z-index: 10003; width: 320px; max-width: 90vw; background: #ffffff; border-radius: 12px; box-shadow: 0 12px 32px rgba(0,0,0,0.35); border-top: 4px solid #f59e0b; padding: 14px; font-family: Arial, sans-serif; transition: top 0.3s ease, left 0.3s ease; }",
        "#tour-progress-bar { height: 4px; background: #f59e0b; width: 100%; border-radius: 2px; margin-top: 10px; transform-origin: left; }"
    ].join("\n");
    document.head.appendChild(style);

    const waitBar = setInterval(function() {
        const sendBtn = document.getElementById('desktop-send-app-btn');
        const langBtn = document.getElementById('lang-btn');
        const targetBar = sendBtn ? sendBtn.parentElement : (langBtn ? langBtn.parentElement : null);

        if (!targetBar || document.getElementById('desktop-help-btn')) return;
        clearInterval(waitBar);

        // 1. إنشاء زر الأيقونة فقط بدون كتابة بجانب زر الإرسال
        const helpBtn = document.createElement('button');
        helpBtn.id = 'desktop-help-btn';
        helpBtn.type = 'button';
        helpBtn.style.cssText = 'background: #475569; color: #ffffff; border: none; border-radius: 6px; width: 28px; height: 28px; padding: 0; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(0,0,0,0.2); flex-shrink: 0;';

        const svgNS = "http://w3.org";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("width", "16");
        svg.setAttribute("height", "16");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "#ffffff");
        svg.setAttribute("stroke-width", "2.5");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");

        const circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("cx", "12");
        circle.setAttribute("cy", "12");
        circle.setAttribute("r", "10");

        const pathQ = document.createElementNS(svgNS, "path");
        pathQ.setAttribute("d", "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3");

        const lineDot = document.createElementNS(svgNS, "line");
        lineDot.setAttribute("x1", "12");
        lineDot.setAttribute("y1", "17");
        lineDot.setAttribute("x2", "12.01");
        lineDot.setAttribute("y2", "17");

        svg.appendChild(circle);
        svg.appendChild(pathQ);
        svg.appendChild(lineDot);
        helpBtn.appendChild(svg);

        if (sendBtn && sendBtn.nextSibling) {
            targetBar.insertBefore(helpBtn, sendBtn.nextSibling);
        } else {
            targetBar.appendChild(helpBtn);
        }

        // 2. بناء عناصر الجولة الموجهة (الخلفية + البطاقة العائمة)
        const backdrop = document.createElement('div');
        backdrop.id = 'tour-backdrop';

        const tooltipCard = document.createElement('div');
        tooltipCard.id = 'tour-tooltip-card';

        const topRow = document.createElement('div');
        topRow.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;';

        const stepCounter = document.createElement('span');
        stepCounter.id = 'tour-step-counter';
        stepCounter.style.cssText = 'font-size: 11px; font-weight: bold; color: #d97706; background: #fef3c7; padding: 2px 7px; border-radius: 10px;';

        const cancelBtn = document.createElement('button');
        cancelBtn.id = 'tour-cancel-btn';
        cancelBtn.type = 'button';
        cancelBtn.style.cssText = 'background: #ef4444; color: #ffffff; border: none; border-radius: 6px; padding: 3px 9px; font-size: 11.5px; font-weight: bold; cursor: pointer;';

        topRow.appendChild(stepCounter);
        topRow.appendChild(cancelBtn);

        const stepTitle = document.createElement('div');
        stepTitle.id = 'tour-step-title';
        stepTitle.style.cssText = 'font-weight: bold; font-size: 14px; color: #1a365d; margin-bottom: 5px;';

        const stepDesc = document.createElement('div');
        stepDesc.id = 'tour-step-desc';
        stepDesc.style.cssText = 'font-size: 12.5px; color: #334155; line-height: 1.5; margin-bottom: 10px;';

        const footerRow = document.createElement('div');
        footerRow.style.cssText = 'display: flex; justify-content: flex-end; gap: 6px;';

        const nextBtn = document.createElement('button');
        nextBtn.id = 'tour-next-btn';
        nextBtn.type = 'button';
        nextBtn.style.cssText = 'background: #1a365d; color: #ffffff; border: none; border-radius: 6px; padding: 4px 12px; font-size: 12px; font-weight: bold; cursor: pointer;';

        footerRow.appendChild(nextBtn);

        const progressWrap = document.createElement('div');
        progressWrap.style.cssText = 'width: 100%; height: 4px; background: #e2e8f0; border-radius: 2px; overflow: hidden; margin-top: 8px;';
        const progressBar = document.createElement('div');
        progressBar.id = 'tour-progress-bar';
        progressWrap.appendChild(progressBar);

        tooltipCard.appendChild(topRow);
        tooltipCard.appendChild(stepTitle);
        tooltipCard.appendChild(stepDesc);
        tooltipCard.appendChild(footerRow);
        tooltipCard.appendChild(progressWrap);

        document.body.appendChild(backdrop);
        document.body.appendChild(tooltipCard);

        function findVisibleTarget(selectorStr) {
            const candidates = Array.from(document.querySelectorAll(selectorStr));
            return candidates.find(el => {
                const rect = el.getBoundingClientRect();
                return rect.width > 0 && rect.height > 0;
            }) || null;
        }

        function stopTour() {
            isTourRunning = false;
            if (tourTimer) clearTimeout(tourTimer);
            if (activeHighlightedEl) {
                activeHighlightedEl.classList.remove('tour-highlight-target');
                activeHighlightedEl = null;
            }
            backdrop.style.display = 'none';
            tooltipCard.style.display = 'none';
        }

        function showStep(index) {

if (tourTimer) clearTimeout(tourTimer);
if (activeHighlightedEl) {
activeHighlightedEl.classList.remove('tour-highlight-target');
activeHighlightedEl = null;
}
// البحث عن الخطوة التالية التي يملك زرها وجوداً ظاهراً على الشاشة
let validIndex = index;
let targetEl = null;
while (validIndex < tourSteps.length) {
targetEl = findVisibleTarget(tourSteps[validIndex].selector);
if (targetEl) break;
validIndex++;
}
if (validIndex >= tourSteps.length || !targetEl) {
stopTour();
return;
}
currentStepIndex = validIndex;
const stepData = tourSteps[validIndex];
const fr = isFrenchActive();
// تمييز الزر الحالي بإطار متوهج
activeHighlightedEl = targetEl;
activeHighlightedEl.classList.add('tour-highlight-target');
// تحديث نصوص البطاقة حسب اللغة
tooltipCard.style.direction = fr ? 'ltr' : 'rtl';
tooltipCard.style.textAlign = fr ? 'left' : 'right';
stepCounter.textContent = (validIndex + 1) + ' / ' + tourSteps.length;
cancelBtn.textContent = fr ? '✕ Annuler' : '✕ إلغاء';
stepTitle.textContent = fr ? stepData.frTitle : stepData.arTitle;
stepDesc.textContent = fr ? stepData.frDesc : stepData.arDesc;
nextBtn.textContent = (validIndex === tourSteps.length - 1)
? (fr ? 'Terminer ✓' : 'إنهاء ✓')
: (fr ? 'Suivant ➔' : 'التالي ➔');
backdrop.style.display = 'block';
tooltipCard.style.display = 'block';
// حساب موقع البطاقة بجانب الزر المضيء دون أن تخرج عن حدود الشاشة
const rect = targetEl.getBoundingClientRect();
const cardWidth = 320;
const cardHeight = tooltipCard.offsetHeight || 170;
let topPos = rect.bottom + 12;
if (topPos + cardHeight > window.innerHeight - 10) {
topPos = Math.max(10, rect.top - cardHeight - 12);
}
let leftPos = rect.left + (rect.width / 2) - (cardWidth / 2);
leftPos = Math.max(12, Math.min(window.innerWidth - cardWidth - 12, leftPos));
tooltipCard.style.top = topPos + 'px';
tooltipCard.style.left = leftPos + 'px';
// تحريك شريط العد التنازلي
progressBar.style.transition = 'none';
progressBar.style.transform = 'scaleX(1)';
void progressBar.offsetWidth; // إجبار إعادة الرسم
progressBar.style.transition = 'transform ' + (STEP_DURATION_MS / 1000) + 's linear';
progressBar.style.transform = 'scaleX(0)';
// الانتقال التلقائي للزر التالي بعد انقضاء المدة
tourTimer = setTimeout(function() {
if (isTourRunning) {
showStep(currentStepIndex + 1);
}
}, STEP_DURATION_MS);
}
function updateHelpBtnTooltip() {
const fr = isFrenchActive();
helpBtn.title = fr ? "Comment ça marche (Visite guidée)" : "كيف يعمل (جولة تعريفية بالأزرار)";
}
updateHelpBtnTooltip();
helpBtn.addEventListener('click', function() {
isTourRunning = true;
showStep(0);
});
cancelBtn.addEventListener('click', stopTour);
backdrop.addEventListener('click', stopTour);
nextBtn.addEventListener('click', function() {
showStep(currentStepIndex + 1);
});
if (langBtn) {
langBtn.addEventListener('click', function() {
setTimeout(function() {
updateHelpBtnTooltip();
if (isTourRunning) showStep(currentStepIndex);
}, 50);
});
}
}, 500);
})();


// =========================================================
// قسم قابل للطي: البحث وتصدير تقرير Word (فصل المحور عن الاتجاه)
// =========================================================
(function initWordExportAccordion() {
    function isFr() {
        return (document.documentElement.dir === 'ltr' ||
                document.documentElement.lang === 'fr' ||
                (typeof currentLang !== 'undefined' && currentLang === 'fr'));
    }

    // دالة مساعدة لفصل اسم المسار إلى "محور" و "اتجاه"
    function splitAxeAndDirection(rawRouteName) {
        const translated = (typeof translateStationOrRouteName === 'function')
            ? translateStationOrRouteName(rawRouteName || '')
            : (rawRouteName || '');
        const parts = String(translated).split(' - ');
        if (parts.length >= 2) {
            return {
                axe: parts[0].trim(),
                dir: parts.slice(1).join(' - ').trim()
            };
        }
        return {
            axe: translated.trim(),
            dir: '-'
        };
    }

    const waitDrawer = setInterval(function() {
        const drawer = document.getElementById('control-drawer');
        if (!drawer || document.getElementById('word-export-accordion-wrapper')) return;
        clearInterval(waitDrawer);

        const wrapper = document.createElement('div');
        wrapper.id = 'word-export-accordion-wrapper';
        wrapper.style.cssText = 'margin-top: 8px; border-top: 1px solid #e2e8f0; padding-top: 8px;';

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.id = 'word-accordion-btn';
        toggleBtn.style.cssText = 'width: 100%; display: flex; align-items: center; justify-content: space-between; background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); color: #ffffff; border: none; border-radius: 8px; padding: 10px 12px; font-size: 13px; font-weight: bold; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.12);';

        const titleSpan = document.createElement('span');
        const arrowSpan = document.createElement('span');
        arrowSpan.textContent = '▼';
        arrowSpan.style.fontSize = '11px';

        toggleBtn.appendChild(titleSpan);
        toggleBtn.appendChild(arrowSpan);

        const panel = document.createElement('div');
        panel.id = 'word-accordion-panel';
        panel.style.cssText = 'display: none; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; margin-top: 6px; font-size: 12px;';

        // 1. صف المحور + الاتجاه (منفصلان للفلترة الدقيقة)
        const axeDirRow = document.createElement('div');
        axeDirRow.style.cssText = 'display:flex; gap:6px; margin-bottom:8px;';

        const axeBox = document.createElement('div');
        axeBox.style.flex = '1.3';
        const axeLabel = document.createElement('label');
        axeLabel.style.cssText = 'display:block; font-weight:bold; color:#1e293b; margin-bottom:3px;';
        const axeSelect = document.createElement('select');
        axeSelect.style.cssText = 'width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px; background:#fff;';
        axeBox.appendChild(axeLabel);
        axeBox.appendChild(axeSelect);

        const dirBox = document.createElement('div');
        dirBox.style.flex = '1';
        const dirLabel = document.createElement('label');
        dirLabel.style.cssText = 'display:block; font-weight:bold; color:#1e293b; margin-bottom:3px;';
        const dirSelect = document.createElement('select');
        dirSelect.style.cssText = 'width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px; background:#fff;';
        dirBox.appendChild(dirLabel);
        dirBox.appendChild(dirSelect);

        axeDirRow.appendChild(axeBox);
        axeDirRow.appendChild(dirBox);

        // 2. حقل البحث بالاسم
        const searchLabel = document.createElement('label');
        searchLabel.style.cssText = 'display:block; font-weight:bold; color:#1e293b; margin-bottom:3px;';
        const queryInput = document.createElement('input');
        queryInput.type = 'text';
        queryInput.style.cssText = 'width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px; box-sizing:border-box; margin-bottom:8px;';

        // 3. النطاق الكيلومتري (من - إلى)
        const rangeRow = document.createElement('div');
        rangeRow.style.cssText = 'display:flex; gap:6px; margin-bottom:8px;';

        const fromBox = document.createElement('div');
        fromBox.style.flex = '1';
        const fromLabel = document.createElement('label');
        fromLabel.style.cssText = 'display:block; font-weight:bold; color:#1e293b; margin-bottom:3px;';
        const fromInput = document.createElement('input');
        fromInput.type = 'text';
        fromInput.dir = 'ltr';
        fromInput.placeholder = '0+000';
        fromInput.style.cssText = 'width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px; text-align:center; box-sizing:border-box;';
        fromBox.appendChild(fromLabel);
        fromBox.appendChild(fromInput);

        const toBox = document.createElement('div');
        toBox.style.flex = '1';
        const toLabel = document.createElement('label');
        toLabel.style.cssText = 'display:block; font-weight:bold; color:#1e293b; margin-bottom:3px;';
        const toInput = document.createElement('input');
        toInput.type = 'text';
        toInput.dir = 'ltr';
        toInput.placeholder = '450+000';
        toInput.style.cssText = 'width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px; text-align:center; box-sizing:border-box;';
        toBox.appendChild(toLabel);
        toBox.appendChild(toInput);

        rangeRow.appendChild(fromBox);
        rangeRow.appendChild(toBox);

        const counterEl = document.createElement('div');
        counterEl.style.cssText = 'background:#e0f2fe; color:#0369a1; padding:5px 8px; border-radius:6px; text-align:center; font-weight:bold; margin-bottom:8px;';

        const btnRow = document.createElement('div');
        btnRow.style.cssText = 'display:flex; gap:6px;';
        const exportBtn = document.createElement('button');
        exportBtn.type = 'button';
        exportBtn.style.cssText = 'flex:3; background:#15803d; color:#fff; border:none; border-radius:6px; padding:8px; font-weight:bold; font-size:12.5px; cursor:pointer;';
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.style.cssText = 'flex:1; background:#64748b; color:#fff; border:none; border-radius:6px; padding:8px; font-weight:bold; font-size:12px; cursor:pointer;';
        btnRow.appendChild(exportBtn);
        btnRow.appendChild(resetBtn);

        panel.appendChild(axeDirRow);
        panel.appendChild(searchLabel);
        panel.appendChild(queryInput);
        panel.appendChild(rangeRow);
        panel.appendChild(counterEl);
        panel.appendChild(btnRow);

        wrapper.appendChild(toggleBtn);
        wrapper.appendChild(panel);
        drawer.appendChild(wrapper);

        // تعبئة قائمة المحاور الفريدة (بدون تكرار الاتجاه)
        function populateAxesAndDirections() {
            const fr = isFr();
            const prevAxe = axeSelect.value;
            const prevDir = dirSelect.value;

            const uniqueAxes = new Set();
            const uniqueDirs = new Set();

            if (typeof loadedLines !== 'undefined') {
                Object.keys(loadedLines).forEach(function(id) {
                    const info = loadedLines[id].info;
                    if (info && info.name) {
                        const split = splitAxeAndDirection(info.name);
                        if (split.axe) uniqueAxes.add(split.axe);
                        if (!prevAxe || prevAxe === 'ALL' || split.axe === prevAxe) {
                            if (split.dir && split.dir !== '-') uniqueDirs.add(split.dir);
                        }
                    }
                });
            }

            axeSelect.innerHTML = '';
            const allAxeOpt = document.createElement('option');
            allAxeOpt.value = 'ALL';
            allAxeOpt.textContent = fr ? '-- Tous les axes --' : '-- كل المحاور --';
            axeSelect.appendChild(allAxeOpt);

            uniqueAxes.forEach(function(ax) {
                const opt = document.createElement('option');
                opt.value = ax;
                opt.textContent = ax;
                axeSelect.appendChild(opt);
            });
            if (prevAxe && uniqueAxes.has(prevAxe)) axeSelect.value = prevAxe;

            dirSelect.innerHTML = '';
            const allDirOpt = document.createElement('option');
            allDirOpt.value = 'ALL';
            allDirOpt.textContent = fr ? '-- Tous les sens --' : '-- كل الاتجاهات --';
            dirSelect.appendChild(allDirOpt);

            uniqueDirs.forEach(function(d) {
                const opt = document.createElement('option');
                opt.value = d;
                opt.textContent = d;
                dirSelect.appendChild(opt);
            });
            if (prevDir && uniqueDirs.has(prevDir)) dirSelect.value = prevDir;
        }

        function getFilteredStations() {
            if (typeof savedStations === 'undefined' || !Array.isArray(savedStations)) return [];

            const selectedAxe = axeSelect.value;
            const selectedDir = dirSelect.value;
            const q = queryInput.value.trim().toLowerCase();
            const fromVal = fromInput.value.trim() ? parsePkInput(fromInput.value) : NaN;
            const toVal = toInput.value.trim() ? parsePkInput(toInput.value) : NaN;

            const minPK = (!isNaN(fromVal) && !isNaN(toVal)) ? Math.min(fromVal, toVal) : fromVal;

const maxPK = (!isNaN(fromVal) && !isNaN(toVal)) ? Math.max(fromVal, toVal) : toVal;
return savedStations.filter(function(st) {
const split = splitAxeAndDirection(st.routeName || '');
// 1. فلترة حسب المحور
if (selectedAxe && selectedAxe !== 'ALL' && split.axe !== selectedAxe) return false;
// 2. فلترة حسب الاتجاه
if (selectedDir && selectedDir !== 'ALL' && split.dir !== selectedDir) return false;
// 3. فلترة حسب النطاق الكيلومتري
const stPK = (typeof st.numericPK === 'number') ? st.numericPK : parseFloat(st.km);
if (!isNaN(minPK) && (isNaN(stPK) || stPK < minPK)) return false;
if (!isNaN(maxPK) && (isNaN(stPK) || stPK > maxPK)) return false;
// 4. فلترة حسب الاسم
if (q) {
const rawName = String(st.name || '').toLowerCase();
const arName = (typeof translateStationOrRouteName === 'function')
? String(translateStationOrRouteName(st.name) || '').toLowerCase()
: rawName;
if (!rawName.includes(q) && !arName.includes(q)) return false;
}
return true;
}).sort(function(a, b) {
const pkA = (typeof a.numericPK === 'number') ? a.numericPK : 0;
const pkB = (typeof b.numericPK === 'number') ? b.numericPK : 0;
return pkA - pkB;
});
}
function updateCounter() {
const list = getFilteredStations();
const fr = isFr();
counterEl.textContent = fr
? ('Résultats trouvés : ' + list.length + ' ouvrage(s)')
: ('عدد النتائج المطابقة: ' + list.length + ' محطة / منشأة');
}
function refreshTexts() {
const fr = isFr();
titleSpan.textContent = fr ? '📄 Rapport Word (Stations & Ouvrages)' : '📄 استخراج تقرير Word للمحطات والبدالات';
axeLabel.textContent = fr ? 'Axe :' : 'المحور:';
dirLabel.textContent = fr ? 'Direction / Sens :' : 'الاتجاه:';
searchLabel.textContent = fr ? 'Recherche (Nom, Échangeur, Péage...) :' : 'بحث بالاسم أو النوع (بدّال، محطة أداء، استراحة...):';
queryInput.placeholder = fr ? 'Ex: Échangeur, Péage, Settat...' : 'مثلاً: بدال، محطة الأداء، سطات...';
fromLabel.textContent = fr ? 'De (PK) :' : 'من (PK):';
toLabel.textContent = fr ? 'À (PK) :' : 'إلى (PK):';
exportBtn.textContent = fr ? '📥 Télécharger Word (.doc)' : '📥 تحميل ملف Word منظم';
resetBtn.textContent = fr ? '↺ Reset' : '↺ مسح';
populateAxesAndDirections();
updateCounter();
}
toggleBtn.addEventListener('click', function() {
const isHidden = (panel.style.display === 'none');
panel.style.display = isHidden ? 'block' : 'none';
arrowSpan.textContent = isHidden ? '▲' : '▼';
if (isHidden) refreshTexts();
});
axeSelect.addEventListener('change', function() {
populateAxesAndDirections();
updateCounter();
});
[dirSelect, queryInput, fromInput, toInput].forEach(function(el) {
el.addEventListener('input', updateCounter);
el.addEventListener('change', updateCounter);
});
resetBtn.addEventListener('click', function() {
axeSelect.value = 'ALL';
populateAxesAndDirections();
dirSelect.value = 'ALL';
queryInput.value = '';
fromInput.value = '';
toInput.value = '';
updateCounter();
});
exportBtn.addEventListener('click', function() {
const fr = isFr();
const results = getFilteredStations();
if (results.length === 0) {
alert(fr ? '⚠️ Aucun élément ne correspond à votre recherche.' : '⚠️ لا توجد أي محطة أو منشأة مطابقة لخيارات البحث الحالية.');
return;
}
const dirAttr = fr ? 'ltr' : 'rtl';
const alignText = fr ? 'left' : 'right';
const selectedAxeLabel = axeSelect.options[axeSelect.selectedIndex].textContent;
const selectedDirLabel = dirSelect.options[dirSelect.selectedIndex].textContent;
const rangeText = (fromInput.value || toInput.value)
? ('PK ' + (fromInput.value || '0+000') + ' ➔ PK ' + (toInput.value || 'Fin'))
: (fr ? 'Tout le tracé' : 'كامل المسار');
const todayStr = new Date().toLocaleDateString(fr ? 'fr-FR' : 'ar-MA');
const docTitle = fr
? 'Référentiel des Stations et Ouvrages Autoroutiers (PK-ADM)'
: 'تقرير المحطات والمنشآت على الطريق السيار (PK-ADM)';
const docContainer = document.createElement('div');
docContainer.setAttribute('dir', dirAttr);
docContainer.style.fontFamily = 'Tahoma, Arial, sans-serif';
const headerBox = document.createElement('div');
headerBox.style.cssText = 'border: 2px solid #004b87; background-color: #f0f7ff; padding: 14px; margin-bottom: 16px; text-align: ' + alignText + ';';
const h2 = document.createElement('h2');
h2.style.cssText = 'margin: 0 0 8px 0; color: #004b87; font-size: 18px;';
h2.textContent = docTitle;
headerBox.appendChild(h2);
const metaLines = [
(fr ? 'Axe : ' : 'المحور: ') + selectedAxeLabel + '   |   ' + (fr ? 'Direction : ' : 'الاتجاه: ') + selectedDirLabel,
(fr ? 'Section (PK) : ' : 'النطاق الكيلومتري: ') + rangeText,
(fr ? 'Date : ' : 'تاريخ الاستخراج: ') + todayStr + '   |   ' + (fr ? 'Total : ' : 'العدد الإجمالي: ') + results.length
];
metaLines.forEach(function(lineText) {
const p = document.createElement('p');
p.style.cssText = 'margin: 3px 0; font-size: 13px; color: #1e293b; font-weight: bold;';
p.textContent = lineText;
headerBox.appendChild(p);
});
docContainer.appendChild(headerBox);
// بناء الجدول بـ 5 أعمدة (فصل المحور عن الاتجاه)
const table = document.createElement('table');
table.setAttribute('border', '1');
table.setAttribute('cellspacing', '0');
table.setAttribute('cellpadding', '8');
table.style.cssText = 'width: 100%; border-collapse: collapse; font-size: 13px; direction: ' + dirAttr + ';';
const thead = table.createTHead();
const headRow = thead.insertRow();
const headers = fr
? ['#', 'Nom de la station / ouvrage', 'Axe', 'Direction', 'Point Kilométrique']
: ['#', 'اسم المحطة / المنشأة', 'المحور', 'الاتجاه', 'النقطة الكيلومترية'];
const widths = ['7%', '40%', '17%', '16%', '20%'];
headers.forEach(function(hText, i) {
const th = document.createElement('th');
th.style.cssText = 'background-color: #004b87; color: #ffffff; border: 1px solid #003366; padding: 10px; font-weight: bold; text-align: center; width: ' + widths[i] + ';';
th.textContent = hText;
headRow.appendChild(th);
});
const tbody = table.createTBody();
results.forEach(function(st, idx) {
const row = tbody.insertRow();
const bg = (idx % 2 === 0) ? '#ffffff' : '#f1f5f9';
const stName = (typeof translateStationOrRouteName === 'function')
? translateStationOrRouteName(st.name)
: st.name;
const split = splitAxeAndDirection(st.routeName || '');
const pkText = st.formattedPK || ('PK ' + st.km);
const cellsData = [
{ text: String(idx + 1), align: 'center', bold: true, dir: 'ltr' },
{ text: stName, align: alignText, bold: true, dir: dirAttr },
{ text: split.axe, align: 'center', bold: true, dir: dirAttr },
{ text: split.dir, align: 'center', bold: false, dir: dirAttr },
{ text: pkText, align: 'center', bold: true, dir: 'ltr' }
];
cellsData.forEach(function(c) {
const td = row.insertCell();
td.setAttribute('dir', c.dir);
td.style.cssText = 'background-color: ' + bg + '; border: 1px solid #64748b; padding: 8px; text-align: ' + c.align + ';' + (c.bold ? ' font-weight: bold;' : '');
td.textContent = c.text;
});
});
docContainer.appendChild(table);
const fullHtml = '' + docTitle + '' + docContainer.innerHTML + '';
const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword;charset=utf-8' });
const link = document.createElement('a');
link.href = URL.createObjectURL(blob);
link.download = (fr ? 'Rapport_PK_ADM_' : 'تقرير_المحطات_PK_ADM_') + new Date().toISOString().slice(0, 10) + '.doc';
link.click();
});
refreshTexts();
const langBtn = document.getElementById('lang-btn');
if (langBtn) {
langBtn.addEventListener('click', function() {
setTimeout(refreshTexts, 60);
});
}
}, 500);
})();



// =========================================================
// زر إعادة ضبط العرض الأول (الزوم والموقع الافتتاحي للخريطة)
// =========================================================
(function initResetInitialZoomControl() {
    const waitMap = setInterval(function() {
        if (typeof map === 'undefined' || !map || typeof L === 'undefined') return;
        clearInterval(waitMap);

        // التقاط الموقع ومستوى الزوم الأول لحظة فتح التطبيق
        const initialCenter = map.getCenter();
        const initialZoom = map.getZoom();

        // تحديد نفس زاوية أزرار (+ / -) وتبديل الخريطة
        const zoomCorner = document.querySelector('.leaflet-control-zoom')?.parentElement;
        let position = 'topleft';
        if (zoomCorner) {
            if (zoomCorner.classList.contains('leaflet-top') && zoomCorner.classList.contains('leaflet-right')) {
                position = 'topright';
            } else if (zoomCorner.classList.contains('leaflet-bottom') && zoomCorner.classList.contains('leaflet-left')) {
                position = 'bottomleft';
            } else if (zoomCorner.classList.contains('leaflet-bottom') && zoomCorner.classList.contains('leaflet-right')) {
                position = 'bottomright';
            }
        }

        const ResetZoomControl = L.Control.extend({
            options: { position: position },
            onAdd: function() {
                // استخدام نفس كلاسات Leaflet القياسية لتطابق حجم وألوان (+ / -) 100%
                const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
                const btn = L.DomUtil.create('a', '', container);
                btn.href = '#';
                btn.role = 'button';
                btn.id = 'btn-reset-initial-zoom';

                const isFr = (document.documentElement.dir === 'ltr' ||
                              document.documentElement.lang === 'fr' ||
                              (typeof currentLang !== 'undefined' && currentLang === 'fr'));
                const label = isFr ? 'Réinitialiser le zoom initial' : 'إرجاع الزوم الأول';
                btn.title = label;
                btn.setAttribute('aria-label', label);

                // أيقونة متناسقة بنفس مقاس (+ / -)
                btn.style.cssText = 'display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; font-size: 16px; font-weight: bold; color: #000000; background-color: #ffffff; text-decoration: none; cursor: pointer;';
                btn.innerHTML = '⌂';

                L.DomEvent.disableClickPropagation(container);
                L.DomEvent.on(btn, 'click', function(e) {
                    L.DomEvent.preventDefault(e);
                    map.setView(initialCenter, initialZoom, { animate: true });
                });

                return container;
            }
        });

        map.addControl(new ResetZoomControl());
    }, 300);
})();