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

    window.notifyMe = async function notifyMe() {
        if (!('Notification' in window)) {
            showHeaderToast('Browser notifications are not supported on this device.', 'warn');
            return;
        }

        if (Notification.permission === 'granted') {
            showHeaderToast('Station alerts are already enabled.', 'success');
            return;
        }

        if (Notification.permission === 'denied') {
            showHeaderToast('Notifications are blocked in your browser settings.', 'warn');
            return;
        }

        try {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                showHeaderToast('Notifications enabled for iRadio.ma updates.', 'success');
                try {
                    new Notification('iRadio.ma', {
                        body: 'Live Moroccan radio alerts are now active.',
                        icon: './favicon_io/android-chrome-192x192.png'
                    });
                } catch (_) {
                    // Ignore Notification constructor errors in restricted contexts
                }
            } else {
                showHeaderToast('Notification permission was not granted.', 'warn');
            }
        } catch (error) {
            console.warn('Notification permission request failed:', error);
            showHeaderToast('Could not enable notifications in this view.', 'warn');
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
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
