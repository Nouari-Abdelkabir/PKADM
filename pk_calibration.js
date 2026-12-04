// =========================================================
// نظام نقاط البداية المرجعية الميدانية لجميع المقاطع (pk_calibration.js)
// =========================================================
const PK_CALIBRATION_TABLE = {
    // 1. محور الطريق السيار A3
    "A3": [
        { appPK: 0.000, realPK: 0.000 },     // بداية المقطع من الدار البيضاء
        { appPK: 108.202, realPK: 108.000 }, // نقطة مرجعية عند مشرع بن عبو
        
        { appPK:  197.998, realPK: 198.000 }, // نهاية المقطع الأول قبل مراكش

        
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

    // 2. مثال لإضافة أي مقطع أو طريق آخر مستقبلاً (غيّر الاسم حسب routes.js)
    "VOIE ACCÈS PALMERAIE": [
        { appPK: 0.000, realPK: 0.000 },
       
    ]
};

// دالة مساعدة تجلب الجدول المطابق لاسم أي طريق أو مقطع
function findCalibrationTableForRoute(routeName) {
    const cleanName = String(routeName || "").trim().toUpperCase();
    const keys = Object.keys(PK_CALIBRATION_TABLE);
    for (let i = 0; i < keys.length; i++) {
        if (cleanName.indexOf(keys[i].toUpperCase()) !== -1) {
            return PK_CALIBRATION_TABLE[keys[i]];
        }
    }
    return null;
}

// 1. من التطبيق إلى الواقع (عند النقر أو السير بـ GPS)
window.getCalibratedPK = function(routeName, rawAppPK) {
    const table = findCalibrationTableForRoute(routeName);
    if (!table || table.length === 0) return rawAppPK;

    let activeAnchor = null;
    for (let i = 0; i < table.length; i++) {
        if (rawAppPK >= table[i].appPK) {
            activeAnchor = table[i];
        } else {
            break;
        }
    }

    if (!activeAnchor) return rawAppPK;
    return activeAnchor.realPK + (rawAppPK - activeAnchor.appPK);
};

// 2. دالة عكسية (لرسم المربعات الزرقاء والتشوير والمنشآت)
window.getRawAppPKFromReal = function(routeName, targetRealPK) {
    const table = findCalibrationTableForRoute(routeName);
    if (!table || table.length === 0) return targetRealPK;

    let activeAnchor = null;
    for (let i = 0; i < table.length; i++) {
        if (targetRealPK >= table[i].realPK) {
            activeAnchor = table[i];
        } else {
            break;
        }
    }

    if (!activeAnchor) return targetRealPK;
    return activeAnchor.appPK + (targetRealPK - activeAnchor.realPK);
};







// دالة عكسية: تعطي المسافة الحقيقية على الخريطة (App PK) المقابلة لأي رقم كيلومتري واقعي (Real PK)
window.getRawAppPKFromReal = function(routeName, targetRealPK) {
    const cleanName = String(routeName || "").toUpperCase();
    let table = null;

    if (cleanName.indexOf("A3") !== -1) {
        table = PK_CALIBRATION_TABLE["A3"];
    }

    if (!table || table.length < 2) return targetRealPK;
    if (targetRealPK <= table.at(0).realPK) return targetRealPK;
    if (targetRealPK >= table.at(-1).realPK) return targetRealPK;

    for (let i = 0; i < table.length - 1; i++) {
        const p1 = table[i];
        const p2 = table[i + 1];

        if (targetRealPK >= p1.realPK && targetRealPK <= p2.realPK) {
            const ratio = (targetRealPK - p1.realPK) / (p2.realPK - p1.realPK);
            return p1.appPK + ratio * (p2.appPK - p1.appPK);
        }
    }

    return targetRealPK;
};
