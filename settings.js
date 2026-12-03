// =========================================================
// settings.js — ملف المطوّر (خاص، لا يُرفع على GitHub)
// يضيف: أدوات المسار، الدورية، التدقيق Excel، إضافة محطات، إعدادات OA
// يعمل فقط إذا وُجد في نفس مجلد index.html
// =========================================================
(function initAdminTools() {
    // 1. أظهر زر الأدوات
    const menuBtn = document.getElementById('menu-toggle-btn');
    if (menuBtn) menuBtn.style.display = 'inline-block';

    // 2. احقن أقسام الأدوات في الدرج
    const container = document.getElementById('admin-sections-container');
    if (!container) return;

    container.innerHTML = `
        <!-- قفل سريع -->
        <div style="display:flex; justify-content:flex-end; margin-bottom:8px;">
            <button onclick="lockAdminDrawer()" style="background:#e53e3e; color:white; border:none; border-radius:6px; padding:4px 10px; font-size:11px; font-weight:bold; cursor:pointer;">
                🔒 <span data-i18n="lockBtn">قفل الأدوات</span>
            </button>
        </div>

        <!-- قسم 1: إضافة / تعديل محطة -->
        <div class="drawer-section">
            <button class="accordion-btn" onclick="toggleAccordion('station-form-content', this)">
                <span>➕ إضافة / تعديل محطة</span><span class="arrow">▼</span>
            </button>
            <div id="station-form-content" class="accordion-content collapsed">
                <label>المسار / البدال:</label>
                <select id="direction"></select>
                <label>النقطة الكيلومترية (PK):</label>
                <input type="text" id="pk" placeholder="215+620" />
                <label>اسم المحطة / المنشأة:</label>
                <input type="text" id="stationName" placeholder="Ouvrage / Aire..." />
                <label>شعار الباحة (اختياري):</label>
                <input type="text" id="stationLogo" placeholder="afriquia.png" style="direction:ltr;" />
                <button class="action-btn btn-green" onclick="addOrUpdateStation()">+ إضافة للخريطة</button>
                <button class="action-btn btn-gray" style="display:none;" onclick="cancelStationEdit()">✖ إلغاء</button>
            </div>
        </div>

        <!-- قسم 2: أدوات المسار والبيانات -->
        <div class="drawer-section">
            <button class="accordion-btn" onclick="toggleAccordion('route-tools-content', this)">
                <span>🛠️ أدوات المسار والبيانات</span><span class="arrow">▼</span>
            </button>
            <div id="route-tools-content" class="accordion-content collapsed">
                <button class="action-btn btn-purple" onclick="toggleEditRoute()">✏️ تعديل مسار الطريق</button>
                <button class="action-btn btn-yellow" onclick="downloadRouteCoords()">💾 تحميل إحداثيات المسار</button>
                <button class="action-btn btn-yellow" onclick="exportToCSV()">📥 تصدير إلى Excel (CSV)</button>
            </div>
        </div>

        <!-- قسم 3: المحطات المسجلة -->
        <div class="drawer-section">
            <button class="accordion-btn" onclick="toggleAccordion('stations-accordion-content', this)">
                <span>📋 المحطات المسجلة (<span id="stations-count">0</span>)</span><span class="arrow">▼</span>
            </button>
            <div id="stations-accordion-content" class="accordion-content collapsed">
                <div id="stations-list-container"></div>
                <button class="action-btn btn-red" style="margin-top:8px;" onclick="clearStations()">🗑️ مسح الكل</button>
            </div>
        </div>

        <!-- قسم 4: مسار الدورية -->
        <div class="drawer-section">
            <button class="accordion-btn" style="background:#ebf8ff; border-color:#90cdf4;" onclick="toggleAccordion('patrol-circuit-content', this)">
                <span>🚓 مسار الدورية وحساب الكيلومترات</span><span class="arrow">▼</span>
            </button>
            <div id="patrol-circuit-content" class="accordion-content collapsed">
                <label>اختر المحور / البدال:</label>
                <select id="patrol-route-select"></select>
                <div style="display:flex; gap:5px; margin-top:4px;">
                    <div style="flex:1;"><label>من (PK):</label><input type="text" id="patrol-start-pk" placeholder="199+000" /></div>
                    <div style="flex:1;"><label>إلى (PK):</label><input type="text" id="patrol-end-pk" placeholder="209+100" /></div>
                </div>
                <button class="action-btn btn-green" onclick="addPatrolSegment()">+ إضافة مقطع للدورية</button>
                <div class="mileage-box">
                    <span>المسافة الإجمالية للدورية:</span>
                    <strong id="total-patrol-km" style="font-size:15px; color:#2b6cb0;">0.000 km</strong>
                </div>
                <div id="patrol-segments-list" style="margin-top:6px; max-height:140px; overflow-y:auto;"></div>
                <div style="display:flex; gap:5px; margin-top:8px;">
                    <button class="action-btn btn-purple" style="margin:0;" onclick="toggleCarSimulation()">▶️ تحريك السيارة</button>
                    <button class="action-btn btn-gray" style="margin:0; width:auto; padding:0 10px;" onclick="resetCarSimulation()">⏹️</button>
                </div>
                <div id="car-live-status" style="font-size:11px; text-align:center; margin-top:5px; color:#2d3748; font-weight:bold;"></div>
                <button class="action-btn btn-yellow" onclick="exportPatrolCSV()">📥 تصدير تقرير الكيلومترات</button>
                <button class="action-btn btn-red" onclick="clearPatrolCircuit()">🗑️ مسح مسار الدورية</button>
            </div>
        </div>
    `;

    // 3. إظهار لوحة Excel
    const excelDrawer = document.getElementById('excel-drawer');
    if (excelDrawer) {
        excelDrawer.style.display = 'block';
        excelDrawer.innerHTML = `
            <div class="excel-header">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <input type="file" id="excel-file-input" accept=".xlsx, .xls, .csv" style="display:none;" onchange="handleExcelUpload(event)" />
                    <button class="nav-btn btn-green" onclick="document.getElementById('excel-file-input').click()">📂 استيراد Excel / CSV</button>
                    <button class="nav-btn btn-yellow" onclick="exportAuditedExcel()">📥 تصدير الملف المدقق</button>
                </div>
                <button class="nav-btn btn-red" style="padding:4px 8px;" onclick="toggleExcelDrawer()">✖</button>
            </div>
            <div id="excel-summary-bar" class="excel-summary-bar">يرجى استيراد ملف لبدء التدقيق...</div>
            <div class="excel-table-wrapper">
                <table id="excel-audit-table">
                    <thead><tr>
                        <th>Date</th><th>Poste</th><th>Mobile</th><th>Réel</th><th>Théorique</th>
                        <th>Ecart</th><th>KM Comp.</th><th>Détail</th><th>Observations</th><th>خريطة</th>
                    </tr></thead>
                    <tbody id="excel-table-body"></tbody>
                </table>
            </div>
        `;
    }

    // 4. تهيئة منطق الأدوات (هنا تضع كل دوال التعديل/الدورية/التدقيق)
    initAdminLogic();

    // 5. ملء القوائم المنسدلة بالمسارات
    setTimeout(populateAdminSelects, 500);
})();

// ============ منطق الأدوات الإدارية ============
// (هنا تنسخ دوال script.js القديمة المتعلقة بـ:
//  addOrUpdateStation, toggleEditRoute, addPatrolSegment,
//  toggleCarSimulation, handleExcelUpload, exportAuditedExcel, ...)

function initAdminLogic() {
    // مثال: ملء قائمة "المسار" في إضافة محطة
    window.populateAdminSelects = function() {
        const dirSel = document.getElementById('direction');
        const patrolSel = document.getElementById('patrol-route-select');
        if (!dirSel || !patrolSel) return;
        dirSel.innerHTML = '';
        patrolSel.innerHTML = '';
        Object.values(loadedLines).forEach(function(r) {
            if (r.info.isReverse) return; // فقط الاتجاه الأصلي
            const opt = '<option value="' + r.info.id + '">' + r.info.name + ' (' + r.info.id + ')</option>';
            dirSel.innerHTML += opt;
            patrolSel.innerHTML += opt;
        });
    };
}

function toggleControlDrawer() {
    document.getElementById('control-drawer').classList.toggle('collapsed');
}

function toggleAccordion(id, btn) {
    const content = document.getElementById(id);
    if (!content) return;
    content.classList.toggle('collapsed');
    const arrow = btn.querySelector('.arrow');
    if (arrow) arrow.textContent = content.classList.contains('collapsed') ? '▼' : '▲';
}

function lockAdminDrawer() {
    document.getElementById('control-drawer').classList.add('collapsed');
}

// ⚠️ هنا تُضاف بقية دوال الأدوات (التي كانت في script.js القديم):
// - addOrUpdateStation / cancelStationEdit / clearStations
// - toggleEditRoute / downloadRouteCoords / exportToCSV
// - addPatrolSegment / toggleCarSimulation / resetCarSimulation
// - exportPatrolCSV / clearPatrolCircuit
// - handleExcelUpload / exportAuditedExcel / filterExcelRows
// - toggleExcelDrawer
// انسخها كما هي من script.js القديم — لا تحتاج تعديلاً.