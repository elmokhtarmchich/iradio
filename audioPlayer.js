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
    
    // Bundle preferences
    const bundlePreferences = {
        defaultExpanded: localStorage.getItem('bundleDefaultExpanded') === 'true',
        autoClose: localStorage.getItem('bundleAutoClose') !== 'false' // default true
    };

    async function initializePlayer() {
        try {
            console.log('Fetching stations.json...');
            const response = await fetch('./stations.json?v=' + Date.now());
            console.log('Response status:', response.status);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            allStations = await response.json();
            stationLookup = new Map(allStations.map(station => [station.id, station]));
            console.log('Stations loaded:', allStations.length);

            generateCategoryButtons(allStations);
            renderPlaylist('All');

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

        const categories = ['All', ...new Set(stations.flatMap(s => s.category))];
        const fragment = document.createDocumentFragment();

        categories.forEach(category => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `category-button${category === 'All' ? ' active' : ''}`;
            button.dataset.category = category;
            button.textContent = trCat(category);
            button.addEventListener('click', function () {
                renderPlaylist(this.dataset.category);
                document.querySelectorAll('.category-button').forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
            });
            fragment.appendChild(button);
        });

        categoryButtonsElement.replaceChildren(fragment);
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

    function renderPlaylist(category) {
        const playlistElement = document.getElementById('playlist');
        if (!playlistElement) {
            console.error('Playlist element not found!');
            return;
        }

        const filteredStations = category === 'All' 
            ? allStations 
            : allStations.filter(station => 
                Array.isArray(station.category) 
                    ? station.category.includes(category) 
                    : station.category === category
            );

        const bundles = identifyBundles(filteredStations);
        const renderedMainStations = new Set();
        
        const fragment = document.createDocumentFragment();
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

        // Render stations in original order
        filteredStations.forEach(station => {
            if (renderedMainStations.has(station.id)) return;

            const isMainBundle = station.bundle === 'main';
            const bundle = isMainBundle ? bundles[station.id] : null;

            if (isMainBundle && bundle && bundle.subStations.length > 0) {
                const liClass = isFirstOverall ? 'current-video' : '';
                const stationCount = bundle.subStations.length + 1;
                const isExpandedByDefault = bundlePreferences.defaultExpanded;

                fragment.appendChild(createStationCard(station, liClass, {
                    isMainBundle: true,
                    stationCount,
                    isExpandedByDefault
                }));

                bundle.subStations.forEach(subStation => {
                    const subStationClass = isExpandedByDefault ? 'bundle-station' : 'hidden';
                    fragment.appendChild(createStationCard(subStation, subStationClass, {
                        bundleMainId: station.id
                    }));
                    renderedMainStations.add(subStation.id);
                });

                renderedMainStations.add(station.id);
            } else {
                const liClass = isFirstOverall ? 'current-video' : '';
                fragment.appendChild(createStationCard(station, liClass));
            }

            isFirstOverall = false;
        });

        playlistElement.replaceChildren(fragment);

        // Re-initialize the player logic for the new playlist
        initializePlaylistManager();

        if (searchInput && searchInput.value.trim() !== '') {
            searchStations();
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

            this.attachEventListeners();
            this.length = document.querySelectorAll(`#${this.playlistId} li`).length;
            this.trackOrder = Array.from({ length: this.length }, (_, i) => i);

            this.refreshStationIdIndex();

            this.player.addEventListener('error', () => {
                console.warn('Audio player reported an error; keeping the active station contract stable and avoiding automatic station recovery.');
            });

            if ('mediaSession' in navigator) {
                navigator.mediaSession.setActionHandler('previoustrack', () => this.prevTrack());
                navigator.mediaSession.setActionHandler('nexttrack', () => this.nextTrack());
                navigator.mediaSession.setActionHandler('play', () => {
                    if (this.player.paused) {
                        this.player.play().catch(() => {});
                    }
                    togglePlayPause();
                });
                navigator.mediaSession.setActionHandler('pause', () => {
                    this.player.pause();
                    togglePlayPause();
                });
            }
        }

        attachEventListeners() {
            document.querySelectorAll(`#${this.playlistId} li a`).forEach((element) => {
                element.addEventListener('click', async (e) => {
                    e.preventDefault();

                    // Check if this is a bundled station or main bundle station
                            const listItem = element.closest('li');
                    const isSubStation = listItem.hasAttribute('data-bundle-main');
                    const isMainBundle = listItem.querySelector('.bundle-main');

                    // Close all bundles if selecting a regular station (not bundled) and auto-close is enabled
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

            if ('mediaSession' in navigator && 'MediaMetadata' in window) {
                try {
                    const categoryText = Array.isArray(station.category) ? station.category.join(' · ') : (station.category || 'iRadio');
                    navigator.mediaSession.metadata = new MediaMetadata({
                        title: stationTitle,
                        artist: categoryText,
                        album: 'iRadio Live',
                        artwork: [{
                            src: station.imageUrl || './image/defaultplayerimg.webp',
                            sizes: '512x512',
                            type: 'image/png'
                        }]
                    });
                } catch (error) {
                    console.warn('Media Session metadata could not be fully applied:', error);
                }
            }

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
                if ('mediaSession' in navigator && 'MediaMetadata' in window) {
                    try {
                        navigator.mediaSession.metadata = new MediaMetadata({
                            title: data.nowPlaying,
                            artist: station.title || 'iRadio',
                            album: 'iRadio Live',
                            artwork: [{
                                src: station.imageUrl || './image/defaultplayerimg.webp',
                                sizes: '512x512',
                                type: 'image/png'
                            }]
                        });
                    } catch (_) {}
                }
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
            if ('mediaSession' in navigator) {
                navigator.mediaSession.playbackState = video.paused ? 'paused' : 'playing';
            }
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

            try {
                const res = await fetch(streamUrl, { method: 'GET' });
                const contentType = res.headers.get('content-type') || 'unknown';
                const body = await res.text();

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
                return { res, contentType, text: body };
            } catch (error) {
                endpointSummary.error = error?.message ?? String(error);
                console.error('[Source diagnostics failed]', `${station?.title ?? 'Station'} source probe threw for ${streamUrl}`, endpointSummary);
                console.groupEnd();
                throw error;
            }
        }

        async setTrack(stationId) {
            const generation = ++this.selectionGeneration;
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
            if (!anchor) {
                console.warn('Station anchor is missing from DOM for station ID:', normalizedStationId);
                return;
            }

            const newTrack = anchor.closest('li');
            if (!newTrack) {
                console.warn('Track DOM item is missing for station ID:', normalizedStationId);
                return;
            }

            this.currentStation = station;
            this.currentStationId = station.id;
            this.lastStableTrackPos = this.stationIds.indexOf(station.id);
            this.stationHistory.push(station.id);
            if (this.stationHistory.length > 16) {
                this.stationHistory = this.stationHistory.slice(-16);
            }

            this.trackPos = this.stationIds.indexOf(station.id);

            let trackHref = anchor.getAttribute('href');
            const fileHash = trackHref.split('#').pop().toLowerCase();
            const ext = trackHref.split('.').pop().split('?')[0].toLowerCase();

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
            newTrack.classList.add(this.currentClass);
            this.syncActiveStationWithUi(station);
            this.updateUI();
            this.player.dispatchEvent(new CustomEvent('streamloading'));

            let streamUrl = trackHref.split('#')[0];
            if (!streamUrl) {
                this.player.dispatchEvent(new CustomEvent('streamerror'));
                notifyPlayerWarning(tr('toast.stream_unavailable', 'Stream is currently unavailable for this station.'));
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
                        const { res, contentType, text } = await this.diagnoseProxySource(station, streamUrl, generation);

                        if (generation !== this.selectionGeneration) {
                            console.warn('Ignoring stale proxy stream response for station selection.', generation, this.selectionGeneration);
                            return;
                        }

                        if (!res.ok) {
                            this.player.dispatchEvent(new CustomEvent('streamerror'));
                            notifyPlayerWarning(tr('toast.stream_connect_error', 'Unable to connect to this station right now.'));
                            return;
                        }

                        if (generation !== this.selectionGeneration) {
                            console.warn('Ignoring stale proxy response body for station selection.', generation, this.selectionGeneration);
                            return;
                        }

                        const normalizedContentType = (contentType || '').toLowerCase();
                        const bodyLooksLikePlaylist = typeof text === 'string' && text.trim().startsWith('#EXTM3U');
                        const contentTypeLooksLikePlaylist = normalizedContentType.includes('mpegurl') || normalizedContentType.includes('x-mpegurl') || normalizedContentType.includes('application/vnd.apple.mpegurl');

                        if (text.startsWith('http://') || text.startsWith('https://')) {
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
                        } else if (contentType && (normalizedContentType.includes('audio') || normalizedContentType.includes('video') || normalizedContentType.includes('application/octet-stream'))) {
                            console.warn('[Direct media response] binary audio branch is safe to hand off as a direct source object only.', {
                                stationId: station.id,
                                stationTitle: station.title,
                                contentType,
                                bodyLength: text.length
                            });
                            const blob = new Blob([text], { type: contentType });
                            const blobUrl = URL.createObjectURL(blob);
                            this.lastObjectUrl = blobUrl;
                            streamUrl = blobUrl;
                        } else {
                            this.player.dispatchEvent(new CustomEvent('streamerror'));
                            notifyPlayerWarning(tr('toast.stream_format_error', 'This station stream format is currently unavailable.'));
                            return;
                        }
                    } catch (err) {
                        console.error('Error fetching proxy/worker tokenized stream:', err);
                        this.player.dispatchEvent(new CustomEvent('streamerror'));
                        return;
                    }
                }
            }

            if (generation !== this.selectionGeneration) {
                console.warn('Stopping stale station stream handoff before src activation.');
                return;
            }

            let isHls = streamUrl.match(/\.m3u8(\?|$)/i) || streamUrl.match(/\.m3u(\?|$)/i) || (streamUrl.startsWith('blob:') && (ext === 'm3u8' || ext === 'm3u')) || streamUrl.includes('playlist?id=') || proxyPlaylistDetected || streamUrl.includes('proxy.iradio.ma/radio2m/live');
            console.info('[HLS source branch decision]', {
                station: station.title,
                stationId: station.id,
                streamUrl,
                isHls,
                hlsSupported: Boolean(Hls && Hls.isSupported && Hls.isSupported()),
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

                    console.error('[HLS.js fatal error]', {
                        station: station.title,
                        stationId: station.id,
                        type: data?.type,
                        details: data?.details,
                        url: data?.url,
                        response: data?.response,
                        err: data?.err?.message || data?.err || null
                    });
                    this.player.dispatchEvent(new CustomEvent('streamerror'));
                });
                this.hls.loadSource(streamUrl);
                this.hls.attachMedia(this.player);
                this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    this.player.play().catch(err => {
                        if (err?.name !== 'AbortError') {
                            this.player.dispatchEvent(new CustomEvent('streamerror'));
                        }
                    });
                });
            } else if ((this.player.canPlayType('application/vnd.apple.mpegurl') || this.player.canPlayType('application/x-mpegurl')) && isHls) {
                console.info('[Native HLS branch selected]', { station: station.title, streamUrl });
                this.player.src = streamUrl;
                this.player.addEventListener('loadedmetadata', () => {
                    this.player.play().catch(err => {
                        if (err?.name !== 'AbortError') {
                            this.player.dispatchEvent(new CustomEvent('streamerror'));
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
                    if (err?.name !== 'AbortError') {
                        console.error('Playback failed:', err);
                        this.player.dispatchEvent(new CustomEvent('streamerror'));
                    }
                });
            }
        }

        playPause() {
            video.paused ? video.play() : video.pause();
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

        recoverFromPlaybackError() {
            if (!this.stationIds.length) {
                console.warn('No station IDs can be recovered after playback error.');
                return;
            }

            const currentId = this.getCurrentStationId();
            const currentPosition = currentId ? this.stationIds.indexOf(currentId) : this.trackPos;
            const fallbackPosition = currentPosition >= 0 ? (currentPosition + 1) % this.stationIds.length : 0;
            const fallbackStationId = this.stationIds[fallbackPosition];

            if (!fallbackStationId) {
                console.warn('No fallback station ID can be selected after playback error.');
                return;
            }

            this.setTrackByStationId(fallbackStationId);
        }

        async prevTrack() {
            if (!this.stationIds.length) {
                console.warn('Cannot move to previous track: the station ID list is empty.');
                return;
            }

            const currentStationId = this.getCurrentStationId() || this.currentStationId;
            const currentPosition = currentStationId ? this.stationIds.indexOf(currentStationId) : (this.trackPos >= 0 ? this.trackPos : 0);
            const safePosition = currentPosition >= 0 ? currentPosition : 0;
            const newPosition = (safePosition - 1 + this.stationIds.length) % this.stationIds.length;
            const stationId = this.stationIds[newPosition];

            await this.setTrack(stationId);
            playPauseBtnImg.src = './image/pause.png';
            this.updateUI();
        }

        async nextTrack() {
            if (!this.stationIds.length) {
                console.warn('Cannot move to next track: the station ID list is empty.');
                return;
            }

            const currentStationId = this.getCurrentStationId() || this.currentStationId;
            const currentPosition = currentStationId ? this.stationIds.indexOf(currentStationId) : (this.trackPos >= 0 ? this.trackPos : 0);
            const safePosition = currentPosition >= 0 ? currentPosition : 0;
            const newPosition = (safePosition + 1) % this.stationIds.length;
            const stationId = this.stationIds[newPosition];

            await this.setTrack(stationId);
            playPauseBtnImg.src = './image/pause.png';
            this.updateUI();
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

            document.title = stationTitle;
            const artistNode = document.getElementById("artist");
            if (artistNode) {
                artistNode.textContent = stationTitle;
            }
            coverimg.src = stationImage;

            if (station) {
                this.currentStation = station;
                this.currentStationId = station.id;
                this.syncActiveStationWithUi(station);
            } else {
                this.syncActiveStationWithUi({
                    title: stationTitle,
                    imageUrl: stationImage,
                    category: 'iRadio'
                });
            }

            togglePlayPause();
        }
    }

    function togglePlayPause() {
        if (!video.paused) {
            playPauseBtnImg.src = './image/pause.png';
        } else {
            playPauseBtnImg.src = './image/play.png';
        }
    }

    video.addEventListener('play', () => {
        togglePlayPause();
        if ('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'playing';
        }
    });

    video.addEventListener('pause', () => {
        togglePlayPause();
        if ('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'paused';
        }
    });
    video.addEventListener('ended', () => playlistManager.nextTrack());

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

    function searchStations() {
        if (!searchInput) return;
        const rawTerm = searchInput.value.trim();
        const searchTerm = rawTerm.toLowerCase();
        const playlistItems = document.querySelectorAll('#playlist li');
        let visibleCount = 0;

        playlistItems.forEach(item => {
            if (!searchTerm) {
                item.style.display = '';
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

        updateEmptySearchState(visibleCount, rawTerm);
    }

    function refreshPlayerTranslations() {
        document.querySelectorAll('.category-button').forEach(btn => {
            if (btn.dataset.category) {
                btn.textContent = trCat(btn.dataset.category);
            }
        });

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
        }

        if (playlistManager?.currentStation) {
            if (playlistManager.lastNowPlayingData) {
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
