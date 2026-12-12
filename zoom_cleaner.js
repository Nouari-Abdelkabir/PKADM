// =========================================================
// وحدة التحكم المتدرج في ظهور المحطات والبدالات حسب الزوم (zoom_cleaner.js)
// =========================================================
(function initZoomCleanerModule() {
    // 👇 تحكم في مستويات الزوم من هذه الأرقام الثلاثة فقط:
    const ZOOM_SHOW_PEAGE = 6;         // المستوى 1: ظهور محطات الأداء (Gare de péage)
    const ZOOM_SHOW_FUEL = 11;         // المستوى 2: ظهور محطات الوقود (Afriquia, Total, Vivo...)
    const ZOOM_SHOW_ECHANGEURS = 13;   // المستوى 3 (الأخير): ظهور البدالات والممرات (Echangeurs / Bretelles)

    const waitMap = setInterval(function() {
        if (typeof map === 'undefined' || !map) return;
        clearInterval(waitMap);

        const style = document.createElement('style');
        style.textContent = [
            // في الزوم البعيد: إخفاء جميع البطاقات ما عدا بطاقات كل 200 كم (pk-200)
            ".map-far-zoom .pk-label:not(.pk-150) { display: none !important; }",
            ".map-far-zoom .pk-label.pk-150 { display: inline-block !important; font-size: 9.5px !important; padding: 1px 5px !important; }",
            ".map-mid-zoom .pk-label { font-size: 9px !important; padding: 1px 4px !important; }",
            ".hide-st-peage .st-type-peage { display: none !important; }",
            ".hide-st-fuel .st-type-fuel { display: none !important; }",
            ".hide-st-ech .st-type-ech { display: none !important; }"
        ].join("\n");
        document.head.appendChild(style);


        function getStationCategoryByObj(st) {
            const logo = String(st.logo || '').toLowerCase();
            const name = String(st.name || '').toLowerCase();
            if (logo.includes('peage') || name.includes('péage') || name.includes('peage')) {
                return 'st-type-peage';
            }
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
                if (!el) return;

                let stClass = '';
                const img = el.querySelector('img');
                const src = img ? String(img.getAttribute('src') || '').toLowerCase() : '';

                // 1. إذا كان العنصر هو شعار المحطة (Marker)
                if (src.length > 0) {
                    if (src.includes('peage')) {
                        stClass = 'st-type-peage';
                    } else if (src.includes('echangeur') || src.includes('bifurcation') || src.includes('bretelle') || src.includes('sortie') || src.includes('entree')) {
                        stClass = 'st-type-ech';
                    } else {
                        stClass = 'st-type-fuel';
                    }
                }
                // 2. إذا كان العنصر هو نقطة الارتكاز الدائرية على المسار
                else if (layer.getLatLng) {
                    const ll = layer.getLatLng();
                    const match = savedStations.find(s => Math.abs(s.lat - ll.lat) < 0.0002 && Math.abs(s.lon - ll.lng) < 0.0002);
                    if (match) stClass = getStationCategoryByObj(match);
                }
                // 3. إذا كان العنصر هو الخط المتقطع الرابط بين المسار والشعار
                else if (layer.getLatLngs) {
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
                }
            });
        }

        function applyCleanZoomRules() {
            const z = map.getZoom();
            const mapContainer = map.getContainer();
            if (!mapContainer) return;

                        // 1. النقاط الكيلومترية
                        // 1. النقاط الكيلومترية
             // 1. النقاط الكيلومترية
           // 1. النقاط الكيلومترية
            if (z <= 8) {
                mapContainer.classList.add('map-far-zoom');
                mapContainer.classList.remove('map-mid-zoom');
                if (typeof superMajorPkLayer !== 'undefined' && !map.hasLayer(superMajorPkLayer)) {
                    map.addLayer(superMajorPkLayer);
                }

                // جمع إحداثيات البداية الفعلية للطرق السيارة الرئيسية الطويلة فقط (طولها > 10 كم و startPK === 0)
                const mainHighwayStarts = [];
                if (typeof loadedLines !== 'undefined') {
                    Object.values(loadedLines).forEach(function(rObj) {
                        if (!rObj || !rObj.info || !rObj.info.hasReverse) return;
                        if ((rObj.info.startPK || 0) !== 0) return;

                        const len = turf.length(rObj.line, { units: 'kilometers' });
                        if (len > 10) {
                            const c = rObj.line.geometry.coordinates[0];
                            if (c) mainHighwayStarts.push({ lat: c[1], lon: c[0] });
                        }
                    });
                }

                if (typeof superMajorPkLayer !== 'undefined') {
                    superMajorPkLayer.eachLayer(function(layer) {
                        const tt = layer.getTooltip ? layer.getTooltip() : null;
                        const el = tt && tt.getElement ? tt.getElement() : null;
                        if (!el) return;

                        const num = parseInt(String(el.textContent || '').replace(/\D/g, ''), 10);
                        if (isNaN(num) || num % 150 !== 0) return;

                        if (num === 0) {
                            const ll = layer.getLatLng ? layer.getLatLng() : null;
                            const isRealStart = ll && mainHighwayStarts.some(st =>
                                Math.abs(st.lat - ll.lat) < 0.001 && Math.abs(st.lon - ll.lon) < 0.001
                            );
                            if (!isRealStart) return;
                        }

                        el.classList.add('pk-150');
                    });
                }
            } else if (z <= 10) {
                // عند الزوم 9 و 10: إزالة وضع الزوم البعيد لتعود نقاط الـ 50 كم والـ 10 كم
                mapContainer.classList.remove('map-far-zoom');
                mapContainer.classList.add('map-mid-zoom');
                if (typeof superMajorPkLayer !== 'undefined' && !map.hasLayer(superMajorPkLayer)) {
                    map.addLayer(superMajorPkLayer);
                }
            } else {
                // عند الزوم 11 فما فوق: إزالة جميع قيود الإخفاء لتعمل طبقات 50 و 10 و 5 و 1 كم بشكل طبيعي
                mapContainer.classList.remove('map-far-zoom');
                mapContainer.classList.remove('map-mid-zoom');
                if (typeof superMajorPkLayer !== 'undefined' && !map.hasLayer(superMajorPkLayer)) {
                    map.addLayer(superMajorPkLayer);
                }
            }
           

            // 2. إظهار المحطات والبدالات على 3 مستويات متدرجة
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
                    // إخفاء جميع بطاقات PK 0 الخاصة بالبدالات في جميع مستويات الزوم
            const mainStarts = [
                { lat: 33.96, lon: -6.86 }, // بداية A1 (الرباط)
                { lat: 33.58, lon: -7.53 }, // بداية A3 (الدار البيضاء)
                { lat: 33.55, lon: -7.48 }, // بداية A31 (تيط مليل)
                { lat: 33.26, lon: -7.58 }  // بداية A4 (برشيد)
            ];

            document.querySelectorAll('.pk-label').forEach(function(lbl) {
                const txt = String(lbl.textContent || '').trim();
                if (txt === 'PK 0' || txt === 'PK 0+000') {
                    // التحقق من إحداثيات البطاقة عبر تحويل موضعها على الشاشة إلى LatLng
                    const rect = lbl.getBoundingClientRect();
                    if (rect.width > 0 && rect.height > 0) {
                        const mapRect = map.getContainer().getBoundingClientRect();
                        const pt = L.point(
                            rect.left - mapRect.left + rect.width / 2,
                            rect.top - mapRect.top + rect.height / 2
                        );
                        const ll = map.containerPointToLatLng(pt);

                        // إذا لم تكن قريبة (ضمن 3 كم) من بداية المحاور الرئيسية الأربعة، نخفيها فوراً
                        const isMainStart = mainStarts.some(st =>
                            Math.abs(st.lat - ll.lat) < 0.03 && Math.abs(st.lon - ll.lng) < 0.03
                        );
                        if (!isMainStart) {
                            lbl.style.setProperty('display', 'none', 'important');
                        }
                    }
                }
            });

        }


        // تغليف دالة refreshAllStations لتطبيق التصنيف فوراً بعد كل إعادة رسم من script.js
        if (typeof window.refreshAllStations === 'function') {
            const origRefreshStations = window.refreshAllStations;
            window.refreshAllStations = function() {
                origRefreshStations.apply(this, arguments);
                applyCleanZoomRules();
            };
        }

        map.on('zoomend', function() {
            setTimeout(applyCleanZoomRules, 20);
        });
        setTimeout(applyCleanZoomRules, 350);
    }, 300);
})();