document.addEventListener('DOMContentLoaded', function() {
    const tr = (key, fallback) => (window.i18n ? window.i18n.t(key) : fallback);
    const notification = document.createElement('div');
    notification.id = 'offline-notification';
    notification.textContent = tr('offline.banner', 'You are currently offline. Please check your internet connection.');
    document.body.appendChild(notification);

    window.addEventListener('iradio:langchange', function() {
        notification.textContent = tr('offline.banner', 'You are currently offline. Please check your internet connection.');
    });

    function updateOnlineStatus() {
        if (navigator.onLine) {
            notification.style.display = 'none';
        } else {
            notification.style.display = 'block';
        }
    }

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Initial check
    updateOnlineStatus();
});