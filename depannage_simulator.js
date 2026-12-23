/**
 * محاكي فاتورة وتعريفة الإغاثة وقطر المركبات - PK ADM
 * مدمج تلقائياً داخل قائمة الإعدادات (#future-settings-sections)
 */
(function () {
    'use strict';

    // 1. قاعدة بيانات المقاطع والشركات المعتمدة والتعريفات المرجعية ADM
    const DEPANNAGE_SECTIONS = [
        
        
        {
            id: 'settat_centre_bifurcation_beni_mellal',
            nameAr: 'وسط سطات - مفرق بني ملال',
            nameFr: 'Settat Centre - Bifurcation Béni Mellal',
            company: 'DEP TRANS ALMAHATA',
            phones: [
                '05 23 40 35 35',
                '05 23 40 50 51',
                '05 23 40 11 12',
                '06 61 84 93 92',
                '06 61 62 08 22',
                '06 61 23 49 79',
                '06 61 23 21 39'
            ],
            exits: [

                { pk: 21.0, nameAr: ' 21 محطة الأداء النواصر  ', nameFr: 'Gare de péage Nouaceur 21  ' },
                { pk: 32.7, nameAr: ' محطة الأداء شمال برشيد  ', nameFr: 'Gare de péage Berchid Est ' },
                { pk: 52.7, nameAr: 'محطة الأداء شمال سطات', nameFr: 'Gare de péage Settat Nord' },
                { pk: 65.0, nameAr: 'محطة أداء وسط سطات', nameFr: 'Gare de péage Settat Centre' },
                { pk: 103.0, nameAr: 'محطة الأداء مشرع بن عبو', nameFr: 'Gare de péage Machraa Ben Abbou' },
                { pk: 127.0, nameAr: 'محطة الأداء صخور الرحامنة', nameFr: 'Gare de péage Skhour Rhamna' },
                { pk: 160.0, nameAr: 'محطة أداء بنجرير', nameFr: 'Gare de péage Benguerir' },
            ],
            tariffs: {
                surPlace: { base: 153 },
                remorquage: {
                    lt3_5: { fixed: 189, perKm: 8 },
                    t3_5_8: { fixed: 180, perKm: 9 },
                    t8_24: { fixed: 216, perKm: 9 },
                    t24_40: { fixed: 261, perKm: 10 },
                    gt40: { fixed: 261, perKm: 10 }
                },
                accident: {
                    lt3_5: { fixed: 495, hourly: false },
                    t3_5_8: { fixed: 801, hourly: false },
                    t8_18: { fixed: 945, hourly: true },
                    t18_24: { fixed: 1224, hourly: true },
                    t24_40: { fixed: 1507, hourly: true },
                    gt40: { fixed: 2637, hourly: true }
                },
                taxi: { fixed: 184, perKm: 3 },
                depot: { halfDay: 18 }
            }
        },
        {
            id: 'skhour_rhamna_settat_centre',
            nameAr: 'صخور الرحامنة - وسط سطات',
            nameFr: 'Skhour Rhamna - Settat Centre',
            company: 'DEP TRANS ALMAHATA',
            phones: [
                '05 23 40 35 35',
                '05 23 40 50 51',
                '06 61 84 93 92',
                '06 61 62 08 22',
                '06 61 23 49 79',
                '06 61 23 21 39'
            ],
            exits: [
                { pk: 52.7, nameAr: 'محطة الأداء شمال سطات', nameFr: 'Gare de péage Settat Nord' },
                { pk: 65.0, nameAr: 'محطة أداء وسط سطات', nameFr: 'Gare de péage Settat Centre' },
                { pk: 103.0, nameAr: 'محطة الأداء مشرع بن عبو', nameFr: 'Gare de péage Machraa Ben Abbou' },
                { pk: 127.0, nameAr: 'محطة الأداء صخور الرحامنة', nameFr: 'Gare de péage Skhour Rhamna' },
                { pk: 160.0, nameAr: 'محطة أداء بنجرير', nameFr: 'Gare de péage Benguerir' },
                { pk: 13.5, isA301: true, nameAr: 'محطة الأداء مراكش النخيل', nameFr: 'Gare de péage Palmeraie' },
                { pk: 215.0, nameAr: 'محطة الأداء تامنصورت', nameFr: 'Gare de péage Tamansourt' },
                
            ],
            tariffs: {
                surPlace: { base: 153 },
                remorquage: {
                    lt3_5: { fixed: 189, perKm: 8 },
                    t3_5_8: { fixed: 180, perKm: 9 },
                    t8_24: { fixed: 216, perKm: 9 },
                    t24_40: { fixed: 261, perKm: 10 },
                    gt40: { fixed: 261, perKm: 10 }
                },
                accident: {
                    lt3_5: { fixed: 495, hourly: false },
                    t3_5_8: { fixed: 801, hourly: false },
                    t8_18: { fixed: 945, hourly: true },
                    t18_24: { fixed: 1224, hourly: true },
                    t24_40: { fixed: 1507, hourly: true },
                    gt40: { fixed: 2637, hourly: true }
                },
                taxi: { fixed: 184, perKm: 3 },
                depot: { halfDay: 18 }
            }
        },
        {
            id: 'benguerir_skhour_rhamna',
            nameAr: 'بنجرير - صخور الرحامنة',
            nameFr: 'Benguerir - Skhour Rhamna',
            company: 'ZIRAOUI INTER ASSISTANCE',
            phones: ['05 23 72 44 48', '06 67 65 43 48', '06 72 86 82 28', '06 61 73 96 75'],
            exits: [
                { pk: 103.0, nameAr: 'محطة الأداء مشرع بن عبو', nameFr: 'Gare de péage Machraa Ben Abbou' },
                { pk: 127.0, nameAr: 'محطة الأداء صخور الرحامنة', nameFr: 'Gare de péage Skhour Rhamna' },
                { pk: 160.0, nameAr: 'محطة الأداء بنجرير', nameFr: 'Gare de péage Benguerir' },
                { pk: 13.5, isA301: true, nameAr: 'محطة الأداء مراكش النخيل', nameFr: 'Gare de péage Palmeraie' },

                { pk: 215.0, nameAr: 'محطة الأداء تامنصورت', nameFr: 'Gare de péage Tamansourt' },
            ],
            tariffs: {
                surPlace: { base: 153 },
                remorquage: {
                    lt3_5: { fixed: 189, perKm: 8 },
                    t3_5_8: { fixed: 180, perKm: 9 },
                    t8_24: { fixed: 216, perKm: 9 },
                    t24_40: { fixed: 261, perKm: 10 },
                    gt40: { fixed: 261, perKm: 10 }
                },
                accident: {
                    lt3_5: { fixed: 495, hourly: false },
                    t3_5_8: { fixed: 801, hourly: false },
                    t8_18: { fixed: 945, hourly: true },
                    t18_24: { fixed: 1224, hourly: true },
                    t24_40: { fixed: 1507, hourly: true },
                    gt40: { fixed: 2637, hourly: true }
                },
                taxi: { fixed: 184, perKm: 3 },
                depot: { halfDay: 18 }
            }
        },
        {
            id: 'loudaya_benguerir',
            nameAr: 'لوداية - بنجرير ',
            nameFr: 'Loudaya - Benguerir',
            company: 'INT ASSISTANCE',
            phones: ['05 22 09 30 88', '05 22 09 30 89', '05 28 23 79 02'],
            exits: [
                { pk: 249.0, nameAr: 'محطة الأداء لوداية  ', nameFr: 'Gare de péage Loudaya' },
                { pk: 215.0, nameAr: 'محطة الأداء تامنصورت', nameFr: 'Gare de péage Tamansourt' },
                { pk: 232.0, nameAr: 'محطة الأداء تاركة', nameFr: 'Gare de péage Targa' },
                { pk: 282.2, nameAr: 'محطة أداء شيشاوة', nameFr: 'Gare de péage chichaoua ' },
                { pk: 13.5, isA301: true, nameAr: 'محطة الأداء مراكش النخيل', nameFr: 'Gare de péage Palmeraie' },

                { pk: 160.0, nameAr: 'محطة الأداء بنجرير', nameFr: 'Gare de péage Benguerir' }
            ],
            tariffs: {
                surPlace: { base: 153 },
                remorquage: {
                    lt3_5: { fixed: 189, perKm: 8 },
                    t3_5_8: { fixed: 180, perKm: 9 },
                    t8_24: { fixed: 216, perKm: 9 },
                    t24_40: { fixed: 261, perKm: 10 },
                    gt40: { fixed: 261, perKm: 10 }
                },
                accident: {
                    lt3_5: { fixed: 495, hourly: false },
                    t3_5_8: { fixed: 801, hourly: false },
                    t8_18: { fixed: 945, hourly: true },
                    t18_24: { fixed: 1224, hourly: true },
                    t24_40: { fixed: 1507, hourly: true },
                    gt40: { fixed: 2637, hourly: true }
                },
                taxi: { fixed: 184, perKm: 3 },
                depot: { halfDay: 18 }
            }
        },
        // أضفه داخل DEPANNAGE_SECTIONS:
        {
            id: 'penetrante_marrakech_a301',
            axe: 'A301',
            nameAr: 'مدخل مراكش النخيل (A301) [PK 0 ➔ 13.5]',
            nameFr: 'Pénétrante Marrakech Palmeraie (A301) [PK 0 ➔ 13.5]',
            company: 'INT ASSISTANCE',
            phones: ['05 22 09 30 88', '05 22 09 30 89', '05 28 23 79 02'],
            exits: [
                { pk: 0.0, nameAr: 'مفترق الطريق السيار أكادير  ', nameFr: 'Bifurcation Agadir' },
                { pk: 13.5, isA301: true, nameAr: 'محطة الأداء مراكش النخيل', nameFr: 'Gare de péage Palmeraie' },
                 { pk: 215.0, nameAr: 'محطة الأداء تامنصورت', nameFr: 'Gare de péage Tamansourt' },
            ],
            tariffs: {
                surPlace: { base: 153 },
                remorquage: {
                    lt3_5: { fixed: 189, perKm: 8 },
                    t3_5_8: { fixed: 180, perKm: 9 },
                    t8_24: { fixed: 216, perKm: 9 },
                    t24_40: { fixed: 261, perKm: 10 },
                    gt40: { fixed: 261, perKm: 10 }
                },
                accident: {
                    lt3_5: { fixed: 495, hourly: false },
                    t3_5_8: { fixed: 801, hourly: false },
                    t8_18: { fixed: 945, hourly: true },
                    t18_24: { fixed: 1224, hourly: true },
                    t24_40: { fixed: 1507, hourly: true },
                    gt40: { fixed: 2637, hourly: true }
                },
                taxi: { fixed: 184, perKm: 3 },
                depot: { halfDay: 18 }
            }
        },
        {
            id: 'imintanout_loudaya',
            nameAr: 'إمنتانوت - لوداية',
            nameFr: 'Imintanout - Loudaya',
            company: 'GROUPEMENT INT ASSISTANCE-ROUTIER MULTI SERVICES',
            phones: ['05 22 09 30 87'],
            exits: [
                { pk: 249.0, nameAr: 'محطة الأداء لوداية  ', nameFr: 'Gare de péage Loudaya' },
                { pk: 215.0, nameAr: 'محطة الأداء تامنصورت', nameFr: 'Gare de péage Tamansourt' },
                { pk: 232.0, nameAr: 'محطة الأداء تاركة', nameFr: 'Gare de péage Targa' },
                { pk: 282.2, nameAr: 'محطة الأداء شيشاوة', nameFr: 'Gare de péage chichaoua ' },
                { pk: 310.900, nameAr: 'محطة الأداء إمنتانوت', nameFr: 'Gare de péage Imintanout' },
                { pk: 370.400, nameAr: 'محطة الأداء أركانة', nameFr: 'Gare de péage Argana' },
                { pk: 418.600, nameAr: 'محطة الأداء أمسكرود', nameFr: 'Gare de péage Amskroud' }
            ],
            tariffs: {
                surPlace: { base: 153 },
                remorquage: {
                    lt3_5: { fixed: 189, perKm: 8 },
                    t3_5_8: { fixed: 180, perKm: 9 },
                    t8_24: { fixed: 216, perKm: 9 },
                    t24_40: { fixed: 261, perKm: 10 },
                    gt40: { fixed: 261, perKm: 10 }
                },
                accident: {
                    lt3_5: { fixed: 495, hourly: false },
                    t3_5_8: { fixed: 801, hourly: false },
                    t8_18: { fixed: 945, hourly: true },
                    t18_24: { fixed: 1224, hourly: true },
                    t24_40: { fixed: 1507, hourly: true },
                    gt40: { fixed: 2637, hourly: true }
                },
                taxi: { fixed: 184, perKm: 3 },
                depot: { halfDay: 18 }
            }
        },
        {
            id: 'agadir_imintanout',
            nameAr: 'أكادير - إمنتانوت',
            nameFr: 'Agadir - Imintanout',
            company: 'Groupement CHAOUIA INTERASSISTANCE - GRAND SUD',
            phones: ['05 22 35 05 71', '05 22 35 05 73'],
            exits: [
                { pk: 249.0, nameAr: 'محطة الأداء لوداية  ', nameFr: 'Gare de péage Loudaya' },
                { pk: 215.0, nameAr: 'محطة الأداء تامنصورت', nameFr: 'Gare de péage Tamansourt' },
                { pk: 232.0, nameAr: 'محطة الأداء تاركة', nameFr: 'Gare de péage Targa' },
                { pk: 282.2, nameAr: 'محطة الأداء شيشاوة', nameFr: 'Gare de péage chichaoua ' },
                { pk: 310.900, nameAr: 'محطة الأداء إمنتانوت', nameFr: 'Gare de péage Imintanout' },
                { pk: 370.400, nameAr: 'محطة الأداء أركانة', nameFr: 'Gare de péage Argana' },
                { pk: 418.600, nameAr: 'محطة الأداء أمسكرود', nameFr: 'Gare de péage Amskroud' }
            ],
            tariffs: {
                surPlace: { base: 153 },
                remorquage: {
                    lt3_5: { fixed: 189, perKm: 8 },
                    t3_5_8: { fixed: 180, perKm: 9 },
                    t8_24: { fixed: 216, perKm: 9 },
                    t24_40: { fixed: 261, perKm: 10 },
                    gt40: { fixed: 261, perKm: 10 }
                },
                accident: {
                    lt3_5: { fixed: 495, hourly: false },
                    t3_5_8: { fixed: 801, hourly: false },
                    t8_18: { fixed: 945, hourly: true },
                    t18_24: { fixed: 1224, hourly: true },
                    t24_40: { fixed: 1507, hourly: true },
                    gt40: { fixed: 2637, hourly: true }
                },
                taxi: { fixed: 184, perKm: 3 },
                depot: { halfDay: 18 }
            }
        },
        
        
    ];

    // 1. حدود النقاط الكيلومترية لكل شركة جر على محور A3
    const SECTION_PK_BOUNDS = {
        settat_centre_bifurcation_beni_mellal: { min: 32.0, max: 52.7 },
        skhour_rhamna_settat_centre: { min: 52.7, max: 127.0 },
        benguerir_skhour_rhamna: { min: 127.0, max: 160.0 },
        loudaya_benguerir: { min: 160.0, max: 248.0 },
        imintanout_loudaya: { min: 248.0, max: 310.0 },
        agadir_imintanout: { min: 310.0, max: 425.0 },
        penetrante_marrakech_a301: { min: 0.0, max: 13.5 }
    };

    // تجميع جميع محطات الأداء الفريدة على محور A3 تلقائياً من مصفوفتك
    const ALL_A3_EXITS = (function () {
        const map = new Map();
        DEPANNAGE_SECTIONS.forEach(function (sec) {
            (sec.exits || []).forEach(function (ex) {
                if (!map.has(ex.pk)) map.set(ex.pk, ex);
            });
        });
        return Array.from(map.values()).sort(function (a, b) { return a.pk - b.pk; });
    })();

    // 2. قاموس الترجمة (العربية / الفرنسية)
        const I18N = {
        ar: {
            accordionBtn: '🚚 محاكاة لفاتورة الإغاثة',
            sectionLabel: 'المقطع الطرقي (محور A3):',
            currentPkLabel: 'نقطتك الحالية (PK):',
            syncGpsBtn: 'موقعي',
            directionLabel: 'اتجاه السير:',
            dirCA: 'CA (تصاعدي)',
            dirAC: 'AC (تنازلي)',
            exitModeNearest: '📍أقرب محطة أداء',
            exitModeCustom: ' 📍اختيار أي محطة أداء على محور A3',
            extraKmLabel: 'مسافة بعد المخرج (< 25 Km):',
            serviceTypeLabel: 'العمليات المطلوبة (اختيار متعدد):',
            srvRemorquage: 'قطر العربة ',
            srvSurPlace: 'إغاثة بعين المكان (153 DH / 30 د)',
            srvAccident: 'عمليات خاصة في حالة حادثة ',
            vehicleClassLabel: 'الوزن الإجمالي (PTC):',
            clsLt3_5: 'أقل من 3.5 طن (< 3.5 T)',
            cls3_5_8: 'من 3.5 إلى 8 طن',
            cls8_18: 'من 8 إلى 18 طن (حادثة)',
            cls8_24: 'من 8 إلى 24 طن',
            cls18_24: 'من 18 إلى 24 طن (حادثة)',
            cls24_40: 'من 24 إلى 40 طن',
            clsGt40: 'أكثر من 40 طن (> 40 T)',
            surPlaceUnitsLabel: 'وحدات الإغاثة (كل 30 دقيقة):',
            accidentHoursLabel: 'مدة عملية الحادثة (ساعات):',
            optTaxi: 'نقل بسيارة أجرة (184 + 3/كلم)',
            optDepot: 'إيداع مؤقت (18 / نصف يوم)',
            nightToggle: 'زيادة ليلية (+25% من 22h إلى 06h)',
            invoiceTitle: 'الفاتورة المرجعية التقديرية',
            rowRoute: 'المسار المحتسب:',
            rowDistance: 'المسافة المحتسبة:',
            rowSurPlace: 'إغاثة بعين المكان:',
            rowRemorquageBase: 'قطر العربة (ثابت):',
            rowKmCost: 'تكلفة مسافة القطر:',
            rowAccident: 'عمليات خاصة (حادثة):',
            rowOptions: 'خدمات إضافية (تاكسي / إيداع):',
            rowNight: 'الزيادة الليلية (+25%):',
            rowTotal: 'المجموع التقديري:',
            currency: 'درهم',
            km: 'كلم',
            legalNote: '* تطبق التعريفة ضمن 25 كلم من المخرج دون رسوم الأداء. للمزيد من المعلومات اتصلوا بمركز النداء: 5050',
            copyBtn: 'معاينة الفاتورة'
        },
        fr: {
            accordionBtn: '🚚 Simulateur Tarif Dépannage (A3)',
            sectionLabel: 'Tronçon autoroutier (Axe A3) :',
            currentPkLabel: 'Position actuelle (PK) :',
            syncGpsBtn: 'Position',
            directionLabel: 'Sens :',
            dirCA: 'CA (PK croissant)',
            dirAC: 'AC (PK décroissant)',
            exitModeNearest: '📍Péage le plus proche',
            exitModeCustom: '📍Choisir une gare de péage sur l\'axe A3',
            extraKmLabel: 'Distance hors autoroute (< 25 km) :',
            serviceTypeLabel: 'Opérations (Choix multiple) :',
            srvRemorquage: 'Remorquage jusqu\'à sortie',
            srvSurPlace: 'Dépannage sur place (153 DH / 30 min)',
            srvAccident: 'Opérations spéciales en cas d\'accident',
            vehicleClassLabel: 'Catégorie (PTC) :',
            clsLt3_5: 'Véhicule léger (< 3,5 T)',
            cls3_5_8: '3,5 T ≤ PTC ≤ 8 T',
            cls8_18: '8 T < PTC ≤ 18 T (Accident)',
            cls8_24: '8 T < PTC ≤ 24 T',
            cls18_24: '18 T < PTC ≤ 24 T (Accident)',
            cls24_40: '24 T < PTC ≤ 40 T',
            clsGt40: 'PTC > 40 T',
            surPlaceUnitsLabel: 'Tranches dépannage (30 min) :',
            accidentHoursLabel: 'Durée opération accident (Heures) :',
            optTaxi: 'Taxi usagers (184 + 3 DH/Km)',
            optDepot: 'Dépôt provisoire (18 DH / 1/2 j)',
            nightToggle: 'Majoration nuit (+25% 22h-06h)',
            invoiceTitle: 'Facture Référentielle Estimée',
            rowRoute: 'Trajet retenu :',
            rowDistance: 'Distance retenue :',
            rowSurPlace: 'Dépannage sur place :',
            rowRemorquageBase: 'Remorquage (Forfait) :',
            rowKmCost: 'Coût kilométrique remorquage :',
            rowAccident: 'Opérations spéciales (Accident) :',
            rowOptions: 'Options (Taxi / Dépôt) :',
            rowNight: 'Majoration nuit (+25%) :',
            rowTotal: 'Total Estimé :',
            currency: 'DH',
            km: 'km',
            legalNote: '* Rayon de 25 km à partir de la sortie, hors péage. Veuillez Appler Centre d\'appel : 5050',
            copyBtn: 'Visualiser la Facture'
        }
    };


    // 3. التنسيقات المستقلة
        function injectStyles() {
        if (document.getElementById('depannage-sim-styles')) return;
        const style = document.createElement('style');
        style.id = 'depannage-sim-styles';
        style.textContent = `
            #user-settings-drawer.dsim-expanded { width: 320px !important; max-width: 90vw !important; max-height: 78vh !important; }
            #sec-depannage-sim { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px; margin-bottom: 6px; color: #1e293b; }
            .dsim-grid { display: flex; flex-direction: column; gap: 7px; }
            .dsim-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; align-items: end; }
            .dsim-field label { display: block; font-size: 11px; font-weight: 700; margin-bottom: 3px; color: #334155; }
            .dsim-input, .dsim-select { width: 100%; padding: 5px 6px; border: 1px solid #94a3b8; border-radius: 5px; font-size: 11.5px; background: #fff; box-sizing: border-box; }
            .dsim-pk-box { display: flex; gap: 4px; }
            .dsim-gps-btn { background: #0f766e; color: #fff; border: none; border-radius: 5px; padding: 0 7px; font-size: 10.5px; cursor: pointer; font-weight: bold; white-space: nowrap; }
            .dsim-company-card { background: #e0f2fe; border-inline-start: 3px solid #0284c7; padding: 6px 8px; border-radius: 5px; font-size: 11px; }
            .dsim-phones { margin-top: 4px; display: flex; flex-wrap: wrap; gap: 4px; }
            .dsim-phones a { background: #0369a1; color: #fff; text-decoration: none; padding: 2px 6px; border-radius: 4px; font-size: 10.5px; direction: ltr; }
            .dsim-exit-box { background: #fff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px; display: flex; flex-direction: column; gap: 5px; }
            .dsim-checks { display: flex; flex-direction: column; gap: 5px; background: #fff; padding: 6px 8px; border-radius: 5px; border: 1px solid #e2e8f0; }

            /* إجبار مربعات ودوائر الاختيار على الظهور في نفس السطر قبل النص */
            #sec-depannage-sim .dsim-radio-lbl,
            #sec-depannage-sim .dsim-check-item {
                display: flex !important;
                flex-direction: row !important;
                align-items: center !important;
                justify-content: flex-start !important;
                gap: 6px !important;
                margin: 0 !important;
                padding: 2px 0 !important;
                font-size: 11px !important;
                text-align: start !important;
                cursor: pointer;
                line-height: 1.3;
            }
            #sec-depannage-sim .dsim-radio-lbl { font-weight: 700 !important; color: #0f172a; }
            #sec-depannage-sim .dsim-check-item { font-weight: 500 !important; color: #1e293b; }

            #sec-depannage-sim input[type="checkbox"],
            #sec-depannage-sim input[type="radio"] {
                display: inline-block !important;
                width: 15px !important;
                height: 15px !important;
                min-width: 15px !important;
                max-width: 15px !important;
                margin: 0 !important;
                padding: 0 !important;
                flex-shrink: 0 !important;
                accent-color: #0284c7;
                cursor: pointer;
            }

            .dsim-invoice { background: #fff; border: 1px dashed #64748b; border-radius: 6px; padding: 8px; margin-top: 2px; }
            .dsim-invoice-head { font-weight: 700; font-size: 11.5px; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 5px; text-align: center; }
            .dsim-inv-line { display: flex; justify-content: space-between; font-size: 11px; padding: 2px 0; }
            .dsim-inv-total { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 800; color: #b91c1c; border-top: 1.5px solid #cbd5e1; margin-top: 4px; padding-top: 4px; }
            .dsim-note { font-size: 10px; color: #475569; margin-top: 5px; line-height: 1.35; }
            .dsim-copy-btn { width: 100%; margin-top: 6px; padding: 6px; background: #1e293b; color: #fff; border: none; border-radius: 5px; font-size: 11px; cursor: pointer; font-weight: bold; }
        `;
        document.head.appendChild(style);
    }


    function detectAppLang() {
        if (typeof window.currentLang !== 'undefined') return window.currentLang === 'fr' ? 'fr' : 'ar';
        return (document.documentElement.lang || '').toLowerCase().startsWith('fr') ? 'fr' : 'ar';
    }

        // دالة حساب المسافة بالمتر بين نقطتين GPS (Haversine)
        function haversineKm(lat1, lon1, lat2, lon2) {
        const R = 6371.0;
        const toRad = function (d) { return d * Math.PI / 180; };
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    // استخراج جميع مسارات الطريق السيار من أي مصدر متاح في التطبيق أو الخريطة
        // استخراج مصفوفة allRoutes مباشرة من ملف routes.js
    function getAvailableRoutes() {
        if (typeof allRoutes !== 'undefined' && Array.isArray(allRoutes)) {
            return allRoutes;
        }
        if (Array.isArray(window.allRoutes)) {
            return window.allRoutes;
        }
        return [];
    }

    // فحص تقاطع دائرة نصف قطرها 2 كم حول موقعك مع جميع مسارات allRoutes
        // فحص تقاطع دائرة 2 كم مع إعطاء الأولوية المطلقة للمحاور الرئيسية (A3 و A301)
    function findNearestPointIn2KmCircle(lat, lon) {
        const routesList = getAvailableRoutes();
        if (routesList.length === 0) return null;

        let bestPrimary = null; // أولوية أولى: المحاور الرئيسية (A3 / A301)
        let minPrimaryDist = Infinity;

        let bestAny = null;     // احتياطي: أي مسار فرعي أو ممر دخول
        let minAnyDist = Infinity;

        const cosLat = Math.cos(lat * Math.PI / 180);

        routesList.forEach(function (route) {
            if (!Array.isArray(route.coords) || route.coords.length < 2) return;

            const rId = (route.id || '').toLowerCase();
            const rName = (route.name || '').toUpperCase();
            // تحديد هل المسار محور رئيسي (A3 أو A301) أم ممر فرعي (voie d'accès / bretelle)
            const isPrimaryRoute = (
                rId.indexOf('main_a3') !== -1 ||
                rId === 'penetrante_2' ||
                rName === 'A3' ||
                rName === 'A301'
            );

            let accPk = Number(route.startPK) || 0;
            for (let i = 0; i < route.coords.length - 1; i++) {
                const c1 = route.coords[i];     // [lon, lat]
                const c2 = route.coords[i + 1]; // [lon, lat]
                const lon1 = Number(c1[0]), lat1 = Number(c1[1]);
                const lon2 = Number(c2[0]), lat2 = Number(c2[1]);

                const segLenKm = haversineKm(lat1, lon1, lat2, lon2);
                const dx = (lon2 - lon1) * cosLat;
                const dy = (lat2 - lat1);
                const lenSq = dx * dx + dy * dy;

                let t = lenSq > 0 ? (((lon - lon1) * cosLat) * dx + (lat - lat1) * dy) / lenSq : 0;
                t = Math.max(0, Math.min(1, t));

                const nearLat = lat1 + t * (lat2 - lat1);
                const nearLon = lon1 + t * (lon2 - lon1);
                const distKm = haversineKm(lat, lon, nearLat, nearLon);

                const candidate = {
                    routeId: route.id || '',
                    routeName: route.name || '',
                    pk: Number((accPk + t * segLenKm).toFixed(3)),
                    distanceKm: distKm,
                    isInside2KmCircle: (distKm <= 2.0)
                };

                if (distKm < minAnyDist) {
                    minAnyDist = distKm;
                    bestAny = candidate;
                }

                if (isPrimaryRoute && distKm < minPrimaryDist) {
                    minPrimaryDist = distKm;
                    bestPrimary = candidate;
                }

                accPk += segLenKm;
            }
        });

        // إذا كان المحور الرئيسي (A3 أو A301) يقع داخل دائرة الـ 2 كم، نختاره فوراً حتى لو كان هناك ممر بدال أقرب منه
        if (bestPrimary && bestPrimary.isInside2KmCircle) {
            return bestPrimary;
        }

        return bestAny;
    }




    function detectLivePK() {
        const pkEl = document.getElementById('pk-display-text');
        if (pkEl && pkEl.innerText) {
            const m = pkEl.innerText.match(/(\d+)\s*\+\s*(\d+)/);
            if (m) {
                const val = parseFloat(m[1]) + parseFloat(m[2]) / 1000;
                return Number(val.toFixed(3));
            }
        }
        return null; // إرجاع null بدلاً من 215 أو 32 إذا لم تكن هناك قراءة صالحة
    }



     function findSectionByPK(pkVal, routeHint) {
        if (routeHint === 'penetrante_2' || routeHint === 'A301') {
            return DEPANNAGE_SECTIONS.find(function (s) { return s.id === 'penetrante_marrakech_a301'; }) || DEPANNAGE_SECTIONS[0];
        }
        const clamped = Math.min(425.0, Math.max(32.0, pkVal));
        return DEPANNAGE_SECTIONS.find(function (s) {
            if (s.id === 'penetrante_marrakech_a301') return false;
            const b = SECTION_PK_BOUNDS[s.id];
            return b && clamped >= b.min && clamped <= b.max;
        }) || DEPANNAGE_SECTIONS[0];
    }

    // تحديد أقرب محطة أعلى (CA) أو أسفل (AC) من قائمة مخارج المقطع
    function findNearestExitInSection(sec, pkVal, dir) {
        const sorted = [...(sec.exits || ALL_A3_EXITS)].sort(function (a, b) { return a.pk - b.pk; });
        if (dir === 'CA') {
            return sorted.find(function (e) { return e.pk >= pkVal; }) || sorted[sorted.length - 1];
        } else {
            return [...sorted].reverse().find(function (e) { return e.pk <= pkVal; }) || sorted[0];
        }
    }

        function calculateBill(sec, state) {
        const JUNCTION_A3_PK = 198.0; // نقطة تفرع مدخل مراكش النخيل (A301) على محور A3
        const activeExitPk = Number((state.exitMode === 'nearest') ? state.nearestExitPk : state.customExitPk);
        const currentPk = Number(state.pk);

        // التحقق هل نقطة الانطلاق في وصلة A301؟
        const originIsA301 = (state.sectionId === 'penetrante_marrakech_a301');

        // التحقق هل محطة الوصول المختارة هي محطة الأداء مراكش النخيل (PK 13.5 في A301)؟
        const destIsPalmeraie = (activeExitPk === 13.5);
        // التحقق هل محطة الوصول هي تقاطع A3 (PK 0 في A301)؟
        const destIsJunctionZero = (activeExitPk === 0.0);

        let highwayDist = 0;
        let routeDisplayText = 'PK ' + currentPk + ' ➔ PK ' + activeExitPk;

        if (originIsA301 && (destIsPalmeraie || destIsJunctionZero)) {
            // 1. الانطلاق والوصول كلاهما داخل وصلة A301
            highwayDist = Math.abs(activeExitPk - currentPk);
            routeDisplayText = 'A301 (PK ' + currentPk + ' ➔ PK ' + activeExitPk + ')';
        } 
        else if (!originIsA301 && destIsPalmeraie) {
            // 2. الانطلاق من محور A3 (مثلاً PK 127) والوصول إلى محطة الأداء مراكش النخيل (13.5 كم بعد PK 198)
            const distOnA3 = Math.abs(JUNCTION_A3_PK - currentPk);
            highwayDist = distOnA3 + 13.5;
            routeDisplayText = 'PK ' + currentPk + ' ➔ [198] ➔ A301 (13.5)';
        } 
        else if (originIsA301 && !destIsPalmeraie && !destIsJunctionZero) {
            // 3. الانطلاق من داخل وصلة A301 (مثلاً PK 5) والوصول إلى أي محطة على محور A3
            const distOnA301 = currentPk; // المسافة للعودة إلى مفترق 198
            const distOnA3 = Math.abs(activeExitPk - JUNCTION_A3_PK);
            highwayDist = distOnA301 + distOnA3;
            routeDisplayText = 'A301 (' + currentPk + ') ➔ [198] ➔ PK ' + activeExitPk;
        } 
        else {
            // 4. الانطلاق والوصول كلاهما على المحور الرئيسي A3
            highwayDist = Math.abs(activeExitPk - currentPk);
        }

        const extraDist = Math.min(25, Math.max(0, Number(state.extraKm) || 0));
        const totalDist = Number((highwayDist + extraDist).toFixed(2));

        // 1. إغاثة بعين المكان (153 DH لكل 30 دقيقة)
        const spUnits = Math.max(1, Number(state.surPlaceUnits) || 1);
        const surPlaceCost = state.srvSurPlace ? (sec.tariffs.surPlace.base * spUnits) : 0;

        // 2. قطر العربة (ثابت + كيلومتراج)
        let remorqueBaseCost = 0;
        let kmCost = 0;
        if (state.srvRemorquage) {
            const mapKey = (state.vehicleClass === 't8_18' || state.vehicleClass === 't18_24') ? 't8_24' : state.vehicleClass;
            const rule = sec.tariffs.remorquage[mapKey] || sec.tariffs.remorquage.lt3_5;
            remorqueBaseCost = rule.fixed;
            kmCost = totalDist * rule.perKm;
        }

        // 3. عمليات خاصة في حالة حادثة
        let accidentCost = 0;
        const accHours = Math.max(1, Number(state.accidentHours) || 1);
        if (state.srvAccident) {
            const mapKey = state.vehicleClass === 't8_24' ? 't18_24' : state.vehicleClass;
            const rule = sec.tariffs.accident[mapKey] || sec.tariffs.accident.lt3_5;
            accidentCost = rule.hourly ? (rule.fixed * accHours) : rule.fixed;
        }

        // 4. الخدمات الإضافية
        let optionsCost = 0;
        if (state.taxi) optionsCost += sec.tariffs.taxi.fixed + (totalDist * sec.tariffs.taxi.perKm);
        if (state.depot) optionsCost += sec.tariffs.depot.halfDay;

        const subtotal = surPlaceCost + remorqueBaseCost + kmCost + accidentCost + optionsCost;
        const nightSurcharge = state.night ? subtotal * 0.25 : 0;
        const grandTotal = subtotal + nightSurcharge;

        return {
            activeExitPk,
            routeDisplayText,
            totalDist,
            surPlaceCost,
            remorqueBaseCost,
            kmCost,
            accidentCost,
            optionsCost,
            nightSurcharge,
            grandTotal
        };
    }


// 4. بناء الواجهة وربط الأحداث
       function mountDepannageAccordion() {
        const slot = document.getElementById('future-settings-sections');
        if (!slot || document.getElementById('sec-depannage-btn')) return false;

        injectStyles();

        const initialPk = detectLivePK();
        const initialSec = findSectionByPK(initialPk);
        const initialNearest = findNearestExitInSection(initialSec, initialPk, 'CA');

        const state = {
            sectionId: initialSec.id,
            pk: initialPk,
            direction: 'CA',
            exitMode: 'nearest',
            nearestExitPk: initialNearest.pk,
            customExitPk: initialNearest.pk,
            extraKm: 0,
            srvRemorquage: true,
            srvSurPlace: false,
            srvAccident: false,
            vehicleClass: 'lt3_5',
            surPlaceUnits: 1,
            accidentHours: 1,
            taxi: false,
            depot: false,
            night: (new Date().getHours() >= 22 || new Date().getHours() < 6)
        };

        function getSection() {
            return DEPANNAGE_SECTIONS.find(function (s) { return s.id === state.sectionId; }) || DEPANNAGE_SECTIONS[0];
        }

        function updateNearestExitOnly() {
            const nearest = findNearestExitInSection(getSection(), state.pk, state.direction);
            if (nearest) state.nearestExitPk = nearest.pk;
        }

        const accBtn = document.createElement('button');
        accBtn.id = 'sec-depannage-btn';
        accBtn.type = 'button';
        accBtn.className = 'settings-accordion-btn';
        accBtn.style.marginTop = '6px';

        const accContent = document.createElement('div');
        accContent.id = 'sec-depannage-sim';
        accContent.className = 'settings-accordion-content collapsed';

        accBtn.onclick = function () {
            const isCollapsed = accContent.classList.toggle('collapsed');
            const arrow = accBtn.querySelector('.arrow');
            if (arrow) arrow.innerText = isCollapsed ? '▼' : '▲';

            const drawer = document.getElementById('user-settings-drawer');
            if (drawer) drawer.classList.toggle('dsim-expanded', !isCollapsed);

            if (!isCollapsed) {
                state.pk = detectLivePK();
                state.sectionId = findSectionByPK(state.pk).id;
                updateNearestExitOnly();
                renderContent();
            }
        };

        function renderContent() {
            const lang = detectAppLang();
            const t = I18N[lang];
            const sec = getSection();
            const bounds = SECTION_PK_BOUNDS[sec.id] || { min: 32.0, max: 425.0 };
            const bill = calculateBill(sec, state);

            const isOpen = !accContent.classList.contains('collapsed');
            accBtn.innerHTML = '<span>' + t.accordionBtn + '</span><span class="arrow">' + (isOpen ? '▲' : '▼') + '</span>';
            accContent.dir = lang === 'ar' ? 'rtl' : 'ltr';

            const lowerExit = findNearestExitInSection(sec, state.pk, 'AC');
            const upperExit = findNearestExitInSection(sec, state.pk, 'CA');
            const nearestPair = (lowerExit.pk === upperExit.pk) ? [upperExit] : [lowerExit, upperExit];

            const nearestOptionsHtml = nearestPair.map(function (e) {
                const label = (lang === 'ar' ? e.nameAr.trim() : e.nameFr.trim()) + ' (PK ' + e.pk + ')';
                return '<option value="' + e.pk + '"' + (Number(state.nearestExitPk) === Number(e.pk) ? ' selected' : '') + '>' + label + '</option>';
            }).join('');

            const allA3OptionsHtml = ALL_A3_EXITS.map(function (e) {
                const label = (lang === 'ar' ? e.nameAr.trim() : e.nameFr.trim()) + ' (PK ' + e.pk + ')';
                return '<option value="' + e.pk + '"' + (Number(state.customExitPk) === Number(e.pk) ? ' selected' : '') + '>' + label + '</option>';
            }).join('');

            const phonesHtml = sec.phones.map(function (p) {
                return '<a href="tel:' + p.replace(/\s+/g, '') + '">📞 ' + p + '</a>';
            }).join('');

            const showAccHours = state.srvAccident && !['lt3_5', 't3_5_8'].includes(state.vehicleClass);
            const showClassSelect = state.srvRemorquage || state.srvAccident;

            accContent.innerHTML = `
                <div class="dsim-grid">
                    <div class="dsim-field">
                        <label>${t.sectionLabel}</label>
                        <select class="dsim-select" id="dsim-section">
                            ${DEPANNAGE_SECTIONS.map(function (s) {
                                const b = SECTION_PK_BOUNDS[s.id];
                                const rangeTag = b ? ' [' + b.min + ' - ' + b.max + ']' : '';
                                return '<option value="' + s.id + '"' + (s.id === state.sectionId ? ' selected' : '') + '>' + (lang === 'ar' ? s.nameAr : s.nameFr) + rangeTag + '</option>';
                            }).join('')}
                        </select>
                    </div>

                    <div class="dsim-company-card">
                        <strong>🏢 ${sec.company}</strong>
                        <div class="dsim-phones">${phonesHtml}</div>
                    </div>

                    <div class="dsim-row-2">
                        <div class="dsim-field">
                            <label>${t.currentPkLabel} [${bounds.min} - ${bounds.max}]</label>
                            <div class="dsim-pk-box">
                                <input type="number" step="0.1" min="0" max="425" class="dsim-input" id="dsim-pk" value="${state.pk}">

                                <button type="button" class="dsim-gps-btn" id="dsim-gps-btn">📍 ${t.syncGpsBtn}</button>
                            </div>
                        </div>
                        <div class="dsim-field">
                            <label>${t.directionLabel}</label>
                            <select class="dsim-select" id="dsim-dir">
                                <option value="CA" ${state.direction === 'CA' ? 'selected' : ''}>${t.dirCA}</option>
                                <option value="AC" ${state.direction === 'AC' ? 'selected' : ''}>${t.dirAC}</option>
                            </select>
                        </div>
                    </div>

                    <div class="dsim-exit-box">
                        <label class="dsim-radio-lbl">
                            <input type="radio" name="dsim_exit_mode" value="nearest" ${state.exitMode === 'nearest' ? 'checked' : ''}>
                            <span>${t.exitModeNearest}</span>
                        </label>
                        <select class="dsim-select" id="dsim-nearest-exit" ${state.exitMode !== 'nearest' ? 'disabled' : ''}>${nearestOptionsHtml}</select>

                        <label class="dsim-radio-lbl" style="margin-top:3px;">
                            <input type="radio" name="dsim_exit_mode" value="custom" ${state.exitMode === 'custom' ? 'checked' : ''}>
                            <span>${t.exitModeCustom}</span>
                        </label>
                        <select class="dsim-select" id="dsim-custom-exit" ${state.exitMode !== 'custom' ? 'disabled' : ''}>${allA3OptionsHtml}</select>
                    </div>

                    <div class="dsim-field">
                        <label>${t.serviceTypeLabel}</label>
                        <div class="dsim-checks">
                            <label class="dsim-check-item">
                                <input type="checkbox" id="dsim-srv-remorquage" ${state.srvRemorquage ? 'checked' : ''}>
                                <span>🚚 ${t.srvRemorquage}</span>
                            </label>
                            <label class="dsim-check-item">
                                <input type="checkbox" id="dsim-srv-accident" ${state.srvAccident ? 'checked' : ''}>
                                <span>🚨 ${t.srvAccident}</span>
                            </label>
                            <label class="dsim-check-item">
                                <input type="checkbox" id="dsim-srv-surplace" ${state.srvSurPlace ? 'checked' : ''}>
                                <span>🔧 ${t.srvSurPlace}</span>
                            </label>
                        </div>
                    </div>
                    <div class="dsim-row-2">
                        <div class="dsim-field" style="display:${showClassSelect ? 'block' : 'none'}">
                            <label>${t.vehicleClassLabel}</label>
                            <select class="dsim-select" id="dsim-class">
                                <option value="lt3_5" ${state.vehicleClass === 'lt3_5' ? 'selected' : ''}>${t.clsLt3_5}</option>
                                <option value="t3_5_8" ${state.vehicleClass === 't3_5_8' ? 'selected' : ''}>${t.cls3_5_8}</option>
                                <option value="t8_18" ${state.vehicleClass === 't8_18' ? 'selected' : ''}>${t.cls8_18}</option>
                                <option value="t8_24" ${state.vehicleClass === 't8_24' ? 'selected' : ''}>${t.cls8_24}</option>
                                <option value="t18_24" ${state.vehicleClass === 't18_24' ? 'selected' : ''}>${t.cls18_24}</option>
                                <option value="t24_40" ${state.vehicleClass === 't24_40' ? 'selected' : ''}>${t.cls24_40}</option>
                                <option value="gt40" ${state.vehicleClass === 'gt40' ? 'selected' : ''}>${t.clsGt40}</option>
                            </select>
                        </div>
                        <div class="dsim-field" style="display:${state.srvRemorquage ? 'block' : 'none'}">
                            <label>${t.extraKmLabel}</label>
                            <input type="number" min="0" max="25" step="0.5" class="dsim-input" id="dsim-extrakm" value="${state.extraKm}">
                        </div>
                    </div>

                    <div class="dsim-row-2">
                        <div class="dsim-field" style="display:${showAccHours ? 'block' : 'none'}">
                            <label>${t.accidentHoursLabel}</label>
                            <input type="number" min="1" max="24" step="0.5" class="dsim-input" id="dsim-acc-hours" value="${state.accidentHours}">
                        </div>
                        <div class="dsim-field" style="display:${state.srvSurPlace ? 'block' : 'none'}">
                            <label>${t.surPlaceUnitsLabel}</label>
                            <input type="number" min="1" max="20" step="1" class="dsim-input" id="dsim-sp-units" value="${state.surPlaceUnits}">
                        </div>
                    </div>

                    <div class="dsim-checks">
                        <label class="dsim-check-item"><input type="checkbox" id="dsim-taxi" ${state.taxi ? 'checked' : ''}> <span>${t.optTaxi}</span></label>
                        <label class="dsim-check-item"><input type="checkbox" id="dsim-depot" ${state.depot ? 'checked' : ''}> <span>${t.optDepot}</span></label>
                        <label class="dsim-check-item"><input type="checkbox" id="dsim-night" ${state.night ? 'checked' : ''}> <span>${t.nightToggle}</span></label>
                    </div>

                    <div class="dsim-invoice">
                        <div class="dsim-invoice-head">🧾 ${t.invoiceTitle}</div>
                        <div class="dsim-inv-line"><span>${t.rowRoute}</span><strong dir="ltr">${bill.routeDisplayText}</strong></div>

                        <div class="dsim-inv-line"><span>${t.rowDistance}</span><strong>${bill.totalDist} ${t.km}</strong></div>
                        ${state.srvSurPlace ? `<div class="dsim-inv-line"><span>${t.rowSurPlace}</span><span>${bill.surPlaceCost.toFixed(2)} ${t.currency}</span></div>` : ''}
                        ${state.srvRemorquage ? `<div class="dsim-inv-line"><span>${t.rowRemorquageBase}</span><span>${bill.remorqueBaseCost.toFixed(2)} ${t.currency}</span></div>` : ''}
                        ${state.srvRemorquage ? `<div class="dsim-inv-line"><span>${t.rowKmCost}</span><span>${bill.kmCost.toFixed(2)} ${t.currency}</span></div>` : ''}
                        ${state.srvAccident ? `<div class="dsim-inv-line"><span>${t.rowAccident}</span><span>${bill.accidentCost.toFixed(2)} ${t.currency}</span></div>` : ''}
                        <div class="dsim-inv-line"><span>${t.rowOptions}</span><span>${bill.optionsCost.toFixed(2)} ${t.currency}</span></div>
                        <div class="dsim-inv-line"><span>${t.rowNight}</span><span>${bill.nightSurcharge.toFixed(2)} ${t.currency}</span></div>
                        <div class="dsim-inv-total"><span>${t.rowTotal}</span><span>${bill.grandTotal.toFixed(2)} ${t.currency}</span></div>
                        <div class="dsim-note">${t.legalNote}</div>
                        <button type="button" class="dsim-copy-btn" id="dsim-copy-btn">📄 ${t.copyBtn}</button>
                    </div>
                </div>
            `;
            accContent.querySelector('#dsim-section').onchange = function (e) {
                state.sectionId = e.target.value;
                const b = SECTION_PK_BOUNDS[state.sectionId];
                if (b && (state.pk < b.min || state.pk > b.max)) state.pk = b.min;
                updateNearestExitOnly();
                renderContent();
            };

                         accContent.querySelector('#dsim-pk').onchange = function (e) {
                let val = parseFloat(e.target.value);
                if (isNaN(val)) val = 0.0;

                // 1. أي رقم بين 0 و 13.5 ينتمي تلقائياً لمدخل مراكش النخيل (A301)
                if (val >= 0.0 && val <= 13.5) {
                    state.pk = val;
                    state.sectionId = 'penetrante_marrakech_a301';
                } 
                // 2. أي رقم من 32 إلى 425 ينتمي للمحور الرئيسي (A3)
                else {
                    val = Math.min(425.0, Math.max(32.0, val));
                    state.pk = val;
                    state.sectionId = findSectionByPK(val, 'A3').id;
                }

                updateNearestExitOnly();
                renderContent();
            };



                          accContent.querySelector('#dsim-gps-btn').onclick = function () {
                const isAr = (lang === 'ar');
                const btn = this;

                if (!navigator.geolocation) {
                    alert(isAr ? 'متصفحك لا يدعم تحديد الموقع GPS.' : 'Géolocalisation non supportée.');
                    return;
                }

                const oldText = btn.innerHTML;
                btn.innerHTML = '⏳...';
                btn.disabled = true;

                navigator.geolocation.getCurrentPosition(
                    function (pos) {
                        btn.innerHTML = oldText;
                        btn.disabled = false;

                        const lat = pos.coords.latitude;
                        const lon = pos.coords.longitude;
                        const match = findNearestPointIn2KmCircle(lat, lon);

                        if (!match) {
                            alert(isAr
                                ? '⚠️ مصفوفة المسارات (allRoutes) غير محملة في الصفحة.'
                                : '⚠️ Tableau des tracés (allRoutes) introuvable.'
                            );
                            return;
                        }

                        // التحقق من شرط دائرة الـ 2 كيلومتر (2.0 كم)
                        if (!match.isInside2KmCircle) {
                            alert(isAr
                                ? '⭕ دائرة الـ 2 كلم حول موقعك خارج مسارات الطريق السيار.\n• أقرب مسار (' + match.routeName + ') يبعد بـ: ' + match.distanceKm.toFixed(2) + ' كلم\n• أقرب نقطة هي: PK ' + match.pk.toFixed(3)
                                : '⭕ Le cercle de 2 km autour de vous est hors du tracé.\n• Tracé le plus proche (' + match.routeName + ') à : ' + match.distanceKm.toFixed(2) + ' km\n• Point PK le plus proche : ' + match.pk.toFixed(3)
                            );
                            return;
                        }

                        // 1. إذا كان داخل مدخل مراكش النخيل (penetrante_2 / A301)
                        if (match.routeId === 'penetrante_2' || match.routeName === 'A301') {
                            state.sectionId = 'penetrante_marrakech_a301';
                            state.pk = Math.min(13.5, Math.max(0.0, match.pk));
                        }
                        // 2. إذا كان في ممر الدخول (Voie accès Palmeraie - Route1) المتصل بنهاية A301 (PK 13.5)
                        else if (match.routeId === 'Route1' || match.routeName.indexOf('Palmeraie') !== -1) {
                            state.sectionId = 'penetrante_marrakech_a301';
                            state.pk = 13.5;
                        }
                        // 3. إذا كان على المحور الرئيسي A3 أو أي بريتيل (echangeur_31) يحمل ترقيم A3 (من 32 إلى 425)
                        else {
                            if (match.pk < 32.0 || match.pk > 425.0) {
                                alert(isAr
                                    ? '⚠️ أقرب نقطة داخل الدائرة هي PK ' + match.pk.toFixed(3) + ' (' + match.routeName + ') وهي خارج مقاطع A3 المبرمجة (32 - 425).'
                                    : '⚠️ Point PK (' + match.pk.toFixed(3) + ') hors des tronçons A3 configurés (32 - 425).'
                                );
                                return;
                            }
                            state.sectionId = findSectionByPK(match.pk, 'A3').id;
                            state.pk = match.pk;
                        }

                        updateNearestExitOnly();
                        renderContent();
                    },
                    function () {
                        btn.innerHTML = oldText;
                        btn.disabled = false;
                        alert(isAr
                            ? 'تعذر التقاط إشارة GPS. تأكد من تفعيل الموقع في جهازك.'
                            : 'Signal GPS indisponible. Vérifiez la localisation.'
                        );
                    },
                    { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
                );
            };





            accContent.querySelector('#dsim-dir').onchange = function (e) { state.direction = e.target.value; updateNearestExitOnly(); renderContent(); };
            accContent.querySelectorAll('input[name="dsim_exit_mode"]').forEach(function (r) {
                r.onchange = function (e) { state.exitMode = e.target.value; renderContent(); };
            });
            accContent.querySelector('#dsim-nearest-exit').onchange = function (e) { state.nearestExitPk = parseFloat(e.target.value); renderContent(); };
            accContent.querySelector('#dsim-custom-exit').onchange = function (e) { state.customExitPk = parseFloat(e.target.value); renderContent(); };

            // أحداث الاختيار المتعدد للعمليات
            accContent.querySelector('#dsim-srv-remorquage').onchange = function (e) { state.srvRemorquage = e.target.checked; renderContent(); };
            accContent.querySelector('#dsim-srv-accident').onchange = function (e) { state.srvAccident = e.target.checked; renderContent(); };
            accContent.querySelector('#dsim-srv-surplace').onchange = function (e) { state.srvSurPlace = e.target.checked; renderContent(); };

            const clsEl = accContent.querySelector('#dsim-class');
            if (clsEl) clsEl.onchange = function (e) { state.vehicleClass = e.target.value; renderContent(); };
            const extEl = accContent.querySelector('#dsim-extrakm');
            if (extEl) extEl.onchange = function (e) { state.extraKm = Math.min(25, Math.max(0, parseFloat(e.target.value) || 0)); renderContent(); };
            const accHrsEl = accContent.querySelector('#dsim-acc-hours');
            if (accHrsEl) accHrsEl.onchange = function (e) { state.accidentHours = Math.max(1, parseFloat(e.target.value) || 1); renderContent(); };
            const spUnitsEl = accContent.querySelector('#dsim-sp-units');
            if (spUnitsEl) spUnitsEl.onchange = function (e) { state.surPlaceUnits = Math.max(1, parseInt(e.target.value, 10) || 1); renderContent(); };

            accContent.querySelector('#dsim-taxi').onchange = function (e) { state.taxi = e.target.checked; renderContent(); };
            accContent.querySelector('#dsim-depot').onchange = function (e) { state.depot = e.target.checked; renderContent(); };
            accContent.querySelector('#dsim-night').onchange = function (e) { state.night = e.target.checked; renderContent(); };

            accContent.querySelector('#dsim-copy-btn').onclick = function () {
                const isAr = (lang === 'ar');
                const dir = isAr ? 'rtl' : 'ltr';
                const align = isAr ? 'right' : 'left';
                const now = new Date();
                const dateStr = now.toLocaleDateString(isAr ? 'ar-MA' : 'fr-FR') + ' - ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const refNum = 'Dép:' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);

                const exitSelectEl = accContent.querySelector(state.exitMode === 'nearest' ? '#dsim-nearest-exit' : '#dsim-custom-exit');
                const targetExitName = exitSelectEl ? exitSelectEl.options[exitSelectEl.selectedIndex].text : ('PK ' + bill.activeExitPk);
                const classSelectEl = accContent.querySelector('#dsim-class');
                const classLabel = classSelectEl ? classSelectEl.options[classSelectEl.selectedIndex].text : state.vehicleClass;

                const opsList = [];
                if (state.srvRemorquage) opsList.push(t.srvRemorquage);
                if (state.srvAccident) opsList.push(t.srvAccident);
                if (state.srvSurPlace) opsList.push(t.srvSurPlace);
                const opsSummary = opsList.join(' + ') || '-';

                const activeExtras = [];
                if (state.taxi) activeExtras.push(t.optTaxi);
                if (state.depot) activeExtras.push(t.optDepot);
                if (state.night) activeExtras.push(t.nightToggle);
                const extrasSummary = activeExtras.join(' + ') || (isAr ? 'بدون' : 'Aucune');

                let rowsHtml = `
                    <tr><td><strong>${t.rowRoute}</strong></td><td style="text-align:center;" dir="ltr"><strong>${bill.routeDisplayText}</strong></td><td style="text-align:center;">-</td></tr>
                    <tr><td><strong>${t.rowDistance}</strong></td><td style="text-align:center;" dir="ltr"><strong>${bill.totalDist} ${t.km}</strong></td><td style="text-align:center;">-</td></tr>
                `;
                if (state.srvSurPlace) {
                    rowsHtml += `<tr><td>${t.rowSurPlace}</td><td style="text-align:center;">${state.surPlaceUnits} × 30 min</td><td style="text-align:center;">${bill.surPlaceCost.toFixed(2)} ${t.currency}</td></tr>`;
                }
                if (state.srvRemorquage) {
                    const unitKm = bill.totalDist > 0 ? (bill.kmCost / bill.totalDist).toFixed(2) : '0.00';
                    rowsHtml += `<tr><td>${t.rowRemorquageBase}</td><td style="text-align:center;">1</td><td style="text-align:center;">${bill.remorqueBaseCost.toFixed(2)} ${t.currency}</td></tr>`;
                    rowsHtml += `<tr><td>${t.rowKmCost} (${bill.totalDist} ${t.km} × ${unitKm} ${t.currency})</td><td style="text-align:center;">${bill.totalDist} ${t.km}</td><td style="text-align:center;">${bill.kmCost.toFixed(2)} ${t.currency}</td></tr>`;
                }
                if (state.srvAccident) {
                    rowsHtml += `<tr><td>${t.rowAccident}</td><td style="text-align:center;">${showAccHours ? state.accidentHours + ' h' : 'Forfait'}</td><td style="text-align:center;">${bill.accidentCost.toFixed(2)} ${t.currency}</td></tr>`;
                }
                rowsHtml += `<tr><td>${t.rowOptions}</td><td style="text-align:center;">${(state.taxi || state.depot) ? '✓' : '-'}</td><td style="text-align:center;">${bill.optionsCost.toFixed(2)} ${t.currency}</td></tr>`;
                if (state.taxi) {
                    const taxiVal = sec.tariffs.taxi.fixed + (bill.totalDist * sec.tariffs.taxi.perKm);
                    rowsHtml += `<tr><td style="padding-inline-start:20px; color:#0369a1;">↳ ${t.optTaxi}</td><td style="text-align:center;">${bill.totalDist} ${t.km}</td><td style="text-align:center;">${taxiVal.toFixed(2)} ${t.currency}</td></tr>`;
                }
                if (state.depot) {
                    rowsHtml += `<tr><td style="padding-inline-start:20px; color:#0369a1;">↳ ${t.optDepot}</td><td style="text-align:center;">1/2 j</td><td style="text-align:center;">${sec.tariffs.depot.halfDay.toFixed(2)} ${t.currency}</td></tr>`;
                }
                rowsHtml += `<tr><td>${t.rowNight}${state.night ? ' — ' + t.nightToggle : ''}</td><td style="text-align:center;">${state.night ? '+25%' : '0%'}</td><td style="text-align:center;">${bill.nightSurcharge.toFixed(2)} ${t.currency}</td></tr>`;

                const invoiceHtml = [
                    '<!DOCTYPE html><html lang="' + lang + '" dir="' + dir + '"><head><meta charset="UTF-8">',
                    '<meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Facture ' + refNum + '</title>',
                    '<style>',
                    'body{font-family:Tahoma,Arial,sans-serif;margin:0;padding:15px;background:#f1f5f9;color:#1e293b}',
                    '.page{max-width:750px;margin:auto;background:#fff;padding:22px;border:1px solid #cbd5e1;border-radius:8px}',
                    '.top-bar{display:flex;justify-content:space-between;border-bottom:3px solid #004b87;padding-bottom:12px;margin-bottom:16px;gap:10px}',
                    '.company-box h2{margin:0 0 4px;color:#004b87;font-size:17px}',
                    '.company-box p{margin:2px 0;font-size:12px;color:#475569}',
                    '.inv-meta{text-align:' + (isAr ? 'left' : 'right') + ';font-size:12px}',
                    '.badge{display:inline-block;background:#004b87;color:#fff;padding:4px 10px;border-radius:4px;font-weight:bold;margin-bottom:5px}',
                    '.info-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:6px;margin-bottom:16px;font-size:12.5px}',
                    '.info-full{grid-column:1/-1;border-top:1px dashed #cbd5e1;padding-top:6px}',
                    'table{width:100%;border-collapse:collapse;margin-bottom:16px;font-size:12.5px}',
                    'th{background:#004b87;color:#fff;padding:9px;border:1px solid #003366;text-align:' + align + '}',
                    'td{padding:8px 9px;border:1px solid #cbd5e1}',
                    'tr:nth-child(even) td{background:#f8fafc}',
                    '.total-box{display:flex;justify-content:flex-end;margin-bottom:16px}',
                    '.total-card{background:#fef2f2;border:2px solid #dc2626;padding:10px 18px;border-radius:6px;font-size:16px;font-weight:bold;color:#b91c1c}',
                    '.footer-note{font-size:11px;color:#64748b;border-top:1px dashed #cbd5e1;padding-top:10px}',
                    '.actions{text-align:center;margin-bottom:15px}',
                    '.btn-print{background:#16a34a;color:#fff;border:none;padding:10px 20px;border-radius:6px;font-size:14px;font-weight:bold;cursor:pointer}',
                    '@media print{body{background:#fff;padding:0}.page{border:none;width:100%}.actions{display:none}}',
                    '@media screen and (max-width:600px){.top-bar,.info-grid{grid-template-columns:1fr;flex-direction:column}.inv-meta{text-align:' + align + '}}',
                    '</style></head><body>',
                    '<div class="actions"><button class="btn-print" onclick="window.print()">🖨️ ' + (isAr ? 'حفظ بصيغة PDF ' : 'Enregistrer en PDF') + '</button></div>',
                    '<div class="page">',
                    '<div class="top-bar">',
                    '<div class="company-box"><h2>🏢 ' + sec.company + '</h2>',
                    '<p>' + (isAr ? 'شركة الإغاثة المعتمدة في الطرق السيارة بالمغرب' : 'Dépanneur Agréé sur les Autoroutes du Maroc') + '</p>',
                    '<p>📞 ' + sec.phones.join(' / ') + '</p></div>',
                    '<div class="inv-meta"><div class="badge">' + (isAr ? 'فاتورة تقديرية' : 'FACTURE ESTIMATIVE') + '</div>',
                    '<div><strong>' + (isAr ? 'المرجع:' : 'Réf :') + '</strong> <span dir="ltr">' + refNum + '</span></div>',
                    '<div><strong>' + (isAr ? 'التاريخ:' : 'Date :') + '</strong> <span dir="ltr">' + dateStr + '</span></div></div>',
                    '</div>',
                    '<div class="info-grid">',
                    '<div><strong>' + (isAr ? 'المحور:' : 'Axe :') + '</strong> ' + (sec.axe || 'A3') + '</div>',
                    '<div><strong>' + (isAr ? 'المقطع:' : 'Tronçon :') + '</strong> ' + (isAr ? sec.nameAr : sec.nameFr) + '</div>',
                    '<div><strong>' + (isAr ? 'نقطة التدخل:' : 'Position (PK) :') + '</strong> <span dir="ltr">PK ' + state.pk + ' (' + state.direction + ')</span></div>',
                    '<div><strong>' + (isAr ? 'فئة المركبة:' : 'Catégorie :') + '</strong> ' + classLabel + '</div>',
                    '<div><strong>' + (isAr ? 'العمليات المنجزة:' : 'Opérations réalisées :') + '</strong> ' + opsSummary + '</div>',
                    '<div><strong>' + (isAr ? 'محطة الخروج:' : 'Sortie / Destination :') + '</strong> ' + targetExitName + '</div>',
                    '<div class="info-full"><strong>' + (isAr ? 'الخيارات المفعّلة:' : 'Options :') + '</strong> ' + extrasSummary + '</div>',
                    '</div>',
                    '<table><thead><tr>',
                    '<th style="width:55%;">' + (isAr ? 'بيان الخدمة وطريقة الحساب' : 'Désignation & Détail') + '</th>',
                    '<th style="width:20%;text-align:center;">' + (isAr ? 'الكمية' : 'Qté / Dist.') + '</th>',
                    '<th style="width:25%;text-align:center;">' + (isAr ? 'المبلغ' : 'Montant') + '</th>',
                    '</tr></thead><tbody>' + rowsHtml + '</tbody></table>',
                    '<div class="total-box"><div class="total-card">' + t.rowTotal + ' ' + bill.grandTotal.toFixed(2) + ' ' + t.currency + '</div></div>',
                    '<div class="footer-note">' + t.legalNote + '</div>',
                    '</div></body></html>'
                ].join('');

                const printWin = window.open('', '_blank');
                if (printWin) {
                    printWin.document.open();
                    printWin.document.write(invoiceHtml);
                    printWin.document.close();
                } else {
                    const blob = new Blob([invoiceHtml], { type: 'text/html;charset=utf-8' });
                    window.location.href = URL.createObjectURL(blob);
                }
            };
        }

        slot.appendChild(accBtn);
        slot.appendChild(accContent);
        renderContent();

        const langBtn = document.getElementById('lang-btn');
        if (langBtn) langBtn.addEventListener('click', function () { setTimeout(renderContent, 60); });
        return true;
    }

    const waitSettingsInterval = setInterval(function () {
        if (mountDepannageAccordion()) clearInterval(waitSettingsInterval);
    }, 350);
})();