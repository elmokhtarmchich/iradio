let currentWebBtnUrl = null;
let stationsDatabase = null;

async function fetchDatabase() {
    if (stationsDatabase) {
        return stationsDatabase;
    }
    try {
        if (!window.__iradioStationsPromise) {
            const fetchStationsJson = async (url) => {
                const res = await fetch(url);
                if (!res.ok) {
                    throw new Error(`Failed to fetch database: ${res.statusText}`);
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
        stationsDatabase = await window.__iradioStationsPromise;
        return stationsDatabase;
    } catch (error) {
        console.error('Error fetching database:', error);
        return [];
    }
}

function normalizeSafeHttpUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;

    try {
        const parsed = new URL(trimmed, window.location.origin);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed;
        }
    } catch (_) {
        return null;
    }
    return null;
}

let lastWebBtnStation = null;

function trWebBtn(key, fallback, vars) {
    return window.i18n ? window.i18n.t(key, vars) : fallback;
}

function applyWebButtonStation(station) {
    const btn = document.getElementById('web-btn');
    if (!btn) return;
    lastWebBtnStation = station || null;

    const parsedUrl = normalizeSafeHttpUrl(station?.website);
    if (parsedUrl) {
        currentWebBtnUrl = parsedUrl.href;
        const stationName = station?.title || 'station';
        const hostname = parsedUrl.hostname.replace(/^www\./, '');
        btn.hidden = false;
        btn.disabled = false;
        btn.title = trWebBtn('player.web_visit', `Visit ${stationName} website (${hostname})`, { name: stationName, host: hostname });
        btn.setAttribute('aria-label', trWebBtn('player.web_visit_aria', `Visit ${stationName} website`, { name: stationName }));
    } else {
        currentWebBtnUrl = null;
        btn.hidden = true;
        btn.disabled = true;
        btn.title = trWebBtn('player.web_none', 'No website available for this station');
        btn.setAttribute('aria-label', trWebBtn('player.web_none_aria', 'No website available'));
    }
}

window.addEventListener('iradio:langchange', () => {
    applyWebButtonStation(lastWebBtnStation);
});

async function setWebButtonForStation(stationId) {
    if (!stationId) {
        applyWebButtonStation(null);
        return;
    }

    const database = await fetchDatabase();
    if (!database || !database.length) {
        applyWebButtonStation(null);
        return;
    }

    const station = database.find(st => String(st.id) === String(stationId));
    applyWebButtonStation(station || null);
}

function openExternalStationSite(url) {
    const parsed = normalizeSafeHttpUrl(url);
    if (!parsed) return;

    const anchor = document.createElement('a');
    anchor.href = parsed.href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
}

function initializeWebButtonEventListeners() {
    document.addEventListener('stationchange', (e) => {
        const station = e.detail?.station;
        if (station) {
            if (station.website) {
                applyWebButtonStation(station);
            } else if (station.id) {
                setWebButtonForStation(station.id);
            } else {
                applyWebButtonStation(null);
            }
        }
    });

    const playlistElement = document.getElementById('playlist');
    if (playlistElement) {
        playlistElement.addEventListener('click', async (e) => {
            const anchor = e.target.closest('a[data-id]');
            if (anchor && anchor.dataset.id) {
                await setWebButtonForStation(anchor.dataset.id);
            }
        });
    }

    const webBtn = document.getElementById('web-btn');
    if (webBtn) {
        webBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (currentWebBtnUrl) {
                openExternalStationSite(currentWebBtnUrl);
            }
        });
    }
}

async function syncInitialStationButton() {
    const initialStation = document.querySelector('#playlist li a[data-id]');
    if (initialStation) {
        await setWebButtonForStation(initialStation.dataset.id);
        return true;
    }
    return false;
}

async function initializeWebButton() {
    initializeWebButtonEventListeners();
    await fetchDatabase();

    if (await syncInitialStationButton()) {
        return;
    }

    const playlistElement = document.getElementById('playlist');
    if (playlistElement && 'MutationObserver' in window) {
        const observer = new MutationObserver(async () => {
            if (await syncInitialStationButton()) {
                observer.disconnect();
            }
        });
        observer.observe(playlistElement, { childList: true });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeWebButton);
} else {
    initializeWebButton();
}
