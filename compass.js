// =========================================================
// بوصلة وتدوير الخريطة 360 درجة مع تصحيح اتجاه السحب (compass.js)
// =========================================================
(function initMapCompassModule() {
    let currentAngle = 0;

    // 1. حقن تنسيق البوصلة
    const style = document.createElement('style');
    style.innerHTML = `
        html, body {
            overflow: hidden !important;
        }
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
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.96);
            border: 2.5px solid #1a365d;
            box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            padding: 0;
        }
        #compass-svg-needle {
            width: 28px;
            height: 28px;
            transition: transform 0.25s ease-out;
        }
        .compass-rotate-controls {
            display: flex;
            gap: 3px;
        }
        .compass-step-btn {
            width: 22px;
            height: 22px;
            border-radius: 6px;
            background: #1a365d;
            color: #ffffff;
            border: none;
            font-size: 12px;
            font-weight: bold;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        }
        #map {
            z-index: 1 !important;
            transform-origin: center center;
            transition: transform 0.25s ease-out;
        }
    `;
    document.head.appendChild(style);

    // 2. إنشاء البوصلة وأزرار التدوير
    window.addEventListener('load', function() {
       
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
         if (window.MAP_LAYER_VISIBILITY && window.MAP_LAYER_VISIBILITY.compass === false) {
            box.style.setProperty('display', 'none', 'important');
        }

        document.getElementById('custom-compass-btn').onclick = function() {
            setMapAngle(0);
        };
        document.getElementById('rot-left-btn').onclick = function() {
            setMapAngle((currentAngle - 30 + 360) % 360);
        };
        document.getElementById('rot-right-btn').onclick = function() {
            setMapAngle((currentAngle + 30) % 360);
        };

        fixRotatedMapDragging();
        enableTwoFingerTouchRotate();
    });

    // 3. تصحيح سحب الفأرة واللمس ليتطابق مع زاوية دوران الخريطة
    function fixRotatedMapDragging() {
        const waitMap = setInterval(function() {
            if (typeof map === 'undefined' || !map || !map.dragging || !map.dragging._draggable) return;
            clearInterval(waitMap);

            const draggable = map.dragging._draggable;
            const origOnMove = draggable._onMove.bind(draggable);

            draggable._onMove = function(e) {
                if (currentAngle === 0) {
                    return origOnMove(e);
                }

                // استخراج موقع الإصبع أو الفأرة
                const touch = e.touches ? e.touches.item(0) : e;
                const rad = (-currentAngle * Math.PI) / 180;
                const cos = Math.cos(rad);
                const sin = Math.sin(rad);

                // حساب الإزاحة من نقطة بداية السحب وتدويرها بزاوية -currentAngle
                const startX = draggable._startPoint.x;
                const startY = draggable._startPoint.y;
                const dx = touch.clientX - startX;
                const dy = touch.clientY - startY;

                const rotatedX = startX + (dx * cos - dy * sin);
                const rotatedY = startY + (dx * sin + dy * cos);

                // تمرير الإحداثيات المصححة إلى Leaflet
                 const syntheticEvent = {
                    target: e.target,
                    clientX: rotatedX,
                    clientY: rotatedY,
                    touches: e.touches ? [{ clientX: rotatedX, clientY: rotatedY, target: e.target }] : undefined,
                    preventDefault: () => e.preventDefault && e.preventDefault(),
                    stopPropagation: () => e.stopPropagation && e.stopPropagation()
                };

                return origOnMove(syntheticEvent);
            };
        }, 300);
    }

    // 4. تدوير الخريطة والمسارات مع إبقاء النصوص والصور معتدلة
    function setMapAngle(deg) {
        currentAngle = deg;
        const mapEl = document.getElementById('map');
        const needle = document.getElementById('compass-svg-needle');

        if (needle) {
            needle.style.transform = 'rotate(' + deg + 'deg)';
        }

        if (!mapEl) return;

        if (deg === 0) {
            mapEl.style.transform = 'none';
            mapEl.style.position = 'relative';
            mapEl.style.width = '100%';
            mapEl.style.height = '100%';
            mapEl.style.left = '0';
            mapEl.style.top = '0';
        } else {
            mapEl.style.position = 'fixed';
            mapEl.style.width = '142vmax';
            mapEl.style.height = '142vmax';
            mapEl.style.left = 'calc(50vw - 71vmax)';
            mapEl.style.top = 'calc(50vh - 71vmax)';
            mapEl.style.transform = 'rotate(' + deg + 'deg)';
        }

        updateCounterRotation(deg);

        if (typeof map !== 'undefined' && map) {
            setTimeout(() => map.invalidateSize({ animate: false }), 260);
        }
    }

    function updateCounterRotation(deg) {
        const counterDeg = -deg;
        const elementsToKeepUpright = document.querySelectorAll(
            '.pk-label, .station-logo-wrapper, .map-geo-sign, .oa-marker-badge, .leaflet-popup'
        );
        elementsToKeepUpright.forEach(function(el) {
            const currentTransform = el.style.transform || '';
            const baseTranslate = currentTransform.replace(/rotate\([^)]+\)/g, '').trim();
            el.style.transform = (baseTranslate + ' rotate(' + counterDeg + 'deg)').trim();
        });
    }

    // 5. دعم التدوير بإصبعين على الهاتف
    function enableTwoFingerTouchRotate() {
        const mapEl = document.getElementById('map');
        if (!mapEl) return;
        let initialTouchAngle = null;
        let startBearing = 0;

        mapEl.addEventListener('touchstart', function(e) {
            if (window.MAP_LAYER_VISIBILITY && window.MAP_LAYER_VISIBILITY.compass === false) return;

            if (e.touches.length === 2) {
                const dx = e.touches.item(1).clientX - e.touches.item(0).clientX;
                const dy = e.touches.item(1).clientY - e.touches.item(0).clientY;
                initialTouchAngle = Math.atan2(dy, dx) * (180 / Math.PI);
                startBearing = currentAngle;
            }
        }, { passive: true });

        mapEl.addEventListener('touchmove', function(e) {
            if (window.MAP_LAYER_VISIBILITY && window.MAP_LAYER_VISIBILITY.compass === false) return;
            
            if (e.touches.length === 2 && initialTouchAngle !== null) {
                const dx = e.touches.item(1).clientX - e.touches.item(0).clientX;
                const dy = e.touches.item(1).clientY - e.touches.item(0).clientY;
                const newAngle = Math.atan2(dy, dx) * (180 / Math.PI);
                setMapAngle((startBearing + (newAngle - initialTouchAngle) + 360) % 360);
            }
        }, { passive: true });

        mapEl.addEventListener('touchend', function() {
            initialTouchAngle = null;
        });
    }

// الاستجابة لزر الإظهار/الإخفاء في الإعدادات
    window.addEventListener('toggleCompassLayer', function(e) {
        const isVisible = e.detail;
        const box = document.getElementById('custom-compass-box');
        if (box) {
            box.style.setProperty('display', isVisible ? 'flex' : 'none', 'important');
        }
        // عند إخفاء البوصلة: نعيد الخريطة فوراً إلى الشمال (0°) لكي لا يتوه المستعمل
        if (!isVisible) {
            setMapAngle(0);
        }
    });

})();

