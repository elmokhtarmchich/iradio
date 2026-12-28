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
            station.style.display = 'none';
            station.classList.remove('bundle-station');
            station.classList.add('hidden');
        } else {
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

    let allStations = [];
    let stationLookup = new Map();
    let playlistManager;

    // Bundle preferences (guarded in case storage is blocked in private mode or sandboxed iframes)
    const bundlePreferences = (function readBundlePreferences() {
        try {
            return {
                defaultExpanded: localStorage.getItem('bundleDefaultExpanded') === 'true',
                autoClose: localStorage.getItem('bundleAutoClose') !== 'false'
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
    const FEATURED_CAT = '__featured__';
    const FEATURED_STATION_IDS = [20, 15, 17, 18, 40, 14, 13, 36, 37, 50, 35, 34, 11, 10, 38, 12];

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

    function trFeaturedLabel() {
        const lang = (document.documentElement.getAttribute('data-lang') || document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
        if (lang === 'ar') return 'الأكثر تميزاً';
        if (lang === 'fr') return 'Sélection';
        return 'Featured';
    }

    function trFeaturedSubtitle() {
        const lang = (document.documentElement.getAttribute('data-lang') || document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
        if (lang === 'ar') return 'أشهر القنوات المغربية استماعاً';
        if (lang === 'fr') return 'Les stations marocaines incontournables';
        return 'Top Moroccan live stations';
    }

    function updateSpecialCategoryCounts() {
        const featuredBtn = document.querySelector(`.category-button[data-category="${FEATURED_CAT}"]`);
        if (featuredBtn) {
            featuredBtn.textContent = `★ ${trFeaturedLabel()}`;
        }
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
                playlistManager.syncActiveStationWithUi(lastStation, { skipMetadataFetch: true });
            } else if (playlistManager) {
                const firstId = playlistManager.stationIds[0];
                if (firstId && stationLookup.has(firstId)) {
                    syncPlayerFavoriteButton(stationLookup.get(firstId));
                }
            }

            const params = new URLSearchParams(window.location.search);
            const initialView = params.get('view');
            if (initialView === 'featured') {
                activeCategory = FEATURED_CAT;
                document.querySelectorAll('.category-button').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.category === FEATURED_CAT);
                });
                renderPlaylist(activeCategory, activeCountry);
            }

            const initialQuery = params.get('q');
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

        const uniqueCats = [...new Set(stations.flatMap(s => Array.isArray(s.category) ? s.category : [s.category]).filter(Boolean))];
        const categories = ['All', FEATURED_CAT, FAVORITES_CAT, RECENT_CAT, ...uniqueCats];
        const fragment = document.createDocumentFragment();

        categories.forEach(category => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `category-button${category === activeCategory ? ' active' : ''}`;
            if (category === FAVORITES_CAT) button.classList.add('category-button-special');
            if (category === FEATURED_CAT) button.classList.add('category-button-featured');
            button.dataset.category = category;
            button.textContent = category === FEATURED_CAT ? `★ ${trFeaturedLabel()}` : trCat(category);
            button.addEventListener('click', function () {
                activeCategory = this.dataset.category;
                renderPlaylist(activeCategory, activeCountry);
                document.querySelectorAll('.category-button').forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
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

        const sortedCountries = [...counts.keys()].sort((a, b) => {
            if (a === 'Morocco') return -1;
            if (b === 'Morocco') return 1;
            const diff = counts.get(b) - counts.get(a);
            if (diff !== 0) return diff;
            return a.localeCompare(b);
        });

        const options = ['All', ...sortedCountries];
        const fragment = document.createDocumentFragment();

        options.forEach(country => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `country-button${country === activeCountry ? ' active' : ''}`;
            button.dataset.country = country;
            button.textContent = country === 'All'
                ? trCountry('All')
                : `${trCountry(country)} (${counts.get(country)})`;
            button.addEventListener('click', function () {
                activeCountry = this.dataset.country;
                renderPlaylist(activeCategory, activeCountry);
                document.querySelectorAll('.country-button').forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
            });
            fragment.appendChild(button);
        });

        countryButtonsElement.replaceChildren(fragment);
    }

    function identifyBundles(stations) {
        const bundles = {};

        stations.forEach(station => {
            if (station.bundle === 'main') {
                bundles[station.id] = {
                    main: station,
                    subStations: []
                };
            }
        });

        stations.forEach(station => {
            if (typeof station.bundle === 'number' && bundles[station.bundle]) {
                bundles[station.bundle].subStations.push(station);
            }
        });

        return bundles;
    }

    const desktopLayoutMq = window.matchMedia('(min-width: 600px) and (orientation: portrait), (min-width: 901px) and (orientation: landscape), (min-width: 1025px)');
    const FEATURED_COLLAPSED_KEY = 'iradio_featured_collapsed';

    function isFeaturedCollapsed() {
        try {
            return localStorage.getItem(FEATURED_COLLAPSED_KEY) === '1';
        } catch (_) {
            return false;
        }
    }

    function setFeaturedCollapsed(val) {
        try {
            localStorage.setItem(FEATURED_COLLAPSED_KEY, val ? '1' : '0');
        } catch (_) {}
    }

    function featuredToggleLabel(collapsed, uiLang) {
        if (uiLang === 'ar') return collapsed ? 'إظهار' : 'إخفاء';
        if (uiLang === 'fr') return collapsed ? 'Afficher' : 'Masquer';
        return collapsed ? 'Show' : 'Hide';
    }

    function placeFeaturedShelf(shelf) {
        if (!shelf) return;
        if (desktopLayoutMq.matches) {
            const leftCol = document.querySelector('.left-column');
            const playerRow = leftCol ? leftCol.querySelector('.row') : null;
            if (leftCol && playerRow) {
                if (shelf.parentNode !== leftCol || shelf.previousElementSibling !== playerRow) {
                    leftCol.insertBefore(shelf, playerRow.nextSibling);
                }
                return;
            }
        }
        const mainEl = document.getElementById('main');
        const playlistEl = document.getElementById('playlist');
        if (mainEl && playlistEl && (shelf.parentNode !== mainEl || shelf.nextElementSibling !== playlistEl)) {
            mainEl.insertBefore(shelf, playlistEl);
        }
    }

    const handleDesktopLayoutChange = () => {
        const shelf = document.getElementById('featured-channels-section');
        if (shelf) placeFeaturedShelf(shelf);
    };
    if (typeof desktopLayoutMq.addEventListener === 'function') {
        desktopLayoutMq.addEventListener('change', handleDesktopLayoutChange);
    } else if (typeof desktopLayoutMq.addListener === 'function') {
        desktopLayoutMq.addListener(handleDesktopLayoutChange);
    }

    function renderPlaylist(category, country = activeCountry) {
        const playlistElement = document.getElementById('playlist');
        if (!playlistElement) {
            console.error('Playlist element not found!');
            return;
        }

        let filteredStations;
        if (category === FEATURED_CAT) {
            filteredStations = FEATURED_STATION_IDS.map(id => stationLookup.get(id)).filter(Boolean);
        } else if (category === FAVORITES_CAT) {
            filteredStations = favoriteIds.map(id => stationLookup.get(id)).filter(Boolean);
        } else if (category === RECENT_CAT) {
            filteredStations = recentIds.map(id => stationLookup.get(id)).filter(Boolean);
        } else if (category === 'All') {
            filteredStations = allStations.slice();
        } else {
            filteredStations = allStations.filter(station =>
                Array.isArray(station.category)
                    ? station.category.includes(category)
                    : station.category === category
            );
        }

        if (country && country !== 'All') {
            filteredStations = filteredStations.filter(station => (station.country || 'Morocco') === country);
        }

        renderFeaturedShelf();

        const useFlatOrder = category === FEATURED_CAT || category === FAVORITES_CAT || category === RECENT_CAT;
        const bundles = useFlatOrder ? {} : identifyBundles(filteredStations);
        const renderedMainStations = new Set();

        const fragment = document.createDocumentFragment();
        let isFirstOverall = true;

        function createStationCard(station, liClass, bundleOptions = null) {
            const li = document.createElement('li');
            const classTokens = [];
            if (liClass) classTokens.push(liClass);
            if (bundleOptions?.isMainBundle) classTokens.push('is-bundle-main');
            if (classTokens.length) li.className = classTokens.join(' ');
            if (bundleOptions?.bundleMainId) {
                li.setAttribute('data-bundle-main', String(bundleOptions.bundleMainId));
            }

            // Intentionally omit href so browsers never reveal internal stream URLs at bottom-left on hover
            const link = document.createElement('a');
            link.dataset.id = String(station.id);
            link.setAttribute('role', 'button');
            link.setAttribute('tabindex', '0');
            link.setAttribute('aria-label', station.title || 'Play radio station');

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

            if (bundleOptions?.isMainBundle) {
                const brandWrap = document.createElement('div');
                brandWrap.className = 'bundle-brand-side';
                brandWrap.appendChild(img);
                brandWrap.appendChild(titleSpan);
                container.appendChild(brandWrap);

                const indicatorDiv = document.createElement('div');
                indicatorDiv.className = 'bundle-indicator';
                indicatorDiv.setAttribute('role', 'button');
                indicatorDiv.setAttribute('tabindex', '0');
                indicatorDiv.setAttribute('aria-label', `Toggle ${station.title} bundle`);
                const handleToggle = (event) => {
                    toggleInlineBundle(station.id, event);
                };
                indicatorDiv.addEventListener('click', handleToggle);
                indicatorDiv.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        handleToggle(event);
                    }
                });

                const bundleNameDiv = document.createElement('div');
                bundleNameDiv.className = 'bundle-name';
                bundleNameDiv.dataset.stationTitle = station.title || '';
                bundleNameDiv.textContent = tr('bundle.name', `${station.title} Bundle`, { title: station.title });

                const bundleCountDiv = document.createElement('div');
                bundleCountDiv.className = 'bundle-count';
                bundleCountDiv.dataset.stationCount = String(bundleOptions.stationCount);
                bundleCountDiv.textContent = tr('bundle.count', `${bundleOptions.stationCount} stations`, { count: bundleOptions.stationCount });

                const metaRow = document.createElement('div');
                metaRow.className = 'bundle-meta-row';
                metaRow.appendChild(bundleCountDiv);

                const arrowSpan = document.createElement('span');
                arrowSpan.className = bundleOptions.isExpandedByDefault ? 'bundle-arrow expanded' : 'bundle-arrow';
                arrowSpan.id = `bundle-arrow-${station.id}`;
                arrowSpan.textContent = '▶';
                metaRow.appendChild(arrowSpan);

                if (Array.isArray(bundleOptions.subStations) && bundleOptions.subStations.length > 0) {
                    const previewRow = document.createElement('div');
                    previewRow.className = 'bundle-mini-previews';
                    bundleOptions.subStations.slice(0, 3).forEach(sub => {
                        const miniImg = document.createElement('img');
                        miniImg.src = normalizeSafeAssetOrStreamUrl(sub.imageUrl, './image/defaultplayerimg.webp');
                        miniImg.alt = '';
                        miniImg.loading = 'lazy';
                        previewRow.appendChild(miniImg);
                    });
                    if (bundleOptions.subStations.length > 3) {
                        const moreSpan = document.createElement('span');
                        moreSpan.className = 'bundle-mini-more';
                        moreSpan.textContent = `+${bundleOptions.subStations.length - 3}`;
                        previewRow.appendChild(moreSpan);
                    }
                    indicatorDiv.appendChild(bundleNameDiv);
                    indicatorDiv.appendChild(previewRow);
                    indicatorDiv.appendChild(metaRow);
                } else {
                    indicatorDiv.appendChild(bundleNameDiv);
                    indicatorDiv.appendChild(metaRow);
                }

                container.appendChild(indicatorDiv);
            } else {
                container.appendChild(img);
                container.appendChild(titleSpan);
            }

            link.appendChild(container);
            li.appendChild(link);
            return li;
        }

        function renderFeaturedShelf() {
            const mainEl = document.getElementById('main');
            const playlistEl = document.getElementById('playlist');
            if (!mainEl || !playlistEl) return;

            let shelf = document.getElementById('featured-channels-section');
            const query = searchInput ? searchInput.value.trim() : '';
            const showShelf = activeCategory === 'All' && activeCountry === 'All' && !query;

            if (!showShelf) {
                if (shelf) shelf.hidden = true;
                return;
            }

            if (!shelf) {
                shelf = document.createElement('section');
                shelf.id = 'featured-channels-section';
                shelf.className = 'featured-shelf';
                shelf.setAttribute('aria-label', 'Featured Moroccan channels');
            }
            placeFeaturedShelf(shelf);

            const featuredStations = FEATURED_STATION_IDS.slice(0, 10)
                .map(id => stationLookup.get(id))
                .filter(Boolean);

            const header = document.createElement('div');
            header.className = 'featured-shelf-header';
            const titleWrap = document.createElement('div');
            const heading = document.createElement('h2');
            heading.className = 'featured-shelf-title';
            heading.textContent = trFeaturedLabel();
            const sub = document.createElement('span');
            sub.className = 'featured-shelf-sub';
            sub.textContent = trFeaturedSubtitle();
            titleWrap.appendChild(heading);
            titleWrap.appendChild(sub);

            const uiLang = (document.documentElement.getAttribute('data-lang') || 'en').slice(0, 2);
            const collapsed = isFeaturedCollapsed();
            shelf.classList.toggle('is-collapsed', collapsed);

            const actionsWrap = document.createElement('div');
            actionsWrap.className = 'featured-shelf-actions';

            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = 'featured-shelf-toggle';
            toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
            const toggleLabel = document.createElement('span');
            toggleLabel.className = 'featured-shelf-toggle-label';
            toggleLabel.textContent = featuredToggleLabel(collapsed, uiLang);
            const toggleIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            toggleIcon.setAttribute('viewBox', '0 0 16 16');
            toggleIcon.setAttribute('fill', 'none');
            toggleIcon.setAttribute('stroke', 'currentColor');
            toggleIcon.setAttribute('stroke-width', '2');
            toggleIcon.setAttribute('stroke-linecap', 'round');
            toggleIcon.setAttribute('stroke-linejoin', 'round');
            toggleIcon.setAttribute('aria-hidden', 'true');
            const togglePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            togglePath.setAttribute('d', 'M4 10l4-4 4 4');
            toggleIcon.appendChild(togglePath);
            toggleBtn.appendChild(toggleLabel);
            toggleBtn.appendChild(toggleIcon);
            toggleBtn.addEventListener('click', () => {
                const nextCollapsed = !shelf.classList.contains('is-collapsed');
                setFeaturedCollapsed(nextCollapsed);
                shelf.classList.toggle('is-collapsed', nextCollapsed);
                toggleBtn.setAttribute('aria-expanded', nextCollapsed ? 'false' : 'true');
                const langNow = (document.documentElement.getAttribute('data-lang') || 'en').slice(0, 2);
                toggleLabel.textContent = featuredToggleLabel(nextCollapsed, langNow);
            });

            const seeAllBtn = document.createElement('button');
            seeAllBtn.type = 'button';
            seeAllBtn.className = 'featured-shelf-all';
            seeAllBtn.textContent = uiLang === 'ar' ? 'عرض الكل ←' : uiLang === 'fr' ? 'Voir tout →' : 'View all →';
            seeAllBtn.setAttribute('aria-label', trFeaturedLabel());
            seeAllBtn.addEventListener('click', () => {
                activeCategory = FEATURED_CAT;
                document.querySelectorAll('.category-button').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.category === FEATURED_CAT);
                });
                renderPlaylist(activeCategory, activeCountry);
            });

            actionsWrap.appendChild(toggleBtn);
            actionsWrap.appendChild(seeAllBtn);
            header.appendChild(titleWrap);
            header.appendChild(actionsWrap);

            const track = document.createElement('div');
            track.className = 'featured-shelf-track';
            featuredStations.forEach(st => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'featured-card';
                btn.dataset.stationId = String(st.id);
                if (playlistManager?.currentStationId === st.id) {
                    btn.classList.add('is-active');
                }
                const logo = document.createElement('img');
                logo.src = normalizeSafeAssetOrStreamUrl(st.imageUrl, './image/defaultplayerimg.webp');
                logo.alt = st.title || '';
                logo.loading = 'lazy';
                const name = document.createElement('span');
                name.className = 'featured-card-title';
                name.textContent = st.title || '';
                btn.appendChild(logo);
                btn.appendChild(name);
                btn.addEventListener('click', async () => {
                    if (playlistManager) {
                        await playlistManager.setTrackByStationId(st.id);
                        togglePlayPause();
                        track.querySelectorAll('.featured-card').forEach(c => c.classList.toggle('is-active', Number(c.dataset.stationId) === st.id));
                    }
                });
                track.appendChild(btn);
            });

            shelf.replaceChildren(header, track);
            shelf.hidden = false;
        }

        const currentActiveId = playlistManager?.currentStationId || null;

        filteredStations.forEach(station => {
            if (renderedMainStations.has(station.id)) return;
            if (!useFlatOrder && typeof station.bundle === 'number' && bundles[station.bundle]) {
                return;
            }

            const isMainBundle = !useFlatOrder && station.bundle === 'main';
            const bundle = isMainBundle ? bundles[station.id] : null;

            if (isMainBundle && bundle && bundle.subStations.length > 0) {
                const liClass = (currentActiveId ? station.id === currentActiveId : isFirstOverall) ? 'current-video' : '';
                const stationCount = bundle.subStations.length + 1;
                const isExpandedByDefault = bundlePreferences.defaultExpanded;

                fragment.appendChild(createStationCard(station, liClass, {
                    isMainBundle: true,
                    stationCount,
                    subStations: bundle.subStations,
                    isExpandedByDefault
                }));

                bundle.subStations.forEach(subStation => {
                    const isSubActive = currentActiveId && subStation.id === currentActiveId;
                    const subStationClass = [
                        isExpandedByDefault ? 'bundle-station' : 'hidden',
                        isSubActive ? 'current-video' : ''
                    ].filter(Boolean).join(' ');
                    fragment.appendChild(createStationCard(subStation, subStationClass, {
                        bundleMainId: station.id
                    }));
                    renderedMainStations.add(subStation.id);
                });

                renderedMainStations.add(station.id);
            } else {
                const liClass = (currentActiveId ? station.id === currentActiveId : isFirstOverall) ? 'current-video' : '';
                fragment.appendChild(createStationCard(station, liClass));
            }

            isFirstOverall = false;
        });

        playlistElement.replaceChildren(fragment);

        const prevState = playlistManager ? {
            currentStation: playlistManager.currentStation,
            currentStationId: playlistManager.currentStationId,
            hls: playlistManager.hls,
            mseSession: playlistManager.mseSession,
            mseNeedsReload: playlistManager.mseNeedsReload,
            lastObjectUrl: playlistManager.lastObjectUrl,
            hasLoadedStream: playlistManager.hasLoadedStream,
            lastLoadFailed: playlistManager.lastLoadFailed,
            userWantsPlay: playlistManager.userWantsPlay,
            selectionGeneration: playlistManager.selectionGeneration,
            lastSyncedGeneration: playlistManager.lastSyncedGeneration,
            failedGeneration: playlistManager.failedGeneration
        } : null;

        initializePlaylistManager();

        if (prevState && playlistManager) {
            Object.assign(playlistManager, prevState);
        }

        if (searchInput && searchInput.value.trim() !== '') {
            searchStations();
        } else {
            updateEmptySearchState(0, '');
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

        const playPauseBtn = document.getElementById('play-pause-button');
        const nextBtn = document.getElementById('next-button');
        const prevBtn = document.getElementById('prev-button');

        if (playPauseBtn && !playPauseBtn.hasAttribute('data-listener-attached')) {
            playPauseBtn.addEventListener('click', () => playlistManager.playPause());
            prevBtn?.addEventListener('click', () => playlistManager.prevTrack());
            nextBtn?.addEventListener('click', () => playlistManager.nextTrack());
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
            this.mseSession = null;
            this.mseNeedsReload = false;
            this.hasLoadedStream = false;
            this.lastLoadFailed = false;
            this.isSwitchingStream = false;
            this.userWantsPlay = false;
            this.lastSyncedGeneration = -1;
            this.failedGeneration = -1;
            this.lastNowPlayingData = null;
            this.nowPlayingDelayTimer = null;
            this.pendingNowPlayingStation = null;
            this.pendingNowPlayingGeneration = -1;

            this.attachEventListeners();
            this.length = document.querySelectorAll(`#${this.playlistId} li`).length;
            this.trackOrder = Array.from({ length: this.length }, (_, i) => i);

            this.refreshStationIdIndex();

            if (!this.player.hasAttribute('data-player-listeners-attached')) {
                this.player.addEventListener('error', () => {
                    const active = playlistManager;
                    if (!active) return;
                    // Ignore intentional empty-src resets while switching stations
                    if (active.isSwitchingStream || (!active.player.getAttribute('src') && !active.player.currentSrc)) {
                        return;
                    }
                    active.handleStreamFailure(active.currentStation, active.selectionGeneration);
                });

                this.player.addEventListener('playing', () => {
                    const active = playlistManager;
                    if (!active) return;
                    active.lastLoadFailed = false;
                    active.isSwitchingStream = false;
                    active.syncMediaPlaybackState();
                    togglePlayPause();
                    if (active.pendingNowPlayingStation && active.pendingNowPlayingGeneration === active.selectionGeneration) {
                        const pendingStation = active.pendingNowPlayingStation;
                        const pendingGen = active.pendingNowPlayingGeneration;
                        active.clearPendingNowPlayingTimer();
                        active.pendingNowPlayingStation = null;
                        active.fetchAndApplyNowPlaying(pendingStation, pendingGen);
                    }
                });

                this.player.addEventListener('canplay', () => {
                    const active = playlistManager;
                    if (!active) return;
                    if (!active.player.paused) {
                        active.lastLoadFailed = false;
                    }
                });

                this.player.setAttribute('data-player-listeners-attached', 'true');
            }

            this.registerMediaSessionHandlers();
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
                if ((!this.hasLoadedStream || this.lastLoadFailed || this.mseNeedsReload || !this.player.getAttribute('src')) && !this.hls) {
                    if (this.currentStationId) {
                        this.setTrack(this.currentStationId);
                    }
                    return;
                }
                this.player.play().catch(err => {
                    if (err?.name !== 'AbortError') {
                        this.handleStreamFailure(this.currentStation, this.selectionGeneration);
                    }
                });
                this.syncMediaPlaybackState();
                togglePlayPause();
            });
            bind('pause', () => {
                this.userWantsPlay = false;
                this.player.pause();
                this.suspendMseSession();
                this.syncMediaPlaybackState();
                togglePlayPause();
            });
            bind('stop', () => {
                this.userWantsPlay = false;
                this.player.pause();
                this.suspendMseSession();
                this.syncMediaPlaybackState();
                togglePlayPause();
            });
        }

        clearPendingNowPlayingTimer() {
            if (this.nowPlayingDelayTimer) {
                clearTimeout(this.nowPlayingDelayTimer);
                this.nowPlayingDelayTimer = null;
            }
        }

        handleStreamFailure(station, generation) {
            if (generation !== this.selectionGeneration) return;
            // Deduplicate simultaneous <video error> + play() rejection for the same selection
            if (this.failedGeneration === generation) return;
            this.failedGeneration = generation;
            this.isSwitchingStream = false;
            this.destroyMseSession();
            this.mseNeedsReload = false;
            this.clearPendingNowPlayingTimer();
            this.pendingNowPlayingStation = null;
            this.pendingNowPlayingGeneration = -1;

            const activeStation = station || this.currentStation;
            const stationName = activeStation?.title || 'Station';

            this.lastLoadFailed = true;
            this.player.dispatchEvent(new CustomEvent('streamerror'));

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
                const activate = async (e) => {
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
                };

                element.addEventListener('click', activate);
                element.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        activate(e);
                    }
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

        syncActiveStationWithUi(station, options = {}) {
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

            if (video && video.tagName === 'VIDEO') {
                video.setAttribute('poster', station.imageUrl || './image/defaultplayerimg.webp');
            }

            document.dispatchEvent(new CustomEvent('stationchange', { detail: { station } }));
            syncPlayerFavoriteButton(station);

            const categoryText = Array.isArray(station.category) ? station.category.join(' · ') : (station.category || 'iRadio');
            this.applyMediaSessionMetadata(stationTitle, categoryText, station.imageUrl);
            this.lastSyncedGeneration = this.selectionGeneration;

            const fallbackText = this.getStationFallbackSubtitle(station);
            this.applySongTitleText(fallbackText, false, fallbackText);

            this.clearPendingNowPlayingTimer();
            this.pendingNowPlayingStation = null;
            this.pendingNowPlayingGeneration = -1;

            if (!options.skipMetadataFetch) {
                const expectedGen = this.selectionGeneration;
                this.pendingNowPlayingStation = station;
                this.pendingNowPlayingGeneration = expectedGen;
                this.nowPlayingDelayTimer = setTimeout(() => {
                    this.nowPlayingDelayTimer = null;
                    if (
                        this.pendingNowPlayingStation === station &&
                        this.pendingNowPlayingGeneration === expectedGen &&
                        expectedGen === this.selectionGeneration &&
                        this.currentStationId === station.id
                    ) {
                        this.pendingNowPlayingStation = null;
                        this.fetchAndApplyNowPlaying(station, expectedGen);
                    }
                }, 1500);
            }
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
                navigator.mediaSession.playbackState = !video.paused ? 'playing' : 'paused';
            } catch (_) {}
        }

        async resolveProxyStream(streamUrl) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 6000);
            try {
                const res = await fetch(streamUrl, {
                    method: 'GET',
                    referrerPolicy: 'no-referrer',
                    signal: controller.signal
                });
                if (!res.ok) {
                    return { ok: false, streamUrl, isHls: false };
                }
                const contentType = (res.headers.get('content-type') || '').toLowerCase();
                const isDirectBinaryMedia =
                    contentType.includes('audio') ||
                    contentType.includes('video') ||
                    contentType.includes('application/octet-stream');

                if (isDirectBinaryMedia) {
                    try { await res.body?.cancel(); } catch (_) {}
                    return { ok: true, streamUrl, isHls: false };
                }

                const text = (await res.text()).trim();
                if (text.startsWith('http://') || text.startsWith('https://')) {
                    return { ok: true, streamUrl: normalizeSafeAssetOrStreamUrl(text, streamUrl), isHls: false };
                }
                if (text.startsWith('#EXTM3U') || contentType.includes('mpegurl')) {
                    return { ok: true, streamUrl, isHls: true };
                }
                return { ok: false, streamUrl, isHls: false };
            } finally {
                clearTimeout(timeoutId);
            }
        }

        async setTrack(stationId) {
            const generation = ++this.selectionGeneration;
            this.failedGeneration = -1;
            const normalizedStationId = Number(stationId);

            if (!Number.isInteger(normalizedStationId) || normalizedStationId <= 0) {
                return;
            }

            const station = stationLookup.get(normalizedStationId) || allStations.find(s => s.id === normalizedStationId);
            if (!station) {
                return;
            }

            const anchor = document.querySelector(`#${this.playlistId} li a[data-id="${normalizedStationId}"]`);
            const newTrack = anchor ? anchor.closest('li') : null;

            this.userWantsPlay = true;
            this.lastLoadFailed = false;
            this.isSwitchingStream = true;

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

            const trackHref = normalizeSafeAssetOrStreamUrl(station.streamUrl, '');
            const ext = (trackHref || '').split('.').pop().split('?')[0].toLowerCase();

            if (this.hls) {
                this.hls.destroy();
                this.hls = null;
            }

            this.destroyMseSession();
            this.mseNeedsReload = false;

            if (this.lastObjectUrl) {
                try {
                    URL.revokeObjectURL(this.lastObjectUrl);
                } catch (_) {}
                this.lastObjectUrl = null;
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
                this.player.pause();
                this.player.removeAttribute('src');
                this.handleStreamFailure(station, generation);
                return;
            }

            let proxyPlaylistDetected = false;
            if (streamUrl.includes('proxy.iradio.ma') || streamUrl.includes('.workers.dev')) {
                const isProxyHlsDirect = streamUrl.includes('proxy.iradio.ma') && (streamUrl.includes('/live') || streamUrl.includes('/radio2m'));
                if (isProxyHlsDirect) {
                    proxyPlaylistDetected = true;
                } else {
                    try {
                        const resolved = await this.resolveProxyStream(streamUrl);
                        if (generation !== this.selectionGeneration) return;
                        if (!resolved.ok) {
                            this.player.pause();
                            this.player.removeAttribute('src');
                            this.handleStreamFailure(station, generation);
                            return;
                        }
                        streamUrl = resolved.streamUrl;
                        proxyPlaylistDetected = resolved.isHls;
                    } catch (err) {
                        if (generation !== this.selectionGeneration) return;
                        console.warn('Could not resolve proxy stream for:', station.title, err?.message || err);
                        this.player.pause();
                        this.player.removeAttribute('src');
                        this.handleStreamFailure(station, generation);
                        return;
                    }
                }
            }

            if (generation !== this.selectionGeneration) return;

            this.isSwitchingStream = false;

            const isHls = Boolean(
                streamUrl.match(/\.m3u8(\?|$)/i) ||
                streamUrl.match(/\.m3u(\?|$)/i) ||
                (streamUrl.startsWith('blob:') && (ext === 'm3u8' || ext === 'm3u')) ||
                streamUrl.includes('playlist?id=') ||
                proxyPlaylistDetected
            );

            if (typeof Hls !== 'undefined' && Hls.isSupported() && isHls) {
                this.player.pause();
                this.player.removeAttribute('src');
                this.hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: false,
                    backBufferLength: 30,
                    liveSyncDurationCount: 2,
                    liveMaxLatencyDurationCount: 6,
                    maxBufferLength: 15,
                    maxMaxBufferLength: 30,
                    manifestLoadingTimeOut: 8000,
                    fragLoadingTimeOut: 10000
                });
                let mediaRecoveryAttempts = 0;
                let networkRecoveryAttempts = 0;
                this.hls.on(Hls.Events.ERROR, (event, data) => {
                    if (generation !== this.selectionGeneration || !data?.fatal) return;
                    if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRecoveryAttempts < 2) {
                        mediaRecoveryAttempts++;
                        this.hls?.recoverMediaError();
                        return;
                    }
                    if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRecoveryAttempts < 1) {
                        networkRecoveryAttempts++;
                        this.hls?.startLoad();
                        return;
                    }
                    this.handleStreamFailure(station, generation);
                });
                this.hls.loadSource(streamUrl);
                this.hls.attachMedia(this.player);
                this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    if (generation !== this.selectionGeneration) return;
                    this.player.play().catch(err => {
                        if (err?.name !== 'AbortError' && generation === this.selectionGeneration) {
                            this.handleStreamFailure(station, generation);
                        }
                    });
                });
            } else if ((this.player.canPlayType('application/vnd.apple.mpegurl') || this.player.canPlayType('application/x-mpegurl')) && isHls) {
                this.player.src = streamUrl;
                this.player.play().catch(err => {
                    if (err?.name !== 'AbortError' && generation === this.selectionGeneration) {
                        this.handleStreamFailure(station, generation);
                    }
                });
            } else {
                this.playDirectStreamWithFastStart(streamUrl, station, generation);
            }
        }

        canUseMseFastStart() {
            return (
                typeof window !== 'undefined' &&
                typeof MediaSource !== 'undefined' &&
                typeof fetch === 'function' &&
                typeof ReadableStream !== 'undefined' &&
                (MediaSource.isTypeSupported('audio/mpeg') || MediaSource.isTypeSupported('audio/aac'))
            );
        }

        normalizeMseAudioMime(rawContentType) {
            const ct = String(rawContentType || '').split(';')[0].trim().toLowerCase();
            if (ct === 'audio/mpeg' || ct === 'audio/mp3' || ct === 'audio/x-mpeg') {
                return 'audio/mpeg';
            }
            if (ct === 'audio/aac' || ct === 'audio/aacp' || ct === 'audio/x-aac') {
                return 'audio/aac';
            }
            return null;
        }

        suspendMseSession() {
            const session = this.mseSession;
            if (!session || session.suspended) return;
            session.suspended = true;
            this.mseNeedsReload = true;
            if (session.startTimer) {
                clearTimeout(session.startTimer);
                session.startTimer = null;
            }
            try { session.abortController?.abort(); } catch (_) {}
            try { Promise.resolve(session.reader?.cancel()).catch(() => {}); } catch (_) {}
        }

        destroyMseSession() {
            const session = this.mseSession;
            if (!session) return;
            this.mseSession = null;
            session.closed = true;
            if (session.startTimer) {
                clearTimeout(session.startTimer);
                session.startTimer = null;
            }
            try { session.abortController?.abort(); } catch (_) {}
            try { Promise.resolve(session.reader?.cancel()).catch(() => {}); } catch (_) {}
            try {
                if (session.mediaSource && session.mediaSource.readyState === 'open') {
                    session.mediaSource.endOfStream();
                }
            } catch (_) {}
            if (session.objectUrl) {
                try { URL.revokeObjectURL(session.objectUrl); } catch (_) {}
                if (this.lastObjectUrl === session.objectUrl) {
                    this.lastObjectUrl = null;
                }
            }
        }

        playNativeDirectStream(streamUrl, station, generation) {
            const active = playlistManager;
            if (!active || generation !== active.selectionGeneration) return;
            active.destroyMseSession();
            active.mseNeedsReload = false;
            active.player.preload = 'auto';
            active.player.src = streamUrl;
            active.player.play().catch(err => {
                const current = playlistManager;
                if (err?.name !== 'AbortError' && current && generation === current.selectionGeneration) {
                    console.warn('Playback unavailable for station:', station.title, err?.message || err);
                    current.handleStreamFailure(station, generation);
                }
            });
        }

        async playDirectStreamWithFastStart(streamUrl, station, generation) {
            if (!this.canUseMseFastStart()) {
                this.playNativeDirectStream(streamUrl, station, generation);
                return;
            }

            const abortController = new AbortController();
            const session = {
                abortController,
                reader: null,
                mediaSource: null,
                objectUrl: null,
                startTimer: null,
                closed: false,
                suspended: false
            };
            this.mseSession = session;

            const isStale = () => {
                const active = playlistManager;
                return session.closed || session.suspended || !active || generation !== active.selectionGeneration || active.mseSession !== session;
            };

            let res;
            try {
                res = await fetch(streamUrl, {
                    method: 'GET',
                    mode: 'cors',
                    cache: 'no-store',
                    credentials: 'omit',
                    signal: abortController.signal
                });
            } catch (_) {
                if (!isStale()) {
                    this.playNativeDirectStream(streamUrl, station, generation);
                }
                return;
            }

            if (isStale()) {
                try { await res.body?.cancel(); } catch (_) {}
                return;
            }

            const mimeType = this.normalizeMseAudioMime(res.headers.get('content-type'));
            if (!res.ok || !res.body || !mimeType || !MediaSource.isTypeSupported(mimeType)) {
                try { await res.body?.cancel(); } catch (_) {}
                this.playNativeDirectStream(streamUrl, station, generation);
                return;
            }

            const mediaSource = new MediaSource();
            const objectUrl = URL.createObjectURL(mediaSource);
            session.mediaSource = mediaSource;
            session.objectUrl = objectUrl;
            this.lastObjectUrl = objectUrl;

            const START_BYTES_THRESHOLD = 32 * 1024;
            const START_BUFFER_SECONDS = 0.5;
            const TRIM_TRIGGER_SECONDS = 35;
            const KEEP_BACK_BUFFER_SECONDS = 30;
            const MAX_PENDING_BYTES = 2 * 1024 * 1024;

            let sourceBuffer = null;
            let pendingChunks = [];
            let pendingBytes = 0;
            let totalAppendedBytes = 0;
            let playStarted = false;
            let lastTrimTime = 0;
            let readFinished = false;
            let fellBackToNative = false;

            const fallbackToNative = () => {
                if (fellBackToNative || isStale()) return;
                fellBackToNative = true;
                this.playNativeDirectStream(streamUrl, station, generation);
            };

            const triggerFastStartPlay = () => {
                if (playStarted || isStale()) return;
                const active = playlistManager;
                if (!active || !active.userWantsPlay) return;
                let hasEnoughTime = false;
                try {
                    if (sourceBuffer && sourceBuffer.buffered.length > 0) {
                        const start = sourceBuffer.buffered.start(0);
                        const end = sourceBuffer.buffered.end(0);
                        hasEnoughTime = (end - start) >= START_BUFFER_SECONDS;
                    }
                } catch (_) {}

                if (totalAppendedBytes >= START_BYTES_THRESHOLD || hasEnoughTime) {
                    playStarted = true;
                    if (session.startTimer) {
                        clearTimeout(session.startTimer);
                        session.startTimer = null;
                    }
                    active.player.play().catch(err => {
                        const current = playlistManager;
                        if (err?.name !== 'AbortError' && current && generation === current.selectionGeneration && !current.mseSession?.suspended) {
                            current.handleStreamFailure(station, generation);
                        }
                    });
                }
            };

            const flushQueue = () => {
                if (isStale() || !sourceBuffer || sourceBuffer.updating || mediaSource.readyState !== 'open') {
                    return;
                }

                // Periodically trim behind the playhead so long listening keeps memory flat
                const now = Date.now();
                if (now - lastTrimTime > 5000 && sourceBuffer.buffered.length > 0) {
                    try {
                        const active = playlistManager;
                        const currentTime = active ? (active.player.currentTime || 0) : 0;
                        const start = sourceBuffer.buffered.start(0);
                        if (currentTime - start > TRIM_TRIGGER_SECONDS) {
                            lastTrimTime = now;
                            sourceBuffer.remove(start, Math.max(start, currentTime - KEEP_BACK_BUFFER_SECONDS));
                            return;
                        }
                    } catch (_) {}
                }

                if (pendingChunks.length === 0) {
                    if (readFinished && mediaSource.readyState === 'open') {
                        try { mediaSource.endOfStream(); } catch (_) {}
                    }
                    return;
                }

                // Merge queued chunks into one append for fewer SourceBuffer transactions
                let chunk;
                if (pendingChunks.length === 1) {
                    chunk = pendingChunks.shift();
                    pendingBytes = 0;
                } else {
                    chunk = new Uint8Array(pendingBytes);
                    let offset = 0;
                    for (const part of pendingChunks) {
                        chunk.set(part, offset);
                        offset += part.byteLength;
                    }
                    pendingChunks = [];
                    pendingBytes = 0;
                }

                try {
                    sourceBuffer.appendBuffer(chunk);
                    totalAppendedBytes += chunk.byteLength;
                } catch (err) {
                    if (err?.name === 'QuotaExceededError' && sourceBuffer.buffered.length > 0) {
                        pendingChunks.unshift(chunk);
                        pendingBytes += chunk.byteLength;
                        try {
                            const active = playlistManager;
                            const currentTime = active ? (active.player.currentTime || 0) : 0;
                            const start = sourceBuffer.buffered.start(0);
                            const removeEnd = Math.max(start + 1, currentTime - 10);
                            if (removeEnd > start) {
                                lastTrimTime = now;
                                sourceBuffer.remove(start, removeEnd);
                                return;
                            }
                        } catch (_) {}
                    }
                    fallbackToNative();
                }
            };

            mediaSource.addEventListener('sourceopen', async () => {
                if (isStale()) return;
                try {
                    sourceBuffer = mediaSource.addSourceBuffer(mimeType);
                    sourceBuffer.mode = 'sequence';
                } catch (_) {
                    fallbackToNative();
                    return;
                }

                sourceBuffer.addEventListener('updateend', () => {
                    if (isStale()) return;
                    triggerFastStartPlay();
                    flushQueue();
                });

                // Safety trigger for very slow streams that already received valid audio frames
                session.startTimer = setTimeout(() => {
                    session.startTimer = null;
                    if (!playStarted && !isStale() && totalAppendedBytes > 0) {
                        try {
                            if (sourceBuffer && sourceBuffer.buffered.length > 0 && sourceBuffer.buffered.end(0) > sourceBuffer.buffered.start(0)) {
                                playStarted = true;
                                playlistManager?.player.play().catch(err => {
                                    const current = playlistManager;
                                    if (err?.name !== 'AbortError' && current && generation === current.selectionGeneration && !current.mseSession?.suspended) {
                                        current.handleStreamFailure(station, generation);
                                    }
                                });
                            }
                        } catch (_) {}
                    }
                }, 1500);

                const reader = res.body.getReader();
                session.reader = reader;

                try {
                    while (!isStale()) {
                        const { value, done } = await reader.read();
                        if (isStale()) break;
                        if (done) {
                            readFinished = true;
                            flushQueue();
                            break;
                        }
                        if (value && value.byteLength > 0) {
                            if (pendingBytes + value.byteLength > MAX_PENDING_BYTES) {
                                pendingChunks = [];
                                pendingBytes = 0;
                            }
                            pendingChunks.push(value);
                            pendingBytes += value.byteLength;
                            flushQueue();
                        }
                    }
                } catch (_) {
                    if (!isStale() && !playStarted) {
                        fallbackToNative();
                    } else if (!isStale()) {
                        readFinished = true;
                        flushQueue();
                    }
                }
            }, { once: true });

            this.player.preload = 'auto';
            this.player.src = objectUrl;
        }

        playPause() {
            if (!video.paused) {
                this.userWantsPlay = false;
                video.pause();
                this.suspendMseSession();
                this.syncMediaPlaybackState();
                togglePlayPause();
                return;
            }

            this.userWantsPlay = true;
            if ((!this.hasLoadedStream || this.lastLoadFailed || this.mseNeedsReload || !video.getAttribute('src')) && !this.hls && this.currentStationId) {
                this.setTrack(this.currentStationId);
                return;
            }

            video.play().catch(err => {
                if (err?.name !== 'AbortError') {
                    this.handleStreamFailure(this.currentStation, this.selectionGeneration);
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

        async stepTrack(direction) {
            const navIds = this.getNavigableStationIds();
            if (!navIds.length) {
                return;
            }

            const dir = direction < 0 ? -1 : 1;
            const currentId = this.getCurrentStationId();
            let currentPos = currentId ? navIds.indexOf(currentId) : -1;
            if (currentPos < 0) {
                currentPos = Math.max(0, Math.min(this.lastStableTrackPos, navIds.length - 1));
            }

            const stationId = navIds[(currentPos + dir + navIds.length) % navIds.length];
            await this.setTrack(stationId);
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
        if (playlistManager?.lastLoadFailed || video.paused) {
            playPauseBtnImg.src = './image/play.png';
        } else {
            playPauseBtnImg.src = './image/pause.png';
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
        togglePlayPause();
        if (playlistManager) {
            if (!playlistManager.isSwitchingStream) {
                playlistManager.suspendMseSession();
            }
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
        const featuredShelf = document.getElementById('featured-channels-section');
        if (rawTerm) {
            if (filterEmpty) filterEmpty.hidden = true;
            if (featuredShelf) featuredShelf.hidden = true;
            updateEmptySearchState(visibleCount, rawTerm);
        } else {
            updateEmptySearchState(visibleCount, '');
            updateFilterEmptyState(visibleCount);
            if (featuredShelf && activeCategory === 'All' && activeCountry === 'All') {
                featuredShelf.hidden = false;
            }
        }
    }

    function refreshPlayerTranslations() {
        document.querySelectorAll('.category-button').forEach(btn => {
            if (btn.dataset.category) {
                btn.textContent = btn.dataset.category === FEATURED_CAT
                    ? `★ ${trFeaturedLabel()}`
                    : trCat(btn.dataset.category);
            }
        });
        updateSpecialCategoryCounts();
        const featHeading = document.querySelector('#featured-channels-section .featured-shelf-title');
        const featSub = document.querySelector('#featured-channels-section .featured-shelf-sub');
        const featToggle = document.querySelector('#featured-channels-section .featured-shelf-toggle-label');
        const featShelf = document.getElementById('featured-channels-section');
        if (featHeading) featHeading.textContent = trFeaturedLabel();
        if (featSub) featSub.textContent = trFeaturedSubtitle();
        if (featToggle && featShelf) {
            const langNow = (document.documentElement.getAttribute('data-lang') || 'en').slice(0, 2);
            const isCol = featShelf.classList.contains('is-collapsed');
            featToggle.textContent = langNow === 'ar' ? (isCol ? 'إظهار' : 'إخفاء') : langNow === 'fr' ? (isCol ? 'Afficher' : 'Masquer') : (isCol ? 'Show' : 'Hide');
        }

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
