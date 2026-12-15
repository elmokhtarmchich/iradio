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

    const STATES = {
        paused: {
            className: 'is-paused',
            label: 'Paused',
            title: 'Playback paused'
        },
        buffering: {
            className: 'is-buffering',
            label: 'Buffering',
            title: 'Connecting to radio stream...'
        },
        playing: {
            className: 'is-playing',
            label: 'Live',
            title: 'Stream is playing live'
        },
        error: {
            className: 'is-error',
            label: 'Offline',
            title: 'Stream unavailable or failed to load'
        }
    };

    let currentState = 'paused';
    let hasError = false;

    function applyState(nextState) {
        const config = STATES[nextState] || STATES.paused;
        currentState = nextState;

        indicator.classList.remove('is-paused', 'is-buffering', 'is-playing', 'is-error');
        indicator.classList.add(config.className);
        labelEl.textContent = config.label;
        indicator.title = config.title;
        indicator.setAttribute('aria-label', `Playback status: ${config.label}`);
    }

    function syncFromMediaState() {
        if (hasError) {
            applyState('error');
            return;
        }

        if (videoPlayer.paused || videoPlayer.ended) {
            applyState('paused');
            return;
        }

        // Live audio streams frequently stay at readyState === 3 (HAVE_FUTURE_DATA) while playing
        if (videoPlayer.readyState >= 3) {
            applyState('playing');
        } else {
            applyState('buffering');
        }
    }

    videoPlayer.addEventListener('loadstart', () => {
        hasError = false;
        if (videoPlayer.currentSrc && !videoPlayer.paused) {
            applyState('buffering');
        } else if (!videoPlayer.currentSrc) {
            applyState('paused');
        }
    });

    videoPlayer.addEventListener('emptied', () => {
        hasError = false;
        if (videoPlayer.paused) {
            applyState('paused');
        }
    });

    videoPlayer.addEventListener('waiting', () => {
        if (!videoPlayer.paused && !hasError) {
            applyState('buffering');
        }
    });

    videoPlayer.addEventListener('stalled', () => {
        if (!videoPlayer.paused && !hasError) {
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
        if (!videoPlayer.paused && !videoPlayer.ended && videoPlayer.readyState >= 3) {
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