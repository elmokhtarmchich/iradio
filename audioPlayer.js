// Global function for inline bundle toggle
function toggleInlineBundle(mainStationId, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    
    const bundledStations = document.querySelectorAll(`[data-bundle-main="${mainStationId}"]`);
    const mainStationArrow = document.querySelector(`#bundle-arrow-${mainStationId}`);
    
    if (!mainStationArrow) return;
    
    const isExpanded = mainStationArrow.classList.contains('expanded');
    
    bundledStations.forEach(station => {
        if (isExpanded) {
            // Hide the stations
            station.style.display = 'none';
            station.classList.remove('bundle-station');
            station.classList.add('hidden');
        } else {
            // Show the stations with reduced opacity
            station.style.display = '';
            station.classList.remove('hidden');
            station.classList.add('bundle-station');
        }
    });
    
    mainStationArrow.classList.toggle('expanded');
}

// Global function to close all bundles
function closeAllBundles() {
    document.querySelectorAll('.bundle-arrow.expanded').forEach(arrow => {
        arrow.classList.remove('expanded');
    });
    
    document.querySelectorAll('.bundle-station').forEach(station => {
        station.style.display = 'none';
        station.classList.remove('bundle-station');
        station.classList.add('hidden');
    });
}

document.addEventListener('DOMContentLoaded', function () {

    let allStations = [];
    let stationLookup = new Map();
    let playlistManager;
    
    // Bundle preferences (guarded in case storage is blocked in private mode or sandboxed iframes)
    const bundlePreferences = (function readBundlePreferences() {
        try {
            return {
                defaultExpanded: localStorage.getItem('bundleDefaultExpanded') === 'true',
                autoClose: localStorage.getItem('bundleAutoClose') !== 'false' // default true
            };
        } catch (_) {
            return {
                defaultExpanded: false,
                autoClose: true
            };
        }
    })();

    const FAVORITES_KEY = 'iradio_favorites';
    const RECENT_KEY = 'iradio_recent_stations';
    const LAST_STATION_KEY = 'iradio_last_station_id';
    const MAX_RECENT = 12;
    const FAVORITES_CAT = '__favorites__';
    const RECENT_CAT = '__recent__';

    let activeCategory = 'All';
    let activeCountry = 'All';

    function readIdList(storageKey) {
        try {
            const raw = localStorage.getItem(storageKey);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return parsed.map(Number).filter(id => Number.isInteger(id) && id > 0);
        } catch (_) {
            return [];
        }
    }

    function writeIdList(storageKey, ids) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(ids));
        } catch (_) {}
    }

    let favoriteIds = readIdList(FAVORITES_KEY);
    let recentIds = readIdList(RECENT_KEY);

    function readLastStationId() {
        try {
            const raw = localStorage.getItem(LAST_STATION_KEY);
            const id = Number(raw);
            return Number.isInteger(id) && id > 0 ? id : null;
        } catch (_) {
            return null;
        }
    }

    function saveLastStationId(stationId) {
        const id = Number(stationId);
        if (!Number.isInteger(id) || id <= 0) return;
        try {
            localStorage.setItem(LAST_STATION_KEY, String(id));
        } catch (_) {}
        recentIds = [id, ...recentIds.filter(existing => existing !== id)].slice(0, MAX_RECENT);
        writeIdList(RECENT_KEY, recentIds);
        updateSpecialCategoryCounts();
    }

    function isFavorite(stationId) {
        return favoriteIds.includes(Number(stationId));
    }

    function syncPlayerFavoriteButton(station) {
        const btn = document.getElementById('player-fav-btn');
        if (!btn) return;
        if (!station || !station.id) {
            btn.hidden = true;
            return;
        }
        const active = isFavorite(station.id);
        const name = station.title || 'station';
        btn.hidden = false;
        btn.dataset.stationId = String(station.id);
        btn.classList.toggle('is-favorite', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        const labelText = active
            ? tr('fav.remove', `Remove ${name} from favorites`, { name })
            : tr('fav.add', `Add ${name} to favorites`, { name });
        btn.title = labelText;
        btn.setAttribute('aria-label', labelText);
        const span = btn.querySelector('.player-fav-label');
        if (span) {
            span.textContent = active
                ? tr('fav.remove_short', 'Saved')
                : tr('fav.add_short', 'Save');
        }
    }

    function updateSpecialCategoryCounts() {
        const favBtn = document.querySelector(`.category-button[data-category="${FAVORITES_CAT}"]`);
        if (favBtn) {
            const count = favoriteIds.filter(id => stationLookup.has(id)).length;
            const base = trCat(FAVORITES_CAT);
            favBtn.textContent = count > 0 ? `♥ ${base} (${count})` : `♥ ${base}`;
        }
        const recentBtn = document.querySelector(`.category-button[data-category="${RECENT_CAT}"]`);
        if (recentBtn) {
            const count = recentIds.filter(id => stationLookup.has(id)).length;
            const base = trCat(RECENT_CAT);
            recentBtn.textContent = count > 0 ? `${base} (${count})` : base;
        }
    }

    function toggleFavoriteStation(stationId, event) {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        const id = Number(stationId);
        if (!Number.isInteger(id) || id <= 0) return;
        const station = stationLookup.get(id);
        const name = station?.title || 'Station';
        const currentlyFav = isFavorite(id);
        if (currentlyFav) {
            favoriteIds = favoriteIds.filter(item => item !== id);
        } else {
            favoriteIds = [id, ...favoriteIds.filter(item => item !== id)];
        }
        writeIdList(FAVORITES_KEY, favoriteIds);
        updateSpecialCategoryCounts();
        if (playlistManager?.currentStation && Number(playlistManager.currentStation.id) === id) {
            syncPlayerFavoriteButton(playlistManager.currentStation);
        }
        if (typeof window.showHeaderToast === 'function') {
            window.showHeaderToast(
                currentlyFav
                    ? tr('fav.removed_toast', `${name} removed from favorites.`, { name })
                    : tr('fav.added_toast', `${name} added to favorites.`, { name }),
                'info'
            );
        }
        if (activeCategory === FAVORITES_CAT) {
            renderPlaylist(activeCategory, activeCountry);
        }
    }

    const playerFavBtn = document.getElementById('player-fav-btn');
    if (playerFavBtn) {
        playerFavBtn.addEventListener('click', (e) => {
            const id = Number(playerFavBtn.dataset.stationId || playlistManager?.currentStationId);
            if (id) toggleFavoriteStation(id, e);
        });
    }

    async function initializePlayer() {
        try {
            console.log('Fetching stations list...');
            if (!window.__iradioStationsPromise) {
                const fetchStationsJson = async (url) => {
                    const res = await fetch(url);
                    console.log(`Stations response (${url}):`, res.status);
                    if (!res.ok) {
                        throw new Error(`HTTP error! status: ${res.status}`);
                    }
                    const data = await res.json();
                    if (!Array.isArray(data)) {
                        throw new Error('Invalid stations data format');
                    }
                    return data;
                };
                window.__iradioStationsPromise = fetchStationsJson('/api/stations')
                    .catch(() => fetchStationsJson('./stations.json'))
                    .catch(err => {
                        window.__iradioStationsPromise = null;
                        throw err;
                    });
            }
            const loadedStations = await window.__iradioStationsPromise;
            if (!Array.isArray(loadedStations)) {
                throw new Error('Invalid stations data format');
            }
            allStations = loadedStations;
            stationLookup = new Map(allStations.map(station => [station.id, station]));
            favoriteIds = favoriteIds.filter(id => stationLookup.has(id));
            recentIds = recentIds.filter(id => stationLookup.has(id));
            console.log('Stations loaded:', allStations.length);

            generateCategoryButtons(allStations);
            generateCountryButtons(allStations);
            renderPlaylist(activeCategory, activeCountry);

            // Resume last-played station visually in the player without forcing blocked autoplay
            const lastStationId = readLastStationId();
            if (lastStationId && stationLookup.has(lastStationId) && playlistManager) {
                const lastStation = stationLookup.get(lastStationId);
                playlistManager.currentStation = lastStation;
                playlistManager.currentStationId = lastStation.id;
                document.querySelectorAll('#playlist li.current-video').forEach(el => el.classList.remove('current-video'));
                const lastAnchor = document.querySelector(`#playlist li a[data-id="${lastStationId}"]`);
                if (lastAnchor?.closest('li')) {
                    lastAnchor.closest('li').classList.add('current-video');
                }
                playlistManager.syncActiveStationWithUi(lastStation);
            } else if (playlistManager) {
                const firstId = playlistManager.stationIds[0];
                if (firstId && stationLookup.has(firstId)) {
                    syncPlayerFavoriteButton(stationLookup.get(firstId));
                }
            }

            const initialQuery = new URLSearchParams(window.location.search).get('q');
            if (initialQuery && searchInput) {
                searchInput.value = initialQuery;
                searchInput.dispatchEvent(new Event('input', { bubbles: true }));
            }

        } catch (error) {
            console.error('Failed to initialize player:', error);
            const mainElement = document.getElementById('main');
            if (mainElement) {
                const errMsg = document.createElement('p');
                errMsg.style.color = 'red';
                errMsg.style.textAlign = 'center';
                errMsg.textContent = tr('toast.load_error', 'Could not load radio stations. Please try again later.');
                mainElement.replaceChildren(errMsg);
            }
        }
    }

    function tr(key, fallback, vars) {
        return window.i18n && typeof window.i18n.t === 'function'
            ? window.i18n.t(key, vars)
            : fallback;
    }

    function trCat(category) {
        return window.i18n && typeof window.i18n.translateCategory === 'function'
            ? window.i18n.translateCategory(category)
            : category;
    }

    function trCountry(country) {
        return window.i18n && typeof window.i18n.translateCountry === 'function'
            ? window.i18n.translateCountry(country)
            : country;
    }

    function normalizeSafeAssetOrStreamUrl(rawUrl, fallback = '') {
        if (!rawUrl || typeof rawUrl !== 'string') return fallback;
        const trimmed = rawUrl.trim();
        if (!trimmed) return fallback;
        try {
            const parsed = new URL(trimmed, window.location.origin);
            if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                return trimmed;
            }
        } catch (_) {
            return fallback;
        }
        return fallback;
    }

    function notifyPlayerWarning(message) {
        if (typeof window.showHeaderToast === 'function') {
            window.showHeaderToast(message, 'warn');
        } else {
            console.warn(message);
        }
    }

    function generateCategoryButtons(stations) {
        const categoryButtonsElement = document.getElementById('category-buttons');
        if (!categoryButtonsElement) return;

        const uniqueCats = [...new Set(stations.flatMap(s => Array.isArray(s.category) ? s.category : [s.category]))];
        const categories = ['All', FAVORITES_CAT, RECENT_CAT, ...uniqueCats];
        const fragment = document.createDocumentFragment();

        categories.forEach(category => {
            const button = document.createElement('button');
            button.type = 'button';
            const extraClass = category === FAVORITES_CAT
                ? ' is-favorites'
                : category === RECENT_CAT
                    ? ' is-recent'
                    : '';
            button.className = `category-button${extraClass}${category === activeCategory ? ' active' : ''}`;
            button.dataset.category = category;
            button.textContent = trCat(category);
            button.addEventListener('click', function () {
                activeCategory = this.dataset.category;
                document.querySelectorAll('.category-button').forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                renderPlaylist(activeCategory, activeCountry);
            });
            fragment.appendChild(button);
        });

        categoryButtonsElement.replaceChildren(fragment);
        updateSpecialCategoryCounts();
    }

    function generateCountryButtons(stations) {
        const countryButtonsElement = document.getElementById('country-buttons');
        if (!countryButtonsElement) return;

        const counts = new Map();
        stations.forEach(st => {
            const c = st.country || 'Morocco';
            counts.set(c, (counts.get(c) || 0) + 1);
        });

        if (counts.size <= 1) {
            countryButtonsElement.hidden = true;
            return;
        }
        countryButtonsElement.hidden = false;

        const sortedCountries = [...counts.keys()].sort((a, b) => {
            if (a === 'Morocco') return -1;
            if (b === 'Morocco') return 1;
            return (counts.get(b) - counts.get(a)) || a.localeCompare(b);
        });

        const list = ['All', ...sortedCountries];
        const fragment = document.createDocumentFragment();

        list.forEach(country => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `country-button${country === activeCountry ? ' active' : ''}`;
            button.dataset.country = country;
            button.textContent = country === 'All'
                ? trCountry('All')
                : `${trCountry(country)} (${counts.get(country)})`;
            button.addEventListener('click', function () {
                activeCountry = this.dataset.country;
                document.querySelectorAll('.country-button').forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                renderPlaylist(activeCategory, activeCountry);
            });
            fragment.appendChild(button);
        });

        countryButtonsElement.replaceChildren(fragment);
    }

    function identifyBundles(stations) {
        const bundles = {};
        
        stations.forEach(station => {
            if (station.bundle === 'main') {
                // This is a main station, create a bundle for it
                bundles[station.id] = {
                    main: station,
                    subStations: []
                };
            }
        });
        
        // Add sub-stations to their respective bundles
        stations.forEach(station => {
            if (typeof station.bundle === 'number' && bundles[station.bundle]) {
                bundles[station.bundle].subStations.push(station);
            }
        });

        return bundles;
    }

    function getMainStationForBundle(bundleStations, bundleKey) {
        // With the new system, the main station is already identified
        return bundleStations.main || null;
    }

    function renderPlaylist(category = activeCategory, country = activeCountry) {
        const playlistElement = document.getElementById('playlist');
        if (!playlistElement) {
            console.error('Playlist element not found!');
            return;
        }

        let baseStations;
        if (category === FAVORITES_CAT) {
            baseStations = favoriteIds.map(id => stationLookup.get(id)).filter(Boolean);
        } else if (category === RECENT_CAT) {
            baseStations = recentIds.map(id => stationLookup.get(id)).filter(Boolean);
        } else if (category === 'All') {
            baseStations = allStations;
        } else {
            baseStations = allStations.filter(station =>
                Array.isArray(station.category)
                    ? station.category.includes(category)
                    : station.category === category
            );
        }

        const filteredStations = country === 'All'
            ? baseStations
            : baseStations.filter(station => (station.country || 'Morocco') === country);

        const useFlatOrder = category === FAVORITES_CAT || category === RECENT_CAT;
        const bundles = useFlatOrder ? {} : identifyBundles(filteredStations);
        const renderedMainStations = new Set();

        const fragment = document.createDocumentFragment();
        const activeId = playlistManager?.currentStationId || null;
        let isFirstOverall = true;

        function createStationCard(station, liClass, bundleOptions = null) {
            const li = document.createElement('li');
            if (liClass) li.className = liClass;
            if (bundleOptions?.bundleMainId) {
                li.setAttribute('data-bundle-main', String(bundleOptions.bundleMainId));
            }

            const link = document.createElement('a');
            link.dataset.id = String(station.id);
            link.href = normalizeSafeAssetOrStreamUrl(station.streamUrl, '#');

            const isComingSoon = station.status === 'coming soon';
            const container = document.createElement('div');
            container.className = [
                'radio-container',
                isComingSoon ? 'coming-soon' : '',
                bundleOptions?.isMainBundle ? 'bundle-main' : ''
            ].filter(Boolean).join(' ');

            const img = document.createElement('img');
            img.className = 'oui-image-cover';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.title = station.title || '';
            img.alt = station.title || 'Radio station';
            img.src = normalizeSafeAssetOrStreamUrl(station.imageUrl, './image/defaultplayerimg.webp');

            const titleSpan = document.createElement('span');
            titleSpan.className = 'radiotitle';
            titleSpan.textContent = station.title || '';

            container.appendChild(img);
            container.appendChild(titleSpan);

            if (bundleOptions?.isMainBundle) {
                const indicatorDiv = document.createElement('div');
                indicatorDiv.className = 'bundle-indicator';
                indicatorDiv.addEventListener('click', (event) => {
                    toggleInlineBundle(station.id, event);
                });

                const bundleNameDiv = document.createElement('div');
                bundleNameDiv.className = 'bundle-name';
                bundleNameDiv.dataset.stationTitle = station.title || '';
                bundleNameDiv.textContent = tr('bundle.name', `${station.title} Bundle`, { title: station.title });

                const bundleCountDiv = document.createElement('div');
                bundleCountDiv.className = 'bundle-count';
                bundleCountDiv.dataset.stationCount = String(bundleOptions.stationCount);
                bundleCountDiv.textContent = tr('bundle.count', `${bundleOptions.stationCount} stations`, { count: bundleOptions.stationCount });

                const arrowSpan = document.createElement('span');
                arrowSpan.className = bundleOptions.isExpandedByDefault ? 'bundle-arrow expanded' : 'bundle-arrow';
                arrowSpan.id = `bundle-arrow-${station.id}`;
                arrowSpan.textContent = '▶';

                indicatorDiv.appendChild(bundleNameDiv);
                indicatorDiv.appendChild(bundleCountDiv);
                indicatorDiv.appendChild(arrowSpan);
                container.appendChild(indicatorDiv);
            }

            link.appendChild(container);
            li.appendChild(link);
            return li;
        }

        // Render stations in order
        filteredStations.forEach(station => {
            if (renderedMainStations.has(station.id)) return;
            // Sub-stations appearing before their main station in stations.json will be rendered inside their bundle
            if (!useFlatOrder && typeof station.bundle === 'number' && bundles[station.bundle]) return;

            const isMainBundle = !useFlatOrder && station.bundle === 'main';
            const bundle = isMainBundle ? bundles[station.id] : null;
            const isActiveStation = activeId ? station.id === activeId : isFirstOverall;

            if (isMainBundle && bundle && bundle.subStations.length > 0) {
                const liClass = isActiveStation ? 'current-video' : '';
                const stationCount = bundle.subStations.length + 1;
                const isExpandedByDefault = bundlePreferences.defaultExpanded;

                fragment.appendChild(createStationCard(station, liClass, {
                    isMainBundle: true,
                    stationCount,
                    isExpandedByDefault
                }));

                bundle.subStations.forEach(subStation => {
                    const subIsActive = activeId && subStation.id === activeId;
                    const subStationClass = [
                        (isExpandedByDefault || subIsActive) ? 'bundle-station' : 'hidden',
                        subIsActive ? 'current-video' : ''
                    ].filter(Boolean).join(' ');
                    fragment.appendChild(createStationCard(subStation, subStationClass, {
                        bundleMainId: station.id
                    }));
                    renderedMainStations.add(subStation.id);
                });

                renderedMainStations.add(station.id);
            } else {
                const liClass = isActiveStation ? 'current-video' : '';
                fragment.appendChild(createStationCard(station, liClass));
            }

            isFirstOverall = false;
        });

        playlistElement.replaceChildren(fragment);

        // Reuse existing playlistManager when switching filters so active playback never interrupts
        if (playlistManager) {
            playlistManager.attachEventListeners();
            playlistManager.length = document.querySelectorAll('#playlist li').length;
            playlistManager.trackOrder = Array.from({ length: playlistManager.length }, (_, i) => i);
            playlistManager.refreshStationIdIndex();
        } else {
            initializePlaylistManager();
        }

        if (searchInput && searchInput.value.trim() !== '') {
            searchStations();
        } else {
            updateFilterEmptyState(filteredStations.length);
        }
    }

    function initializePlaylistManager() {
        const config = {
            autoplay: true,
            shuffle: true,
            activeItem: 0,
            volume: 0.9,
            autoPlay: false,
            preload: "auto",
            randomPlay: false,
            loopingOn: true,
            mediaEndAction: "next",
            usePlaylistScroll: true,
            playlistScrollOrientation: "vertical",
            playlistScrollTheme: "light-thin",
            useKeyboardNavigationForPlayback: true,
            createDownloadIconsInPlaylist: true,
            createLinkIconsInPlaylist: true,
            facebookAppId: "",
            useNumbersInPlaylist: false,
            numberTitleSeparator: ".  ",
            artistTitleSeparator: " - ",
            sortableTracks: false,
            playlistItemContent: "title",
            useMediaSession: true,
            useStatistics: false,
            autoOpenPopup: false
        };

        playlistManager = new VideoPlaylist(config);

        // Ensure global controls are wired up only once, or re-wired if necessary
        const playPauseBtn = document.getElementById('play-pause-button');
        const nextBtn = document.getElementById('next-button');
        const prevBtn = document.getElementById('prev-button');

        // Using a flag to ensure events are not attached multiple times
        if (!playPauseBtn.hasAttribute('data-listener-attached')) {
            playPauseBtn.addEventListener('click', () => playlistManager.playPause());
            prevBtn.addEventListener('click', () => playlistManager.prevTrack());
            nextBtn.addEventListener('click', () => playlistManager.nextTrack());
            playPauseBtn.setAttribute('data-listener-attached', 'true');
        }
    }

    const video = document.getElementById('videoPlayer');
    const playPauseBtnImg = document.getElementById('play-pause-button-img');
    const coverimg = document.getElementById("coverimg");
    let nowPlayingRefreshTimer = null;

    class VideoPlaylist {
        constructor(config = {}) {
            this.shuffle = config.shuffle || false;
            this.playerId = config.playerId || "videoPlayer";
            this.playlistId = config.playlistId || "playlist";
            this.currentClass = config.currentClass || "current-video";
            this.player = document.getElementById(this.playerId);
            this.autoplay = config.autoplay || this.player.autoplay;
            this.loop = config.loop || false;
            this.trackPos = 0;
            this.stationIds = [];
            this.stationHistory = [];
            this.currentStationId = null;
            this.currentStation = null;
            this.lastStableTrackPos = 0;
            this.selectionGeneration = 0;
            this.lastObjectUrl = null;
            this.hasLoadedStream = false;
            this.lastLoadFailed = false;
            this.isSwitchingStream = false;
            this.userWantsPlay = false;
            this.connectTimer = null;
            this.retryTimer = null;
            this.keepAliveReleaseTimer = null;
            this.currentRetryCount = 0;
            this.lastSyncedGeneration = -1;
            this.failedGeneration = -1;
            this.failedStationIds = new Set();
            this.navDirection = 0;
            this.consecutiveAutoSkips = 0;
            this.keepAliveAudio = this.createSilentKeepAliveAudio();

            this.attachEventListeners();
            this.length = document.querySelectorAll(`#${this.playlistId} li`).length;
            this.trackOrder = Array.from({ length: this.length }, (_, i) => i);

            this.refreshStationIdIndex();

            this.player.addEventListener('error', () => {
                // Ignore intentional empty-src resets while switching stations
                if (this.isSwitchingStream || (!this.player.getAttribute('src') && !this.player.currentSrc)) {
                    return;
                }
                this.handleStreamFailure(this.currentStation, this.selectionGeneration, 'media-error');
            });

            this.player.addEventListener('playing', () => {
                this.clearConnectTimer();
                this.clearRetryTimer();
                this.lastLoadFailed = false;
                this.currentRetryCount = 0;
                this.consecutiveAutoSkips = 0;
                this.navDirection = 0;
                this.isSwitchingStream = false;
                if (this.currentStationId) {
                    this.failedStationIds.delete(Number(this.currentStationId));
                }
                this.stopKeepAlive();
                this.syncMediaPlaybackState();
                togglePlayPause();
            });

            this.player.addEventListener('canplay', () => {
                this.clearConnectTimer();
                if (!this.player.paused) {
                    this.lastLoadFailed = false;
                    this.stopKeepAlive();
                }
            });

            window.addEventListener('online', () => {
                if (this.userWantsPlay && this.lastLoadFailed && this.currentStationId) {
                    this.currentRetryCount = 0;
                    this.setTrack(this.currentStationId, { isRetry: true });
                }
            });

            this.registerMediaSessionHandlers();
        }

        createSilentKeepAliveAudio() {
            try {
                // Tiny valid 1-second 8kHz mono 8-bit unsigned PCM WAV (value 128 = exact silence)
                const sampleRate = 8000;
                const numSamples = 8000;
                const buffer = new ArrayBuffer(44 + numSamples);
                const view = new DataView(buffer);
                const writeStr = (offset, str) => {
                    for (let i = 0; i < str.length; i++) {
                        view.setUint8(offset + i, str.charCodeAt(i));
                    }
                };
                writeStr(0, 'RIFF');
                view.setUint32(4, 36 + numSamples, true);
                writeStr(8, 'WAVE');
                writeStr(12, 'fmt ');
                view.setUint32(16, 16, true);
                view.setUint16(20, 1, true); // PCM
                view.setUint16(22, 1, true); // mono
                view.setUint32(24, sampleRate, true);
                view.setUint32(28, sampleRate, true);
                view.setUint16(32, 1, true);
                view.setUint16(34, 8, true);
                writeStr(36, 'data');
                view.setUint32(40, numSamples, true);
                new Uint8Array(buffer, 44).fill(128);

                const blob = new Blob([buffer], { type: 'audio/wav' });
                const audio = new Audio();
                audio.src = URL.createObjectURL(blob);
                audio.loop = true;
                audio.preload = 'auto';
                audio.playsInline = true;
                audio.muted = false;
                audio.volume = 1;
                audio.setAttribute('aria-hidden', 'true');
                return audio;
            } catch (err) {
                console.warn('Could not initialize silent keep-alive audio:', err);
                return null;
            }
        }

        startKeepAlive(releaseAfterMs = 0) {
            if (!this.keepAliveAudio || !this.userWantsPlay) return;
            this.clearKeepAliveReleaseTimer();
            if (this.keepAliveAudio.paused) {
                const p = this.keepAliveAudio.play();
                if (p && typeof p.catch === 'function') {
                    p.catch(() => {});
                }
            }
            if ('mediaSession' in navigator) {
                try {
                    navigator.mediaSession.playbackState = 'playing';
                } catch (_) {}
            }
            if (releaseAfterMs > 0) {
                this.keepAliveReleaseTimer = setTimeout(() => {
                    if (this.lastLoadFailed && this.player.paused) {
                        this.stopKeepAlive();
                        if ('mediaSession' in navigator) {
                            try {
                                navigator.mediaSession.playbackState = 'paused';
                            } catch (_) {}
                        }
                    }
                }, releaseAfterMs);
            }
        }

        stopKeepAlive() {
            this.clearKeepAliveReleaseTimer();
            if (this.keepAliveAudio && !this.keepAliveAudio.paused) {
                try {
                    this.keepAliveAudio.pause();
                } catch (_) {}
            }
        }

        clearKeepAliveReleaseTimer() {
            if (this.keepAliveReleaseTimer) {
                clearTimeout(this.keepAliveReleaseTimer);
                this.keepAliveReleaseTimer = null;
            }
        }

        clearConnectTimer() {
            if (this.connectTimer) {
                clearTimeout(this.connectTimer);
                this.connectTimer = null;
            }
        }

        clearRetryTimer() {
            if (this.retryTimer) {
                clearTimeout(this.retryTimer);
                this.retryTimer = null;
            }
        }

        armConnectTimeout(station, generation, timeoutMs = 12000) {
            this.clearConnectTimer();
            this.connectTimer = setTimeout(() => {
                this.connectTimer = null;
                if (generation !== this.selectionGeneration || !this.userWantsPlay) return;
                if (this.player.paused || this.player.readyState < 2) {
                    this.handleStreamFailure(station, generation, 'timeout');
                }
            }, timeoutMs);
        }

        buildArtworkList(rawSrc) {
            const fallback = './image/defaultplayerimg.webp';
            const src = normalizeSafeAssetOrStreamUrl(rawSrc, fallback) || fallback;
            let absUrl = src;
            try {
                absUrl = new URL(src, window.location.href).href;
            } catch (_) {}
            const ext = absUrl.split('?')[0].split('.').pop().toLowerCase();
            const typeMap = {
                png: 'image/png',
                webp: 'image/webp',
                jpg: 'image/jpeg',
                jpeg: 'image/jpeg',
                svg: 'image/svg+xml',
                gif: 'image/gif'
            };
            const entry = { src: absUrl, sizes: '512x512' };
            if (typeMap[ext]) entry.type = typeMap[ext];
            return [entry];
        }

        applyMediaSessionMetadata(title, artist, imageUrl) {
            if (!('mediaSession' in navigator) || !('MediaMetadata' in window)) return;
            try {
                navigator.mediaSession.metadata = new MediaMetadata({
                    title: title || 'iRadio Live',
                    artist: artist || 'iRadio.ma',
                    album: 'iRadio Live',
                    artwork: this.buildArtworkList(imageUrl)
                });
            } catch (error) {
                console.warn('Media Session metadata could not be fully applied:', error);
            }
        }

        registerMediaSessionHandlers() {
            if (!('mediaSession' in navigator)) return;
            const bind = (action, handler) => {
                try {
                    navigator.mediaSession.setActionHandler(action, handler);
                } catch (_) {}
            };

            bind('previoustrack', () => this.prevTrack());
            bind('nexttrack', () => this.nextTrack());
            bind('play', () => {
                this.userWantsPlay = true;
                if (!this.hasLoadedStream || this.lastLoadFailed || !this.player.getAttribute('src')) {
                    if (this.currentStationId) {
                        this.setTrack(this.currentStationId, { isRetry: true });
                    }
                    return;
                }
                this.startKeepAlive();
                this.player.play().catch(() => {
                    this.handleStreamFailure(this.currentStation, this.selectionGeneration, 'play-rejected');
                });
                this.syncMediaPlaybackState();
                togglePlayPause();
            });
            bind('pause', () => {
                this.userWantsPlay = false;
                this.clearConnectTimer();
                this.clearRetryTimer();
                this.stopKeepAlive();
                this.player.pause();
                this.syncMediaPlaybackState();
                togglePlayPause();
            });
            bind('stop', () => {
                this.userWantsPlay = false;
                this.clearConnectTimer();
                this.clearRetryTimer();
                this.stopKeepAlive();
                this.player.pause();
                this.syncMediaPlaybackState();
                togglePlayPause();
            });
        }

        handleStreamFailure(station, generation, reason = 'error') {
            if (generation !== this.selectionGeneration) return;
            // Deduplicate simultaneous <video error> + play() rejection for the same selection
            if (this.failedGeneration === generation) return;
            this.failedGeneration = generation;
            this.clearConnectTimer();
            this.clearRetryTimer();
            this.isSwitchingStream = false;

            const activeStation = station || this.currentStation;
            const stationName = activeStation?.title || 'Station';

            // One quick silent retry for transient hiccups on direct selection (skip retry when auto-skipping via Next/Prev)
            if (
                this.userWantsPlay &&
                navigator.onLine !== false &&
                this.navDirection === 0 &&
                this.currentRetryCount < 1 &&
                (reason === 'media-error' || reason === 'timeout' || reason === 'hls-fatal') &&
                activeStation?.id
            ) {
                this.currentRetryCount++;
                this.startKeepAlive(90000);
                this.retryTimer = setTimeout(() => {
                    this.retryTimer = null;
                    if (generation === this.selectionGeneration && this.userWantsPlay) {
                        this.setTrack(activeStation.id, { isRetry: true, preserveRetryCount: true });
                    }
                }, 1200);
                return;
            }

            if (activeStation?.id) {
                this.failedStationIds.add(Number(activeStation.id));
            }

            // When navigating via Next/Prev, auto-skip dead channels (capped to avoid infinite loops)
            const allPlayable = this.getNavigableStationIds();
            const maxAutoSkips = Math.min(18, Math.max(1, allPlayable.length - 1));
            const hasWorkingCandidate = allPlayable.some(id => !this.failedStationIds.has(id));
            if (
                this.navDirection !== 0 &&
                this.userWantsPlay &&
                navigator.onLine !== false &&
                hasWorkingCandidate &&
                this.consecutiveAutoSkips < maxAutoSkips
            ) {
                const skipDirection = this.navDirection;
                this.consecutiveAutoSkips++;
                this.startKeepAlive(90000);
                notifyPlayerWarning(
                    tr('toast.stream_skipped', `"${stationName}" is unavailable — skipped to the next station.`, { name: stationName })
                );
                this.retryTimer = setTimeout(() => {
                    this.retryTimer = null;
                    if (generation === this.selectionGeneration && this.userWantsPlay) {
                        this.stepTrack(skipDirection, { isAutoSkip: true });
                    }
                }, 180);
                return;
            }

            this.navDirection = 0;
            this.consecutiveAutoSkips = 0;
            this.lastLoadFailed = true;
            this.player.dispatchEvent(new CustomEvent('streamerror'));

            // Keep the OS/phone MediaSession player visible & responsive for 90s so Next/Prev keep working
            if (this.userWantsPlay) {
                this.startKeepAlive(90000);
            }

            const failedHint = tr('player.stream_failed_hint', 'Stream unavailable · Tap Next/Prev or Play to retry');
            this.applySongTitleText(failedHint, false, failedHint);
            this.applyMediaSessionMetadata(stationName, tr('status.error', 'Offline'), activeStation?.imageUrl);

            if (playPauseBtnImg) {
                playPauseBtnImg.src = './image/play.png';
            }

            notifyPlayerWarning(
                tr('toast.stream_failed_keepalive', `"${stationName}" is unavailable right now. Use Next/Prev to switch stations.`, { name: stationName })
            );
        }

        attachEventListeners() {
            document.querySelectorAll(`#${this.playlistId} li a`).forEach((element) => {
                element.addEventListener('click', async (e) => {
                    e.preventDefault();

                    const listItem = element.closest('li');
                    const isSubStation = listItem.hasAttribute('data-bundle-main');
                    const isMainBundle = listItem.querySelector('.bundle-main');

                    if (!isSubStation && !isMainBundle && bundlePreferences.autoClose) {
                        closeAllBundles();
                    }

                    const stationId = Number(element.dataset.id);
                    if (!stationId) {
                        console.warn('Clicked playlist row does not expose a station ID.');
                        return;
                    }

                    await this.setTrackByStationId(stationId);
                    togglePlayPause();
                });
            });
        }

        refreshStationIdIndex() {
            const anchors = Array.from(document.querySelectorAll(`#${this.playlistId} li a[data-id]`));
            this.stationIds = anchors.map(anchor => {
                const id = Number(anchor.dataset.id);
                return Number.isNaN(id) ? null : id;
            }).filter((id) => Number.isInteger(id) && id > 0);

            const visibleIds = this.stationIds.slice();
            const activeTrack = visibleIds.includes(this.currentStationId) ? this.currentStationId : visibleIds[0] || null;
            if (activeTrack && !this.currentStationId) {
                this.currentStationId = activeTrack;
            }

            if (this.stationIds.length && !this.trackOrder.length) {
                this.trackOrder = Array.from({ length: this.length }, (_, i) => i);
            }
        }

        syncActiveStationWithUi(station) {
            if (!station) return;

            this.currentStation = station;
            this.currentStationId = station.id;
            this.lastNowPlayingData = null;

            if (coverimg) {
                coverimg.src = station.imageUrl || './image/defaultplayerimg.webp';
                coverimg.alt = station.title || 'Station cover';
            }

            const artistElement = document.getElementById('artist');
            if (artistElement) {
                artistElement.textContent = station.title || tr('player.now_playing_default', 'Now Playing ...');
            }

            const stationTitle = station.title || 'iRadio station';
            window.__iradioActiveStationTitle = station.title || '';
            document.title = stationTitle;

            if (video) {
                video.setAttribute('poster', station.imageUrl || './image/defaultplayerimg.webp');
            }

            document.dispatchEvent(new CustomEvent('stationchange', { detail: { station } }));
            syncPlayerFavoriteButton(station);

            const categoryText = Array.isArray(station.category) ? station.category.join(' · ') : (station.category || 'iRadio');
            this.applyMediaSessionMetadata(stationTitle, categoryText, station.imageUrl);
            this.lastSyncedGeneration = this.selectionGeneration;

            this.fetchAndApplyNowPlaying(station, this.selectionGeneration);
            this.startNowPlayingPolling(station);
        }

        getStationFallbackSubtitle(station) {
            const liveLabel = tr('status.playing', 'Live');
            if (!station) return liveLabel;
            const categoryText = Array.isArray(station.category)
                ? station.category.map(trCat).join(' · ')
                : trCat(station.category || liveLabel);
            return `${categoryText} · ${liveLabel}`;
        }

        applySongTitleText(text, isLiveMetadata, tooltip) {
            const songTitleEl = document.getElementById('song-title') || document.querySelector('.song-title');
            if (!songTitleEl) return;

            songTitleEl.textContent = text;
            songTitleEl.classList.toggle('has-live-meta', Boolean(isLiveMetadata));
            songTitleEl.title = tooltip || text;
        }

        cleanMetadataValue(raw, stationTitle) {
            if (!raw || typeof raw !== 'string') return null;
            const cleaned = raw
                .replace(/\0+$/g, '')
                .replace(/^\s*-\s*|\s*-\s*$/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            if (!cleaned) return null;

            const lower = cleaned.toLowerCase();
            if (
                lower === 'unknown' ||
                lower === 'unknown - unknown' ||
                lower === 'unspecified' ||
                lower === 'genre' ||
                lower === 'streamtitle' ||
                lower === 'now playing' ||
                lower === 'n/a'
            ) {
                return null;
            }
            if (stationTitle && lower === stationTitle.trim().toLowerCase()) {
                return null;
            }
            return cleaned;
        }

        async fetchJsonWithAbort(url, timeoutMs = 2800) {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            try {
                const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
                if (!res.ok) return null;
                return await res.json();
            } catch (_) {
                return null;
            } finally {
                clearTimeout(timer);
            }
        }

        async fetchClientFallbackNowPlaying(station) {
            if (!station?.streamUrl) return null;
            const cleanUrl = station.streamUrl.split('#')[0].trim();
            if (!cleanUrl || cleanUrl.match(/\.m3u8(\?|$)/i) || cleanUrl.includes('proxy.iradio.ma')) {
                return null;
            }

            let parsedUrl;
            try {
                parsedUrl = new URL(cleanUrl);
            } catch (_) {
                return null;
            }

            const hostname = parsedUrl.hostname.toLowerCase();
            const pathname = parsedUrl.pathname || '';
            const origin = parsedUrl.origin;

            // 1. Zeno.fm SSE metadata (CORS-enabled)
            if (hostname.includes('zeno.fm') || hostname.includes('zenolive.com')) {
                const mountId = pathname.split('/').filter(Boolean).pop();
                if (mountId && /^[a-z0-9_-]+$/i.test(mountId)) {
                    const controller = new AbortController();
                    const timer = setTimeout(() => controller.abort(), 2800);
                    let reader = null;
                    try {
                        const res = await fetch(`https://api.zeno.fm/mounts/metadata/subscribe/${encodeURIComponent(mountId)}`, {
                            signal: controller.signal,
                            headers: { Accept: 'text/event-stream' }
                        });
                        if (res.ok && res.body) {
                            reader = res.body.getReader();
                            const decoder = new TextDecoder();
                            let text = '';
                            while (text.length < 4096) {
                                const { value, done } = await reader.read();
                                if (done) break;
                                text += decoder.decode(value, { stream: true });
                                const match = text.match(/data:\s*(\{[^\n\r]*\})/);
                                if (match) {
                                    const json = JSON.parse(match[1]);
                                    const songTitle = this.cleanMetadataValue(json.streamTitle, station.title);
                                    if (songTitle) {
                                        return { nowPlaying: songTitle, description: null, genre: null, source: 'zeno-sse' };
                                    }
                                    break;
                                }
                            }
                        }
                    } catch (_) {
                    } finally {
                        clearTimeout(timer);
                        try { await reader?.cancel(); } catch (_) {}
                    }
                }
            }

            // 2. AzuraCast CORS JSON API
            if (hostname.includes('asurahosting.com') || pathname === '/radio.mp3') {
                const npList = await this.fetchJsonWithAbort(`${origin}/api/nowplaying`);
                if (Array.isArray(npList)) {
                    const targetPort = parsedUrl.port;
                    const match = npList.find(item => {
                        const listenUrl = item?.station?.listen_url || '';
                        return (targetPort && listenUrl.includes(`:${targetPort}`)) || listenUrl.includes(parsedUrl.host);
                    });
                    if (match) {
                        const songText = this.cleanMetadataValue(match?.now_playing?.song?.text, station.title);
                        const desc = this.cleanMetadataValue(match?.station?.description, station.title);
                        if (songText || desc) {
                            return { nowPlaying: songText, description: desc, genre: null, source: 'azuracast-api' };
                        }
                    }
                }
            }

            // 3. CORS-enabled Icecast JSON status
            if (!hostname.includes('infomaniak.') && !hostname.includes('zeno.') && !hostname.includes('radioking.')) {
                const statusJson = await this.fetchJsonWithAbort(`${origin}/status-json.xsl`);
                const rawSources = statusJson?.icestats?.source;
                if (rawSources) {
                    const sources = Array.isArray(rawSources) ? rawSources : [rawSources];
                    const match = sources.find(src => (src?.listenurl || '').includes(pathname)) || sources[0];
                    if (match) {
                        const title = this.cleanMetadataValue(match.title || match.yp_currently_playing, station.title);
                        const desc = this.cleanMetadataValue(match.server_description, station.title);
                        const genre = this.cleanMetadataValue(match.genre, station.title);
                        if (title || desc || genre) {
                            return { nowPlaying: title, description: desc, genre, source: 'icecast-json' };
                        }
                    }
                }
            }

            // 4. RadioKing CORS-exposed ICY stream metadata
            if (hostname.includes('radioking.com')) {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 3000);
                let reader = null;
                try {
                    const res = await fetch(cleanUrl, {
                        signal: controller.signal,
                        headers: { 'Icy-MetaData': '1' }
                    });
                    if (res.ok) {
                        const icyDesc = this.cleanMetadataValue(res.headers.get('icy-description'), station.title);
                        const icyGenre = this.cleanMetadataValue(res.headers.get('icy-genre'), station.title);
                        const metaint = parseInt(res.headers.get('icy-metaint') || '0', 10);
                        if (metaint > 0 && metaint <= 262144 && res.body) {
                            reader = res.body.getReader();
                            const chunks = [];
                            let totalBytes = 0;
                            while (totalBytes < metaint + 4096) {
                                const { value, done } = await reader.read();
                                if (done || !value) break;
                                chunks.push(value);
                                totalBytes += value.byteLength;
                                if (totalBytes >= metaint + 1) {
                                    const merged = new Uint8Array(totalBytes);
                                    let offset = 0;
                                    for (const c of chunks) {
                                        merged.set(c, offset);
                                        offset += c.byteLength;
                                    }
                                    const metaLen = merged[metaint] * 16;
                                    if (totalBytes >= metaint + 1 + metaLen) {
                                        const metaRaw = new TextDecoder('utf-8', { fatal: false }).decode(
                                            merged.slice(metaint + 1, metaint + 1 + metaLen)
                                        );
                                        const match = metaRaw.match(/StreamTitle='([^']*)'/i);
                                        const streamTitle = match ? this.cleanMetadataValue(match[1], station.title) : null;
                                        return { nowPlaying: streamTitle, description: icyDesc, genre: icyGenre, source: 'icy' };
                                    }
                                }
                            }
                        }
                        if (icyDesc || icyGenre) {
                            return { nowPlaying: null, description: icyDesc, genre: icyGenre, source: 'icy-headers' };
                        }
                    }
                } catch (_) {
                } finally {
                    clearTimeout(timer);
                    try { await reader?.cancel(); } catch (_) {}
                }
            }

            return null;
        }

        applyNowPlayingPayload(station, data) {
            if (!data) return;
            if (data.nowPlaying) {
                this.lastNowPlayingData = data;
                this.applySongTitleText(
                    data.nowPlaying,
                    true,
                    tr('player.now_playing_prefix', `Now playing: ${data.nowPlaying}`, { title: data.nowPlaying })
                );
                this.applyMediaSessionMetadata(data.nowPlaying, station.title || 'iRadio', station.imageUrl);
            } else if (data.description) {
                this.lastNowPlayingData = data;
                this.applySongTitleText(data.description, false, data.description);
            } else if (data.genre) {
                this.lastNowPlayingData = data;
                const genreText = `${data.genre} · ${tr('status.playing', 'Live')}`;
                this.applySongTitleText(genreText, false, genreText);
            }
        }

        async fetchAndApplyNowPlaying(station, expectedGeneration) {
            if (!station || !station.id) return;

            const fallbackText = this.getStationFallbackSubtitle(station);
            this.applySongTitleText(fallbackText, false, fallbackText);

            let data = null;

            try {
                const res = await fetch(`/api/now-playing?stationId=${encodeURIComponent(station.id)}`, {
                    cache: 'no-store'
                });
                if (res.ok) {
                    const contentType = (res.headers.get('content-type') || '').toLowerCase();
                    if (contentType.includes('application/json')) {
                        data = await res.json();
                    }
                }
            } catch (_) {}

            if (!data) {
                data = await this.fetchClientFallbackNowPlaying(station);
            }

            if (!data || expectedGeneration !== this.selectionGeneration || this.currentStationId !== station.id) {
                return;
            }

            this.applyNowPlayingPayload(station, data);
        }

        startNowPlayingPolling(station) {
            if (nowPlayingRefreshTimer) {
                clearInterval(nowPlayingRefreshTimer);
                nowPlayingRefreshTimer = null;
            }
            if (!station || !station.id) return;

            const watchedGeneration = this.selectionGeneration;
            nowPlayingRefreshTimer = setInterval(() => {
                if (
                    this.currentStationId !== station.id ||
                    watchedGeneration !== this.selectionGeneration ||
                    document.visibilityState !== 'visible' ||
                    video.paused
                ) {
                    return;
                }
                this.fetchAndApplyNowPlaying(station, watchedGeneration);
            }, 30000);
        }

        syncMediaPlaybackState() {
            if (!('mediaSession' in navigator)) return;
            try {
                const keepAliveRunning = this.keepAliveAudio && !this.keepAliveAudio.paused;
                navigator.mediaSession.playbackState = (!video.paused || keepAliveRunning) ? 'playing' : 'paused';
            } catch (_) {}
        }

        async diagnoseProxySource(station, streamUrl, generation) {
            const endpointSummary = {
                stationId: station?.id ?? null,
                stationTitle: station?.title ?? 'Unknown station',
                requestedUrl: streamUrl,
                timestamp: new Date().toISOString(),
                expectedProxyOrWorker: Boolean(
                    streamUrl && (
                        streamUrl.includes('proxy.iradio.ma') ||
                        streamUrl.includes('.workers.dev')
                    )
                )
            };

            console.group(`[Station source diagnostics] ${station?.title ?? 'Unknown'} (${station?.id ?? 'n/a'})`);
            console.info('[Source candidate]', endpointSummary);

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);

            try {
                const res = await fetch(streamUrl, { method: 'GET', signal: controller.signal });
                const contentType = res.headers.get('content-type') || 'unknown';
                const normalizedType = contentType.toLowerCase();

                // Never buffer an infinite live audio/video stream into memory via res.text()
                const isDirectBinaryMedia = normalizedType.includes('audio') || normalizedType.includes('video') || normalizedType.includes('application/octet-stream');
                let body = '';
                if (isDirectBinaryMedia) {
                    try { await res.body?.cancel(); } catch (_) {}
                } else {
                    body = await res.text();
                }

                endpointSummary.httpStatus = `${res.status} ${res.statusText}`;
                endpointSummary.contentType = contentType;
                endpointSummary.bodyLength = body.length;
                endpointSummary.preview = body.slice(0, 80);

                if (res.ok) {
                    console.info('[Source reached]', `${station?.title ?? 'Station'} reached ${streamUrl} => ${res.status} ${res.statusText} (${contentType})`, endpointSummary);
                } else {
                    console.warn('[Source did not reach]', `${station?.title ?? 'Station'} failed ${streamUrl} => ${res.status} ${res.statusText} (${contentType})`, endpointSummary);
                }

                if (generation !== this.selectionGeneration) {
                    console.warn('[Source diagnostics ignored] a newer station selection is already active; this response is stale.', { generation, activeGeneration: this.selectionGeneration });
                }

                console.groupEnd();
                return { res, contentType, text: body, isDirectBinaryMedia };
            } catch (error) {
                endpointSummary.error = error?.message ?? String(error);
                console.warn('[Source diagnostics failed]', `${station?.title ?? 'Station'} source probe threw for ${streamUrl}`, endpointSummary);
                console.groupEnd();
                throw error;
            } finally {
                clearTimeout(timeoutId);
            }
        }

        async setTrack(stationId, options = {}) {
            const generation = ++this.selectionGeneration;
            this.failedGeneration = -1;
            const normalizedStationId = Number(stationId);

            if (!Number.isInteger(normalizedStationId) || normalizedStationId <= 0) {
                console.warn('Invalid station id requested for playback:', stationId);
                return;
            }

            const station = stationLookup.get(normalizedStationId) || allStations.find(s => s.id === normalizedStationId);
            if (!station) {
                console.warn('Station metadata can not be resolved for station id:', normalizedStationId);
                return;
            }

            const anchor = document.querySelector(`#${this.playlistId} li a[data-id="${normalizedStationId}"]`);
            const newTrack = anchor ? anchor.closest('li') : null;

            this.clearConnectTimer();
            this.clearRetryTimer();
            if (!options.preserveRetryCount) {
                this.currentRetryCount = 0;
            }
            if (!options.isNav) {
                this.navDirection = 0;
                this.consecutiveAutoSkips = 0;
            }

            this.userWantsPlay = true;
            this.lastLoadFailed = false;
            this.isSwitchingStream = true;

            // Keep OS/phone MediaSession player alive during the transition between stations
            this.startKeepAlive();

            this.currentStation = station;
            this.currentStationId = station.id;
            const idxInVisible = this.stationIds.indexOf(station.id);
            if (idxInVisible >= 0) {
                this.lastStableTrackPos = idxInVisible;
                this.trackPos = idxInVisible;
            }
            this.stationHistory.push(station.id);
            if (this.stationHistory.length > 16) {
                this.stationHistory = this.stationHistory.slice(-16);
            }

            this.hasLoadedStream = true;
            saveLastStationId(station.id);

            let trackHref = anchor ? anchor.getAttribute('href') : normalizeSafeAssetOrStreamUrl(station.streamUrl, '');
            const ext = (trackHref || '').split('.').pop().split('?')[0].toLowerCase();

            if (this.hls) {
                this.hls.destroy();
                this.hls = null;
            }

            if (this.lastObjectUrl) {
                try {
                    URL.revokeObjectURL(this.lastObjectUrl);
                } catch (error) {
                    console.warn('Could not revoke a previous object URL.', error);
                }
                this.lastObjectUrl = null;
            }

            this.player.pause();
            this.player.removeAttribute('src');
            this.player.load();

            if (generation !== this.selectionGeneration) {
                console.warn('Ignoring stale station selection because a newer station selection has already been requested.');
                return;
            }

            document.querySelectorAll(`.${this.currentClass}`).forEach(el => el.classList.remove(this.currentClass));
            if (newTrack) {
                newTrack.classList.add(this.currentClass);
            }
            this.syncActiveStationWithUi(station);
            this.player.dispatchEvent(new CustomEvent('streamloading'));
            if (playPauseBtnImg) {
                playPauseBtnImg.src = './image/pause.png';
            }

            let streamUrl = (trackHref || '').split('#')[0];
            if (!streamUrl) {
                this.handleStreamFailure(station, generation, 'missing-url');
                return;
            }
            let proxyPlaylistDetected = false;

            if (streamUrl.includes('proxy.iradio.ma') || streamUrl.includes('.workers.dev')) {
                const isProxyHlsPlaylistStation = streamUrl.includes('proxy.iradio.ma') && (streamUrl.includes('/live') || streamUrl.includes('/radio2m'));

                if (isProxyHlsPlaylistStation) {
                    proxyPlaylistDetected = true;
                    console.info('[Proxy HLS direct handoff] keeping the radio proxy source as the HLS source contract.', {
                        stationId: station.id,
                        stationTitle: station.title,
                        streamUrl,
                        reason: 'HLS content type known from the station contract; browser can resolve that source directly'
                    });
                } else {
                    try {
                        const { res, contentType, text, isDirectBinaryMedia } = await this.diagnoseProxySource(station, streamUrl, generation);

                        if (generation !== this.selectionGeneration) {
                            console.warn('Ignoring stale proxy stream response for station selection.', generation, this.selectionGeneration);
                            return;
                        }

                        if (!res.ok) {
                            this.handleStreamFailure(station, generation, 'proxy-http-error');
                            return;
                        }

                        const normalizedContentType = (contentType || '').toLowerCase();
                        const bodyLooksLikePlaylist = typeof text === 'string' && text.trim().startsWith('#EXTM3U');
                        const contentTypeLooksLikePlaylist = normalizedContentType.includes('mpegurl') || normalizedContentType.includes('x-mpegurl') || normalizedContentType.includes('application/vnd.apple.mpegurl');

                        if (!isDirectBinaryMedia && (text.startsWith('http://') || text.startsWith('https://'))) {
                            streamUrl = normalizeSafeAssetOrStreamUrl(text.trim(), streamUrl);
                        } else if (bodyLooksLikePlaylist || contentTypeLooksLikePlaylist) {
                            proxyPlaylistDetected = true;
                            console.info('[HLS proxy playlist] preserving direct HLS source URL instead of wrapping proxy body as a blob source.', {
                                stationId: station.id,
                                stationTitle: station.title,
                                proxyUrl: streamUrl,
                                contentType,
                                bodyLength: text.length,
                                bodyPreview: text.slice(0, 80)
                            });
                        } else if (isDirectBinaryMedia) {
                            // Stream directly from the URL so the browser plays live bytes without buffering infinitely
                            console.info('[Direct media response] passing live proxy stream URL directly to player.', {
                                stationId: station.id,
                                stationTitle: station.title,
                                contentType
                            });
                        } else {
                            this.handleStreamFailure(station, generation, 'invalid-proxy-format');
                            return;
                        }
                    } catch (err) {
                        console.warn('Error fetching proxy/worker tokenized stream:', err);
                        this.handleStreamFailure(station, generation, err?.name === 'AbortError' ? 'timeout' : 'proxy-error');
                        return;
                    }
                }
            }

            if (generation !== this.selectionGeneration) {
                console.warn('Stopping stale station stream handoff before src activation.');
                return;
            }

            this.isSwitchingStream = false;
            this.armConnectTimeout(station, generation, 12000);

            let isHls = streamUrl.match(/\.m3u8(\?|$)/i) || streamUrl.match(/\.m3u(\?|$)/i) || (streamUrl.startsWith('blob:') && (ext === 'm3u8' || ext === 'm3u')) || streamUrl.includes('playlist?id=') || proxyPlaylistDetected || streamUrl.includes('proxy.iradio.ma/radio2m/live');
            console.info('[HLS source branch decision]', {
                station: station.title,
                stationId: station.id,
                streamUrl,
                isHls,
                hlsSupported: Boolean(typeof Hls !== 'undefined' && Hls.isSupported && Hls.isSupported()),
                canPlayMpegUrl: Boolean(this.player.canPlayType('application/vnd.apple.mpegurl')),
                canPlayXMime: Boolean(this.player.canPlayType('application/x-mpegurl'))
            });

            if (typeof Hls !== 'undefined' && Hls.isSupported() && isHls) {
                console.info('[HLS branch selected] handing stream through Hls.js', { station: station.title, streamUrl });
                this.hls = new Hls({
                    enableWorker: true,
                    backBufferLength: 30,
                    liveSyncDurationCount: 3
                });
                let mediaRecoveryAttempts = 0;
                let networkRecoveryAttempts = 0;

                this.hls.on(Hls.Events.ERROR, (event, data) => {
                    if (generation !== this.selectionGeneration) return;
                    if (!data?.fatal) {
                        console.debug('[HLS.js recoverable event]', {
                            station: station.title,
                            stationId: station.id,
                            type: data?.type,
                            details: data?.details
                        });
                        return;
                    }

                    if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRecoveryAttempts < 2) {
                        mediaRecoveryAttempts++;
                        console.warn('[HLS.js media recovery]', {
                            station: station.title,
                            details: data?.details,
                            attempt: mediaRecoveryAttempts
                        });
                        this.hls?.recoverMediaError();
                        return;
                    }

                    if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRecoveryAttempts < 1) {
                        networkRecoveryAttempts++;
                        console.warn('[HLS.js network recovery]', {
                            station: station.title,
                            details: data?.details
                        });
                        this.hls?.startLoad();
                        return;
                    }

                    console.warn('[HLS.js fatal error]', {
                        station: station.title,
                        stationId: station.id,
                        type: data?.type,
                        details: data?.details,
                        url: data?.url,
                        response: data?.response,
                        err: data?.err?.message || data?.err || null
                    });
                    this.handleStreamFailure(station, generation, 'hls-fatal');
                });
                this.hls.loadSource(streamUrl);
                this.hls.attachMedia(this.player);
                this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    if (generation !== this.selectionGeneration) return;
                    this.player.play().catch(err => {
                        if (err?.name !== 'AbortError' && generation === this.selectionGeneration) {
                            this.handleStreamFailure(station, generation, 'hls-play-rejected');
                        }
                    });
                });
            } else if ((this.player.canPlayType('application/vnd.apple.mpegurl') || this.player.canPlayType('application/x-mpegurl')) && isHls) {
                console.info('[Native HLS branch selected]', { station: station.title, streamUrl });
                this.player.src = streamUrl;
                this.player.addEventListener('loadedmetadata', () => {
                    if (generation !== this.selectionGeneration) return;
                    this.player.play().catch(err => {
                        if (err?.name !== 'AbortError' && generation === this.selectionGeneration) {
                            this.handleStreamFailure(station, generation, 'native-hls-play-rejected');
                        }
                    });
                }, { once: true });
            } else {
                console.warn('[Direct source branch selected] Video element receives a direct source fallback.', {
                    station: station.title,
                    streamUrl,
                    isHls,
                    hlsSupported: Boolean(typeof Hls !== 'undefined' && Hls.isSupported && Hls.isSupported())
                });
                this.player.src = streamUrl;
                this.player.play().catch(err => {
                    if (err?.name !== 'AbortError' && generation === this.selectionGeneration) {
                        console.warn('Playback unavailable for station:', station.title, err?.message || err);
                        this.handleStreamFailure(station, generation, 'direct-play-rejected');
                    }
                });
            }
        }

        playPause() {
            if (!video.paused) {
                this.userWantsPlay = false;
                this.clearConnectTimer();
                this.clearRetryTimer();
                this.stopKeepAlive();
                video.pause();
                this.syncMediaPlaybackState();
                togglePlayPause();
                return;
            }

            this.userWantsPlay = true;
            if ((!this.hasLoadedStream || this.lastLoadFailed || !video.getAttribute('src')) && this.currentStationId) {
                this.setTrack(this.currentStationId, { isRetry: true });
                return;
            }

            this.startKeepAlive();
            video.play().catch(err => {
                if (err?.name !== 'AbortError') {
                    this.handleStreamFailure(this.currentStation, this.selectionGeneration, 'play-rejected');
                }
            });
            this.syncMediaPlaybackState();
            togglePlayPause();
        }

        getCurrentStationId() {
            if (this.currentStationId) {
                return this.currentStationId;
            }

            const currentAnchor = document.querySelector(`#${this.playlistId} li.current-video a[data-id]`);
            if (!currentAnchor) return null;

            const stationId = Number(currentAnchor.dataset.id);
            return Number.isNaN(stationId) ? null : stationId;
        }

        getNavigableStationIds() {
            const list = this.stationIds.length
                ? this.stationIds
                : allStations.map(s => Number(s.id)).filter(id => Number.isInteger(id) && id > 0);
            const playable = list.filter(id => {
                const st = stationLookup.get(id);
                return st && st.status !== 'coming soon';
            });
            return playable.length ? playable : list;
        }

        async stepTrack(direction, options = {}) {
            const navIds = this.getNavigableStationIds();
            if (!navIds.length) {
                console.warn('Cannot navigate tracks: no playable stations available.');
                return;
            }

            const dir = direction < 0 ? -1 : 1;
            const currentId = this.getCurrentStationId();
            let currentPos = currentId ? navIds.indexOf(currentId) : -1;
            if (currentPos < 0) {
                currentPos = Math.max(0, Math.min(this.lastStableTrackPos, navIds.length - 1));
            }

            // Pick the next playable station in direction, skipping session-failed stations unless all failed
            let stationId = null;
            for (let step = 1; step <= navIds.length; step++) {
                const candidate = navIds[(currentPos + dir * step + navIds.length * step) % navIds.length];
                if (!this.failedStationIds.has(candidate)) {
                    stationId = candidate;
                    break;
                }
            }
            if (!stationId) {
                stationId = navIds[(currentPos + dir + navIds.length) % navIds.length];
            }

            this.navDirection = dir;
            if (!options.isAutoSkip) {
                this.consecutiveAutoSkips = 0;
            }
            this.userWantsPlay = true;
            this.startKeepAlive();
            await this.setTrack(stationId, { isNav: true });
        }

        recoverFromPlaybackError() {
            this.stepTrack(1);
        }

        async prevTrack() {
            await this.stepTrack(-1);
        }

        async nextTrack() {
            await this.stepTrack(1);
        }

        async setTrackByStationId(stationId) {
            const normalizedStationId = Number(stationId);
            await this.setTrack(normalizedStationId);
        }

        updateUI() {
            const currentTrack = document.querySelector(`#${this.playlistId} li.current-video`);
            if (!currentTrack) {
                togglePlayPause();
                return;
            }

            const currentAnchor = currentTrack.querySelector('a[data-id]');
            const currentImage = currentTrack.querySelector('.oui-image-cover');
            if (!currentAnchor || !currentImage) {
                togglePlayPause();
                return;
            }

            const stationId = Number(currentAnchor.dataset.id);
            const station = stationLookup.get(stationId) || allStations.find(s => s.id === stationId);
            const stationTitle = currentImage.title || currentAnchor.textContent.trim();
            const stationImage = currentImage.src;

            if (this.lastSyncedGeneration !== this.selectionGeneration) {
                document.title = stationTitle;
                const artistNode = document.getElementById("artist");
                if (artistNode) {
                    artistNode.textContent = stationTitle;
                }
                coverimg.src = stationImage;

                if (station) {
                    this.syncActiveStationWithUi(station);
                } else {
                    this.syncActiveStationWithUi({
                        title: stationTitle,
                        imageUrl: stationImage,
                        category: 'iRadio'
                    });
                }
            }

            togglePlayPause();
        }
    }

    function togglePlayPause() {
        if (playlistManager?.lastLoadFailed) {
            playPauseBtnImg.src = './image/play.png';
            return;
        }
        const keepAliveActive = Boolean(playlistManager?.keepAliveAudio && !playlistManager.keepAliveAudio.paused);
        if (!video.paused || (playlistManager?.userWantsPlay && keepAliveActive)) {
            playPauseBtnImg.src = './image/pause.png';
        } else {
            playPauseBtnImg.src = './image/play.png';
        }
    }

    video.addEventListener('play', () => {
        togglePlayPause();
        if (playlistManager) {
            playlistManager.syncMediaPlaybackState();
        } else if ('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'playing';
        }
    });

    video.addEventListener('pause', () => {
        // Keep MediaSession playbackState aligned with silent keep-alive while transitioning or failing
        togglePlayPause();
        if (playlistManager) {
            playlistManager.syncMediaPlaybackState();
        } else if ('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'paused';
        }
    });
    video.addEventListener('ended', () => {
        if (playlistManager?.userWantsPlay) {
            playlistManager.nextTrack();
        }
    });

    const searchInput = document.getElementById('search-input');

    if (searchInput) {
        searchInput.addEventListener('input', searchStations);
    }

    function updateEmptySearchState(visibleCount, searchTerm) {
        const mainElement = document.getElementById('main');
        if (!mainElement) return;

        let emptyState = document.getElementById('playlist-empty-state');
        if (searchTerm && visibleCount === 0) {
            if (!emptyState) {
                emptyState = document.createElement('div');
                emptyState.id = 'playlist-empty-state';
                emptyState.className = 'playlist-empty-state';
                const emptyText = document.createElement('p');
                const prefixSpan = document.createElement('span');
                prefixSpan.className = 'playlist-empty-prefix';
                const queryHighlight = document.createElement('span');
                queryHighlight.id = 'playlist-empty-query';
                const suffixSpan = document.createElement('span');
                suffixSpan.className = 'playlist-empty-suffix';
                emptyText.appendChild(prefixSpan);
                emptyText.appendChild(queryHighlight);
                emptyText.appendChild(suffixSpan);

                const resetButton = document.createElement('button');
                resetButton.type = 'button';
                resetButton.className = 'playlist-empty-reset';
                resetButton.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                        searchInput.focus();
                    }
                });

                emptyState.replaceChildren(emptyText, resetButton);
                mainElement.appendChild(emptyState);
            }
            const prefixEl = emptyState.querySelector('.playlist-empty-prefix');
            if (prefixEl) prefixEl.textContent = tr('search.empty_prefix', 'No radio stations matched "');
            const querySpan = emptyState.querySelector('#playlist-empty-query');
            if (querySpan) querySpan.textContent = searchTerm;
            const suffixEl = emptyState.querySelector('.playlist-empty-suffix');
            if (suffixEl) suffixEl.textContent = tr('search.empty_suffix', '".');
            const resetBtn = emptyState.querySelector('.playlist-empty-reset');
            if (resetBtn) resetBtn.textContent = tr('search.clear_btn', 'Clear search');
            emptyState.hidden = false;
        } else if (emptyState) {
            emptyState.hidden = true;
        }
    }

    function ensureFilterEmptyState() {
        const mainElement = document.getElementById('main');
        if (!mainElement) return null;
        let el = document.getElementById('playlist-filter-empty-state');
        if (!el) {
            el = document.createElement('div');
            el.id = 'playlist-filter-empty-state';
            el.className = 'playlist-empty-state';
            const title = document.createElement('p');
            title.className = 'playlist-empty-title';
            const hint = document.createElement('p');
            hint.className = 'playlist-empty-hint';
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'playlist-empty-reset';
            btn.addEventListener('click', () => {
                activeCategory = 'All';
                activeCountry = 'All';
                document.querySelectorAll('.category-button').forEach(b => b.classList.toggle('active', b.dataset.category === 'All'));
                document.querySelectorAll('.country-button').forEach(b => b.classList.toggle('active', b.dataset.country === 'All'));
                renderPlaylist(activeCategory, activeCountry);
            });
            el.replaceChildren(title, hint, btn);
            mainElement.appendChild(el);
        }
        return el;
    }

    function updateFilterEmptyState(visibleCount) {
        const existing = document.getElementById('playlist-filter-empty-state');
        const searchEmpty = document.getElementById('playlist-empty-state');
        if (visibleCount > 0) {
            if (existing) existing.hidden = true;
            return;
        }
        if (searchEmpty) searchEmpty.hidden = true;
        const el = ensureFilterEmptyState();
        if (!el) return;
        const titleEl = el.querySelector('.playlist-empty-title');
        const hintEl = el.querySelector('.playlist-empty-hint');
        const btnEl = el.querySelector('.playlist-empty-reset');

        if (activeCategory === FAVORITES_CAT && activeCountry === 'All') {
            if (titleEl) titleEl.textContent = tr('fav.empty_title', 'No favorite stations yet.');
            if (hintEl) {
                hintEl.textContent = tr('fav.empty_hint', 'Tap the heart in the player to save the current station here.');
                hintEl.hidden = false;
            }
            if (btnEl) btnEl.textContent = tr('fav.browse_all', 'Browse all stations');
        } else if (activeCategory === RECENT_CAT && activeCountry === 'All') {
            if (titleEl) titleEl.textContent = tr('recent.empty_title', 'No recently played stations yet.');
            if (hintEl) {
                hintEl.textContent = tr('recent.empty_hint', 'Stations you listen to will appear here for quick access.');
                hintEl.hidden = false;
            }
            if (btnEl) btnEl.textContent = tr('fav.browse_all', 'Browse all stations');
        } else {
            if (titleEl) titleEl.textContent = tr('filter.empty_title', 'No stations match the selected filters.');
            if (hintEl) hintEl.hidden = true;
            if (btnEl) btnEl.textContent = tr('filter.reset_btn', 'Reset filters');
        }
        el.hidden = false;
    }

    function searchStations() {
        if (!searchInput) return;
        const rawTerm = searchInput.value.trim();
        const searchTerm = rawTerm.toLowerCase();
        const playlistItems = document.querySelectorAll('#playlist li');
        let visibleCount = 0;

        playlistItems.forEach(item => {
            if (!searchTerm) {
                item.style.display = '';
                visibleCount++;
                return;
            }
            const titleElement = item.querySelector('.radiotitle');
            if (titleElement) {
                const title = titleElement.textContent.toLowerCase();
                if (title.includes(searchTerm)) {
                    item.style.display = '';
                    visibleCount++;
                } else {
                    item.style.display = 'none';
                }
            }
        });

        const filterEmpty = document.getElementById('playlist-filter-empty-state');
        if (rawTerm) {
            if (filterEmpty) filterEmpty.hidden = true;
            updateEmptySearchState(visibleCount, rawTerm);
        } else {
            updateEmptySearchState(visibleCount, '');
            updateFilterEmptyState(visibleCount);
        }
    }

    function refreshPlayerTranslations() {
        document.querySelectorAll('.category-button').forEach(btn => {
            if (btn.dataset.category) {
                btn.textContent = trCat(btn.dataset.category);
            }
        });
        updateSpecialCategoryCounts();

        const counts = new Map();
        allStations.forEach(st => {
            const c = st.country || 'Morocco';
            counts.set(c, (counts.get(c) || 0) + 1);
        });
        document.querySelectorAll('.country-button').forEach(btn => {
            const c = btn.dataset.country;
            if (!c) return;
            btn.textContent = c === 'All'
                ? trCountry('All')
                : `${trCountry(c)} (${counts.get(c) || 0})`;
        });

        if (playlistManager?.currentStation) {
            syncPlayerFavoriteButton(playlistManager.currentStation);
        }

        document.querySelectorAll('.bundle-name').forEach(el => {
            const title = el.dataset.stationTitle || '';
            el.textContent = tr('bundle.name', `${title} Bundle`, { title });
        });

        document.querySelectorAll('.bundle-count').forEach(el => {
            const count = el.dataset.stationCount || '';
            el.textContent = tr('bundle.count', `${count} stations`, { count });
        });

        if (searchInput && searchInput.value.trim() !== '') {
            searchStations();
        } else {
            const visibleCount = document.querySelectorAll('#playlist li').length;
            updateFilterEmptyState(visibleCount);
        }

        if (playlistManager?.currentStation) {
            if (playlistManager.lastLoadFailed) {
                const failedHint = tr('player.stream_failed_hint', 'Stream unavailable · Tap Next/Prev or Play to retry');
                playlistManager.applySongTitleText(failedHint, false, failedHint);
            } else if (playlistManager.lastNowPlayingData) {
                playlistManager.applyNowPlayingPayload(playlistManager.currentStation, playlistManager.lastNowPlayingData);
            } else {
                const fallbackText = playlistManager.getStationFallbackSubtitle(playlistManager.currentStation);
                playlistManager.applySongTitleText(fallbackText, false, fallbackText);
            }
        }
    }

    window.addEventListener('iradio:langchange', refreshPlayerTranslations);

    initializePlayer();
});
