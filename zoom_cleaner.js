// =========================================================
// وحدة التحكم المتدرج في ظهور المحطات والبدالات حسب الزوم (zoom_cleaner.js)
// نسخة محسّنة خالية من حسابات DOM الثقيلة (Zero-Reflow)
// =========================================================
(function initZoomCleanerModule() {
    const ZOOM_SHOW_PEAGE = 6;
    const ZOOM_SHOW_FUEL = 11;
    const ZOOM_SHOW_ECHANGEURS = 13;

    const MAIN_STARTS = [
        { lat: 33.96, lon: -6.86 },  // A1 الرباط
        { lat: 33.58, lon: -7.53 },  // A3 الدار البيضاء
        { lat: 33.55, lon: -7.48 },  // A31 تيط مليل
        { lat: 33.26, lon: -7.58 },  // A4 برشيد
        { lat: 35.588, lon: -5.335 } // تطوان
    ];

    let cachedMainHighwayStarts = null;
    let zoomDebounceTimer = null;

    const waitMap = setInterval(function() {
        if (typeof map === 'undefined' || !map) return;
        clearInterval(waitMap);

        const style = document.createElement('style');
        style.textContent = [
            ".map-far-zoom .pk-label:not(.pk-150) { display: none !important; }",
            ".map-far-zoom .pk-label.pk-150 { display: inline-block !important; font-size: 9.5px !important; padding: 1px 5px !important; }",
            ".map-mid-zoom .pk-label { font-size: 9px !important; padding: 1px 4px !important; }",
            ".hide-st-peage .st-type-peage { display: none !important; }",
            ".hide-st-fuel .st-type-fuel { display: none !important; }",
            ".hide-st-ech .st-type-ech { display: none !important; }",
            ".pk-zero-hidden { display: none !important; }"
        ].join("\n");
        document.head.appendChild(style);

        function getMainHighwayStartsOnce() {
            if (cachedMainHighwayStarts) return cachedMainHighwayStarts;
            if (typeof loadedLines === 'undefined' || typeof turf === 'undefined') return [];
            const starts = [];
            Object.values(loadedLines).forEach(function(rObj) {
                if (!rObj || !rObj.info || !rObj.info.hasReverse) return;
                if ((rObj.info.startPK || 0) !== 0) return;
                const len = turf.length(rObj.line, { units: 'kilometers' });
                if (len > 10) {
                    const c = rObj.line.geometry.coordinates[0];
                    if (c) starts.push({ lat: c[1], lon: c[0] });
                }
            });
            if (starts.length > 0) cachedMainHighwayStarts = starts;
            return starts;
        }

        function getStationCategoryByObj(st) {
            const logo = String(st.logo || '').toLowerCase();
            const name = String(st.name || '').toLowerCase();
            if (logo.includes('peage') || name.includes('péage') || name.includes('peage')) return 'st-type-peage';
            if (logo.includes('echangeur') || logo.includes('bifurcation') || logo.includes('bretelle') ||
                name.includes('echangeur') || name.includes('échangeur') || name.includes('bifurcation') || name.includes('bretelle')) {
                return 'st-type-ech';
            }
            return 'st-type-fuel';
        }

        function tagStationElements() {
            if (typeof stationsLayer === 'undefined' || typeof savedStations === 'undefined') return;

            stationsLayer.eachLayer(function(layer) {
                const el = layer.getElement ? layer.getElement() : null;
                if (!el || el.dataset.stTagged === '1') return;

                let stClass = '';
                const img = el.querySelector('img');
                const src = img ? String(img.getAttribute('src') || '').toLowerCase() : '';

                if (src.length > 0) {
                    if (src.includes('peage')) stClass = 'st-type-peage';
                    else if (src.includes('echangeur') || src.includes('bifurcation') || src.includes('bretelle') || src.includes('sortie') || src.includes('entree')) stClass = 'st-type-ech';
                    else stClass = 'st-type-fuel';
                } else if (layer.getLatLng) {
                    const ll = layer.getLatLng();
                    const match = savedStations.find(s => Math.abs(s.lat - ll.lat) < 0.0002 && Math.abs(s.lon - ll.lng) < 0.0002);
                    if (match) stClass = getStationCategoryByObj(match);
                } else if (layer.getLatLngs) {
                    const pts = layer.getLatLngs();
                    if (pts && pts.length > 0) {
                        const firstPt = Array.isArray(pts[0]) ? pts[0][0] : pts[0];
                        if (firstPt) {
                            const match = savedStations.find(s => Math.abs(s.lat - firstPt.lat) < 0.0002 && Math.abs(s.lon - firstPt.lng) < 0.0002);
                            if (match) stClass = getStationCategoryByObj(match);
                        }
                    }
                }

                if (stClass) {
                    el.classList.remove('st-type-peage', 'st-type-fuel', 'st-type-ech');
                    el.classList.add(stClass);
                    el.dataset.stTagged = '1';
                }
            });
        }

        function filterPkLabelsFast() {
            if (typeof superMajorPkLayer === 'undefined') return;
            const mainHighwayStarts = getMainHighwayStartsOnce();

            superMajorPkLayer.eachLayer(function(layer) {
                const tt = layer.getTooltip ? layer.getTooltip() : null;
                const el = tt && tt.getElement ? tt.getElement() : null;
                if (!el || el.dataset.pkChecked === '1') return;

                const txt = String(el.textContent || '').trim();
                const num = parseInt(txt.replace(/\D/g, ''), 10);
                const ll = layer.getLatLng ? layer.getLatLng() : null;

                if (txt === 'PK 0' || txt === 'PK 0+000' || num === 0) {
                    const isMain = ll && MAIN_STARTS.some(st =>
                        Math.abs(st.lat - ll.lat) < 0.03 && Math.abs(st.lon - ll.lon) < 0.03
                    );
                    if (!isMain) {
                        el.classList.add('pk-zero-hidden');
                    } else {
                        el.classList.add('pk-150');
                    }
                } else if (!isNaN(num) && num % 150 === 0) {
                    el.classList.add('pk-150');
                }
                el.dataset.pkChecked = '1';
            });
        }

        function applyCleanZoomRules() {
            const z = map.getZoom();
            const mapContainer = map.getContainer();
            if (!mapContainer) return;

            if (z <= 8) {
                mapContainer.classList.add('map-far-zoom');
                mapContainer.classList.remove('map-mid-zoom');
            } else if (z <= 10) {
                mapContainer.classList.remove('map-far-zoom');
                mapContainer.classList.add('map-mid-zoom');
            } else {
                mapContainer.classList.remove('map-far-zoom', 'map-mid-zoom');
            }

            if (typeof superMajorPkLayer !== 'undefined' && !map.hasLayer(superMajorPkLayer)) {
                map.addLayer(superMajorPkLayer);
            }
            filterPkLabelsFast();

            if (typeof stationsLayer !== 'undefined') {
                if (z < ZOOM_SHOW_PEAGE) {
                    if (map.hasLayer(stationsLayer)) map.removeLayer(stationsLayer);
                } else {
                    if (!map.hasLayer(stationsLayer)) map.addLayer(stationsLayer);
                    tagStationElements();
                    mapContainer.classList.toggle('hide-st-peage', z < ZOOM_SHOW_PEAGE);
                    mapContainer.classList.toggle('hide-st-fuel', z < ZOOM_SHOW_FUEL);
                    mapContainer.classList.toggle('hide-st-ech', z < ZOOM_SHOW_ECHANGEURS);
                }
            }
        }

        if (typeof window.refreshAllStations === 'function') {
            const origRefreshStations = window.refreshAllStations;
            window.refreshAllStations = function() {
                origRefreshStations.apply(this, arguments);
                applyCleanZoomRules();
            };
        }

        map.on('zoomend', function() {
            clearTimeout(zoomDebounceTimer);
            zoomDebounceTimer = setTimeout(applyCleanZoomRules, 60);
        });

        setTimeout(applyCleanZoomRules, 300);
    }, 300);
})();
