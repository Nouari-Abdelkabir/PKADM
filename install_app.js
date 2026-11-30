// =========================================================
// وحدة التثبيت المباشر للتطبيق على الهاتف (install_app.js)
// =========================================================
(function initDirectAppInstaller() {
    let deferredPrompt = null;

    // 1. التقاط حدث التثبيت الرسمي من متصفح الهاتف (يعمل تلقائياً على HTTPS / GitHub)
    window.addEventListener('beforeinstallprompt', function(e) {
        e.preventDefault();
        deferredPrompt = e;
        showAndActivateInstallBtn();
    });

    window.addEventListener('appinstalled', function() {
        deferredPrompt = null;
        const wrapper = document.getElementById('pwa-install-wrapper');
        if (wrapper) wrapper.style.display = 'none';
    });

    // 2. حقن الزر في الإعدادات (يبقى مخفياً إذا كان التطبيق مثبّتاً أصلاً أو على خادم محلي)
    const waitTimer = setInterval(function() {
        const container = document.getElementById('future-settings-sections');
        const oaSection = document.getElementById('sec-oa-list');
        if (container && oaSection) {
            clearInterval(waitTimer);

            const html = `
                <div id="pwa-install-wrapper" style="display:none; margin-top: 8px; padding-top: 6px; border-top: 1px dashed #cbd5e0;">
                    <button id="pwa-install-btn" onclick="executeDirectInstall()" style="
                        width: 100%;
                        padding: 9px 10px;
                        background: #2f855a;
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
                        box-shadow: 0 3px 8px rgba(47, 133, 90, 0.4);
                    ">
                        <span id="pwa-install-txt">📲 تثبيت التطبيق على الهاتف</span>
                    </button>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', html);

            if (deferredPrompt) {
                showAndActivateInstallBtn();
            }
        }
    }, 300);

    function showAndActivateInstallBtn() {
        const wrapper = document.getElementById('pwa-install-wrapper');
        const txt = document.getElementById('pwa-install-txt');
        if (wrapper && txt) {
            wrapper.style.display = 'block';
            const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');
            txt.innerText = isAr ? '📲 تثبيت التطبيق على الهاتف' : '📲 Installer l\'application';
        }
    }

    // 3. تشغيل نافذة تثبيت التطبيق الرسمية مباشرة بضغطة واحدة
    window.executeDirectInstall = async function() {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            deferredPrompt = null;
        }
    };
})();
