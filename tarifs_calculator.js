// =========================================================
// وحدة حاسبة تسعيرة الطريق السيار والربط عبر الطريق الوطنية (tarifs_calculator.js)
// تظهر في قائمة الإعدادات للمستعملين - ملف مستقل تماماً
// =========================================================
(function initTarifsCalculatorModule() {
        // تنسيق لتطويل نافذة الإعدادات وتثبيت شريط عنوانها العلوي
        // تنسيق متجاوب: طويل وعريض على الحاسوب، ومناسب لشاشة الهاتف دون تغطية الخريطة بالكامل
    const settingsLayoutStyle = document.createElement('style');
    settingsLayoutStyle.textContent = [
        "#user-settings-drawer { max-height: 82vh !important; height: auto !important; width: 320px !important; max-width: 92vw !important; overflow-y: auto !important; padding-top: 0 !important; }",
        "#user-settings-drawer > div:first-child { position: sticky !important; top: 0 !important; z-index: 99 !important; background: #ffffff !important; padding-top: 10px !important; padding-bottom: 8px !important; border-bottom: 1px solid #e2e8f0 !important; }",
        // ضبط خاص للهواتف الصغيرة (أقل من 600 بكسل) ليبقى مريحاً دون حجب الخريطة بالكامل
        "@media (max-width: 600px) { #user-settings-drawer { max-height: 68vh !important; width: 290px !important; } }"
    ].join("\n");
    document.head.appendChild(settingsLayoutStyle);


    // 1. قاعدة بيانات التسعيرة [محطة 1, محطة 2, Classe 1, Classe 2, Classe 3]
    const RAW_TARIFS_DATA = [
 //CASABLANCA -- RABAT
["CASABLANCA", "RABAT", 23, 34, 41],
["CASABLANCA", "MOHAMMADIA EST", 11, 16, 20],
["CASABLANCA", "MOHAMMADIA CENTRE", 6, 9, 12],
["RABAT", "BOUZNIKA", 11, 16, 20],
["RABAT", "SKHIRATE", 7, 11, 14],
["RABAT", "AIN ATTIG", 4, 6, 8],
//CONTOURNEMENT DE RABAT
["TAMESNA", "EL MENZEH", 3, 5, 6],
["TAMESNA", "OUMAZZA", 8, 12, 16],
["TAMESNA", "SALA AL JADIDA", 12, 18, 24],
//RABAT -- KENITRA
["RABAT", "SIDI BOUKNADEL", 7, 10, 13],
["RABAT", "KENITRA", 13, 22, 27],
//KENITRA -- TANGER MED

["KENITRA NORD", "SIDI ALLAL TAZI", 13, 21, 25],
["KENITRA NORD", "MOULAY BOUSSELHAM", 28, 44, 53],
["KENITRA NORD", "LARACHE", 39, 59, 71],
["KENITRA NORD", "LIXUS", 42, 65, 78],
["KENITRA NORD", "SIDI LYAMANI", 49, 76, 92],
["KENITRA NORD", "ASSILAH", 55, 82, 99],
["KENITRA NORD", "TANGER OUEST", 66, 98, 118],
["KENITRA NORD", "AIN DALIA", 73, 111, 133],
["KENITRA NORD", "TANGER EST", 76, 120, 144],
["KENITRA NORD", "MALLOUSSA", 82, 131, 158],
["KENITRA NORD", "PORT TANGER MED", 87, 148, 179],
["SIDI ALLAL TAZI", "MOULAY BOUSSELHAM", 14, 23, 28],
["SIDI ALLAL TAZI", "LARACHE", 27, 39, 48],
["SIDI ALLAL TAZI", "LIXUS", 30, 44, 54],
["SIDI ALLAL TAZI", "SIDI LYAMANI", 35, 55, 66],
["SIDI ALLAL TAZI", "ASSILAH", 40, 61, 74],
["SIDI ALLAL TAZI", "TANGER OUEST", 51, 78, 93],
["SIDI ALLAL TAZI", "AIN DALIA", 59, 91, 110],
["SIDI ALLAL TAZI", "TANGER EST", 62, 99, 120],
["SIDI ALLAL TAZI", "MALLOUSA", 67, 109, 131],
["SIDI ALLAL TAZI", "PORT TANGER MED", 76, 127, 152],
["MOULAY BOUSSELHAM", "LARACHE", 11, 16, 20],
["MOULAY BOUSSELHAM", "LIXUS", 14, 21, 26],
["MOULAY BOUSSELHAM", "SIDI LYAMANI", 22, 33, 40],
["MOULAY BOUSSELHAM", "ASSILAH", 27, 39, 48],
["MOULAY BOUSSELHAM", "TANGER OUEST", 38, 56, 67],
["MOULAY BOUSSELHAM", "AIN DALIA", 44, 68, 83],
["MOULAY BOUSSELHAM", "TANGER EST", 49, 79, 95],
["MOULAY BOUSSELHAM", "MALLOUSSA", 51, 88, 107],
["MOULAY BOUSSELHAM", "PORT TANGER MED", 60, 109, 131],
["LARACHE", "LIXUS", 3, 4, 5],
["LARACHE", "SIDI LYAMANI", 9, 13, 16],
["LARACHE", "ASSILAH", 14, 23, 28],
["LARACHE", "TANGER OUEST", 27, 39, 48],
["LARACHE", "AIN DALIA", 33, 51, 62],
["LARACHE", "TANGER EST", 36, 61, 74],
["LARACHE", "MALLOUSSA", 40, 71, 86],
["LARACHE", "PORT TANGER MED", 49, 88, 107],
["LIXUS", "SIDI LYAMANI", 6, 9, 11],
["LIXUS", "ASSILAH", 11, 18, 21],
["LIXUS", "TANGER OUEST", 24, 36, 46],
["LIXUS", "AIN DALIA", 29, 46, 57],
["LIXUS", "TANGER EST", 33, 56, 69],
["LIXUS", "MALLOUSSA", 37, 66, 80],
["LIXUS", "PORT TANGER MED", 45, 81, 99],
["SIDI LYAMANI", "ASSILAH", 5, 9, 11],
["SIDI LYAMANI", "TANGER OUEST", 16, 27, 33],
["SIDI LYAMANI", "AIN DALIA", 22, 39, 47],
["SIDI LYAMANI", "TANGER EST", 27, 49, 59],
["SIDI LYAMANI", "MALOUSSA", 33, 60, 72],
["SIDI LYAMANI", "PORT TANGER MED", 39, 76, 92],
["ASSILAH", "TANGER OUEST", 11, 16, 20],
["ASSILAH", "AIN DALIA", 17, 29, 36],
["ASSILAH", "TANGER EST", 22, 39, 48],
["ASSILAH", "MALOUSSA", 27, 49, 59],
["ASSILAH", "TANGER MED", 34, 71, 86],
["TANGER OUEST", "AIN DALIA", 6, 12, 15],
["TANGER OUEST", "TANGER EST", 10, 22, 27],
["TANGER OUEST", "MALLOUSSA", 14, 32, 38],
["TANGER OUEST", "PORT TANGER MED", 23, 50, 61],
["AIN DALIA", "TANGER EST", 5, 10, 13],
["AIN DALIA", "MALLOUSA", 9, 18, 24],
["AIN DALIA", "TANGER MED", 19, 39, 47],
["TANGER EST", "MALLOUSSA", 5, 11, 14],
["TANGER EST", "TANGER MED", 12, 28, 35],
["MALLOUSSA", "TANGER MED", 8, 18, 21],
//TETOUAN -- FNIDEQ
["TETOUAN", "M'DIQ", 4, 7, 8],
["TETOUAN", "SMIR", 7, 11, 14],
["TETOUAN", "FNIDEQ", 11, 16, 20],
["M'DIQ", "SMIR", 7, 11, 14],
["M'DIQ", "FNIDEQ", 11, 16, 20],
["SMIR", " FNIDEQ", 7, 11, 14],
//RABAT -- OUJDA
["OUJDA", "EL AIOUN SIDI MELLOUK", 15, 26, 32],
["OUJDA", "TAOURIRT EST", 31, 52, 63],
["OUJDA", "TAOURIRT OUEST", 33, 56, 67],
["OUJDA", "GUERCIF", 44, 74, 90],
["OUJDA", "MSOUN", 57, 96, 116],
["OUJDA", "TAZA EST", 66, 111, 134],
["OUJDA", "TAZA OUEST", 69, 117, 141],
["OUJDA", "OUED AMLIL", 75, 128, 154],
["OUJDA", "TAHLA", 83, 141, 169],
["OUJDA", "RAS TABOUDA", 92, 156, 188],
["OUJDA", "FES EST", 100, 170, 205],
["OUJDA", "FES CENTRE", 104, 177, 213],
["OUJDA", "FES", 106, 180, 216],
["OUJDA", "AIN TAOUJDATE", 113, 191, 230],
["OUJDA", "MEKNES EST", 119, 201, 241],
["OUJDA", "MEKNES OUEST", 122, 207, 249],
["OUJDA", "KHEMISSET", 141, 235, 282],
["OUJDA", "TIFLET", 150, 246, 295],
["OUJDA", "SIDI ALLAL EL BAHRAOUI", 156, 256, 308],
["EL AIOUN SIDI MELLOUK", "TAOURIRT EST", 15, 26, 32],
["EL AIOUN SIDI MELLOUK", "TAOURIRT OUEST", 18, 30, 36],
["EL AIOUN SIDI MELLOUK", "GUERCIF", 28, 48, 58],
["EL AIOUN SIDI MELLOUK", "MSOUN", 42, 71, 86],
["EL AIOUN SIDI MELLOUK", "TAZA EST", 49, 84, 101],
["EL AIOUN SIDI MELLOUK", "TAZA OUEST", 54, 91, 109],
["EL AIOUN SIDI MELLOUK", "OUED AMLIL", 60, 103, 124],
["EL AIOUN SIDI MELLOUK", "TAHLA", 68, 115, 138],
["EL AIOUN SIDI MELLOUK", "RAS TABOUDA", 76, 130, 156],
["EL AIOUN SIDI MELLOUK", "FES EST", 85, 145, 175],
["EL AIOUN SIDI MELLOUK", "FES CENTRE", 88, 151, 181],
["EL AIOUN SIDI MELLOUK", "FES", 91, 154, 185],
["EL AIOUN SIDI MELLOUK", "AIN TAOUJDATE", 98, 165, 200],
["EL AIOUN SIDI MELLOUK", "MEKNES EST", 104, 175, 210],
["EL AIOUN SIDI MELLOUK", "MEKNES OUEST", 107, 181, 218],
["EL AIOUN SIDI MELLOUK", "KHEMISSET", 126, 208, 251],
["EL AIOUN SIDI MELLOUK", " TIFLET", 134, 219, 264],
["EL AIOUN SIDI MELLOUK", "SIDI ALLAL EL BAHRAOUI", 141, 230, 277],
["TAOURIRT EST", "TAOURIRT OUEST", 2, 3, 4],
["TAOURIRT EST", "GUERCIF", 13, 22, 27],
["TAOURIRT EST", "MSOUN", 26, 45, 54],
["TAOURIRT EST", "TAZA EST", 34, 58, 70],
["TAOURIRT EST", "TAZA OUEST", 38, 66, 79],
["TAOURIRT EST", "OUED AMLIL", 45, 76, 92],
["TAOURIRT EST", "TAHLA", 52, 90, 108],
["TAOURIRT EST", "RAS TABOUDA", 61, 104, 125],
["TAOURIRT EST", "FES EST", 70, 119, 143],
["TAOURIRT EST", "FES CENTRE", 73, 124, 150],
["TAOURIRT EST", "FES", 76, 130, 156],
["TAOURIRT EST", "AIN TAOUJDATE", 83, 141, 171],
["TAOURIRT EST", "MEKNES EST", 90, 151, 181],
["TAOURIRT EST", "MEKNES OUEST", 93, 157, 189],
["TAOURIRT EST", "KHEMISSET", 111, 184, 222],
["TAOURIRT EST", " TIFLET", 120, 195, 235],
["TAOURIRT EST", "SIDI ALLAL EL BAHRAOUI", 127, 206, 248],
["TAOURIRT OUEST ", "GUERCIF", 11, 19, 23],
["TAOURIRT OUEST ", "MSOUN", 24, 40, 49],
["TAOURIRT OUEST ", "TAZA EST", 33, 56, 67],
["TAOURIRT OUEST ", "TAZA OUEST", 36, 61, 74],
["TAOURIRT OUEST ", "OUED AMLIL", 44, 74, 90],
["TAOURIRT OUEST ", "TAHLA", 50, 85, 103],
["TAOURIRT OUEST ", "RAS TABOUDA", 59, 100, 121],
["TAOURIRT OUEST ", "FES EST", 68, 115, 138],
["TAOURIRT OUEST ", "FES CENTRE", 71, 121, 146],
["TAOURIRT OUEST ", "FES", 73, 124, 150],
["TAOURIRT OUEST ", "AIN TAOUJDATE", 80, 135, 165],
["TAOURIRT OUEST ", "MEKNES EST", 86, 145, 175],
["TAOURIRT OUEST ", "MEKNES OUEST", 90, 152, 182],
["TAOURIRT OUEST ", "KHEMISSET", 108, 179, 215],
["TAOURIRT OUEST ", " TIFLET", 117, 190, 228],
["TAOURIRT OUEST ", "SIDI ALLAL EL BAHRAOUI", 123, 201, 241],
["GUERCIF", "MSOUN", 13, 22, 27],
["GUERCIF", "TAZA EST", 22, 37, 45],
["GUERCIF", "TAZA OUEST", 25, 43, 52],
["GUERCIF", "OUED AMLIL", 33, 56, 67],
["GUERCIF", "TAHLA", 39, 67, 80],
["GUERCIF", "RAS TABOUDA", 48, 82, 99],
["GUERCIF", "FES EST", 57, 96, 116],
["GUERCIF", "FES CENTRE", 60, 103, 124],
["GUERCIF", "FES", 62, 106, 127],
["GUERCIF", "AIN TAOUJDATE", 69, 117, 142],
["GUERCIF", "MEKNES EST", 75, 127, 152],
["GUERCIF", "MEKNES OUEST", 79, 133, 160],
["GUERCIF", "KHEMISSET", 97, 160, 193],
["GUERCIF", " TIFLET", 106, 171, 206],
["GUERCIF", "SIDI ALLAL EL BAHRAOUI", 112, 182, 219],
["MSOUN", "TAZA EST", 8, 13, 16],
["MSOUN", "TAZA OUEST", 12, 21, 25],
["MSOUN", "OUED AMLIL", 19, 32, 38],
["MSOUN", "TAHLA", 26, 45, 54],
["MSOUN", "RAS TABOUDA", 35, 59, 71],
["MSOUN", "FES EST", 44, 74, 90],
["MSOUN", "FES CENTRE", 47, 80, 96],
["MSOUN", "FES", 49, 84, 101],
["MSOUN", "AIN TAOUJDATE", 56, 95, 116],
["MSOUN", "MEKNES EST", 62, 105, 126],
["MSOUN", "MEKNES OUEST", 66, 111, 134],
["MSOUN", "KHEMISSET", 84, 139, 167],
["MSOUN", " TIFLET", 93, 150, 180],
["MSOUN", "SIDI ALLAL EL BAHRAOUI", 99, 160, 193],
["TAZA EST", "TAZA OUEST", 4, 8, 10],
["TAZA EST", "OUED AMLIL", 11, 19, 23],
["TAZA EST", "TAHLA", 19, 32, 38],
["TAZA EST", "RAS TABOUDA", 27, 47, 57],
["TAZA EST", "FES EST", 36, 61, 74],
["TAZA EST", "FES CENTRE", 39, 67, 80],
["TAZA EST", "FES", 42, 71, 86],
["TAZA EST", "AIN TAOUJDATE", 49, 81, 99],
["TAZA EST", "MEKNES EST", 55, 92, 110],
["TAZA EST", "MEKNES OUEST", 58, 98, 118],
["TAZA EST", "KHEMISSET", 76, 126, 151],
["TAZA EST", " TIFLET", 85, 136, 164],
["TAZA EST", "SIDI ALLAL EL BAHRAOUI", 92, 147, 177],
["TAZA OUEST", "OUED AMLIL", 8, 13, 16],
["TAZA OUEST", "TAHLA", 14, 24, 29],
["TAZA OUEST", "RAS TABOUDA", 23, 39, 48],
["TAZA OUEST", "FES EST", 33, 56, 67],
["TAZA OUEST", "FES CENTRE", 35, 59, 71],
["TAZA OUEST", "FES", 37, 63, 76],
["TAZA OUEST", "AIN TAOUJDATE", 44, 74, 90],
["TAZA OUEST", "MEKNES EST", 50, 84, 101],
["TAZA OUEST", "MEKNES OUEST", 54, 91, 109],
["TAZA OUEST", "KHEMISSET", 72, 118, 142],
["TAZA OUEST", " TIFLET", 81, 129, 155],
["TAZA OUEST", "SIDI ALLAL EL BAHRAOUI", 87, 140, 168],
["OUED AMLIL", "TAHLA", 9, 15, 19],
["OUED AMLIL", "RAS TABOUDA", 16, 28, 35],
["OUED AMLIL", "FES EST", 25, 43, 52],
["OUED AMLIL", "FES CENTRE", 28, 48, 58],
["OUED AMLIL", "FES", 31, 52, 63],
["OUED AMLIL", "AIN TAOUJDATE", 38, 63, 78],
["OUED AMLIL", "MEKNES EST", 44, 73, 88],
["OUED AMLIL", "MEKNES OUEST", 47, 80, 96],
["OUED AMLIL", "KHEMISSET", 66, 107, 129],
["OUED AMLIL", " TIFLET", 74, 118, 142],
["OUED AMLIL", "SIDI ALLAL EL BAHRAOUI", 81, 129, 155],
["TAHLA", "RAS TABOUDA", 9, 15, 19],
["TAHLA", "FES EST", 18, 30, 36],
["TAHLA", "FES CENTRE", 20, 34, 41],
["TAHLA", "FES", 23, 39, 48],
["TAHLA", "AIN TAOUJDATE", 29, 48, 60],
["TAHLA", "MEKNES EST", 36, 60, 72],
["TAHLA", "MEKNES OUEST", 39, 67, 80],
["TAHLA", "KHEMISSET", 58, 94, 113],
["TAHLA", " TIFLET", 67, 105, 126],
["TAHLA", "SIDI ALLAL EL BAHRAOUI", 73, 116, 139],
["RAS TABOUDA", "FES EST", 9, 15, 19],
["RAS TABOUDA", "FES CENTRE", 11, 19, 23],
["RAS TABOUDA", "FES", 14, 24, 29],
["RAS TABOUDA", "AIN TAOUJDATE", 22, 35, 43],
["RAS TABOUDA", "MEKNES EST", 27, 45, 54],
["RAS TABOUDA", "MEKNES OUEST", 31, 51, 62],
["RAS TABOUDA", "KHEMISSET", 49, 79, 95],
["RAS TABOUDA", " TIFLET", 58, 90, 108],
["RAS TABOUDA", "SIDI ALLAL EL BAHRAOUI", 64, 100, 121],
["FES EST", "FES CENTRE", 3, 5, 6],
["FES EST", "FES", 5, 10, 12],
["FES EST", "AIN TAOUJDATE", 12, 19, 23],
["FES EST", "MEKNES EST", 19, 31, 37],
["FES EST", "MEKNES OUEST", 22, 37, 45],
["FES EST", "KHEMISSET", 40, 64, 78],
["FES EST", " TIFLET", 49, 75, 91],
["FES EST", "SIDI ALLAL EL BAHRAOUI", 56, 86, 104],
["FES CENTRE", " FES", 3, 5, 6],
["FES CENTRE", " AIN TAOUJDATE", 9, 15, 18],
["FES CENTRE", " MEKNES EST", 16, 26, 32],
["FES CENTRE", " MEKNES OUEST", 20, 33, 40],
["FES CENTRE", " KHEMISSET", 38, 60, 72],
["FES CENTRE", " TIFLET", 47, 71, 86],
["FES CENTRE", " SIDI ALLAL EL BAHRAOUI", 54, 82, 99],
["FES", "AIN TAOUJDATE", 7, 12, 14],
["FES", "MEKNES EST", 13, 21, 25],
["FES", "MEKNES OUEST", 16, 27, 33],
["FES", "KHEMISSET", 35, 55, 66],
["FES", "TIFLET", 44, 66, 79],
["FES", "SIDI ALLAL EL BAHRAOUI", 50, 76, 92],
["AIN TAOUJDATE", "MEKNES EST", 9, 15, 18],
["AIN TAOUJDATE", "MEKNES OUEST", 11, 18, 22],
["AIN TAOUJDATE", "KHEMISSET", 29, 45, 56],
["AIN TAOUJDATE", "TIFLET", 37, 58, 72],
["AIN TAOUJDATE", "SIDI ALLAL EL BAHRAOUI", 47, 73, 89],
["MEKNES EST", "MEKNES OUEST", 3, 5, 6],
["MEKNES EST", "KHEMISSET", 22, 33, 40],
["MEKNES EST", "TIFLET", 30, 44, 53],
["MEKNES EST", "SIDI ALLAL EL BAHRAOUI", 38, 56, 67],
["MEKNES OUEST", "KHEMISSET", 18, 27, 33],
["MEKNES OUEST", "TIFLET", 27, 39, 48],
["MEKNES OUEST", "SIDI ALLAL EL BAHRAOUI", 34, 50, 61],
["KHEMISSET", "TIFLET", 8, 12, 15],
["KHEMISSET", "SIDI ALLAL EL BAHRAOUI", 16, 24, 29],
["TIFLET", "SIDI ALLAL EL BAHRAOUI", 8, 12, 15],
//CASABLANCA -- AGADIR -- BENI MELLAL
["NOUACEUR", "BERRECHID NORD", 10, 15, 19],
["NOUACEUR", "BERRECHID SUD", 13, 19, 23],
["NOUACEUR", "SETTAT NORD", 18, 27, 34],
["NOUACEUR", "SETTAT CENTRE", 22, 32, 40],
["NOUACEUR", "MACHRAA BEN ABBOU", 43, 64, 77],
["NOUACEUR", "SKHOUR REHAMNA", 49, 73, 89],
["NOUACEUR", "BEN GUERIR", 61, 92, 112],
["NOUACEUR", "MARRAKECH PALMERAIE", 80, 120, 145],
["NOUACEUR", "MARRAKECH TAMENSOURTE", 82, 123, 149],
["NOUACEUR", "MARRAKECH TARGA", 87, 131, 158],
["NOUACEUR", "LOUDAYA", 95, 142, 171],
["NOUACEUR", "CHICHAOUA", 107, 180, 217],
["NOUACEUR", "IMINTANOUT", 119, 199, 240],
["NOUACEUR", "ARGANA", 141, 236, 285],
["NOUACEUR", "AMSKROUD", 164, 276, 332],
["NOUACEUR", "BEN AHMED", 25, 37, 45],
["NOUACEUR", "KHOURIBGA", 40, 59, 72],
["NOUACEUR", "OUED ZEM OUEST", 51, 76, 93],
["NOUACEUR", "OUED ZEM EST", 54, 81, 100],
["NOUACEUR", "BEJAAD", 61, 93, 112],
["NOUACEUR", "KASBA TADLA", 66, 101, 123],
["NOUACEUR", "BENI MELLAL", 76, 116, 140],
["BERRECHID SUD", "SETTAT NORD", 7, 11, 14],
["BERRECHID SUD", "SETTAT CENTRE", 11, 16, 20],
["BERRECHID SUD", "MACHRAA BEN ABBOU", 30, 45, 55],
["BERRECHID SUD", "SKHOUR REHAMNA", 38, 57, 69],
["BERRECHID SUD", "BEN GUERIR", 50, 76, 92],
["BERRECHID SUD", "MARRAKECH PALMERAIE", 69, 104, 125],
["BERRECHID SUD", "MARRAKECH TAMENSOURTE", 71, 107, 129],
["BERRECHID SUD", "MARRAKECH TARGA", 76, 115, 138],
["BERRECHID SUD", "LOUDAYA", 84, 126, 151],
["BERRECHID SUD", "CHICHAOUA", 96, 164, 197],
["BERRECHID SUD", "IMINTANOUT", 108, 183, 220],
["BERRECHID SUD", "ARGANA", 130, 220, 265],
["BERRECHID SUD", "AMSKROUD", 153, 260, 312],
["BERRECHID SUD", "BEN AHMED", 14, 21, 25],
["BERRECHID SUD", "KHOURIBGA", 29, 43, 52],
["BERRECHID SUD", "OUED ZEM OUEST", 40, 60, 73],
["BERRECHID SUD", "OUED ZEM EST", 43, 65, 80],
["BERRECHID SUD", "BEJAAD", 50, 77, 92],
["BERRECHID SUD", "KASBA TADLA", 55, 85, 103],
["BERRECHID SUD", "BENI MELLAL", 65, 100, 120],
["BEN AHMED", "KHOURIBGA", 15, 22, 27],
["BEN AHMED", "OUED ZEM OUEST", 25, 40, 48],
["BEN AHMED", "OUED ZEM EST", 30, 45, 55],
["BEN AHMED", "BEJAAD", 37, 56, 67],
["BEN AHMED", " KASBA TADLA", 43, 65, 78],
["BEN AHMED", "BENI MELLAL", 50, 78, 93],
["KHOURIBGA", "OUED ZEM OUEST", 11, 16, 20],
["KHOURIBGA", "OUED ZEM EST", 15, 22, 28],
["KHOURIBGA", "BEJAAD", 22, 33, 40],
["KHOURIBGA", "KASBA TADLA", 27, 42, 50],
["KHOURIBGA", "BENI MELLAL", 36, 55, 66],
["OUED ZEM OUEST", " OUED ZEM EST", 3, 5, 6],
["OUED ZEM OUEST", " BEJAAD", 11, 16, 20],
["OUED ZEM OUEST", " KASBA TADLA", 14, 22, 26],
["OUED ZEM OUEST", " BENI MELLAL", 25, 38, 46],
["OUED ZEM EST", "BEJAAD", 7, 11, 14],
["OUED ZEM EST", "KASBA TADLA", 13, 20, 24],
["OUED ZEM EST", "BENI MELLAL", 21, 33, 39],
["BEJAAD", "KASBA TADLA", 7, 9, 11],
["BEJAAD", "BENI MELLAL", 14, 22, 26],
["KASBA TADLA", "BENI MELLAL", 9, 13, 16],
["SETTAT NORD", "SETTAT CENTRE", 4, 7, 8],
["SETTAT NORD", "MACHRAA BEN ABBOU", 22, 35, 41],
["SETTAT NORD", "SKHOUR REHAMNA", 33, 49, 59],
["SETTAT NORD", "BEN GUERIR", 40, 61, 74],
["SETTAT NORD", "MARRAKECH PALMERAIE", 66, 93, 112],
["SETTAT NORD", "MARRAKECH TAMENSOURTE", 63, 95, 114],
["SETTAT NORD", "MARRAKECH TARGA", 71, 107, 129],
["SETTAT NORD", "LOUDAYA", 79, 118, 142],
["SETTAT NORD", "CHICHAOUA", 87, 148, 179],
["SETTAT NORD", "IMINTANOUT", 105, 178, 214],
["SETTAT NORD", "ARGANA", 127, 215, 258],
["SETTAT NORD", "AMSKROUD", 145, 247, 296],
["SETTAT NORD", "BEN AHMED", 21, 32, 39],
["SETTAT NORD", "KHOURIBGA", 36, 54, 66],
["SETTAT NORD", "OUED ZEM OUEST", 47, 71, 87],
["SETTAT NORD", "OUED ZEM EST", 50, 76, 94],
["SETTAT NORD", "BEJAAD", 57, 88, 106],
["SETTAT NORD", "KASBA TADLA", 62, 96, 117],
["SETTAT NORD", "BENI MELLAL", 72, 111, 134],
["SETTAT CENTRE", "MACHRAA BEN ABBOU", 17, 28, 33],
["SETTAT CENTRE", "SKHOUR REHAMNA", 27, 44, 53],
["SETTAT CENTRE", "BEN GUERIR", 34, 50, 61],
["SETTAT CENTRE", "MARRAKECH PALMERAIE", 60, 87, 105],
["SETTAT CENTRE", "MARRAKECH TAMENSOURTE", 57, 85, 103],
["SETTAT CENTRE", "MARRAKECH TARGA", 66, 98, 118],
["SETTAT CENTRE", "LOUDAYA", 71, 107, 129],
["SETTAT CENTRE", "CHICHAOUA", 85, 145, 175],
["SETTAT CENTRE", "IMINTANOUT", 97, 165, 198],
["SETTAT CENTRE", "ARGANA", 119, 202, 243],
["SETTAT CENTRE", "AMSKROUD", 136, 231, 278],
["SETTAT CENTRE", "BEN AHMED", 25, 37, 45],
["SETTAT CENTRE", "KHOURIBGA", 40, 59, 72],
["SETTAT CENTRE", "OUED ZEM OUEST", 51, 76, 93],
["SETTAT CENTRE", "OUED ZEM EST", 54, 81, 100],
["SETTAT CENTRE", "BEJAAD", 61, 93, 112],
["SETTAT CENTRE", "KASBA TADLA", 66, 101, 123],
["SETTAT CENTRE", "BENI MELLAL", 76, 116, 140],
["MACHRAA BEN ABBOU", "SKHOUR REHAMNA", 10, 16, 20],
["MACHRAA BEN ABBOU", "BEN GUERIR", 17, 26, 32],
["MACHRAA BEN ABBOU", "MARRAKECH PALMERAIE", 43, 64, 77],
["MACHRAA BEN ABBOU", "MARRAKECH TAMENSOURTE", 43, 64, 77],
["MACHRAA BEN ABBOU", "MARRAKECH TARGA", 50, 76, 92],
["MACHRAA BEN ABBOU", "LOUDAYA", 58, 87, 106],
["MACHRAA BEN ABBOU", "CHICHAOUA", 71, 120, 145],
["MACHRAA BEN ABBOU", "IMINTANOUT", 84, 143, 172],
["MACHRAA BEN ABBOU", "ARGANA", 106, 180, 217],
["MACHRAA BEN ABBOU", "AMSKROUD", 125, 210, 253],
["MACHRAA BEN ABBOU", "BEN AHMED", 43, 65, 78],
["MACHRAA BEN ABBOU", "KHOURIBGA", 58, 87, 105],
["MACHRAA BEN ABBOU", "OUED ZEM OUEST", 69, 105, 126],
["MACHRAA BEN ABBOU", "OUED ZEM EST", 72, 109, 133],
["MACHRAA BEN ABBOU", "BEJAAD", 79, 121, 145],
["MACHRAA BEN ABBOU", "KASBA TADLA", 84, 129, 156],
["MACHRAA BEN ABBOU", "BENI MELLAL", 94, 144, 173],
["SKHOUR REHAMNA", "BEN GUERIR", 9, 13, 16],
["SKHOUR REHAMNA", "MARRAKECH PALMERAIE", 33, 49, 59],
["SKHOUR REHAMNA", "MARRAKECH TAMENSOURTE", 33, 49, 59],
["SKHOUR REHAMNA", "MARRAKECH TARGA", 40, 61, 74],
["SKHOUR REHAMNA", "LOUDAYA", 48, 72, 87],
["SKHOUR REHAMNA", "CHICHAOUA", 61, 104, 125],
["SKHOUR REHAMNA", "IMINTANOUT", 74, 127, 152],
["SKHOUR REHAMNA", "ARGANA", 96, 164, 197],
["SKHOUR REHAMNA", "AMSKROUD", 115, 194, 234],
["SKHOUR REHAMNA", "BEN AHMED", 52, 78, 94],
["SKHOUR REHAMNA", "KHOURIBGA", 67, 100, 121],
["SKHOUR REHAMNA", "OUED ZEM OUEST", 78, 117, 142],
["SKHOUR REHAMNA", "OUED ZEM EST", 81, 122, 149],
["SKHOUR REHAMNA", "BEJAAD", 88, 134, 161],
["SKHOUR REHAMNA", "KASBA TADLA", 93, 142, 172],
["SKHOUR REHAMNA", "BENI MELLAL", 103, 157, 189],
["BEN GUERIR", "MARRAKECH PALMERAIE", 22, 33, 40],
["BEN GUERIR", "MARRAKECH TAMENSOURTE", 22, 33, 40],
["BEN GUERIR", "MARRAKECH TARGA", 27, 42, 50],
["BEN GUERIR", " LOUDAYA", 35, 52, 63],
["BEN GUERIR", "CHICHAOUA", 47, 80, 96],
["BEN GUERIR", "IMINTANOUT", 60, 102, 122],
["BEN GUERIR", "ARGANA", 82, 139, 167],
["BEN GUERIR", "AMSKROUD", 104, 176, 211],
["BEN GUERIR", "BEN AHMED", 64, 97, 117],
["BEN GUERIR", "KHOURIBGA", 79, 119, 144],
["BEN GUERIR", "OUED ZEM OUEST", 90, 136, 165],
["BEN GUERIR", "OUED ZEM EST", 93, 141, 172],
["BEN GUERIR", "BEJAAD", 100, 153, 184],
["BEN GUERIR", "KASBA TADLA", 105, 161, 195],
["BEN GUERIR", "BENI MELLAL", 115, 176, 212],
["MARRAKECH PALMERAIE", "MARRAKECH TAMENSOURTE", 11, 16, 20],
["MARRAKECH PALMERAIE", "MARRAKECH TARGA", 19, 28, 34],
["MARRAKECH PALMERAIE", "LOUDAYA", 26, 39, 48],
["MARRAKECH PALMERAIE", "CHICHAOUA", 38, 62, 75],
["MARRAKECH PALMERAIE", "IMINTANOUT", 49, 81, 97],
["MARRAKECH PALMERAIE", "ARGANA", 73, 122, 147],
["MARRAKECH PALMERAIE ", "AMSKROUD", 91, 152, 182],
["MARRAKECH PALMERAIE", "BEN AHMED", 83, 125, 150],
["MARRAKECH PALMERAIE", "KHOURIBGA", 98, 147, 177],
["MARRAKECH PALMERAIE", "OUED ZEM OUEST", 109, 164, 198],
["MARRAKECH PALMERAIE", "OUED ZEM EST", 112, 169, 205],
["MARRAKECH PALMERAIE", "BEJAAD", 119, 181, 217],
["MARRAKECH PALMERAIE", "KASBA TADLA", 124, 189, 228],
["MARRAKECH PALMERAIE", "BENI MELLAL", 134, 204, 245],
["MARRAKECH TAMENSOURTE", "MARRAKECH TARGA", 8, 12, 15],
["MARRAKECH TAMENSOURTE", "LOUDAYA", 15, 23, 28],
["MARRAKECH TAMENSOURTE", "CHICHAOUA", 27, 46, 55],
["MARRAKECH TAMENSOURTE", "IMINTANOUT", 38, 64, 78],
["MARRAKECH TAMENSOURTE", "ARGANA", 62, 106, 127],
["MARRAKECH TAMENSOURTE", "AMSKROUD", 80, 135, 163],
["MARRAKECH TAMENSOURTE", "BEN AHMED", 85, 128, 154],
["MARRAKECH TAMENSOURTE", "KHOURIBGA", 100, 150, 181],
["MARRAKECH TAMENSOURTE", "OUED ZEM OUEST", 111, 167, 202],
["MARRAKECH TAMENSOURTE", "OUED ZEM EST", 114, 172, 209],
["MARRAKECH TAMENSOURTE", "BEJAAD", 121, 184, 221],
["MARRAKECH TAMENSOURTE", "KASBA TADLA", 126, 192, 232],
["MARRAKECH TAMENSOURTE", "BENI MELLAL", 136, 207, 249],
["MARRAKECH TARGA", "LOUDAYA", 8, 12, 15],
["MARRAKECH TARGA", "CHICHAOUA", 19, 32, 38],
["MARRAKECH TARGA", "IMINTANOUT", 32, 54, 65],
["MARRAKECH TARGA", "ARGANA", 52, 90, 108],
["MARRAKECH TARGA", "AMSKROUD", 72, 122, 147],
["MARRAKECH TARGA", "BEN AHMED", 90, 136, 163],
["MARRAKECH TARGA", "KHOURIBGA", 105, 158, 190],
["MARRAKECH TARGA", "OUED ZEM OUEST", 116, 175, 211],
["MARRAKECH TARGA", "OUED ZEM EST", 119, 180, 218],
["MARRAKECH TARGA", "BEJAAD", 126, 192, 230],
["MARRAKECH TARGA", "KASBA TADLA", 131, 200, 241],
["MARRAKECH TARGA", "BENI MELLAL", 141, 215, 258],
["LOUDAYA", "CHICHAOUA", 12, 21, 25],
["LOUDAYA", "IMINTANOUT", 23, 39, 48],
["LOUDAYA", "ARGANA", 45, 76, 92],
["LOUDAYA", "AMSKROUD", 66, 111, 134],
["LOUDAYA", "BEN AHMED", 98, 147, 176],
["LOUDAYA", "KHOURIBGA", 113, 169, 203],
["LOUDAYA", "OUED ZEM OUEST", 124, 186, 224],
["LOUDAYA", "OUED ZEM EST", 127, 191, 231],
["LOUDAYA", "BEJAAD", 134, 203, 243],
["LOUDAYA", "KASBA TADLA", 139, 211, 254],
["LOUDAYA", "BENI MELLAL", 149, 226, 271],
["CHICHAOUA", "IMINTANOUT", 12, 21, 25],
["CHICHAOUA", "ARGANA", 33, 56, 67],
["CHICHAOUA", "AMSKROUD", 51, 87, 105],
["CHICHAOUA", "BEN AHMED", 110, 185, 222],
["CHICHAOUA", "KHOURIBGA", 125, 207, 249],
["CHICHAOUA", "OUED ZEM OUEST", 136, 224, 270],
["CHICHAOUA", "OUED ZEM EST", 139, 229, 277],
["CHICHAOUA", "BEJAAD", 146, 241, 289],
["CHICHAOUA", "KASBA TADLA", 151, 249, 300],
["CHICHAOUA", "BENI MELLAL", 161, 264, 317],
["IMINTANOUT", "ARGANA", 21, 35, 42],
["IMINTANOUT", "AMSKROUD", 39, 67, 80],
["IMINTANOUT", "BEN AHMED", 122, 204, 245],
["IMINTANOUT", "KHOURIBGA", 137, 226, 272],
["IMINTANOUT", "OUED ZEM OUEST", 148, 243, 293],
["IMINTANOUT", "OUED ZEM EST", 151, 248, 300],
["IMINTANOUT", "BEJAAD", 158, 260, 312],
["IMINTANOUT", "KASBA TADLA", 163, 268, 323],
["IMINTANOUT", "BENI MELLAL", 173, 283, 340],
["ARGANA", "AMSKROUD", 19, 32, 38],
["ARGANA", "BEN AHMED", 144, 241, 290],
["ARGANA", "KHOURIBGA", 159, 263, 317],
["ARGANA", "OUED ZEM OUEST", 170, 280, 338],
["ARGANA", "OUED ZEM EST", 173, 285, 345],
["ARGANA", "BEJAAD", 180, 297, 357],
["ARGANA", "KASBA TADLA", 185, 305, 368],
["ARGANA", "BENI MELLAL", 195, 320, 385],
["AMSKROUD", "BEN AHMED", 167, 281, 337],
["AMSKROUD", "KHOURIBGA", 182, 303, 364],
["AMSKROUD", "OUED ZEM OUEST", 193, 320, 385],
["AMSKROUD", "OUED ZEM EST", 196, 325, 392],
["AMSKROUD", "BEJAAD", 203, 337, 404],
["AMSKROUD", "KASBA TADLA", 208, 345, 415],
["AMSKROUD", "BENI MELLAL", 218, 360, 432],
["AGADIR", "ECHANGEUR AMSKROUD", 4, 8, 10],
["ECHANGEUR AMSKROUD ", "AGADIR", 4, 8, 10],
//CASABLANCA -- EL JADIDA -- SAFI
["CASABLANCA", "HAD SOUALEM", 8, 12, 15],
["CASABLANCA", "LBIR JDID", 13, 21, 26],
["CASABLANCA", "CHTOUKA", 20, 30, 37],
["CASABLANCA", "AZEMMOUR", 27, 41, 50],
["CASABLANCA", "EL JADIDA EST", 30, 47, 58],
["CASABLANCA", "EL JADIDA SUD", 34, 54, 66],
["CASABLANCA", "JORF LASFAR", 40, 63, 78],
["CASABLANCA", "SIDI SMAIL", 50, 79, 97],
["CASABLANCA", "LOUALIDIA", 65, 103, 126],
["CASABLANCA", "SAFI NORD", 76, 120, 147],
["CASABLANCA", "SAFI", 80, 126, 156],
["HAD SOUALEM", "LBIR JDID", 6, 10, 13],
["HAD SOUALEM", "CHTOUKA", 12, 19, 24],
["HAD SOUALEM", "AZEMMOUR", 18, 28, 35],
["HAD SOUALEM", "EL JADIDA EST", 24, 36, 45],
["HAD SOUALEM", "EL JADIDA SUD", 27, 42, 52],
["HAD SOUALEM", "JORF LASFAR", 32, 51, 62],
["HAD SOUALEM", "SIDI SMAIL", 42, 66, 82],
["HAD SOUALEM", "LOUALIDIA", 57, 90, 111],
["HAD SOUALEM", "SAFI NORD", 67, 106, 130],
["HAD SOUALEM", "SAFI", 72, 114, 140],
["LBIR JDID", "CHTOUKA", 6, 10, 13],
["LBIR JDID", "AZEMMOUR", 12, 19, 24],
["LBIR JDID", "EL JADIDA EST", 16, 25, 31],
["LBIR JDID", "EL JADIDA SUD", 20, 32, 39],
["LBIR JDID", "JORF LASFAR", 25, 40, 49],
["LBIR JDID", "SIDI SMAIL", 35, 55, 68],
["LBIR JDID", "LOUALIDIA", 50, 79, 97],
["LBIR JDID", "SAFI NORD", 60, 95, 116],
["LBIR JDID", "SAFI", 65, 103, 126],
["CHTOUKA", "AZEMMOUR", 6, 10, 13],
["CHTOUKA", "EL JADIDA EST", 11, 18, 23],
["CHTOUKA", "EL JADIDA SUD", 14, 22, 27],
["CHTOUKA", "JORF LASFAR", 18, 28, 35],
["CHTOUKA", "SIDI SMAIL", 28, 44, 54],
["CHTOUKA", "LOUALIDIA", 43, 68, 83],
["CHTOUKA", "SAFI NORD", 54, 85, 105],
["CHTOUKA", "SAFI", 59, 93, 115],
["AZEMMOUR", "EL JADIDA EST", 4, 6, 8],
["AZEMMOUR", "EL JADIDA SUD", 6, 10, 13],
["AZEMMOUR", "JORF LASFAR", 10, 16, 19],
["AZEMMOUR", "SIDI SMAIL", 20, 32, 39],
["AZEMMOUR", "LOUALIDIA", 36, 57, 70],
["AZEMMOUR", "SAFI NORD", 47, 74, 90],
["AZEMMOUR", "SAFI", 52, 82, 100],
["EL JADIDA EST", "EL JADIDA SUD", 5, 8, 10],
["EL JADIDA EST", "JORF LASFAR", 9, 14, 17],
["EL JADIDA EST", "SIDI SMAIL", 19, 30, 37],
["EL JADIDA EST", "LOUALIDIA", 35, 55, 68],
["EL JADIDA EST", "SAFI NORD", 46, 72, 88],
["EL JADIDA EST", "SAFI", 51, 80, 98],
["EL JADIDA SUD", "JORF LASFAR", 5, 8, 10],
["EL JADIDA SUD", "SIDI SMAIL", 14, 22, 27],
["EL JADIDA SUD", "LOUALIDIA", 30, 47, 58],
["EL JADIDA SUD", "SAFI NORD", 41, 65, 80],
["EL JADIDA SUD", "SAFI", 46, 73, 89],
["JORF LASFAR", "SIDI SMAIL", 10, 16, 19],
["JORF LASFAR", "LOUALIDIA", 26, 41, 50],
["JORF LASFAR", "SAFI NORD", 38, 60, 74],
["JORF LASFAR", "SAFI", 43, 68, 83],
["SIDI SMAIL", "LOUALIDIA", 15, 24, 29],
["SIDI SMAIL", "SAFI NORD", 26, 41, 50],
["SIDI SMAIL", "SAFI", 31, 49, 60],
["LOUALIDIA", "SAFI NORD", 10, 16, 19],
["LOUALIDIA", "SAFI", 15, 24, 29],
["SAFI NORD", "SAFI", 4, 6, 8],
//CASABLANCA -- AEROPORT MED V
["CASABLANCA", "AEROPORT MOHAMMED V", 6, 9, 11],
//CONTOURNEMENT DE CASABLANCA 
["MOHAMMADIA OUEST", "TIT MELLIL", 10, 15, 20],
["CASABLANCA OUEST ", "CASABLANCA CENTRE", 5, 8, 10],
["CASABLANCA OUEST ", "CASABLANCA PORT", 5, 8, 10],
["CASABLANCA OUEST", " CASABLANCA EST", 7, 11, 14],
["CASABLANCA OUEST", " TIT MELLIL", 10, 15, 20],
["CASABLANCA CENTRE ", "CASABLANCA PORT", 5, 8, 10],
["CASABLANCA CENTRE ", "CASABLANCA EST", 7, 11, 14],
["CASABLANCA CENTRE ", "TIT MELLIL", 10, 15, 20],
["CASABLANCA PORT ", "CASABLANCA EST", 7, 11, 14],
["CASABLANCA PORT", " TIT MELLIL", 10, 15, 20],
["CASABLANCA EST ", "TIT MELLIL", 10, 15, 20],
//DERROUA (A3)
["DERROUA", "BERRECHID SUD", 14, 20, 24],
["DERROUA", "SETTAT NORD", 19, 28, 36],
["DERROUA", "SETTAT CENTRE", 23, 33, 42],
["DERROUA", "MACHRAA BEN ABBOU", 45, 66, 80],
["DERROUA", "SKHOUR REHAMNA", 51, 76, 92],
["DERROUA", "BEN GUERIR", 63, 95, 116],
["DERROUA", "MARRAKECH PALMERAIE", 83, 124, 150],
["DERROUA", "MARRAKECH TAMENSOURTE", 84, 125, 152],
["DERROUA", "MARRAKECH TARGA", 89, 133, 161],
["DERROUA", "LOUDAYA", 97, 145, 174],
["DERROUA", "CHICHAOUA", 109, 183, 221],
["DERROUA", "IMINTANOUT", 121, 202, 244],
["DERROUA", "ARGANA", 144, 240, 290],
["DERROUA", "AMSKROUD", 167, 281, 337],
["DERROUA", "BEN AHMED", 26, 38, 46],
["DERROUA", "KHOURIBGA", 41, 60, 74],
["DERROUA", "OUED ZEM OUEST", 51, 76, 93],
["DERROUA", "OUED ZEM EST", 54, 81, 100],
["DERROUA", "BEJAAD", 61, 93, 112],
["DERROUA", "KASBA TADLA", 66, 101, 123],
["DERROUA", "BENI MELLAL", 76, 116, 140],


];
       // 2. وصلات الربط بين محطات الأداء المنفصلة (0 درهم)
    // type: 'national' (مقتصر فقط على الوصلتين الحقيقيتين في المغرب)
    // type: 'autoroute' (استمرار طريق سيار مداري / نظام أداء مفتوح)
    const INTER_STATION_LINKS = [
        // 1. الوصلتان الوطنيتان الحقيقيتان في الشبكة:
        { from: "RABAT", to: "SIDI ALLAL EL BAHRAOUI", type: "national" },       // الربط بين محور الرباط-طنجة ومحور فاس-وجدة
        { from: "TANGER EST", to: "TETOUAN", type: "national" },             // الربط بين القصر الصغير/طنجة المتوسط ومحور الفنيدق-تطوان
        { from: "KSAR SGHIR", to: "FNIDEQ", type: "national" },  

        // 2. استمرار الطريق السيار / المداري / محطات الأداء المفتوحة:
        { from: "PORT TANGER MED", to: "KSAR SGHIR", type: "autoroute" },
        { from: "TANGER MED", to: "PORT TANGER MED", type: "autoroute" },        // توحيد اسم محطة طنجة المتوسط
        { from: "TIT MELLIL", to: "DERROUA", type: "autoroute" },                 // مخرج تيط مليل يتجه مباشرة إلى الدروة
        { from: "MOHAMMADIA OUEST", to: "MOHAMMADIA CENTRE", type: "autoroute" }, // القادم من الرباط/المحمدية يدخل المدار عبر تيط مليل
        { from: "KENITRA", to: "KENITRA NORD", type: "autoroute" },
        { from: "RABAT", to: "SALA AL JADIDA", type: "autoroute" },
        { from: "SALA AL JADIDA", to: "SIDI ALLAL EL BAHRAOUI", type: "autoroute" },
        { from: "AIN ATTIG", to: "TAMESNA", type: "autoroute" },
        { from: "CASABLANCA", to: "NOUACEUR", type: "autoroute" },               // القادم من وسط الدار البيضاء يتجه عبر النواصر
        { from: "CASABLANCA", to: "CASABLANCA OUEST", type: "autoroute" },
        { from: "AMSKROUD", to: "AGADIR", type: "autoroute" }                 // استمرار مباشر نحو أكادير


    ];


    // 3. بناء شبكة المحطات والمسارات (Graph)
    const graph = {};
    const stationsSet = new Set();

    function addEdge(from, to, prices, linkType) {
        if (!graph[from]) graph[from] = [];
        graph[from].push({ to: to, prices: prices, linkType: linkType });
        stationsSet.add(from);
        stationsSet.add(to);
    }

    RAW_TARIFS_DATA.forEach(function(row) {
        const s1 = String(row[0]).trim();
        const s2 = String(row[1]).trim();
        const prices = { 1: row[2], 2: row[3], 3: row[4] };
        addEdge(s1, s2, prices, "paid");
        addEdge(s2, s1, prices, "paid");
    });

    INTER_STATION_LINKS.forEach(function(link) {
        const s1 = String(link.from).trim();
        const s2 = String(link.to).trim();
        const zeroPrices = { 1: 0, 2: 0, 3: 0 };
        addEdge(s1, s2, zeroPrices, link.type);
        addEdge(s2, s1, zeroPrices, link.type);
    });

    const ALL_STATIONS = Array.from(stationsSet).sort();

// 👇 ضع القاموس ودالة الترجمة هنا بالضبط (بين ALL_STATIONS والقسم رقم 4)
    const STATION_AR_NAMES = {
        "AEROPORT MOHAMMED V": "مطار محمد الخامس",
        "AGADIR": "أكادير",
        "AIN ATTIG": "عين عتيق",
        "AIN DALIA": "عين دالية",
        "AIN TAOUJDATE": "عين تاوجطات",
        "AMSKROUD": "أمسكرود",
        "ARGANA": "أركانة",
        "ASSILAH": "أصيلة",
        "BEJAAD": "أبي الجعد",
        "BEN AHMED": "بن أحمد",
        "BEN GUERIR": "بن جرير",
        "BENI MELLAL": "بني ملال",
        "BERRECHID NORD": "شمال برشيد ",
        "BERRECHID SUD": "جنوب برشيد ",
        "BOUZNIKA": "بوزنيقة",
        "CASABLANCA": "الدار البيضاء",
        "CASABLANCA CENTRE": "الدار البيضاء المركز",
        "CASABLANCA EST": "شرق الدار البيضاء ",
        "CASABLANCA OUEST": "غرب الدار البيضاء ",
        "CASABLANCA PORT": "ميناء الدار البيضاء",
        "CHICHAOUA": "شيشاوة",
        "ECHANGEUR AMSKROUD": "بدّال أمسكرود",
        "EL AIOUN SIDI MELLOUK": "العيون سيدي ملوك",
        "EL MENZEH": "المنزه",
        "FES": "فاس",
        "FES CENTRE": "فاس المركز",
        "FES EST": "شرق فاس ",
        "FNIDEQ": "الفنيدق",
        "GUERCIF": "جرسيف",
        "IMINTANOUT": "إمنتانوت",
        "KASBA TADLA": "قصبة تادلة",
        "KENITRA": "القنيطرة",
        "KENITRA NORD": "القنيطرة الشمال",
        "KHEMISSET": "الخميسات",
        "KHOURIBGA": "خريبكة",
        "LARACHE": "العرائش",
        "LIXUS": "ليكسوس",
        "LOUDAYA": "لوداية",
        "M'DIQ": "المضيق",
        "KSAR SGHIR": "القصر الصغير",
        "MACHRAA BEN ABBOU": "مشرع بن عبو",
        "MALLOUSSA": "ملوسة",
        "MARRAKECH PALMERAIE": "مراكش النخيل",
        "MARRAKECH TAMENSOURTE": "مراكش تامنصورت",
        "MARRAKECH TARGA": "مراكش تاركة",
        "MEKNES EST": "شرق مكناس ",
        "MEKNES OUEST": "غرب مكناس ",
        "MOHAMMADIA CENTRE": "المحمدية المركز",
        "MOHAMMADIA EST": "شرق المحمدية ",
        "MOHAMMADIA OUEST": "غرب المحمدية ",
        "MOULAY BOUSSELHAM": "مولاي بوسلهام",
        "MSOUN": "مسون",
        "NOUACEUR": "النواصر",
        "OUED AMLIL": "واد أمليل",
        "OUED ZEM EST": "شرق وادي زم ",
        "OUED ZEM OUEST": "غرب وادي زم ",
        "OUJDA": "وجدة",
        "OUMAZZA": "أم عزة",
        "PORT TANGER MED": "ميناء طنجة المتوسط",
        "RABAT": "الرباط",
        "RAS TABOUDA": "رأس تبودة",
        "SALA AL JADIDA": "سلا الجديدة",
        "SETTAT CENTRE": "سطات المركز",
        "SETTAT NORD": "شمال سطات ",
        "SIDI ALLAL EL BAHRAOUI": "سيدي علال البحراوي",
        "SIDI ALLAL TAZI": "سيدي علال التازي",
        "SIDI BOUKNADEL": "سيدي بوقنادل",
        "SIDI LYAMANI": "سيدي اليماني",
        "SKHOUR REHAMNA": "صخور الرحامنة",
        "SKHIRATE": "الصخيرات",
        "SMIR": "سمير",
        "TAHLA": "تاهلة",
        "TAMESNA": "تامسنا",
        "TANGER EST": "شرق طنجة ",
        "TANGER OUEST": "غرب طنجة ",
        "TAOURIRT EST": "شرق تاوريرت ",
        "TAOURIRT OUEST": "غرب تاوريرت ",
        "TAZA EST": "شرق تازة ",
        "TAZA OUEST": "غرب تازة ",
        "TETOUAN": "تطوان",
        "TIFLET": "تيفلت",
        "TIT MELLIL": "تيط مليل",
        "MALLOUSA": "ملوسة",
        "MALOUSSA": "ملوسة",
        "IMINTANOUT": "إمنتانوت",
        "TANGER MED": "طنجة المتوسط",
        "FES CENTRE": "فاس المركز ",  
        "FES": "فاس",  
        "ECHANGEUR AMSKROUD": "بدّال أمسكرود",
        "AZEMMOUR": "أزمور",
        "CHTOUKA": "شتوكة",
        "EL JADIDA EST": "شرق الجديدة ",
        "EL JADIDA SUD": "جنوب الجديدة ",
        "HAD SOUALEM": "حد السوالم",
        "JORF LASFAR": "الجرف الأصفر",
        "LBIR JDID": "البير الجديد",
        "LOUALIDIA": "الواليدية",
        "SAFI": "أسفي",
        "SAFI NORD": "شمال أسفي ",
        "SIDI SMAIL": "سيدي إسماعيل",
        "DERROUA": "الدروة",
    };

     function getStationLabel(stKey) {
        if (getLang() === 'ar' && STATION_AR_NAMES[stKey]) {
            return STATION_AR_NAMES[stKey];
        }
        return stKey;
    }

    // 4. خوارزمية إيجاد المسار المباشر أولاً ثم الأقل تكلفة مع دمج المقاطع المتتالية
    function findBestRoute(startStation, endStation, vehicleClass) {
        if (startStation === endStation) return { total: 0, steps: [], isDirect: true };

        // أ. التحقق أولاً: هل يوجد سعر مباشر مسجل في البيانات بين المحطتين؟ (إصلاح: linkType === "paid")
        const directNeighbors = graph[startStation] || [];
        const directMatch = directNeighbors.find(e => e.to === endStation && e.linkType === "paid");
        if (directMatch) {
            return {
                total: directMatch.prices[vehicleClass],
                isDirect: true,
                steps: [{
                    from: startStation,
                    to: endStation,
                    cost: directMatch.prices[vehicleClass],
                    linkType: "paid"
                }]
            };
        }

        // ب. إذا لم يوجد سطر مباشر، نبحث عن المسار الأقل تكلفة
        const dist = {};
        const prev = {};
        const visited = new Set();

        ALL_STATIONS.forEach(function(st) { dist[st] = Infinity; });
        dist[startStation] = 0;

        while (visited.size < ALL_STATIONS.length) {
            let u = null;
            let bestCost = Infinity;

            for (let i = 0; i < ALL_STATIONS.length; i++) {
                const st = ALL_STATIONS[i];
                if (!visited.has(st) && dist[st] < bestCost) {
                    bestCost = dist[st];
                    u = st;
                }
            }

            if (u === null || u === endStation) break;
            visited.add(u);

            const neighbors = graph[u] || [];
            neighbors.forEach(function(edge) {
                if (visited.has(edge.to)) return;
                const isZeroCost = (edge.linkType !== "paid");
                const isNat = (edge.linkType === "national");
                const isGoingToCasaWest = (endStation === "CASABLANCA" || endStation === "NOUACEUR" || endStation === "CASABLANCA OUEST" || endStation === "AEROPORT MOHAMMED V");
                const derrouaPriority = (!isGoingToCasaWest && (u === "DERROUA" || edge.to === "DERROUA")) ? -25 : 0;

                const natPenalty = isNat ? 15 : 0.1;
                const routingWeight = edge.prices[1] + (isZeroCost ? natPenalty : 1) + derrouaPriority;

                const alt = dist[u] + routingWeight;




                if (alt < dist[edge.to]) {
                    dist[edge.to] = alt;
                    prev[edge.to] = { from: u, edge: edge };
                }
            });
        }

        if (dist[endStation] === Infinity) return null;

        const rawSteps = [];
        let curr = endStation;
        while (prev[curr]) {
            const info = prev[curr];
            rawSteps.unshift({
                from: info.from,
                to: curr,
                cost: info.edge.prices[vehicleClass],
                linkType: info.edge.linkType
            });
            curr = info.from;
        }

        // ج. دمج أي مقاطع طريق سيار متتالية
        const mergedSteps = [];
        rawSteps.forEach(function(step) {
            const last = mergedSteps[mergedSteps.length - 1];
            if (last && last.linkType === "paid" && step.linkType === "paid") {
                last.to = step.to;
                last.cost += step.cost;
            } else {
                mergedSteps.push({
                    from: step.from,
                    to: step.to,
                    cost: step.cost,
                    linkType: step.linkType
                });
            }
        });

        const total = mergedSteps.reduce(function(sum, s) { return sum + s.cost; }, 0);
        const hasInterLinks = mergedSteps.some(s => s.linkType !== "paid");

        return { total: total, steps: mergedSteps, isDirect: !hasInterLinks };
    }

// 5. الترجمة والنصوص (عربي / فرنسي)
const labels = {
ar: {
secTitle: "💰 حساب تسعيرة الأداء",
fromLbl: "محطة الانطلاق:",
toLbl: "محطة الوصول:",
classLbl: "صنف العربة:",
searchPlaceholder: "🔍 ابحث عن المحطة...",
c1: "🚗 صنف 1 ",
c2: "🚚 صنف 2 ",
c3: "🚛 صنف 3 ",
calcBtn: "احسب التسعيرة",
totalTxt: "الواجب أداؤه:",
dh: "درهم",
natRoad: "طريق وطنية (مجاني)",
autoCont: "🛣️ استمرار الطريق السيار / المداري (بدون أداء إضافي)",
hwyRoad: "🛣️ طريق سيار:",
sameMsg: "محطة الانطلاق والوصول متطابقتان (0 درهم).",
noPath: "لا يوجد مسار مسجل بين هاتين المحطتين حالياً."
},
fr: {
secTitle: "💰 Calculer tarif péage",
fromLbl: "Gare de départ :",
toLbl: "Gare d'arrivée :",
classLbl: "Catégorie du véhicule :",
searchPlaceholder: "🔍 Rechercher une gare...",
c1: "🚗 Classe 1 ",
c2: "🚚 Classe 2 ",
c3: "🚛 Classe 3 ",
calcBtn: "Calculer le tarif",
totalTxt: "Total à payer :",
dh: "DH",
natRoad: "Liaison Route Nationale (Gratuit)",
autoCont: "🛣️ Continuation Autoroute / Contournement (Gratuit)",
hwyRoad: "🛣️ Autoroute :",
sameMsg: "Départ et arrivée identiques (0 DH).",
noPath: "Aucun itinéraire disponible entre ces deux gares."
}
};
function getLang() {
if (document.documentElement.dir === 'ltr' || document.documentElement.lang === 'fr') return 'fr';
if (typeof window.currentLang !== 'undefined' && window.currentLang === 'fr') return 'fr';
return 'ar';
}

// 6. حقن الواجهة في قائمة الإعدادات
// 6. حقن الواجهة في قائمة الإعدادات مباشرة
const waitSettings = setInterval(function() {
const futureSlot = document.getElementById('future-settings-sections');
if (!futureSlot || document.getElementById('tarifs-calc-wrapper')) return;
clearInterval(waitSettings);



const L = labels[getLang()];

// دالة مساعدة لإنشاء قائمة قابلة للبحث
function createSearchableSelect(id, initialValue) {
    const box = document.createElement('div');
    box.style.cssText = 'position:relative; margin:3px 0 8px 0;';

    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = labels[getLang()].searchPlaceholder;
    searchInput.id = id + '-search';
    searchInput.style.cssText = 'width:100%; padding:6px; border-radius:6px 6px 0 0; border:1px solid #cbd5e0; border-bottom:none; font-size:12px; box-sizing:border-box;';

    const select = document.createElement('select');
    select.id = id;
    select.style.cssText = 'width:100%; padding:6px; border-radius:0 0 6px 6px; border:1px solid #cbd5e0; font-size:12px; box-sizing:border-box;';

    box.appendChild(searchInput);
    box.appendChild(select);

    function fillOptions(filterText) {
        const prevVal = select.value || initialValue;
        const q = (filterText || '').trim().toLowerCase();
        select.textContent = '';

        const sortedStations = ALL_STATIONS.slice().sort(function(a, b) {
            return getStationLabel(a).localeCompare(getStationLabel(b));
        });

        sortedStations.forEach(function(st) {
            const label = getStationLabel(st);
            if (q && !label.toLowerCase().includes(q) && !st.toLowerCase().includes(q)) return;
            const opt = document.createElement('option');
            opt.value = st;
            opt.textContent = label;
            select.appendChild(opt);
        });

        if (ALL_STATIONS.includes(prevVal)) select.value = prevVal;
        else if (select.options.length > 0) select.selectedIndex = 0;
    }

    searchInput.addEventListener('input', function() {
        fillOptions(searchInput.value);
        select.dispatchEvent(new Event('change'));
    });

    searchInput.addEventListener('focus', function() { select.size = 6; });
    searchInput.addEventListener('blur', function() {
        setTimeout(function() { select.size = 1; }, 200);
    });

    fillOptions('');
    return { box, searchInput, select, fillOptions };
}

const fromBox = createSearchableSelect('tarif-from-select', 'CASABLANCA');
const fromSelect = fromBox.select;
const toBox = createSearchableSelect('tarif-to-select', 'RABAT');
const toSelect = toBox.select;

const wrapper = document.createElement('div');
wrapper.id = 'tarifs-calc-wrapper';
wrapper.className = 'accordion-item';
wrapper.style.cssText = 'margin: 8px 0; width: 100%;';
const toggleBtn = document.createElement('button');
toggleBtn.type = 'button';
toggleBtn.className = 'accordion-btn';
toggleBtn.style.cssText = 'position:sticky; top:0; z-index:20; background:linear-gradient(135deg, #004b87 0%, #0066b2 100%); color:#ffffff; width:100%; padding:10px 12px; border:none; border-radius:8px; font-weight:bold; font-size:13px; display:flex; justify-content:space-between; align-items:center; cursor:pointer; box-shadow:0 2px 5px rgba(0, 75, 135, 0.25); box-sizing:border-box;';
const titleSpan = document.createElement('span');
titleSpan.id = 'tarif-sec-title';
titleSpan.textContent = L.secTitle;
const arrowSpan = document.createElement('span');
arrowSpan.className = 'arrow';
arrowSpan.textContent = '▼';
toggleBtn.appendChild(titleSpan);
toggleBtn.appendChild(arrowSpan);
const contentDiv = document.createElement('div');
contentDiv.id = 'tarifs-calc-content';
contentDiv.style.cssText = 'display:none; background:#ffffff; border:1px solid #cbd5e0; border-top:none; border-radius:0 0 8px 8px; padding:10px;';
toggleBtn.addEventListener('click', function() {
const isHidden = (contentDiv.style.display === 'none');
contentDiv.style.display = isHidden ? 'block' : 'none';
arrowSpan.textContent = isHidden ? '▲' : '▼';
});
const fromLbl = document.createElement('label');
fromLbl.id = 'tarif-from-lbl';
fromLbl.style.cssText = 'font-size:12px; font-weight:bold; display:block;';
fromLbl.textContent = L.fromLbl;
const toLbl = document.createElement('label');
toLbl.id = 'tarif-to-lbl';
toLbl.style.cssText = 'font-size:12px; font-weight:bold; display:block;';
toLbl.textContent = L.toLbl;

const classLbl = document.createElement('label');
classLbl.id = 'tarif-class-lbl';
classLbl.style.cssText = 'font-size:12px; font-weight:bold; display:block;';
classLbl.textContent = L.classLbl;

const classSelect = document.createElement('select');
classSelect.id = 'tarif-class-select';
classSelect.style.cssText = 'width:100%; padding:6px; margin:3px 0 10px 0; border-radius:6px; border:1px solid #cbd5e0; font-size:12px;';
[
{ val: "1", id: "tarif-opt-c1", txt: L.c1 },
{ val: "2", id: "tarif-opt-c2", txt: L.c2 },
{ val: "3", id: "tarif-opt-c3", txt: L.c3 }
].forEach(function(c) {
const opt = document.createElement('option');
opt.value = c.val;
opt.id = c.id;
opt.textContent = c.txt;
classSelect.appendChild(opt);
});
const calcBtn = document.createElement('button');
calcBtn.id = 'tarif-calc-btn';
calcBtn.type = 'button';
calcBtn.style.cssText = 'width:100%; background:#0f766e; color:#fff; border:none; border-radius:6px; padding:8px; font-weight:bold; font-size:13px; cursor:pointer;';
calcBtn.textContent = L.calcBtn;
const resultBox = document.createElement('div');
resultBox.id = 'tarif-result-box';
resultBox.style.cssText = 'display:none; margin-top:10px; background:#f0fdfa; border:1px solid #99f6e4; border-radius:8px; padding:10px; font-size:12px;';

contentDiv.appendChild(fromLbl);
contentDiv.appendChild(fromBox.box);
contentDiv.appendChild(toLbl);
contentDiv.appendChild(toBox.box);
contentDiv.appendChild(classLbl);
contentDiv.appendChild(classSelect);
contentDiv.appendChild(calcBtn);
contentDiv.appendChild(resultBox);
wrapper.appendChild(toggleBtn);
wrapper.appendChild(contentDiv);
futureSlot.prepend(wrapper);

function renderCalculation() {
    const lang = getLang();
    const T = labels[lang];
    const fromSt = fromSelect.value;
    const toSt = toSelect.value;
    const vClass = parseInt(classSelect.value, 10);

    resultBox.style.display = 'block';
    resultBox.textContent = '';

    if (fromSt === toSt) {
        resultBox.textContent = T.sameMsg;
        return;
    }

    const routeRes = findBestRoute(fromSt, toSt, vClass);
    if (!routeRes) {
        resultBox.textContent = T.noPath;
        return;
    }

    const totalDiv = document.createElement('div');
    totalDiv.style.cssText = 'font-size:16px; font-weight:bold; color:#0f766e; text-align:center; padding:4px 0;';
    totalDiv.textContent = T.totalTxt + ' ' + routeRes.total + ' ' + T.dh;
    resultBox.appendChild(totalDiv);

    if (routeRes.isDirect) return;

    totalDiv.style.borderBottom = '1px dashed #5eead4';
    totalDiv.style.paddingBottom = '6px';
    totalDiv.style.marginBottom = '8px';

    routeRes.steps.forEach(function(step) {
        const stepRow = document.createElement('div');
        const isNat = (step.linkType === "national");
        const isAutoCont = (step.linkType === "autoroute");

        stepRow.style.cssText = 'padding:5px 6px; margin-bottom:4px; border-radius:5px; line-height:1.4; ' +
            (isNat
                ? 'background:#fef3c7; color:#92400e; border-right:3px solid #f59e0b;'
                : (isAutoCont
                    ? 'background:#e0f2fe; color:#0369a1; border-right:3px solid #0284c7;'
                    : 'background:#ffffff; color:#1e293b; border-right:3px solid #0f766e;'));

        if (isNat) {
            stepRow.textContent = T.natRoad + ' (' + getStationLabel(step.from) + ' ➔ ' + getStationLabel(step.to) + ')';
        } else if (isAutoCont) {
            stepRow.textContent = T.autoCont + ' (' + getStationLabel(step.from) + ' ➔ ' + getStationLabel(step.to) + ')';
        } else {
            stepRow.textContent = T.hwyRoad + ' ' + getStationLabel(step.from) + ' ➔ ' + getStationLabel(step.to) + ' : ' + step.cost + ' ' + T.dh;
        }
        resultBox.appendChild(stepRow);
    });
}

calcBtn.addEventListener('click', renderCalculation);
fromSelect.addEventListener('change', renderCalculation);
toSelect.addEventListener('change', renderCalculation);
classSelect.addEventListener('change', renderCalculation);

const langBtn = document.getElementById('lang-btn');
if (langBtn) {
langBtn.addEventListener('click', function() {
setTimeout(function() {
const T = labels[getLang()];
document.getElementById('tarif-sec-title').textContent = T.secTitle;
document.getElementById('tarif-from-lbl').textContent = T.fromLbl;
document.getElementById('tarif-to-lbl').textContent = T.toLbl;
document.getElementById('tarif-class-lbl').textContent = T.classLbl;
document.getElementById('tarif-opt-c1').textContent = T.c1;
document.getElementById('tarif-opt-c2').textContent = T.c2;
document.getElementById('tarif-opt-c3').textContent = T.c3;
document.getElementById('tarif-calc-btn').textContent = T.calcBtn;
fromBox.searchInput.placeholder = T.searchPlaceholder;
toBox.searchInput.placeholder = T.searchPlaceholder;
fromBox.fillOptions(fromBox.searchInput.value);
toBox.fillOptions(toBox.searchInput.value);
if (resultBox.style.display === 'block') renderCalculation();
}, 50);
});
}
}, 400);
})();