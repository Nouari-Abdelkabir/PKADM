// =========================================================
// ملف مستقل للتحكم بأرقام الهواتف حسب المحاور والبدالات والمنشآت
// (dispatch_zones.js)
// =========================================================

// 1. قواعد تقسيم المحاور الرئيسية حسب النقطة الكيلومترية (PK)
// أي بدال أو باحة استراحة قريبة من المحور تتبع تلقائياً نفس القاعدة!
const CUSTOM_DISPATCH_RULES = [
    // =====================================================
    // محور الدار البيضاء - مراكش - أكادير (A3)
    // =====================================================
    {
        axe: "A3",              //   (الدار البيضاء ➔ مراكش PK 199)
        minPK: 0.000,
        maxPK: 199.000,
        phone: "212667822774"   // الرقم 1 (المركز مراكش)
    },
    {
        axe: "A3",              //   (مراكش PK 199 ➔ أكادير)
        minPK: 199.001,
        maxPK: 450.000,
        phone: "212662053193"   // الرقم 2 (المركز أكادير)
    },

    // =====================================================
    // محور الرباط - الدار البيضاء - الجديدة - آسفي (A1)
    // =====================================================
    {
        axe: "A1",              // الرباط ➔ الدار البيضاء ➔ الجديدة ➔ آسفي
        minPK: 0.000,
        maxPK: 309.980,
        phone: "212618160586"
    },

    // =====================================================
    // محور الرباط - فاس - تازة - وجدة (A2)
    // =====================================================
    {
        axe: "A2",              // سيدي علال البحراوي ➔ فاس ➔ وجدة
        minPK: 0.000,
        maxPK: 494.900,
        phone: "212618160586"
    },

    // =====================================================
    // محور برشيد - خريبكة - بني ملال (A4)
    // =====================================================
    {
        axe: "A4",              // برشيد ➔ خريبكة ➔ وادي زم ➔ بني ملال
        minPK: 0.000,
        maxPK: 172.500,
        phone: "212618160586"
    },

    // =====================================================
    // محور القنيطرة - العرائش - طنجة - ميناء طنجة المتوسط (A5)
    // =====================================================
    {
        axe: "A5",              // القنيطرة الشمال ➔ طنجة المتوسط
        minPK: 0.000,
        maxPK: 306.700,
        phone: "212618160586"
    },

    // =====================================================
    // محور تطوان - المضيق - الفنيدق (A7)
    // =====================================================
    {
        axe: "A7",              // تطوان ➔ المضيق ➔ سمير ➔ الفنيدق
        minPK: 0.000,
        maxPK: 28.500,
        phone: "212618160586"
    },

    // =====================================================
    // الطرق المدارية والوصلات المرقمة (A101 / A301 / A501...)
    // =====================================================
    {
        axe: "A101",            // الطريق المداري للدار البيضاء / الرباط (إن وُجد بهذا الرمز)
        minPK: 0.000,
        maxPK: 999.000,
        phone: "212618160586"
    },
     {
        axe: "A31",            // وصلة مراكش النخيل
        minPK: 0.000,
        maxPK: 32.000,
        phone: "212618160586"
    },
    {
        axe: "A301",            // وصلة مراكش النخيل
        minPK: 0.000,
        maxPK: 13.000,
        phone: "212667822774"
    },
    {
        axe: "A501",            // وصلة طنجة / ملوسة
        minPK: 0.000,
        maxPK: 999.000,
        phone: "212618160586"
    }
];

// 2. ربط الوصلات البعيدة (Pénétrantes) والطرق الوطنية والبدالات الخاصة بالاسم
const SPECIAL_BRANCH_RULES = [
    // --- وصلات تابعة للمركز 1 على محور A3 (الدار البيضاء - مراكش PK 199) ---
    {
        keywords: ["A301", "PALMERAIE", "JBILAT", "AEROPORT", "NOUACEUR", "194", "153"],
        phone: "212667822774"
    },

    // --- وصلات تابعة للمركز 2 على محور A3 (مراكش PK 199 - أكادير) ---
    {
        keywords: ["TAMNASOURTE", "TAMANSOURT", "TARGA", "VOIE ACCE TARGA", "AGADIR", "AMSKROUD", "227", "278"],
        phone: "212662053193"
    },

    // --- وصلات الربط الوطنية والطرق المدارية الأخرى ---
    {
        keywords: ["CONTOURNEMENT", "RABAT", "SALA AL JADIDA", "TAMESNA", "EL MENZEH", "OUMAZZA"],
        phone: "212618160586"
    },
    {
        keywords: ["RN2", "TETOUAN", "FNIDEQ", "TANGER MED"],
        phone: "212618160586"
    }
];

// رقم الطوارئ الافتراضي لأي مسار غير مدرج أعلاه
const FALLBACK_DISPATCH_PHONE = "212618160586";


// =========================================================
// الدالة الرئيسية لتحديد الرقم (تعمل على المحاور والبدالات والوصلات)
// =========================================================
window.getDispatchPhoneForLocation = function(lat, lon, routeId) {
    if (typeof loadedLines === 'undefined' || typeof turf === 'undefined') {
        return FALLBACK_DISPATCH_PHONE;
    }

    const rObj = (routeId && loadedLines[routeId]) ? loadedLines[routeId] : null;
    const rawRouteName = rObj ? String(rObj.info.name || "").toUpperCase() : "";

    // الخطوة 1: التحقق من الوصلات والبدالات الخاصة البعيدة أولاً
    for (let i = 0; i < SPECIAL_BRANCH_RULES.length; i++) {
        const branch = SPECIAL_BRANCH_RULES[i];
        if (branch.keywords.some(kw => rawRouteName.includes(kw.toUpperCase()))) {
            return branch.phone;
        }
    }

    // الخطوة 2: إذا كان المستعمل مباشرة فوق أحد المحاور الرئيسية المعرّفة في CUSTOM_DISPATCH_RULES
    let targetAxe = null;
    let targetPK = null;

    if (rObj) {
        const cleanAxe = rawRouteName.split(' - ')[0].trim();
        const isMainAxe = CUSTOM_DISPATCH_RULES.some(r => cleanAxe === r.axe.toUpperCase());

        if (isMainAxe) {
            targetAxe = cleanAxe;
            const userPt = turf.point([lon, lat]);
            const snap = turf.nearestPointOnLine(rObj.line, userPt, { units: 'kilometers' });
            const totalLen = turf.length(rObj.line, { units: 'kilometers' });
            const distFromStart = rObj.info.isReverse ? (totalLen - snap.properties.location) : snap.properties.location;
            
            targetPK = rObj.info.startPK + distFromStart;
            if (typeof window.getCalibratedPK === 'function') {
                targetPK = window.getCalibratedPK(rObj.info.name, targetPK);
            }
        }
    }

    // الخطوة 3: إذا كان المستعمل في بدال، أو ممر (Bretelle)، أو باحة استراحة، أو طريق ربط:
    // نُقطر موقعه جغرافياً على أقرب محور رئيسي لنعرف لأي محور ولأي PK ينتمي هذا البدال!
    if (!targetAxe || targetPK === null) {
        const userPt = turf.point([lon, lat]);
        let minDistKm = Infinity;

        Object.values(loadedLines).forEach(function(lineObj) {
            if (lineObj.info.isReverse) return;
            const candidateAxe = String(lineObj.info.name || "").split(' - ')[0].trim().toUpperCase();
            const isKnownMainAxe = CUSTOM_DISPATCH_RULES.some(r => candidateAxe === r.axe.toUpperCase());

            if (isKnownMainAxe) {
                const snap = turf.nearestPointOnLine(lineObj.line, userPt, { units: 'kilometers' });
                if (snap.properties.dist < minDistKm) {
                    minDistKm = snap.properties.dist;
                    targetAxe = candidateAxe;
                    targetPK = lineObj.info.startPK + snap.properties.location;

                    if (typeof window.getCalibratedPK === 'function') {
                        targetPK = window.getCalibratedPK(lineObj.info.name, targetPK);
                    }
                }
            }
        });
    }

    // الخطوة 4: مطابقة المحور والـ PK مع جدول المقاطع لإرجاع رقم الهاتف الصحيح
    if (targetAxe && targetPK !== null) {
        const matchedRule = CUSTOM_DISPATCH_RULES.find(function(rule) {
            return targetAxe === rule.axe.toUpperCase() &&
                   targetPK >= rule.minPK &&
                   targetPK <= rule.maxPK;
        });
        if (matchedRule) {
            return matchedRule.phone;
        }
    }

    return FALLBACK_DISPATCH_PHONE;
};
