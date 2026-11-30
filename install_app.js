// =========================================================
// وحدة تثبيت التطبيق على الهاتف (PWA Install Button - install_app.js)
// =========================================================
(function initAppInstallerModule() {
    let deferredInstallPrompt = null;

    // 1. التقاط حدث التثبيت الرسمي من متصفح الهاتف (Android / Chrome / Edge)
    window.addEventListener('beforeinstallprompt', function(e) {
        e.preventDefault();
        deferredInstallPrompt = e;
        updateInstallButtonState(true);
    });

    // إخفاء أو تحديث الزر بعد اكتمال التثبيت بنجاح
    window.addEventListener('appinstalled', function() {
        deferredInstallPrompt = null;
        const btn = document.getElementById('pwa-install-btn');
        if (btn) {
            btn.innerHTML = '✅ التطبيق مثبّت / Application installée';
            btn.style.background = '#2f855a';
        }
    });

    // 2. حقن زر التثبيت داخل لوحة الإعدادات أسفل قسم Ouvrages d'Art
    const waitSettingsTimer = setInterval(function() {
        const container = document.getElementById('future-settings-sections');
        const oaSection = document.getElementById('sec-oa-list');
        if (container && oaSection) {
            clearInterval(waitSettingsTimer);

            const installBoxHtml = `
                <div id="pwa-install-wrapper" style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #cbd5e0;">
                    <button id="pwa-install-btn" onclick="triggerPhoneAppInstall()" style="
                        width: 100%;
                        padding: 8px 10px;
                        background: #2b6cb0;
                        color: #ffffff;
                        border: none;
                        border-radius: 8px;
                        font-size: 12px;
                        font-weight: bold;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 6px;
                        box-shadow: 0 2px 6px rgba(43, 108, 176, 0.35);
                    ">
                        <span id="pwa-install-txt">📲 تثبيت التطبيق على الهاتف</span>
                    </button>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', installBoxHtml);
            updateInstallButtonState(!!deferredInstallPrompt);
        }
    }, 350);

    function updateInstallButtonState(isReady) {
        const btn = document.getElementById('pwa-install-btn');
        if (!btn) return;
        if (isReady) {
            btn.style.background = '#2f855a'; // يتحول للأخضر عندما يكون جاهزاً للتثبيت بضغطة واحدة
        }
    }

    // 3. تنفيذ عملية التثبيت أو إرشاد المستخدم عند الضغط على الزر
    window.triggerPhoneAppInstall = async function() {
        const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');

        // الحالة أ: المتصفح جاهز للتثبيت المباشر (Android Chrome / Edge)
        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            const choiceResult = await deferredInstallPrompt.userChoice;
            if (choiceResult.outcome === 'accepted') {
                deferredInstallPrompt = null;
            }
            return;
        }

        // الحالة ب: التطبيق يعمل أصلاً في وضع التثبيت (Standalone)
        if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
            alert(isAr ? "✅ التطبيق مثبّت ويعمل حالياً على هاتفك!" : "✅ L'application est déjà installée !");
            return;
        }

        // الحالة ج: هواتف iPhone (Safari)
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        if (isIOS) {
            alert(isAr
                ? "📱 لتثبيت التطبيق على iPhone:\n1. اضغط على زر المشاركة (⬆️) في أسفل المتصفح.\n2. اختر 'إضافة إلى الشاشة الرئيسية' (Sur l'écran d'accueil)."
                : "📱 Pour installer sur iPhone :\n1. Appuyez sur Partager (⬆️) en bas.\n2. Choisissez 'Sur l'écran d'accueil'."
            );
            return;
        }

        // الحالة د: فحص سبب تأخر التثبيت التلقائي في Android وإخبارك فوراً
        try {
            const res = await fetch('./manifest.json');
            if (!res.ok) {
                alert("❌ ملف manifest.json غير موجود على الخادم (تأكد من رفعه بجانب index.html).");
                return;
            }
            const manifest = await res.json();
            if (manifest.icons && manifest.icons.length > 0) {
                const iconRes = await fetch(manifest.icons[0].src);
                if (!iconRes.ok) {
                    alert("❌ صورة الأيقونة (" + manifest.icons[0].src + ") غير موجودة على الخادم! ارفعها بنفس الاسم تماماً.");
                    return;
                }
            }
            alert(isAr
                ? "ℹ️ لتثبيت الأيقونة الآن:\nاضغط على قائمة المتصفح (⋮) في الأعلى واختر 'إضافة إلى الشاشة الرئيسية' (Ajouter à l'écran d'accueil)."
                : "ℹ️ Pour créer l'icône maintenant :\nOuvrez le menu du navigateur (⋮) en haut et choisissez 'Ajouter à l'écran d'accueil'."
            );
        } catch (err) {
            alert(isAr
                ? "⚠️ يجب فتح التطبيق عبر رابط HTTPS (مثل GitHub Pages) لتفعيل التثبيت."
                : "⚠️ Ouvrez l'application via un lien HTTPS (GitHub Pages) pour l'installer."
            );
        }
    };
})();
