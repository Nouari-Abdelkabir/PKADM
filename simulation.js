// =========================================================
// وحدة محاكاة سير السيارة بين المحطتين (simulation.js)
// تقرأ إحداثيات المحطات مباشرة من علامات الخريطة الحقيقية أولاً
// وتلتصق بالمحاور الرئيسية للطريق السيار (>15 كم)
// =========================================================
(function initPureTrackGraphSimulation() {
    let simTimer = null;
    let isSimRunning = false;
    let simCarMarker = null;
    let simRouteLine = null;

    // 1. إحداثيات محطات الأداء والبدالات (مع تصحيح مراكش تاركة)
    const STATION_COORDS = {
        "CASABLANCA": [33.6062, -7.5015],
        "MOHAMMADIA CENTRE": [33.6795, -7.3768],
        "MOHAMMADIA EST": [33.6998, -7.3385],
        "BOUZNIKA": [33.7885, -7.1475],
        "SKHIRATE": [33.8512, -7.0245],
        "AIN ATTIG": [33.9065, -6.9312],
        "RABAT": [33.9562, -6.8665],
        "TAMESNA": [33.8415, -6.9240],
        "EL MENZEH": [33.8842, -6.8515],
        "OUMAZZA": [33.9185, -6.7910],
        "SALA AL JADIDA": [33.9845, -6.7315],
        "SIDI BOUKNADEL": [34.1285, -6.7215],
        "KENITRA": [34.2285, -6.5912],
        "KENITRA NORD": [34.3055, -6.5318],
        "SIDI ALLAL TAZI": [34.5215, -6.3145],
        "MOULAY BOUSSELHAM": [34.8685, -6.2385],
        "LARACHE": [35.1682, -6.1215],
        "LIXUS": [35.2085, -6.0912],
        "SIDI LYAMANI": [35.3885, -6.0085],
        "ASSILAH": [35.4655, -6.0145],
        "TANGER OUEST": [35.7215, -5.8812],
        "AIN DALIA": [35.6785, -5.7715],
        "TANGER EST": [35.7385, -5.6915],
        "MALLOUSSA": [35.7412, -5.6215],
        "MALLOUSA": [35.7412, -5.6215],
        "MALOUSSA": [35.7412, -5.6215],
        "PORT TANGER MED": [35.8785, -5.5085],
        "TANGER MED": [35.8785, -5.5085],
        "TETOUAN": [35.5865, -5.3385],
        "M'DIQ": [35.6845, -5.3345],
        "SMIR": [35.7475, -5.3495],
        "FNIDEQ": [35.8415, -5.3635],
        "SIDI ALLAL EL BAHRAOUI": [34.0515, -6.5385],
        "TIFLET": [33.8955, -6.3115],
        "KHEMISSET": [33.8315, -6.0645],
        "MEKNES OUEST": [33.8855, -5.5915],
        "MEKNES EST": [33.8985, -5.4915],
        "AIN TAOUJDATE": [33.9455, -5.2115],
        "FES": [34.0055, -5.0315],
        "FES CENTRE": [34.0155, -4.9815],
        "FES EST": [34.0385, -4.9215],
        "RAS TABOUDA": [33.9885, -4.6415],
        "TAHLA": [34.0485, -4.4215],
        "OUED AMLIL": [34.1985, -4.2815],
        "TAZA OUEST": [34.2285, -4.0415],
        "TAZA EST": [34.2455, -3.9715],
        "MSOUN": [34.2615, -3.7215],
        "GUERCIF": [34.2385, -3.3515],
        "TAOURIRT OUEST": [34.4085, -2.9215],
        "TAOURIRT EST": [34.4185, -2.8615],
        "EL AIOUN SIDI MELLOUK": [34.5885, -2.5015],
        "OUJDA": [34.6785, -1.9515],
        "MOHAMMADIA OUEST": [33.6615, -7.4215],
        "CASABLANCA OUEST": [33.5415, -7.6685],
        "CASABLANCA CENTRE": [33.5385, -7.6185],
        "CASABLANCA PORT": [33.5485, -7.5885],
        "CASABLANCA EST": [33.5585, -7.5485],
        "TIT MELLIL": [33.5485, -7.4855],
        "AEROPORT MOHAMMED V": [33.3755, -7.5785],
        "NOUACEUR": [33.3715, -7.5725],
        "BERRECHID NORD": [33.2885, -7.5745],
        "BERRECHID SUD": [33.2485, -7.5815],
        "SETTAT NORD": [33.0385, -7.6115],
        "SETTAT CENTRE": [32.9985, -7.6215],
        "MACHRAA BEN ABBOU": [32.6485, -7.7915],
        "SKHOUR REHAMNA": [32.4885, -7.9115],
        "BEN GUERIR": [32.2385, -7.9515],
        "MARRAKECH PALMERAIE": [31.777102,-7.982865],
        "MARRAKECH TAMENSOURTE": [ 31.782867, -8.134638],
        "MARRAKECH TARGA": [31.693387,-8.267553],
        "LOUDAYA": [31.604571, -8.392958],
        "CHICHAOUA": [31.5485, -8.7615],
        "IMINTANOUT": [31.1785, -8.8415],
         "NOUACEUR": [33.3715, -7.5725],
        "DERROUA": [33.3842, -7.5325],
        "PORT TANGER MED": [35.8755, -5.5025],
        "TANGER MED": [35.8755, -5.5025],
        "KSAR SGHIR": [35.8455, -5.5585],
        "ARGANA": [30.7885, -9.1215],
        "AMSKROUD": [30.498258, -9.335973],
        "ECHANGEUR AMSKROUD": [30.5185, -9.3415],
        "AGADIR": [30.4173, -9.3989],
        "BEN AHMED": [33.0685, -7.2415],
        "KHOURIBGA": [32.8985, -6.9115],
        "OUED ZEM OUEST": [32.8685, -6.6015],
        "OUED ZEM EST": [32.8585, -6.5415],
        "BEJAAD": [32.7785, -6.3915],
        "KASBA TADLA": [32.5985, -6.2615],
        "BENI MELLAL": [32.3585, -6.3615],
        "HAD SOUALEM": [33.4185, -7.8415],
        "LBIR JDID": [33.3685, -8.0015],
        "CHTOUKA": [33.3085, -8.1415],
        "AZEMMOUR": [33.2785, -8.3315],
        "EL JADIDA EST": [33.2285, -8.4615],
        "EL JADIDA SUD": [33.1985, -8.5115],
        "JORF LASFAR": [33.1185, -8.5915],
        "SIDI SMAIL": [32.8285, -8.5115],
        "LOUALIDIA": [32.7385, -8.9815],
        "SAFI NORD": [32.3485, -9.2115],
        "SAFI": [32.2885, -9.2215]
    };

        const labels = {
        ar: {
            simBtn: "🚗 محاكاة المسار",
            stopBtn: "⏹️ إيقاف",
            sameMsg: "⚠️ محطة الانطلاق والوصول متطابقتان.",
            building: "⏳ جاري ربط المسارات والبدالات...",
            runningHwy: "🚗 جاري السير على المسار...",
            noPath: "⚠️ لا يوجد اتصال بين مسارات المحطتين.",
            arrived: "✅ وصلت السيارة إلى محطة الوصول!"
        },
        fr: {
            simBtn: "🚗 Simulation",
            stopBtn: "⏹️ Arrêter",
            sameMsg: "⚠️ Départ et arrivée identiques.",
            building: "⏳ Connexion des tracés et échangeurs...",
            runningHwy: "🚗 En route sur le tracé...",
            noPath: "⚠️ Aucune connexion trouvée entre ces tracés.",
            arrived: "✅ Arrivé à destination !"
        }
    };


    function getLang() {
        if (document.documentElement.dir === 'ltr' || document.documentElement.lang === 'fr') return 'fr';
        if (typeof window.currentLang !== 'undefined' && window.currentLang === 'fr') return 'fr';
        return 'ar';
    }

    // قراءة إحداثيات المحطة من علامات الخريطة الحقيقية أو القائمة الاحتياطية
       // قراءة إحداثيات المحطة من علامات الخريطة الحقيقية (مع التمييز بين محطة الأداء والبدّال)
    function scanMapMarkersForStations() {
        const liveCoords = {};
        if (typeof map === 'undefined' || !map || typeof map.eachLayer !== 'function') return liveCoords;

        const fromSelect = document.getElementById('tarif-from-select');
        const optionList = Array.of();
        if (fromSelect && fromSelect.options) {
            for (let i = 0; i < fromSelect.options.length; i++) {
                optionList.push({
                    val: String(fromSelect.options[i].value || '').trim().toUpperCase(),
                    txt: String(fromSelect.options[i].textContent || '').trim().toUpperCase()
                });
            }
        }

        map.eachLayer(function(layer) {
            if (layer && typeof layer.getLatLng === 'function' && !(layer instanceof window.L.Polyline)) {
                const ll = layer.getLatLng();
                if (!ll || !ll.lat || !ll.lng) return;

                let infoText = '';
                if (layer.getPopup && layer.getPopup()) infoText += ' ' + String(layer.getPopup().getContent() || '');
                if (layer.getTooltip && layer.getTooltip()) infoText += ' ' + String(layer.getTooltip().getContent() || '');
                if (layer.options && layer.options.title) infoText += ' ' + String(layer.options.title);

                const cleanText = infoText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase();
                if (!cleanText) return;

                // التحقق هل العلامة على الخريطة هي "بدّال" أم "محطة أداء"
                const isMarkerInterchange = cleanText.includes('بدّال') || cleanText.includes('بدال') || cleanText.includes('ECHANGEUR') || cleanText.includes('BIFURCATION');
                const isMarkerTollPlaza = cleanText.includes('محطة الأداء') || cleanText.includes('محطة الاداء') || cleanText.includes('GARE') || cleanText.includes('PEAGE') || cleanText.includes('PÉAGE');

                optionList.forEach(function(opt) {
                    const isOptInterchange = opt.val.includes('ECHANGEUR') || opt.txt.includes('بدّال') || opt.txt.includes('بدال');

                    // منع خلط محطة الأداء مع البدّال الذي يحمل نفس الاسم (مثل أمسكرود vs بدّال أمسكرود)
                    if (isMarkerInterchange && !isOptInterchange) return;
                    if (!isMarkerInterchange && isOptInterchange) return;

                    const matched = (opt.val && cleanText.includes(opt.val)) || (opt.txt && opt.txt.length > 2 && cleanText.includes(opt.txt));
                    if (matched) {
                        // الأولوية دائماً لعلامة محطة الأداء الصريحة
                        if (!liveCoords[opt.val] || isMarkerTollPlaza) {
                            liveCoords[opt.val] = ll;
                        }
                    }
                });
            }
        });
        return liveCoords;
    }


    function getStationLatLng(rawKey, liveMapCoords) {
        const clean = String(rawKey || '').trim().toUpperCase();
        if (liveMapCoords && liveMapCoords.hasOwnProperty(clean)) return liveMapCoords[clean];
        if (STATION_COORDS.hasOwnProperty(clean)) {
            const p = STATION_COORDS[clean];
            return window.L.latLng(p.at(0), p.at(1));
        }
        const foundKey = Object.keys(STATION_COORDS).find(k => clean.includes(k) || k.includes(clean));
        if (foundKey) {
            const p = STATION_COORDS[foundKey];
            return window.L.latLng(p.at(0), p.at(1));
        }
        return null;
    }

    // حساب المسافة السريعة بالمتر بين نقطتين
    function fastDistMeters(lat1, lng1, lat2, lng2) {
        const R = 6371000;
        const dLat = (lat2 - lat1) * 0.0174532925;
        const dLng = (lng2 - lng1) * 0.0174532925 * Math.cos((lat1 + lat2) * 0.5 * 0.0174532925);
        return R * Math.sqrt(dLat * dLat + dLng * dLng);
    }

    // =========================================================================
    // 2. بناء شبكة الطرق الكاملة (Graph) من جميع المسارات والبدالات في loadedLines
    // =========================================================================
    let cachedGraph = null;
    let cachedRouteCount = 0;

    function getOrBuildTrackGraph() {
        if (typeof loadedLines === 'undefined') return null;
        const keys = Object.keys(loadedLines);
        if (cachedGraph && cachedRouteCount === keys.length) return cachedGraph;

        const nodes = Array.of(); // { id, lat, lng, routeId, adj: [{ to, cost }] }
        const grid = new Map();
        const CELL_SIZE = 0.005; // ~500 متر لكل خلية لتسريع الربط
        const MERGE_DIST_M = 80; // دمج النقاط المتطابقة في نفس العقدة (80 متر)
        const LINK_DIST_M = 450; // ربط نهاية بدال ببداية مسار آخر ضمن 450 متر

        function getCellKey(lat, lng) {
            return Math.floor(lat / CELL_SIZE) + ':' + Math.floor(lng / CELL_SIZE);
        }

        function addOrGetNode(lat, lng, routeId) {
            const gx = Math.floor(lat / CELL_SIZE);
            const gy = Math.floor(lng / CELL_SIZE);

            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    const bucket = grid.get((gx + dx) + ':' + (gy + dy));
                    if (!bucket) continue;

for (let i = 0; i < bucket.length; i++) {
const n = bucket.at(i);
if (fastDistMeters(lat, lng, n.lat, n.lng) <= MERGE_DIST_M) {
return n;
}
}
}
}
const newNode = { id: nodes.length, lat: lat, lng: lng, routeId: routeId, adj: Array.of() };
nodes.push(newNode);
const ck = getCellKey(lat, lng);
if (!grid.has(ck)) grid.set(ck, Array.of());
grid.get(ck).push(newNode);
return newNode;
}
function connectDirected(nA, nB, cost) {
if (nA.id === nB.id) return;
for (let i = 0; i < nA.adj.length; i++) {
if (nA.adj.at(i).to === nB.id) {
if (cost < nA.adj.at(i).cost) nA.adj.at(i).cost = cost;
return;
}
}
nA.adj.push({ to: nB.id, cost: cost });
}
// أ. استخراج جميع إحداثيات كل خط في loadedLines (بما فيها البدالات الصغيرة والكبيرة)
keys.forEach(function(routeId) {
const rObj = loadedLines[routeId];
if (!rObj || !rObj.line || !rObj.line.geometry) return;
const geom = rObj.line.geometry;
const coordArrays = geom.type === 'MultiLineString' ? geom.coordinates : Array.of(geom.coordinates);
coordArrays.forEach(function(coords) {
if (!coords || coords.length < 2) return;
let prevNode = null;
for (let i = 0; i < coords.length; i++) {
const c = coords.at(i);
const lng = c.at(0);
const lat = c.at(1);
const currNode = addOrGetNode(lat, lng, routeId);
if (prevNode && prevNode.id !== currNode.id) {
const dist = fastDistMeters(prevNode.lat, prevNode.lng, currNode.lat, currNode.lng);
// اتجاه السير الأساسي للمسار (1x) والاتجاه المعاكس بتكلفة أعلى قليلاً فقط عند الضرورة للربط
connectDirected(prevNode, currNode, dist);
connectDirected(currNode, prevNode, dist * 1.35);
}
prevNode = currNode;
}
});
});
// ب. ربط العقد القريبة جداً بين البدالات والمحاور الرئيسية (Interchange Connectors)
for (let i = 0; i < nodes.length; i++) {
const nA = nodes.at(i);
const gx = Math.floor(nA.lat / CELL_SIZE);
const gy = Math.floor(nA.lng / CELL_SIZE);
for (let dx = -1; dx <= 1; dx++) {
for (let dy = -1; dy <= 1; dy++) {
const bucket = grid.get((gx + dx) + ':' + (gy + dy));
if (!bucket) continue;
for (let j = 0; j < bucket.length; j++) {
const nB = bucket.at(j);
if (nA.id >= nB.id) continue;
const d = fastDistMeters(nA.lat, nA.lng, nB.lat, nB.lng);
if (d <= LINK_DIST_M) {
connectDirected(nA, nB, d * 1.1);
connectDirected(nB, nA, d * 1.1);
}
}
}
}
}
cachedGraph = nodes;
cachedRouteCount = keys.length;
return nodes;
}
// إيجاد أقرب عقدة على المسارات الفعلية لأي محطة
function findNearestTrackNode(nodes, targetLatLng) {
let bestNode = null;
let minDist = Infinity;
for (let i = 0; i < nodes.length; i++) {
const n = nodes.at(i);
const d = fastDistMeters(targetLatLng.lat, targetLatLng.lng, n.lat, n.lng);
if (d < minDist) {
minDist = d;
bestNode = n;
}
}
return bestNode;
}
// خوارزمية Dijkstra لإيجاد المسار المتصل 100% فوق خطوط الخريطة والبدالات فقط
function findPathOnTracksOnly(startKey, endKey) {
const nodes = getOrBuildTrackGraph();
if (!nodes || nodes.length === 0) return null;
const liveCoords = scanMapMarkersForStations();
const startLL = getStationLatLng(startKey, liveCoords);
const endLL = getStationLatLng(endKey, liveCoords);
if (!startLL || !endLL) return null;
const startNode = findNearestTrackNode(nodes, startLL);
const endNode = findNearestTrackNode(nodes, endLL);
if (!startNode || !endNode) return null;
const nCount = nodes.length;
const dist = new Float64Array(nCount);
const prev = new Int32Array(nCount);
const visited = new Uint8Array(nCount);
for (let i = 0; i < nCount; i++) {
dist[i] = Infinity;
prev[i] = -1;
}
dist[startNode.id] = 0;
// طابور أولوية بسيط وسريع
const pq = Array.of({ id: startNode.id, d: 0 });
while (pq.length > 0) {
pq.sort((a, b) => a.d - b.d);
const curr = pq.shift();
const u = curr.id;
if (visited[u]) continue;
visited[u] = 1;
if (u === endNode.id) break;
const neighbors = nodes.at(u).adj;
for (let i = 0; i < neighbors.length; i++) {
const edge = neighbors.at(i);
const v = edge.to;
if (visited[v]) continue;
const alt = dist[u] + edge.cost;
if (alt < dist[v]) {
dist[v] = alt;
prev[v] = u;
pq.push({ id: v, d: alt });
}
}
}
if (prev[endNode.id] === -1 && startNode.id !== endNode.id) {
return null;
}
// استرجاع سلسلة العقد فوق المسارات فقط (بدون أي نقطة خارج المسارات!)
const rawNodes = Array.of();
let currId = endNode.id;
while (currId !== -1) {
rawNodes.push(nodes.at(currId));
currId = prev[currId];
}
rawNodes.reverse();
// إعادة توزيع النقاط بالتساوي على طول المسار الفعلي ليكون السير سلساً في 12 ثانية
if (rawNodes.length < 2) return null;
const trackLineCoords = rawNodes.map(n => Array.of(n.lng, n.lat));
const trackGeo = turf.lineString(trackLineCoords);
const totalKm = turf.length(trackGeo, { units: 'kilometers' });
const STEP_COUNT = 110;
const smoothSteps = Array.of();
for (let i = 0; i <= STEP_COUNT; i++) {
const d = (totalKm * i) / STEP_COUNT;
const pt = turf.along(trackGeo, d, { units: 'kilometers' });
const lat = pt.geometry.coordinates.at(1);
const lng = pt.geometry.coordinates.at(0);
// إيجاد أقرب عقدة لمعرفة routeId الحالي
const nearN = findNearestTrackNode(rawNodes, { lat: lat, lng: lng });
smoothSteps.push({
latlng: window.L.latLng(lat, lng),
routeId: nearN ? nearN.routeId : null
});
}
return smoothSteps;
}
// 3. واجهة المستخدم (زر Simulation بجانب احسب التسعيرة)
const waitCalcBtn = setInterval(function() {
const calcBtn = document.getElementById('tarif-calc-btn');
const fromSelect = document.getElementById('tarif-from-select');
const toSelect = document.getElementById('tarif-to-select');
if (!calcBtn || !fromSelect || !toSelect || document.getElementById('tarif-sim-btn')) return;
clearInterval(waitCalcBtn);
const TXT = labels[getLang()];
const btnRow = document.createElement('div');
btnRow.style.cssText = 'display:flex; gap:6px; width:100%; margin-top:4px;';
calcBtn.parentNode.insertBefore(btnRow, calcBtn);
calcBtn.style.flex = '1';
calcBtn.style.width = 'auto';
btnRow.appendChild(calcBtn);
const simBtn = document.createElement('button');
simBtn.id = 'tarif-sim-btn';
simBtn.type = 'button';
simBtn.style.cssText = 'flex:1; background:linear-gradient(135deg, #004b87 0%, #0066b2 100%); color:#ffffff; border:none; border-radius:6px; padding:8px; font-weight:bold; font-size:13px; cursor:pointer; box-shadow:0 2px 4px rgba(0,75,135,0.25);';
simBtn.textContent = TXT.simBtn;
btnRow.appendChild(simBtn);
const simStatus = document.createElement('div');
simStatus.id = 'tarif-sim-status';
simStatus.style.cssText = 'display:none; margin-top:6px; background:#f0f9ff; border:1px solid #bae6fd; border-radius:6px; padding:5px; font-size:11px; color:#0369a1; text-align:center; font-weight:bold;';
btnRow.parentNode.insertBefore(simStatus, btnRow.nextSibling);
let currentStatusKey = null; // <-- ضعه هنا مباشرة
function stopSimulation(keepMsg) {
isSimRunning = false;
if (simTimer) {
clearInterval(simTimer);
simTimer = null;
}
if (simCarMarker && typeof map !== 'undefined') {
map.removeLayer(simCarMarker);
simCarMarker = null;
}
if (simRouteLine && typeof map !== 'undefined') {
map.removeLayer(simRouteLine);
simRouteLine = null;
}
const T = labels[getLang()];
simBtn.textContent = T.simBtn;
simBtn.style.background = 'linear-gradient(135deg, #004b87 0%, #0066b2 100%)';
   if (!keepMsg) { simStatus.style.display = 'none'; currentStatusKey = null; }
}
function startSimulation() {
stopSimulation(false);
const T = labels[getLang()];
const fromSt = fromSelect.value;
const toSt = toSelect.value;
simStatus.style.display = 'block';
if (fromSt === toSt) {
    currentStatusKey = 'sameMsg';
simStatus.textContent = T.sameMsg;
return;
}
currentStatusKey = 'building';
simStatus.textContent = T.building;
setTimeout(function() {
const steps = findPathOnTracksOnly(fromSt, toSt);
if (!steps || steps.length < 2) {
    currentStatusKey = 'noPath';
simStatus.textContent = T.noPath;
return;
}
isSimRunning = true;
simBtn.textContent = T.stopBtn;
simBtn.style.background = '#dc2626';
const allLatLngs = steps.map(s => s.latlng);
simRouteLine = window.L.polyline(allLatLngs, { color: '#dd8f36', weight: 5, opacity: 0.9, dashArray: '10, 8' }).addTo(map);
                map.fitBounds(simRouteLine.getBounds(), { padding: Array.of(35, 35), animate: false });

                const carIcon = window.L.divIcon({
                    className: 'sim-vehicle-marker',
                    html: '<div style="width:44px; height:44px; background:#dd8f36; border:3px solid #ffffff; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:26px; box-shadow:0 4px 10px rgba(0,0,0,0.5);">🚗</div>',
                    iconSize: Array.of(44, 44),
                    iconAnchor: Array.of(22, 22)
                });

                let idx = 0;

const stepDelayMs = Math.max(55, Math.floor(12000 / steps.length));
simTimer = setInterval(function() {
if (idx >= steps.length) {
    currentStatusKey = 'arrived';
simStatus.textContent = T.arrived;
stopSimulation(true);
return;
}
const curr = steps.at(idx);
if (!simCarMarker) {
simCarMarker = window.L.marker(curr.latlng, { icon: carIcon, zIndexOffset: 3000 }).addTo(map);
} else {
simCarMarker.setLatLng(curr.latlng);
}
map.panTo(curr.latlng, { animate: false });
simStatus.textContent = T.runningHwy;
currentStatusKey = 'runningHwy';
if (curr.routeId && typeof inspectRoutePoint === 'function') {
inspectRoutePoint({ latlng: curr.latlng }, curr.routeId);
}
idx++;
}, stepDelayMs);
}, 30);
}
simBtn.addEventListener('click', function() {
if (isSimRunning) stopSimulation(false);
else startSimulation();
});
        function refreshSimLanguage() {
            const T = labels[getLang()];
            simBtn.textContent = isSimRunning ? T.stopBtn : T.simBtn;
            if (simStatus.style.display !== 'none' && currentStatusKey && T[currentStatusKey]) {
                simStatus.textContent = T[currentStatusKey];
            }
        }

        const langBtn = document.getElementById('lang-btn');
        if (langBtn) {
            langBtn.addEventListener('click', function() {
                setTimeout(refreshSimLanguage, 60);
            });
        }

        new MutationObserver(refreshSimLanguage).observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['dir', 'lang']
        });
    }, 400);
})();
