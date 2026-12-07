// =========================================================
// نظام المعايرة الخطية الناعمة للنقاط الكيلومترية لجميع المقاطع (pk_calibration.js)
// =========================================================
const PK_CALIBRATION_TABLE = {
    // 1. محور الطريق السيار A3
    "A3": [
        { appPK: 0.000, realPK: 0.000 },     // بداية المقطع من الدار البيضاء
        { appPK: 108.202, realPK: 108.000 }, // نقطة مرجعية عند مشرع بن عبو
        { appPK: 159.000, realPK: 159.100 },
        { appPK: 194.000, realPK: 194.000 },
        { appPK: 197.930, realPK: 198.000 }, // نهاية المقطع الأول قبل مراكش
        
        
        
        { appPK: 199.000, realPK: 199.000 },
        { appPK: 199.990, realPK: 200.000 },
        { appPK: 210.000, realPK: 210.000 },
        { appPK: 214.980, realPK: 215.000 },
        { appPK: 226.972, realPK: 227.000 },
        { appPK: 227.992, realPK: 228.000 },
        { appPK: 229.984, realPK: 230.000 },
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
   

    // 2. وصلة A301
    "A301": [
        { appPK: 0.000, realPK: 0.000 },
        
        { appPK: 13.077, realPK: 13.000 },
        { appPK: 13.850, realPK: 13.850 }
 ],
    // 3. وصلة Bifurcation (Bretelle 1)
    "Bifurcation (Bretelle 1)": [
        { appPK: 198.000, realPK: 198.000 },
        { appPK: 199.060, realPK: 199.000 }
    ]
};

// دالة مساعدة تجلب الجدول المطابق لاسم أي طريق (مرتبة من الأطول للأقصر لمنع خلط A301 مع A3)
function findCalibrationTableForRoute(routeName) {
    // استخراج اسم المحور الأساسي فقط (قبل أي شرطة مثل " - MC")
    const cleanName = String(routeName || "").split(' - ').at(0).trim().toUpperCase();
    
    const keys = Object.keys(PK_CALIBRATION_TABLE);
    for (let i = 0; i < keys.length; i++) {
        // التطابق التام (===) يمنع "A3" من سرقة "A301"
        if (cleanName === keys[i].trim().toUpperCase()) {
            return PK_CALIBRATION_TABLE[keys[i]];
        }
    }
    return null;
}




// 1. من التطبيق إلى الواقع (توزيع تدريجي ناعم يمنع تكرار أي PK مرتين)
window.getCalibratedPK = function(routeName, rawAppPK) {
    const table = findCalibrationTableForRoute(routeName);
    if (!table || table.length < 2) return rawAppPK;

    if (rawAppPK <= table.at(0).appPK) return rawAppPK;
    if (rawAppPK >= table.at(-1).appPK) return rawAppPK;

    for (let i = 0; i < table.length - 1; i++) {
        const p1 = table[i];
        const p2 = table[i + 1];

        if (rawAppPK >= p1.appPK && rawAppPK <= p2.appPK) {
            const ratio = (rawAppPK - p1.appPK) / (p2.appPK - p1.appPK);
            return p1.realPK + ratio * (p2.realPK - p1.realPK);
        }
    }

    return rawAppPK;
};

// 2. دالة عكسية (ترسم المربعات الزرقاء والتشوير والمنشآت في موقعها الفريد الدقيق)
window.getRawAppPKFromReal = function(routeName, targetRealPK) {
    const table = findCalibrationTableForRoute(routeName);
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
