// =========================================================
// وحدة المنشآت الفنية (Ouvrages d'Art) - بحجم جغرافي ثابت على الأرض (oa.js)
// =========================================================
(function initOuvragesArtModule() {
    const OA_IMAGES_FOLDER = "oa/";      // مجلد صور المنشآت
    const OA_DIAMETER_METERS = 25;       // حجم أيقونة المنشأة على الأرض (25 متراً)
    const MIN_ZOOM_TO_SHOW_OA = 14;      // تبدأ بالظهور عند الزوم 14 فأكثر (مثل التشوير الطرقي)

    let isOaUnlocked = false;
    let oaMapLayer = null;

    const oaFamiliesState = {
        PS: false, PI: false, PV: false, PP: false,
        PAS: false, VIA: false, AUV: false, TUN: false, AUTRE: false
    };

    // 1. حقن التنسيقات
    const style = document.createElement('style');
    style.innerHTML = `
        .oa-marker-badge {
            border-radius: 6px;
            background: #ffffff;
            border: 1.5px solid #805ad5;
            box-shadow: 0 1px 4px rgba(0,0,0,0.45);
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            padding: 1px;
        }
        .oa-marker-badge img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }
        .oa-fallback-txt {
            font-size: 9px;
            font-weight: 900;
            color: #553c9a;
        }
        .oa-fiche-card {
            direction: ltr;
            text-align: left;
            font-family: 'Segoe UI', Tahoma, sans-serif;
            min-width: 195px;
            max-width: 225px;
            font-size: 10.5px;
        }
        .oa-fiche-header {
            background: #553c9a;
            color: #ffffff;
            padding: 5px 8px;
            border-radius: 5px 5px 0 0;
            font-weight: bold;
            font-size: 11px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .oa-fiche-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 4px;
        }
        .oa-fiche-table td {
            padding: 3px 5px;
            border-bottom: 1px solid #e2e8f0;
        }
        .oa-fiche-table td:first-child {
            font-weight: bold;
            color: #4a5568;
            width: 44%;
            background: #f7fafc;
        }
    `;
    document.head.appendChild(style);

    // 2. حقن قسم المنشآت داخل لوحة الإعدادات
    const waitSettingsTimer = setInterval(function() {
        const container = document.getElementById('future-settings-sections');
        if (container) {
            clearInterval(waitSettingsTimer);
            container.insertAdjacentHTML('beforeend', `
                <button class="settings-accordion-btn" id="oa-accordion-btn" onclick="unlockAndToggleOaSection()" style="margin-top:6px; border-color:#b794f4; color:#553c9a;">
                    <span id="oa-sec-title">🔒Ouvrages d'Art</span>
                    <span class="arrow">▼</span>
                </button>
                <div id="sec-oa-list" class="settings-accordion-content collapsed">
                    <label class="layer-toggle-row"><span>🌉 PS (Passage Sup.)</span><input type="checkbox" onchange="toggleOaFamily('PS', this.checked)"></label>
                    <label class="layer-toggle-row"><span>🚇 PI (Passage Inf.)</span><input type="checkbox" onchange="toggleOaFamily('PI', this.checked)"></label>
                    <label class="layer-toggle-row"><span>🚜 PV (Passage Véhic.)</span><input type="checkbox" onchange="toggleOaFamily('PV', this.checked)"></label>
                    <label class="layer-toggle-row"><span>🚶 PP (Passage Piétons)</span><input type="checkbox" onchange="toggleOaFamily('PP', this.checked)"></label>
                    <label class="layer-toggle-row"><span>🪜 Passerelle (PAS)</span><input type="checkbox" onchange="toggleOaFamily('PAS', this.checked)"></label>
                    <label class="layer-toggle-row"><span>🏛️ Viaduc (VIA)</span><input type="checkbox" onchange="toggleOaFamily('VIA', this.checked)"></label>
                    <label class="layer-toggle-row"><span>⛺ Auvent (AUV)</span><input type="checkbox" onchange="toggleOaFamily('AUV', this.checked)"></label>
                    <label class="layer-toggle-row"><span>🕳️ Tunnel (TUN)</span><input type="checkbox" onchange="toggleOaFamily('TUN', this.checked)"></label>
                    <label class="layer-toggle-row"><span>💧 OH / Autres</span><input type="checkbox" onchange="toggleOaFamily('AUTRE', this.checked)"></label>
                </div>
            `);
        }
    }, 300);

    // 3. ربط تحديث الحجم مع حركة الزوم في الخريطة (تماماً مثل panneaux.js)
    const waitMapTimer = setInterval(function() {
        if (typeof map !== 'undefined' && map) {
            clearInterval(waitMapTimer);
            map.on('zoomend moveend', renderOuvragesArtOnMap);
        }
    }, 300);



    window.unlockAndToggleOaSection = function() {
        const content = document.getElementById('sec-oa-list');
        const btn = document.getElementById('oa-accordion-btn');
        const isOpening = content.classList.contains('collapsed');

        if (isOpening && !isOaUnlocked) {
            const secretOaPass = (window.APP_SECRETS && window.APP_SECRETS.oaPassword) 
                ? window.APP_SECRETS.oaPassword 
                : null;

            const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');

            if (!secretOaPass) {
                alert(isAr ? "🔒 قسم المنشآت الفنية مقفل في هذه النسخة." : "🔒 Section Ouvrages d'Art verrouillée.");
                return;
            }

            const msg = isAr
                ? "🔒 أدخل كلمة المرور للوصول إلى المنشآت الفنية (OA):"
                : "🔒 Mot de passe Ouvrages d'Art (OA) :";
            const pass = prompt(msg);

            if (pass !== secretOaPass) {
                if (pass !== null) alert("❌ كلمة المرور غير صحيحة / Mot de passe incorrect");
                return;
            }
            isOaUnlocked = true;
            document.getElementById('oa-sec-title').innerText = "🔓 Ouvrages d'Art (OA)";
        }

        content.classList.toggle('collapsed');
        const arrow = btn.querySelector('.arrow');
        if (arrow) arrow.innerText = content.classList.contains('collapsed') ? '▼' : '▲';
    };


    window.toggleOaFamily = function(familyKey, isChecked) {
        if (!isOaUnlocked) return;
        oaFamiliesState[familyKey] = isChecked;
        renderOuvragesArtOnMap();
    };

    function parseOaPK(pkStr) {
        const clean = String(pkStr).trim().replace(/\s+/g, '');
        if (clean.includes('+')) {
            const p = clean.split('+');
            return parseInt(p.at(0), 10) + (parseFloat(p.at(1)) / 1000);
        }
        const num = parseFloat(clean);
        return (num > 1000) ? (num / 1000) : num;
    }

    function normalizeFamily(fam) {
        const f = String(fam || '').trim().toUpperCase();
        if (f.startsWith('VIA')) return 'VIA';
        if (['PS', 'PI', 'PV', 'PP', 'PAS', 'AUV', 'TUN'].includes(f)) return f;
        return 'AUTRE';
    }

    // 4. رسم المنشآت بحجم جغرافي ثابت (25 متراً على الأرض) يتناسب مع الزوم
       function renderOuvragesArtOnMap() {
        if (typeof map === 'undefined' || !map || typeof OA_LIST === 'undefined') return;
        if (!oaMapLayer) oaMapLayer = L.layerGroup().addTo(map);
        oaMapLayer.clearLayers();

        const currentZoom = map.getZoom();
        // إخفاء الأيقونات عند الابتعاد لكي لا تغطي الخريطة
        if (currentZoom < MIN_ZOOM_TO_SHOW_OA) return;

        // حساب كم بكسل يساوي 25 متراً على الأرض في مستوى الزوم الحالي
        const centerLat = map.getCenter().lat;
        const metersPerPixel = 40075016.686 * Math.abs(Math.cos(centerLat * Math.PI / 180)) / Math.pow(2, currentZoom + 8);
        const pixelSize = Math.max(12, Math.round(OA_DIAMETER_METERS / metersPerPixel));

        OA_LIST.forEach(function(oa) {
            const famKey = normalizeFamily(oa.famille);
            if (!oaFamiliesState[famKey]) return;

            const oaPK = parseOaPK(oa.pk);
            if (isNaN(oaPK)) return;

            const targetLiaison = String(oa.liaison || 'A3').trim().toUpperCase();
            const drawOaPK = (typeof getRawAppPKFromReal === 'function') ? getRawAppPKFromReal(targetLiaison, oaPK) : oaPK;
            const isS2 = String(oa.sens || '').trim().toUpperCase() === 'S2';

            Object.values(loadedLines).forEach(function(routeObj) {
                if (routeObj.info.name.toUpperCase().indexOf(targetLiaison) === -1) return;
                if (isS2 && !routeObj.info.isReverse) return;
                if (!isS2 && routeObj.info.isReverse) return;

                const axisStart = routeObj.info.startPK;
                const axisLen = turf.length(routeObj.line, { units: 'kilometers' });
                const axisEnd = axisStart + axisLen;

                // استخدم drawOaPK هنا بدلاً من oaPK
                if (drawOaPK >= axisStart && drawOaPK <= axisEnd) {
                    const distOnLine = routeObj.info.isReverse ? (axisEnd - drawOaPK) : (drawOaPK - axisStart);
                    const ptOnRoad = turf.along(routeObj.line, distOnLine, { units: 'kilometers' });
                    const roadLat = ptOnRoad.geometry.coordinates.at(1);
                    const roadLon = ptOnRoad.geometry.coordinates.at(0);

                    // حساب زاوية الطريق لإزاحة أيقونة المنشأة بمسافة 30 متراً (0.030 كم) عن المسار
                    const p1 = turf.along(routeObj.line, Math.max(0, distOnLine - 0.02), { units: 'kilometers' });
                    const p2 = turf.along(routeObj.line, Math.min(axisLen, distOnLine + 0.02), { units: 'kilometers' });
                    const bearing = turf.bearing(p1, p2);

                    const offsetPos = turf.destination(ptOnRoad, 0.060, bearing - 90, { units: 'kilometers' });
                    const lon = offsetPos.geometry.coordinates.at(0);
                    const lat = offsetPos.geometry.coordinates.at(1);

                    // رسم خط ربط قصير (30 متراً) يصل أيقونة المنشأة بالمسار
                    L.polyline([[roadLat, roadLon], [lat, lon]], {
                        color: '#805ad5',
                        weight: 1.5
                    }).addTo(oaMapLayer);

                    const imgFile = oa.photo || (famKey + '.jpg');
                    const oaIcon = L.divIcon({
                        className: '',
                        html: '<div class="oa-marker-badge" style="width:' + pixelSize + 'px; height:' + pixelSize + 'px;">' +
                              '<img src="' + OA_IMAGES_FOLDER + imgFile + '" alt="' + famKey + '" onerror="this.parentElement.innerHTML=\'<span class=oa-fallback-txt>' + famKey + '</span>\'" />' +
                              '</div>',
                        iconSize: Array(pixelSize, pixelSize),
                        iconAnchor: Array(pixelSize / 2, pixelSize / 2)
                    });


                    const popupHtml = 
                        '<div class="oa-fiche-card">' +
                            '<div class="oa-fiche-header">' +
                                '<span>' + (oa.nom || '-') + '</span>' +
                                '<span style="background:#ffffff; color:#553c9a; padding:1px 5px; border-radius:4px; font-size:9px;">' + famKey + '</span>' +
                            '</div>' +
                            '<table class="oa-fiche-table">' +
                                '<tr><td>Nom d\'usage</td><td><b>' + (oa.usage || '-') + '</b></td></tr>' +
                                '<tr><td>PK</td><td><b style="color:#2b6cb0;">PK ' + (oa.pk || '-') + '</b> (' + (oa.sens || 'S3') + ')</td></tr>' +
                                '<tr><td>Mise en service</td><td>' + (oa.date || '-') + '</td></tr>' +
                                '<tr><td>Type tablier</td><td>' + (oa.tablier || '-') + '</td></tr>' +
                                '<tr><td>Nombre travées</td><td>' + (oa.travees || '-') + '</td></tr>' +
                                '<tr><td>Longueur tablier</td><td>' + (oa.longueur || '-') + '</td></tr>' +
                                '<tr><td>Largeur bordures</td><td>' + (oa.largeur || '-') + '</td></tr>' +
                                '<tr><td>Disp. retenue</td><td>' + (oa.retenue || '-') + '</td></tr>' +
                            '</table>' +
                        '</div>';

                    if (!map.getBounds().contains([lat, lon])) return;
                        L.marker([lat, lon], { icon: oaIcon })
                     .addTo(oaMapLayer)
                     .bindPopup(popupHtml);
                }
            });
        });
    }


})();
