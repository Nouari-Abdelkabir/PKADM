// =========================================================
// نظام المعايرة الخطية الناعمة للنقاط الكيلومترية لجميع المقاطع (pk_calibration.js)
// =========================================================
const PK_CALIBRATION_TABLE = {
    // 1. محور الطريق السيار A3
    "A3": [
        { appPK: 0.000, realPK: 0.000 },
        { appPK: 108.202, realPK: 108.000 },
        { appPK: 159.000, realPK: 159.100 },
        { appPK: 194.000, realPK: 194.000 },
        { appPK: 197.930, realPK: 198.000 },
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
        { appPK: 289.946, realPK: 290.000 },
        { appPK: 309.960, realPK: 310.000 },
        { appPK: 418.650, realPK: 418.610 },
        { appPK: 429.840, realPK: 429.800 }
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
    ],
    // 3. وصلة Bifurcation (Bretelle 1)
    "Raccordement (Bretelle EC)": [
        { appPK: 92.000, realPK: 92.000 },
        { appPK: 93.213, realPK: 93.000 }
    ],

    // 4. محور الطريق السيار A1 (الرباط - الدار البيضاء)
    "A1": [
        { appPK: 0.000, realPK: 0.000 },
        { appPK: 59.881, realPK: 59.890 },
        { appPK: 86.906, realPK: 86.710 },
        { appPK: 92.100, realPK: 92.000 },
        { appPK: 93.010, realPK: 93.000 },
        { appPK: 142.870, realPK: 142.870 },
        { appPK: 177.795, realPK: 178.000 },
        { appPK: 189.150, realPK: 189.240 },
        { appPK: 309.966, realPK: 310.000 }
    ],
     // 5. محور الطريق السيار A4 (برشيد - خريبكة - بني ملال)
    "A4": [
        { appPK: 0.000,   realPK: 0.000 },
        { appPK: 1.000,   realPK: 1.000 },
        { appPK: 14.997,  realPK: 15.040 },
        { appPK: 76.975,  realPK: 77.000 },
        { appPK: 77.000,  realPK: 77.000 },
        { appPK: 119.285, realPK: 119.300 },
        { appPK: 151.125, realPK: 151.140 },
        { appPK: 171.090, realPK: 171.060 },
        { appPK: 172.475, realPK: 172.460 }
    ],
        // 6. محور الطريق السيار A7 (تطوان - المضيق - الفنيدق)
    "A7": [
        { appPK: 0.000,  realPK: 0.000 },   // تطوان
        { appPK: 16.040, realPK: 16.060 },  // المضيق (عدّل appPK حسب قراءة الشريط الأزرق)
        { appPK: 28.495, realPK: 28.500 }   // الفنيدق
    ],
     // 7. محور الطريق السيار A5 (الرباط - القنيطرة - طنجة المتوسط)
    "A5": [
        { appPK: 0.000,   realPK: 0.000 },   // الرباط
        { appPK: 16.520,   realPK: 16.560 },
        { appPK: 38.660,   realPK: 38.610 },
        { appPK: 52.240,   realPK: 52.160 },
        { appPK: 78.090,   realPK: 78.000 },
        { appPK: 116.176, realPK: 116.000 },

        { appPK: 116.000, realPK: 116.000 },
        { appPK: 118.770, realPK: 118.770 },
        { appPK: 151.330, realPK: 151.300 },
        { appPK: 184.500, realPK: 184.440 },
        { appPK: 222.750, realPK: 222.580 },
        { appPK: 256.790, realPK: 256.260 },
        { appPK: 265.260, realPK: 265.000 },
        { appPK: 275.900, realPK: 275.910 },
        { appPK: 289.450, realPK: 289.000 },
        { appPK: 306.430, realPK: 305.400 },
        
        
    ],
    // 8. محور الطريق السيار A2 (الرباط - فاس - وجدة)
    "A2": [
        { appPK: 15.000,   realPK: 15.000 },   // سيدي علال البحراوي (الرباط)
        { appPK: 128.240,   realPK: 128.000 },
        { appPK: 132.310,   realPK: 132.000 },
        { appPK: 172.960,   realPK: 173.000 },

        { appPK: 173.000,   realPK: 173.000 },
        { appPK: 399.840,   realPK: 400.000 },
        { appPK: 401.920,   realPK: 402.000 },
        { appPK: 492.561, realPK: 492.350 }  // وجدة   401+729
    ]

};

// دالة مساعدة تجلب الجدول المطابق لاسم أي طريق
function findCalibrationTableForRoute(routeName) {
    const cleanName = String(routeName || "").split(' - ').at(0).trim().toUpperCase();
    const keys = Object.keys(PK_CALIBRATION_TABLE);
    for (let i = 0; i < keys.length; i++) {
        if (cleanName === keys[i].trim().toUpperCase()) {
            return PK_CALIBRATION_TABLE[keys[i]];
        }
    }
    return null;
}

// 1. من التطبيق إلى الواقع (للخريطة و GPS)
// 1. من التطبيق إلى الواقع (للخريطة و GPS)
window.getCalibratedPK = function(routeName, rawAppPK) {
    const table = findCalibrationTableForRoute(routeName);
    if (!table || table.length < 2) return rawAppPK;

    if (rawAppPK <= table.at(0).appPK) {
        return table.at(0).realPK + (rawAppPK - table.at(0).appPK);
    }
    if (rawAppPK >= table.at(-1).appPK) {
        return table.at(-1).realPK + (rawAppPK - table.at(-1).appPK);
    }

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

// 2. من الواقع إلى التطبيق (لرسم نقاط PK والتشوير والمنشآت)
window.getRawAppPKFromReal = function(routeName, targetRealPK) {
    const table = findCalibrationTableForRoute(routeName);
    if (!table || table.length < 2) return targetRealPK;

    if (targetRealPK <= table.at(0).realPK) {
        return table.at(0).appPK + (targetRealPK - table.at(0).realPK);
    }
    if (targetRealPK >= table.at(-1).realPK) {
        return table.at(-1).appPK + (targetRealPK - table.at(-1).realPK);
    }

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

