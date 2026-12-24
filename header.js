(function () {
    let toastTimeout = null;

    function showHeaderToast(message, variant = 'info') {
        let toast = document.getElementById('iradio-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'iradio-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.className = `iradio-toast visible ${variant}`;

        if (toastTimeout) {
            clearTimeout(toastTimeout);
        }
        toastTimeout = setTimeout(() => {
            toast.classList.remove('visible');
        }, 3200);
    }

    window.showHeaderToast = showHeaderToast;

    const APP_INSTALLED_KEY = 'iradio_app_installed';

    function readAppInstalledFlag() {
        try {
            return localStorage.getItem(APP_INSTALLED_KEY) === '1';
        } catch (_) {
            return false;
        }
    }

    function writeAppInstalledFlag(installed) {
        try {
            if (installed) {
                localStorage.setItem(APP_INSTALLED_KEY, '1');
            } else {
                localStorage.removeItem(APP_INSTALLED_KEY);
            }
        } catch (_) {}
    }

    function isAppRunningStandalone() {
        try {
            return (
                window.matchMedia('(display-mode: standalone)').matches ||
                window.matchMedia('(display-mode: fullscreen)').matches ||
                window.matchMedia('(display-mode: minimal-ui)').matches ||
                window.matchMedia('(display-mode: window-controls-overlay)').matches ||
                window.navigator.standalone === true
            );
        } catch (_) {
            return window.navigator.standalone === true;
        }
    }

    function syncNotifyButtonVisibility() {
        const notifyBtn = document.getElementById('notify-btn');
        if (!notifyBtn) return;

        const isActivated = 'Notification' in window && Notification.permission === 'granted';
        notifyBtn.hidden = isActivated;
        if (isActivated) {
            notifyBtn.setAttribute('aria-hidden', 'true');
        } else {
            notifyBtn.removeAttribute('aria-hidden');
        }
    }

    function syncAppButtonVisibility() {
        const appBtn = document.querySelector('#myTopnav nav a[href="#webapp"]');
        if (!appBtn) return;

        const standalone = isAppRunningStandalone();
        if (standalone) {
            writeAppInstalledFlag(true);
        }

        const isInstalled = standalone || readAppInstalledFlag();
        appBtn.hidden = isInstalled;
        if (isInstalled) {
            appBtn.setAttribute('aria-hidden', 'true');
        } else {
            appBtn.removeAttribute('aria-hidden');
        }
    }

    const tr = (key, fallback) => (window.i18n ? window.i18n.t(key) : fallback);

    window.notifyMe = async function notifyMe() {
        if (!('Notification' in window)) {
            showHeaderToast(tr('toast.notify_unsupported', 'Browser notifications are not supported on this device.'), 'warn');
            return;
        }

        if (Notification.permission === 'granted') {
            syncNotifyButtonVisibility();
            showHeaderToast(tr('toast.notify_already', 'Station alerts are already enabled.'), 'success');
            return;
        }

        if (Notification.permission === 'denied') {
            showHeaderToast(tr('toast.notify_blocked', 'Notifications are blocked in your browser settings.'), 'warn');
            return;
        }

        try {
            const permission = await Notification.requestPermission();
            syncNotifyButtonVisibility();
            if (permission === 'granted') {
                showHeaderToast(tr('toast.notify_enabled', 'Notifications enabled for iRadio.ma updates.'), 'success');
                try {
                    new Notification('iRadio.ma', {
                        body: tr('toast.notify_body', 'Live Moroccan radio alerts are now active.'),
                        icon: './favicon_io/android-chrome-192x192.png'
                    });
                } catch (_) {
                    // Ignore Notification constructor errors in restricted contexts
                }
            } else {
                showHeaderToast(tr('toast.notify_denied', 'Notification permission was not granted.'), 'warn');
            }
        } catch (error) {
            console.warn('Notification permission request failed:', error);
            showHeaderToast(tr('toast.notify_error', 'Could not enable notifications in this view.'), 'warn');
        }
    };

    window.addEventListener('appinstalled', () => {
        writeAppInstalledFlag(true);
        syncAppButtonVisibility();
    });

    window.addEventListener('beforeinstallprompt', () => {
        if (!isAppRunningStandalone()) {
            writeAppInstalledFlag(false);
        }
        syncAppButtonVisibility();
    });

    document.addEventListener('DOMContentLoaded', () => {
        syncNotifyButtonVisibility();
        syncAppButtonVisibility();

        if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
            navigator.permissions.query({ name: 'notifications' }).then((status) => {
                syncNotifyButtonVisibility();
                status.addEventListener('change', syncNotifyButtonVisibility);
            }).catch(() => {});
        }

        if ('getInstalledRelatedApps' in navigator && typeof navigator.getInstalledRelatedApps === 'function') {
            navigator.getInstalledRelatedApps().then((apps) => {
                if (Array.isArray(apps) && apps.length > 0) {
                    writeAppInstalledFlag(true);
                    syncAppButtonVisibility();
                }
            }).catch(() => {});
        }

        try {
            const standaloneMql = window.matchMedia('(display-mode: standalone)');
            if (standaloneMql && typeof standaloneMql.addEventListener === 'function') {
                standaloneMql.addEventListener('change', syncAppButtonVisibility);
            }
        } catch (_) {}

        const topnav = document.getElementById('myTopnav');
        const searchToggle = document.getElementById('search-toggle');
        const searchClose = document.getElementById('search-close');
        const searchClear = document.getElementById('search-clear');
        const searchInput = document.getElementById('search-input');

        if (!topnav || !searchInput) return;

        function isMobileViewport() {
            return window.matchMedia('(max-width: 731px)').matches;
        }

        function syncSearchStateUI() {
            const hasQuery = searchInput.value.trim().length > 0;
            if (searchClear) {
                searchClear.hidden = !hasQuery;
            }
            if (searchToggle) {
                searchToggle.classList.toggle('has-query', hasQuery);
            }
        }

        function openMobileSearch() {
            topnav.classList.add('search-open');
            if (searchToggle) {
                searchToggle.setAttribute('aria-expanded', 'true');
            }
            requestAnimationFrame(() => {
                searchInput.focus();
            });
        }

        function closeMobileSearch() {
            topnav.classList.remove('search-open');
            if (searchToggle) {
                searchToggle.setAttribute('aria-expanded', 'false');
            }
        }

        if (searchToggle) {
            searchToggle.addEventListener('click', () => {
                if (topnav.classList.contains('search-open')) {
                    closeMobileSearch();
                } else {
                    openMobileSearch();
                }
            });
        }

        if (searchClose) {
            searchClose.addEventListener('click', () => {
                if (searchInput.value.trim() !== '') {
                    searchInput.value = '';
                    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                }
                closeMobileSearch();
            });
        }

        if (searchClear) {
            searchClear.addEventListener('click', () => {
                searchInput.value = '';
                searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                searchInput.focus();
            });
        }

        searchInput.addEventListener('input', syncSearchStateUI);

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (searchInput.value !== '') {
                    searchInput.value = '';
                    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                }
                if (isMobileViewport()) {
                    closeMobileSearch();
                } else {
                    searchInput.blur();
                }
            } else if (e.key === 'Enter' && !document.getElementById('playlist')) {
                const query = searchInput.value.trim();
                window.location.href = query
                    ? `index.html?q=${encodeURIComponent(query)}`
                    : 'index.html';
            }
        });

        document.addEventListener('click', (e) => {
            if (!isMobileViewport()) return;
            if (topnav.classList.contains('search-open') && !topnav.contains(e.target)) {
                closeMobileSearch();
            }
        });

        window.addEventListener('resize', () => {
            if (!isMobileViewport() && topnav.classList.contains('search-open')) {
                closeMobileSearch();
            }
        });

        syncSearchStateUI();
    });
})();
