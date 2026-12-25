document.addEventListener('DOMContentLoaded', function () {
    const videoPlayer = document.getElementById('videoPlayer');
    const indicator = document.getElementById('indicator');

    if (!videoPlayer || !indicator) return;

    let dotEl = indicator.querySelector('.indicator-dot');
    let labelEl = indicator.querySelector('.indicator-label');

    if (!dotEl || !labelEl) {
        indicator.innerHTML = '<span class="indicator-dot" aria-hidden="true"></span><span class="indicator-label">Paused</span>';
        dotEl = indicator.querySelector('.indicator-dot');
        labelEl = indicator.querySelector('.indicator-label');
    }

    const tr = (key, fallback, vars) => (window.i18n ? window.i18n.t(key, vars) : fallback);

    const STATES = {
        paused: {
            className: 'is-paused',
            labelKey: 'status.paused',
            titleKey: 'status.paused_title',
            label: 'Paused',
            title: 'Playback paused'
        },
        buffering: {
            className: 'is-buffering',
            labelKey: 'status.buffering',
            titleKey: 'status.buffering_title',
            label: 'Buffering',
            title: 'Connecting to radio stream...'
        },
        playing: {
            className: 'is-playing',
            labelKey: 'status.playing',
            titleKey: 'status.playing_title',
            label: 'Live',
            title: 'Stream is playing live'
        },
        error: {
            className: 'is-error',
            labelKey: 'status.error',
            titleKey: 'status.error_title',
            label: 'Offline',
            title: 'Stream unavailable or failed to load'
        }
    };

    let currentState = 'paused';
    let hasError = false;

    function applyState(nextState) {
        const config = STATES[nextState] || STATES.paused;
        currentState = nextState;
        const label = tr(config.labelKey, config.label);
        const title = tr(config.titleKey, config.title);

        indicator.classList.remove('is-paused', 'is-buffering', 'is-playing', 'is-error');
        indicator.classList.add(config.className);
        labelEl.textContent = label;
        indicator.title = title;
        indicator.setAttribute('aria-label', tr('player.status_prefix', `Playback status: ${label}`, { status: label }));
    }

    window.addEventListener('iradio:langchange', () => applyState(currentState));

    function syncFromMediaState() {
        if (hasError) {
            applyState('error');
            return;
        }

        if (videoPlayer.paused || videoPlayer.ended) {
            applyState('paused');
            return;
        }

        // Live audio streams can play smoothly starting at readyState === 2 (HAVE_CURRENT_DATA)
        if (videoPlayer.readyState >= 2) {
            applyState('playing');
        } else {
            applyState('buffering');
        }
    }

    videoPlayer.addEventListener('loadstart', () => {
        if (!hasError) {
            if (videoPlayer.currentSrc && !videoPlayer.paused) {
                applyState('buffering');
            } else if (!videoPlayer.currentSrc) {
                applyState('paused');
            }
        }
    });

    videoPlayer.addEventListener('emptied', () => {
        if (!hasError && videoPlayer.paused) {
            applyState('paused');
        }
    });

    videoPlayer.addEventListener('waiting', () => {
        if (!videoPlayer.paused && !hasError) {
            applyState('buffering');
        }
    });

    videoPlayer.addEventListener('stalled', () => {
        if (!videoPlayer.paused && !hasError && videoPlayer.readyState < 3) {
            applyState('buffering');
        }
    });

    videoPlayer.addEventListener('play', () => {
        hasError = false;
        syncFromMediaState();
    });

    videoPlayer.addEventListener('playing', () => {
        hasError = false;
        if (!videoPlayer.paused && !videoPlayer.ended) {
            applyState('playing');
        }
    });

    videoPlayer.addEventListener('canplay', () => {
        hasError = false;
        if (!videoPlayer.paused && !videoPlayer.ended && videoPlayer.readyState >= 2) {
            applyState('playing');
        }
    });

    videoPlayer.addEventListener('canplaythrough', () => {
        hasError = false;
        if (!videoPlayer.paused && !videoPlayer.ended) {
            applyState('playing');
        }
    });

    videoPlayer.addEventListener('timeupdate', () => {
        if (!videoPlayer.paused && !videoPlayer.ended && currentState !== 'playing') {
            hasError = false;
            applyState('playing');
        }
    });

    videoPlayer.addEventListener('pause', () => {
        if (!hasError) {
            applyState('paused');
        }
    });

    videoPlayer.addEventListener('ended', () => {
        hasError = false;
        applyState('paused');
    });

    videoPlayer.addEventListener('streamloading', () => {
        hasError = false;
        applyState('buffering');
    });

    videoPlayer.addEventListener('streamerror', () => {
        hasError = true;
        applyState('error');
    });

    videoPlayer.addEventListener('error', () => {
        // Ignore intentional empty-src resets when switching stations
        if (!videoPlayer.getAttribute('src') && !videoPlayer.currentSrc) {
            hasError = false;
            applyState('paused');
            return;
        }
        hasError = true;
        applyState('error');
    });

    syncFromMediaState();
});