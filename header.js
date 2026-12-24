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

    function setElementHidden(el, hidden) {
        if (!el) return;
        el.hidden = hidden;
        if (hidden) {
            el.setAttribute('aria-hidden', 'true');
        } else {
            el.removeAttribute('aria-hidden');
        }
    }

    function syncNotifyButtonVisibility() {
        const isActivated = 'Notification' in window && Notification.permission === 'granted';
        setElementHidden(document.getElementById('notify-btn'), isActivated);
        setElementHidden(document.getElementById('drawer-notify-btn'), isActivated);
    }

    function syncAppButtonVisibility() {
        const standalone = isAppRunningStandalone();
        if (standalone) {
            writeAppInstalledFlag(true);
        }

        const isInstalled = standalone || readAppInstalledFlag();
        setElementHidden(document.querySelector('#myTopnav nav a[href="#webapp"]'), isInstalled);
        setElementHidden(document.getElementById('drawer-app-btn'), isInstalled);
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

        const drawerMql = window.matchMedia('(max-width: 599px) and (orientation: portrait), (max-width: 900px) and (orientation: landscape)');
        const menuToggle = document.getElementById('mobile-menu-toggle');
        const menuClose = document.getElementById('mobile-menu-close');
        const menuDrawer = document.getElementById('mobile-menu-drawer');
        const menuBackdrop = document.getElementById('mobile-menu-backdrop');
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let backdropHideTimer = null;

        function isDrawerMode() {
            return Boolean(menuDrawer && drawerMql.matches);
        }

        function isMobileViewport() {
            return window.matchMedia('(max-width: 731px), (max-width: 900px) and (orientation: landscape)').matches;
        }

        function closeLangMenuIfOpen() {
            const langSwitcher = document.getElementById('lang-switcher');
            const langToggle = document.getElementById('lang-toggle');
            const langMenu = document.getElementById('lang-menu');
            if (langSwitcher && langSwitcher.classList.contains('is-open')) {
                langSwitcher.classList.remove('is-open');
                if (langToggle) langToggle.setAttribute('aria-expanded', 'false');
                if (langMenu) langMenu.hidden = true;
            }
        }

        function syncDrawerAccessibility() {
            if (!menuDrawer) return;
            if (!drawerMql.matches) {
                if (backdropHideTimer) {
                    clearTimeout(backdropHideTimer);
                    backdropHideTimer = null;
                }
                menuDrawer.classList.remove('is-open');
                menuDrawer.removeAttribute('aria-hidden');
                menuDrawer.removeAttribute('role');
                menuDrawer.removeAttribute('aria-modal');
                menuDrawer.removeAttribute('aria-label');
                menuDrawer.inert = false;
                if (menuBackdrop) {
                    menuBackdrop.classList.remove('is-open');
                    menuBackdrop.hidden = true;
                }
                if (menuToggle) {
                    menuToggle.setAttribute('aria-expanded', 'false');
                }
                document.body.classList.remove('mobile-menu-open');
                return;
            }

            const isOpen = menuDrawer.classList.contains('is-open');
            menuDrawer.setAttribute('role', 'dialog');
            menuDrawer.setAttribute('aria-modal', 'true');
            menuDrawer.setAttribute('aria-label', tr('nav.menu_aria', 'Navigation menu'));
            menuDrawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
            menuDrawer.inert = !isOpen;
        }

        function closeMobileDrawer(restoreFocus = false) {
            if (!menuDrawer) return;
            const wasOpen = menuDrawer.classList.contains('is-open');
            menuDrawer.classList.remove('is-open');
            document.body.classList.remove('mobile-menu-open');
            if (menuToggle) {
                menuToggle.setAttribute('aria-expanded', 'false');
            }
            if (menuBackdrop) {
                menuBackdrop.classList.remove('is-open');
                if (backdropHideTimer) {
                    clearTimeout(backdropHideTimer);
                }
                const delay = prefersReducedMotion.matches ? 0 : 240;
                backdropHideTimer = setTimeout(() => {
                    if (!menuDrawer.classList.contains('is-open')) {
                        menuBackdrop.hidden = true;
                    }
                    backdropHideTimer = null;
                }, delay);
            }
            syncDrawerAccessibility();
            if (restoreFocus && wasOpen && menuToggle && drawerMql.matches) {
                menuToggle.focus();
            }
        }

        function scrollDrawerToSelector(selector) {
            if (!menuDrawer || !selector) return;
            const target = document.querySelector(selector);
            if (!target || !menuDrawer.contains(target)) return;
            const header = menuDrawer.querySelector('.mobile-drawer-header');
            const headerOffset = header ? header.offsetHeight + 10 : 62;
            const drawerRect = menuDrawer.getBoundingClientRect();
            const targetRect = target.getBoundingClientRect();
            const targetTop = Math.max(0, menuDrawer.scrollTop + (targetRect.top - drawerRect.top) - headerOffset);
            menuDrawer.scrollTo({
                top: targetTop,
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
            });
        }

        function openMobileDrawer(targetSelector) {
            if (!isDrawerMode()) return;
            closeMobileSearch();
            closeLangMenuIfOpen();
            if (backdropHideTimer) {
                clearTimeout(backdropHideTimer);
                backdropHideTimer = null;
            }
            if (menuBackdrop) {
                menuBackdrop.hidden = false;
                // Force reflow so opacity transition runs when unhiding
                void menuBackdrop.offsetWidth;
                menuBackdrop.classList.add('is-open');
            }
            menuDrawer.classList.add('is-open');
            document.body.classList.add('mobile-menu-open');
            if (menuToggle) {
                menuToggle.setAttribute('aria-expanded', 'true');
            }
            syncDrawerAccessibility();
            if (targetSelector) {
                requestAnimationFrame(() => scrollDrawerToSelector(targetSelector));
            } else if (menuClose) {
                requestAnimationFrame(() => menuClose.focus({ preventScroll: true }));
            }
        }

        window.openMobileDrawer = openMobileDrawer;
        window.closeMobileDrawer = closeMobileDrawer;
        window.scrollDrawerToSelector = scrollDrawerToSelector;
        window.isMobileDrawerMode = isDrawerMode;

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
            if (menuDrawer && menuDrawer.classList.contains('is-open')) {
                closeMobileDrawer(false);
            }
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

        if (menuToggle && menuDrawer) {
            menuToggle.addEventListener('click', () => {
                if (menuDrawer.classList.contains('is-open')) {
                    closeMobileDrawer(false);
                } else {
                    openMobileDrawer();
                }
            });
        }

        if (menuClose) {
            menuClose.addEventListener('click', () => closeMobileDrawer(true));
        }

        if (menuBackdrop) {
            menuBackdrop.addEventListener('click', () => closeMobileDrawer(true));
        }

        document.addEventListener('iradio:langchange', () => {
            syncDrawerAccessibility();
        });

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

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menuDrawer && menuDrawer.classList.contains('is-open')) {
                closeMobileDrawer(true);
            }
        });

        document.addEventListener('click', (e) => {
            if (!isMobileViewport()) return;
            if (topnav.classList.contains('search-open') && !topnav.contains(e.target)) {
                closeMobileSearch();
            }
        });

        if (typeof drawerMql.addEventListener === 'function') {
            drawerMql.addEventListener('change', syncDrawerAccessibility);
        }

        window.addEventListener('resize', () => {
            if (!isMobileViewport() && topnav.classList.contains('search-open')) {
                closeMobileSearch();
            }
            syncDrawerAccessibility();
        });

        syncDrawerAccessibility();
        syncSearchStateUI();
    });
})();
