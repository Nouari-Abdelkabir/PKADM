// =========================================================
// compass.js — بوصلة باستخدام leaflet-rotate (احترافي)
// النصوص والصور تبقى أفقية تلقائياً (مثل Google Maps)
// =========================================================
(function initMapCompassModule() {
    let currentBearing = 0;

    // 1. حقن تنسيق البوصلة
    const style = document.createElement('style');
    style.innerHTML = `
        #custom-compass-box {
            position: fixed !important;
            top: 98px !important;
            right: 14px !important;
            z-index: 99999 !important;
            display: flex !important;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            pointer-events: auto !important;
        }
        #custom-compass-btn {
            width: 44px; height: 44px; border-radius: 50%;
            background: rgba(255,255,255,0.96);
            border: 2.5px solid #1a365d;
            box-shadow: 0 3px 10px rgba(0,0,0,0.35);
            display: flex; align-items: center; justify-content: center;
            cursor: pointer; padding: 0;
        }
        #compass-svg-needle {
            width: 28px; height: 28px;
            transition: transform 0.25s ease-out;
        }
        .compass-rotate-controls { display: flex; gap: 3px; }
        .compass-step-btn {
            width: 22px; height: 22px; border-radius: 6px;
            background: #1a365d; color: #fff; border: none;
            font-size: 12px; font-weight: bold; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        }
    `;
    document.head.appendChild(style);

    // 2. انتظر تحميل الخريطة
    const waitMap = setInterval(function() {
        if (typeof map === 'undefined' || !map) return;
        clearInterval(waitMap);

        // 3. أنشئ البوصلة
        const box = document.createElement('div');
        box.id = 'custom-compass-box';
        box.innerHTML = `
            <button id="custom-compass-btn" title="الشمال (0°) / Nord">
                <svg id="compass-svg-needle" viewBox="0 0 100 100">
                    <polygon points="50,8 62,50 38,50" fill="#e53e3e"/>
                    <polygon points="50,92 62,50 38,50" fill="#718096"/>
                    <text x="50" y="32" font-size="16" font-weight="bold" fill="white" text-anchor="middle">N</text>
                    <circle cx="50" cy="50" r="6" fill="#1a365d"/>
                </svg>
            </button>
            <div class="compass-rotate-controls">
                <button class="compass-step-btn" id="rot-left-btn" title="تدوير يسار">↺</button>
                <button class="compass-step-btn" id="rot-right-btn" title="تدوير يمين">↻</button>
            </div>
        `;
        document.body.appendChild(box);

        // إخفاء أولي إن كانت الطبقة معطّلة
        if (window.MAP_LAYER_VISIBILITY && window.MAP_LAYER_VISIBILITY.compass === false) {
            box.style.setProperty('display', 'none', 'important');
        }

        // 4. أحداث البوصلة
        document.getElementById('custom-compass-btn').onclick = function() { setMapBearing(0); };
        document.getElementById('rot-left-btn').onclick = function() { setMapBearing(currentBearing - 30); };
        document.getElementById('rot-right-btn').onclick = function() { setMapBearing(currentBearing + 30); };

        // 5. استمع لتغيير الزاوية من الخريطة نفسها (سحب بإصبعين، إلخ)
        map.on('rotate', function() {
            currentBearing = map.getBearing();
            updateNeedle(currentBearing);
        });

        // 6. ساعد Leaflet على إعادة رسم نقاط PK عند الدوران
        map.on('rotate', function() {
            if (typeof updatePkVisibility === 'function') updatePkVisibility();
            if (typeof renderSignsOnMap === 'function') renderSignsOnMap();
            if (typeof renderOuvragesArtOnMap === 'function') renderOuvragesArtOnMap();
        });
    }, 300);

    // 7. دالة تدوير الخريطة (باستخدام leaflet-rotate الحقيقي)
    function setMapBearing(deg) {
        deg = ((deg % 360) + 360) % 360;
        currentBearing = deg;
        if (map && typeof map.setBearing === 'function') {
            map.setBearing(deg);
        }
        updateNeedle(deg);
    }

    // 8. تحديث مؤشر البوصلة
    function updateNeedle(deg) {
        const needle = document.getElementById('compass-svg-needle');
        if (needle) needle.style.transform = 'rotate(' + (-deg) + 'deg)';
    }

    // 9. الاستجابة للإعدادات
    window.addEventListener('toggleCompassLayer', function(e) {
        const isVisible = e.detail;
        const box = document.getElementById('custom-compass-box');
        if (box) box.style.setProperty('display', isVisible ? 'flex' : 'none', 'important');
        if (!isVisible) setMapBearing(0);
    });

    window.setCompassVisibility = function(visible) {
        const box = document.getElementById('custom-compass-box');
        if (box) box.style.setProperty('display', visible ? 'flex' : 'none', 'important');
        if (!visible) setMapBearing(0);
    };
})();