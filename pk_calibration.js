// =========================================================
// pk_calibration.js — معايرة PK (App ↔ Real)
// نسخة موحّدة: استيفاء خطي في الاتجاهين + دعم كل المحاور
// =========================================================
const PK_CALIBRATION_TABLE = {
    "A3": [
        { appPK: 199.000, realPK: 199.000 },
        { appPK: 215.000, realPK: 215.000 },
        { appPK: 227.992, realPK: 228.000 },
        { appPK: 231.960, realPK: 232.000 },
        { appPK: 232.960, realPK: 233.000 },
        { appPK: 235.950, realPK: 236.000 },
        { appPK: 241.969, realPK: 242.000 },
        { appPK: 247.940, realPK: 248.000 },
        { appPK: 248.923, realPK: 249.000 },
        { appPK: 261.891, realPK: 262.000 },
        { appPK: 273.801, realPK: 274.000 },
        { appPK: 281.740, realPK: 282.000 },
        { appPK: 425.000, realPK: 425.260 }
    ],
    "A301": [
        { appPK: 0.000, realPK: 0.000 }
    ],
    "VOIE ACCÈS PALMERAIE": [
        { appPK: 0.000, realPK: 0.000 }
    ]
};

function findCalibrationTableForRoute(routeName) {
    const clean = String(routeName || "").trim().toUpperCase();
    for (const key of Object.keys(PK_CALIBRATION_TABLE)) {
        if (clean.indexOf(key.toUpperCase()) !== -1) return PK_CALIBRATION_TABLE[key];
    }
    return null;
}

// استيفاء خطي عام
function interpolate(table, fromKey, toKey, value) {
    if (!table || table.length < 2) return value;
    if (value <= table[0][fromKey]) return value + (table[0][toKey] - table[0][fromKey]);
    if (value >= table[table.length - 1][fromKey]) {
        const last = table[table.length - 1];
        return value + (last[toKey] - last[fromKey]);
    }
    for (let i = 0; i < table.length - 1; i++) {
        const p1 = table[i], p2 = table[i + 1];
        if (value >= p1[fromKey] && value <= p2[fromKey]) {
            const ratio = (value - p1[fromKey]) / (p2[fromKey] - p1[fromKey]);
            return p1[toKey] + ratio * (p2[toKey] - p1[toKey]);
        }
    }
    return value;
}

// App → Real (للعرض للمستخدم)
window.getCalibratedPK = function(routeName, rawAppPK) {
    const table = findCalibrationTableForRoute(routeName);
    return interpolate(table, 'appPK', 'realPK', rawAppPK);
};

// Real → App (لرسم العلامات والمنشآت)
window.getRawAppPKFromReal = function(routeName, targetRealPK) {
    const table = findCalibrationTableForRoute(routeName);
    return interpolate(table, 'realPK', 'appPK', targetRealPK);
};