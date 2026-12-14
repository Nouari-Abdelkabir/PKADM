// =========================================================
// وحدة الإعدادات والتحكم في إظهار/إخفاء الصور (ملف مستقل: settings.js)
// =========================================================
(function initUserSettingsModule() {
    const style = document.createElement('style');
    style.innerHTML = `
        #user-settings-btn {
            background-color: #2d3748;
            font-size: 14px;
            padding: 6px 10px;
        }
        #user-settings-btn.active {
            background-color: #3182ce;
        }

        @media screen and (max-width: 768px) {
              #user-settings-btn {
                position: fixed;
                left: 60px; /* بجانب زر اللغة (12px + 42px + 6px مسافة) */
                top: 12px;  /* في نفس الصف العلوي مع زر اللغة */
                width: 42px;
                height: 36px;
                padding: 0;
                font-size: 16px;
                border-radius: 10px;
                background-color: #4a5568;
                color: #ffffff;
                box-shadow: 0 3px 10px rgba(0, 0, 0, 0.25);
                z-index: 1005;
                display: flex;
                justify-content: center;
                align-items: center;
            }
            #user-settings-drawer {
                top: 54px; /* تفتح قائمة الإعدادات تحت الزرين مباشرة */
                left: 12px;
                width: 205px;
                max-width: 62vw;
                max-height: 38vh;
                padding: 6px;
            }
            .leaflet-top.leaflet-left { top: 135px !important; }
            .top-banner { top: 138px !important; }
        }

        /* لوحة إعدادات مدمجة وصغيرة لا تغطي الخريطة */
        #user-settings-drawer {
            position: fixed;
            top: 56px;
            left: 15px;
            z-index: 1007;
            background: rgba(255, 255, 255, 0.94);
            width: 225px;
            max-width: 65vw;
            max-height: 45vh;
            overflow-y: auto;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.28);
            padding: 8px;
            border: 1px solid #cbd5e0;
        }

        @media screen and (max-width: 768px) {
            #user-settings-drawer {
                top: 132px;
                left: 12px;
                width: 160px;
                max-width: 62vw;
                max-height: 38vh;
                padding: 6px;
            }
        }

        #user-settings-drawer.collapsed { display: none; }

                .settings-accordion-btn {
            width: 100%;
            background: linear-gradient(135deg, #004b87 0%, #0066b2 100%) !important;
            color: #ffffff !important;
            border: none !important;
            padding: 10px 12px !important;
            border-radius: 8px !important;
            font-size: 13px !important;
            font-weight: bold !important;
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            cursor: pointer !important;
            margin-bottom: 6px !important;
            box-shadow: 0 2px 5px rgba(0, 75, 135, 0.25) !important;
            box-sizing: border-box !important;
        }
        .settings-accordion-btn:hover {
            background: linear-gradient(135deg, #003865 0%, #005596 100%) !important;
        }


        .settings-accordion-content {
            padding: 3px 2px 6px 2px;
            display: flex;
            flex-direction: column;
            gap: 4px;
        }

        .settings-accordion-content.collapsed { display: none; }

        .layer-toggle-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: #f7fafc;
            padding: 4px 6px;
            border-radius: 5px;
            border: 1px solid #e2e8f0;
            font-size: 11px;
            color: #2d3748;
            cursor: pointer;
        }

        .layer-toggle-row input[type="checkbox"] {
            width: 14px;
            height: 14px;
            cursor: pointer;
            accent-color: #2b6cb0;
        }
    `;
    document.head.appendChild(style);

    window.MAP_LAYER_VISIBILITY = {
        stationService: true,
        gare: true,
        echangeur: true,
        panneaux: true,
        compass: false // <-- أضف هذا السطر
    };

        function buildSettingsUI() {
        if (document.getElementById('user-settings-btn')) return;
        const gpsBtn = document.getElementById('gps-btn');
        if (!gpsBtn) return setTimeout(buildSettingsUI, 200);

        if (gpsBtn && gpsBtn.parentNode) {
            const settingsBtn = document.createElement('button');
            settingsBtn.id = 'user-settings-btn';
            settingsBtn.className = 'nav-btn';
            settingsBtn.innerHTML = '⚙️';
            settingsBtn.onclick = toggleUserSettingsDrawer;
            gpsBtn.parentNode.insertBefore(settingsBtn, gpsBtn.nextSibling);
        }

        const drawer = document.createElement('div');
        drawer.id = 'user-settings-drawer';
        drawer.className = 'collapsed';
        drawer.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; border-bottom:1px solid #e2e8f0; padding-bottom:4px;">
                <b style="font-size:11px; color:#1a365d;" id="settings-drawer-title">⚙️ إعدادات</b>
                <button onclick="toggleUserSettingsDrawer()" style="background:#e53e3e; color:white; border:none; border-radius:4px; padding:1px 6px; font-size:10px; cursor:pointer;">✖</button>
            </div>

            <button class="settings-accordion-btn" onclick="toggleSettingsSection('sec-layers', this)">
                <span id="sec-layers-title">👁️ الصور</span>
                <span class="arrow">▲</span>
            </button>
            <div id="sec-layers" class="settings-accordion-content">
                <label class="layer-toggle-row">
                    <span id="lbl-service">⛽ باحات الاستراحة</span>
                    <input type="checkbox" checked onchange="toggleMapElement('stationService', this.checked)">
                </label>
                <label class="layer-toggle-row">
                    <span id="lbl-gare">🛂 محطات الأداء</span>
                    <input type="checkbox" checked onchange="toggleMapElement('gare', this.checked)">
                </label>
                <label class="layer-toggle-row">
                    <span id="lbl-echangeur">🔄 البدالات / Bifurc.</span>
                    <input type="checkbox" checked onchange="toggleMapElement('echangeur', this.checked)">
                </label>
                <label class="layer-toggle-row">
                    <span id="lbl-panneaux">🚸 التشوير الطرقي</span>
                    <input type="checkbox" checked onchange="toggleMapElement('panneaux', this.checked)">
                </label>
                <label class="layer-toggle-row">
                    <span id="lbl-compass">🧭 البوصلة</span>
                    <input type="checkbox" onchange="toggleMapElement('compass', this.checked)">
                </label>
            </div>

            <div id="future-settings-sections"></div>
        `;
        document.body.appendChild(drawer);

        if (typeof toggleLanguage === 'function') {
            const origToggleLang = toggleLanguage;
            toggleLanguage = function() {
                origToggleLang();
                updateSettingsLanguage();
            };
        }
        updateSettingsLanguage();
        }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildSettingsUI);
    } else {
        buildSettingsUI();
    }


    window.toggleUserSettingsDrawer = function() {
        const drawer = document.getElementById('user-settings-drawer');
        const btn = document.getElementById('user-settings-btn');
        drawer.classList.toggle('collapsed');
        btn.classList.toggle('active', !drawer.classList.contains('collapsed'));
    };

    window.toggleSettingsSection = function(secId, btn) {
        const content = document.getElementById(secId);
        const arrow = btn.querySelector('.arrow');
        content.classList.toggle('collapsed');
        if (arrow) arrow.innerText = content.classList.contains('collapsed') ? '▼' : '▲';
    };

    function updateSettingsLanguage() {
        const isAr = (typeof currentLang === 'undefined' || currentLang === 'ar');
        const setTxt = (id, ar, fr) => { const el = document.getElementById(id); if (el) el.innerText = isAr ? ar : fr; };
        
        setTxt('settings-btn-label', 'إعدادات', 'Paramètres');
        setTxt('settings-drawer-title', '⚙️ إعدادات', '⚙️ Paramètres');
        setTxt('sec-layers-title', '👁️ إظهار / إخفاء ', '👁️ Afficher/Cacher');
        setTxt('lbl-service', '⛽ باحات الاستراحة', '⛽ Stations');
        setTxt('lbl-gare', '🛂 محطات الأداء', '🛂 Gares');
        setTxt('lbl-echangeur', '🔄 البدالات', '🔄 Échang./Bifurc.');
        setTxt('lbl-panneaux', '🚸 التشوير الطرقي', '🚸 Panneaux');
        setTxt('sec-basemap-title', '🗺️ شكل الخريطة', '🗺️ Type de carte');
        setTxt('lbl-map-osm', 'قياسية', 'Standard');
        setTxt('lbl-map-clean', 'فاتحة نظيفة', 'Claire');
        setTxt('lbl-compass', '🧭 البوصلة', '🧭 Boussole');
    }

    window.toggleMapElement = function(type, isVisible) {
        window.MAP_LAYER_VISIBILITY[type] = isVisible;

       if (type === 'panneaux') {
            window.dispatchEvent(new CustomEvent('togglePanneauxLayer', { detail: isVisible }));
        } else if (type === 'compass') {
            window.dispatchEvent(new CustomEvent('toggleCompassLayer', { detail: isVisible }));
        } else {
            if (typeof refreshAllStations === 'function') refreshAllStations();
        }
    };


       // =========================================================
    // القسم الثالث في الإعدادات: تبديل شكل الخريطة (خفيف وسريع)
    // =========================================================
    const MAP_STYLES = {
        osm: {
            url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            attr: '© OpenStreetMap',
            subdomains: ['a', 'b', 'c']
        },
        clean: {
            url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
            attr: '© OpenStreetMap France',
            subdomains: ['a', 'b', 'c']
        }
    };

    // حقن قسم "شكل الخريطة" داخل لوحة الإعدادات
    const waitBasemapSlot = setInterval(function() {
        const container = document.getElementById('future-settings-sections');
        if (container) {
            clearInterval(waitBasemapSlot);
            const basemapHtml = `
                <button class="settings-accordion-btn" onclick="toggleSettingsSection('sec-basemap', this)" style="margin-top:6px;">
                    <span id="sec-basemap-title">🗺️ شكل الخريطة</span>
                    <span class="arrow">▼</span>
                </button>
                <div id="sec-basemap" class="settings-accordion-content collapsed">
                    <label class="layer-toggle-row">
                        <span id="lbl-map-osm"> قياسية</span>
                        <input type="radio" name="basemapStyle" checked onchange="switchBaseMap('osm')">
                    </label>
                    <label class="layer-toggle-row">
                        <span id="lbl-map-clean"> فاتحة نظيفة</span>
                        <input type="radio" name="basemapStyle" onchange="switchBaseMap('clean')">
                    </label>
                </div>
            `;
            container.insertAdjacentHTML('afterbegin', basemapHtml);
            
            // تحديث اللغة فوراً لضمان ترجمة القسم بمجرد إضافته
            if (typeof updateSettingsLanguage === 'function') {
                updateSettingsLanguage();
            }
        }
    }, 300);

    window.switchBaseMap = function(styleKey) {
        if (typeof map === 'undefined' || !map || !MAP_STYLES[styleKey]) return;

        map.eachLayer(function(layer) {
            if (layer instanceof L.TileLayer) {
                map.removeLayer(layer);
            }
        });

        L.tileLayer(MAP_STYLES[styleKey].url, {
            attribution: MAP_STYLES[styleKey].attr,
            subdomains: MAP_STYLES[styleKey].subdomains || ['a', 'b', 'c'],
            maxZoom: 20
        }).addTo(map).bringToBack();
    };

})();

// =========================================================
// ميزة تحريك نافذة الإعدادات بالماوس أو الإصبع من شريطها العلوي
// =========================================================
(function makeSettingsDrawerDraggable() {
    const waitDrawer = setInterval(function() {
        const drawer = document.getElementById('user-settings-drawer');
        if (!drawer) return;
        const header = drawer.firstElementChild;
        if (!header) return;
        clearInterval(waitDrawer);

        let isDragging = false;
        let startX = 0, startY = 0;
        let origLeft = 0, origTop = 0;

        // استعادة آخر موضع اختاره المستخدم لنافذة الإعدادات
        const savedPos = JSON.parse(localStorage.getItem('settingsDrawerPos') || 'null');
        if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
            drawer.style.right = 'auto';
            drawer.style.bottom = 'auto';
            drawer.style.left = Math.min(window.innerWidth - 150, Math.max(5, savedPos.left)) + 'px';
            drawer.style.top = Math.min(window.innerHeight - 100, Math.max(5, savedPos.top)) + 'px';
        }

        header.style.cursor = 'move';
        header.style.touchAction = 'none'; // منع تمرير الصفحة أثناء سحب النافذة بالإصبع
        header.style.userSelect = 'none';

        header.addEventListener('pointerdown', function(e) {
            // عدم بدء السحب إذا ضغط المستخدم على زر الإغلاق الأحمر ✖
            if (e.target.closest('button')) return;
            if (e.button && e.button !== 0) return;

            isDragging = true;
            const rect = drawer.getBoundingClientRect();
            startX = e.clientX;
            startY = e.clientY;
            origLeft = rect.left;
            origTop = rect.top;

            drawer.style.right = 'auto';
            drawer.style.bottom = 'auto';
            drawer.style.left = origLeft + 'px';
            drawer.style.top = origTop + 'px';

            if (header.setPointerCapture) header.setPointerCapture(e.pointerId);
        });

        header.addEventListener('pointermove', function(e) {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            const maxLeft = window.innerWidth - drawer.offsetWidth - 5;
            const maxTop = window.innerHeight - 60; // إبقاء الشريط العلوي ظاهراً دائماً

            const newLeft = Math.max(5, Math.min(maxLeft, origLeft + dx));
            const newTop = Math.max(5, Math.min(maxTop, origTop + dy));

            drawer.style.left = newLeft + 'px';
            drawer.style.top = newTop + 'px';
        });

        function stopDrag(e) {
            if (!isDragging) return;
            isDragging = false;
            if (header.releasePointerCapture) header.releasePointerCapture(e.pointerId);

            localStorage.setItem('settingsDrawerPos', JSON.stringify({
                left: parseInt(drawer.style.left, 10),
                top: parseInt(drawer.style.top, 10)
            }));
        }

        header.addEventListener('pointerup', stopDrag);
        header.addEventListener('pointercancel', stopDrag);
    }, 300);
})();
