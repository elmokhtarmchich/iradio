(function () {
  const FAV_KEY = 'iradio_world_favorites';
  const LANG_KEY = 'iradio_lang';

  const QUICK_TAGS = [
    { value: '', labels: { en: 'All', fr: 'Tout', ar: 'الكل' } },
    { value: 'news', labels: { en: 'News', fr: 'Actualités', ar: 'أخبار' } },
    { value: 'music', labels: { en: 'Music', fr: 'Musique', ar: 'موسيقى' } },
    { value: 'pop', labels: { en: 'Pop', fr: 'Pop', ar: 'بوب' } },
    { value: 'jazz', labels: { en: 'Jazz', fr: 'Jazz', ar: 'جاز' } },
    { value: 'classical', labels: { en: 'Classical', fr: 'Classique', ar: 'كلاسيكي' } },
    { value: 'rock', labels: { en: 'Rock', fr: 'Rock', ar: 'روك' } },
    { value: 'electronic', labels: { en: 'Electronic', fr: 'Électro', ar: 'إلكتروني' } },
    { value: 'sport', labels: { en: 'Sports', fr: 'Sport', ar: 'رياضة' } },
    { value: 'islam', labels: { en: 'Quran & Faith', fr: 'Coran & Foi', ar: 'قرآن وإيمان' } },
    { value: 'talk', labels: { en: 'Talk', fr: 'Débats', ar: 'حوارات' } },
    { value: 'arabic', labels: { en: 'Arabic', fr: 'Arabe', ar: 'عربي' } }
  ];

  const I18N = {
    en: {
      navBack: 'Listen Live',
      kicker: 'Open-Source Global Directory · Radio Browser',
      title: 'World Radio',
      subtitle: 'Discover and stream thousands of live FM, AM, and web radio stations from across the globe. Filter by country, genre, or save your personal world favorites.',
      statCountries: 'Countries',
      statLoaded: 'Loaded',
      searchPh: 'Search stations by name...',
      allCountries: 'All Countries',
      sortPopular: 'Most Popular',
      sortVotes: 'Top Voted',
      sortBitrate: 'Highest Bitrate',
      sortName: 'A – Z',
      favoritesOnly: '♥ Favorites',
      sourceNote: 'Streams handled securely inside player',
      loadMore: 'Load more stations',
      play: 'Play',
      playing: 'Playing',
      connecting: 'Connecting…',
      buffering: 'Buffering…',
      paused: 'Paused',
      streamError: 'Stream unavailable right now',
      noResults: 'No stations matched your filters. Try another country or category.',
      noFavs: 'No saved world favorites yet. Tap the heart on any station to save it here.',
      showing: (n) => `Showing ${n} stations`,
      loading: 'Loading world stations…',
      errorLoad: 'Unable to load world stations right now. Please try again.'
    },
    fr: {
      navBack: 'Radio Maroc',
      kicker: 'Annuaire Mondial Open-Source · Radio Browser',
      title: 'Radio du Monde',
      subtitle: 'Découvrez et écoutez des milliers de stations FM, AM et webradios en direct dans le monde entier. Filtrez par pays, genre ou vos favoris.',
      statCountries: 'Pays',
      statLoaded: 'Affichées',
      searchPh: 'Rechercher une station...',
      allCountries: 'Tous les pays',
      sortPopular: 'Populaires',
      sortVotes: 'Mieux notées',
      sortBitrate: 'Meilleur débit',
      sortName: 'A – Z',
      favoritesOnly: '♥ Favoris',
      sourceNote: 'Flux gérés en interne dans le lecteur',
      loadMore: 'Charger plus',
      play: 'Écouter',
      playing: 'En direct',
      connecting: 'Connexion…',
      buffering: 'Chargement…',
      paused: 'En pause',
      streamError: 'Flux indisponible pour le moment',
      noResults: 'Aucune station trouvée pour ces filtres.',
      noFavs: 'Aucun favori enregistré pour le moment.',
      showing: (n) => `${n} stations affichées`,
      loading: 'Chargement des stations…',
      errorLoad: 'Impossible de charger les stations mondiales.'
    },
    ar: {
      navBack: 'راديو المغرب',
      kicker: 'دليل عالمي مفتوح المصدر · Radio Browser',
      title: 'راديو العالم',
      subtitle: 'استمع إلى آلاف إذاعات الراديو المباشرة من مختلف دول العالم. قم بالتصفية حسب البلد أو الفئة أو احفظ محطاتك المفضلة.',
      statCountries: 'الدول',
      statLoaded: 'المعروضة',
      searchPh: 'ابحث عن محطة إذاعية...',
      allCountries: 'جميع الدول',
      sortPopular: 'الأكثر استماعاً',
      sortVotes: 'الأعلى تصويتاً',
      sortBitrate: 'أعلى جودة',
      sortName: 'أ – ي',
      favoritesOnly: '♥ المفضلة',
      sourceNote: 'تتم معالجة الروابط داخلياً داخل المشغّل',
      loadMore: 'تحميل المزيد',
      play: 'تشغيل',
      playing: 'يبث الآن',
      connecting: 'جارٍ الاتصال…',
      buffering: 'جارٍ التحميل…',
      paused: 'متوقف مؤقتاً',
      streamError: 'البث غير متاح حالياً',
      noResults: 'لا توجد محطات مطابقة للبحث.',
      noFavs: 'لا توجد محطات عالمية في المفضلة بعد.',
      showing: (n) => `عرض ${n} محطة`,
      loading: 'جارٍ تحميل الإذاعات العالمية…',
      errorLoad: 'تعذر تحميل الإذاعات حالياً. يرجى المحاولة لاحقاً.'
    }
  };

  let state = {
    lang: getStoredLang(),
    countrycode: '',
    tag: '',
    name: '',
    order: 'clickcount',
    offset: 0,
    limit: 36,
    favOnly: false,
    stations: [],
    countries: [],
    favorites: loadFavorites(),
    currentStation: null,
    hls: null
  };

  const els = {
    grid: document.getElementById('world-grid'),
    search: document.getElementById('world-search'),
    country: document.getElementById('world-country'),
    order: document.getElementById('world-order'),
    tags: document.getElementById('world-tags'),
    favFilter: document.getElementById('world-fav-filter'),
    resultText: document.getElementById('world-result-text'),
    loadMore: document.getElementById('world-load-more'),
    statCountries: document.getElementById('world-stat-countries'),
    statLoaded: document.getElementById('world-stat-loaded'),
    audio: document.getElementById('world-audio'),
    dock: document.getElementById('world-dock'),
    dockLogo: document.getElementById('world-dock-logo'),
    dockTitle: document.getElementById('world-dock-title'),
    dockSub: document.getElementById('world-dock-sub'),
    dockPlay: document.getElementById('world-dock-play'),
    dockStop: document.getElementById('world-dock-stop'),
    dockVol: document.getElementById('world-dock-volume')
  };

  function getStoredLang() {
    const saved = (localStorage.getItem(LANG_KEY) || 'en').toLowerCase().slice(0, 2);
    return saved === 'ar' || saved === 'fr' ? saved : 'en';
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function safeHttpUrl(url) {
    if (!url || typeof url !== 'string') return '';
    try {
      const u = new URL(url);
      return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '';
    } catch (_) {
      return '';
    }
  }

  function loadFavorites() {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter((s) => s && s.id && safeHttpUrl(s.streamUrl)) : [];
    } catch (_) {
      return [];
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites.slice(0, 120)));
    } catch (_) {}
  }

  function isFav(id) {
    return state.favorites.some((s) => s.id === id);
  }

  function toggleFav(station) {
    if (!station || !station.id) return;
    if (isFav(station.id)) {
      state.favorites = state.favorites.filter((s) => s.id !== station.id);
    } else {
      state.favorites.unshift(station);
    }
    saveFavorites();
    renderStations();
  }

  function applyLang(lang, fromEvent = false) {
    const normalized = lang === 'ar' || lang === 'fr' ? lang : 'en';
    state.lang = normalized;
    if (!fromEvent) {
      localStorage.setItem(LANG_KEY, normalized);
    }
    const shell = document.querySelector('.sp-shell');
    if (shell) shell.setAttribute('dir', normalized === 'ar' ? 'rtl' : 'ltr');

    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.setLang === lang);
    });
    document.querySelectorAll('[data-t]').forEach((el) => {
      const v = t(el.dataset.t);
      if (typeof v === 'string') el.textContent = v;
    });
    document.querySelectorAll('[data-t-ph]').forEach((el) => {
      const v = t(el.dataset.tPh);
      if (typeof v === 'string') el.setAttribute('placeholder', v);
    });

    if (els.country && els.country.options.length > 0) {
      els.country.options[0].textContent = t('allCountries');
    }
    renderTagChips();
    renderStations();
  }

  function renderTagChips() {
    els.tags.innerHTML = '';
    QUICK_TAGS.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sp-chip' + (state.tag === item.value ? ' is-active' : '');
      btn.textContent = item.labels[state.lang] || item.labels.en;
      btn.addEventListener('click', () => {
        state.tag = item.value;
        state.favOnly = false;
        els.favFilter.classList.remove('is-active');
        state.offset = 0;
        renderTagChips();
        loadStations(false);
      });
      els.tags.appendChild(btn);
    });
  }

  async function loadCountries() {
    try {
      const res = await fetch('/api/world-countries');
      if (!res.ok) throw new Error('countries fetch failed');
      const data = await res.json();
      if (!Array.isArray(data)) return;
      state.countries = data;
      els.statCountries.textContent = String(data.length);

      const first = document.createElement('option');
      first.value = '';
      first.textContent = t('allCountries');
      els.country.innerHTML = '';
      els.country.appendChild(first);

      data.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.code;
        opt.textContent = `${c.name} (${c.stationCount})`;
        els.country.appendChild(opt);
      });
    } catch (_) {
      els.statCountries.textContent = '100+';
    }
  }

  async function loadStations(append = false) {
    if (state.favOnly) {
      renderStations();
      return;
    }

    if (!append) {
      state.offset = 0;
      els.grid.innerHTML = `<div class="sp-loading" style="grid-column:1/-1">${t('loading')}</div>`;
      els.resultText.textContent = t('loading');
      els.loadMore.hidden = true;
    } else {
      els.loadMore.disabled = true;
    }

    const params = new URLSearchParams({
      order: state.order,
      limit: String(state.limit),
      offset: String(state.offset)
    });
    if (state.countrycode) params.set('countrycode', state.countrycode);
    if (state.tag) params.set('tag', state.tag);
    if (state.name.trim()) params.set('name', state.name.trim());

    try {
      const res = await fetch(`/api/world-stations?${params.toString()}`);
      if (!res.ok) throw new Error('stations fetch failed');
      const batch = await res.json();
      const safeBatch = Array.isArray(batch) ? batch.filter((s) => s && safeHttpUrl(s.streamUrl)) : [];

      if (append) {
        const seen = new Set(state.stations.map((s) => s.id));
        safeBatch.forEach((s) => {
          if (!seen.has(s.id)) state.stations.push(s);
        });
      } else {
        state.stations = safeBatch;
      }

      els.loadMore.hidden = safeBatch.length < state.limit;
      els.loadMore.disabled = false;
      renderStations();
    } catch (_) {
      els.grid.innerHTML = `<div class="sp-empty" style="grid-column:1/-1">${t('errorLoad')}</div>`;
      els.resultText.textContent = t('errorLoad');
      els.loadMore.hidden = true;
      els.loadMore.disabled = false;
    }
  }

  function makeInitials(name) {
    const clean = String(name || 'IR').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }

  function renderStations() {
    const list = state.favOnly ? state.favorites : state.stations;
    els.statLoaded.textContent = String(list.length);
    els.resultText.textContent = t('showing')(list.length);
    if (state.favOnly) els.loadMore.hidden = true;

    els.grid.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'sp-empty';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = state.favOnly ? t('noFavs') : t('noResults');
      els.grid.appendChild(empty);
      return;
    }

    list.forEach((st) => {
      const isPlaying = state.currentStation && state.currentStation.id === st.id && !els.audio.paused;
      const card = document.createElement('article');
      card.className = 'sp-card world-station-card' + (isPlaying ? ' is-playing' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const top = document.createElement('div');
      top.className = 'world-station-top';

      const iconUrl = safeHttpUrl(st.favicon);
      if (iconUrl) {
        const img = document.createElement('img');
        img.className = 'world-station-logo';
        img.src = iconUrl;
        img.alt = st.name;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.addEventListener('error', () => {
          const fb = document.createElement('div');
          fb.className = 'world-station-logo-fallback';
          fb.textContent = makeInitials(st.name);
          img.replaceWith(fb);
        });
        top.appendChild(img);
      } else {
        const fb = document.createElement('div');
        fb.className = 'world-station-logo-fallback';
        fb.textContent = makeInitials(st.name);
        top.appendChild(fb);
      }

      const info = document.createElement('div');
      info.className = 'world-station-info';
      const title = document.createElement('h3');
      title.className = 'world-station-name';
      title.textContent = st.name;
      const country = document.createElement('p');
      country.className = 'world-station-country';
      country.textContent = [st.country || st.countryCode, st.state].filter(Boolean).join(' · ') || 'International';
      info.appendChild(title);
      info.appendChild(country);
      top.appendChild(info);
      card.appendChild(top);

      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'world-station-tags';
      const parsedTags = String(st.tags || '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 2);
      parsedTags.forEach((tg) => {
        const span = document.createElement('span');
        span.className = 'sp-meta-tag';
        span.textContent = tg;
        tagsWrap.appendChild(span);
      });
      if (st.bitrate > 0) {
        const br = document.createElement('span');
        br.className = 'sp-meta-tag sp-meta-tag-accent';
        br.textContent = `${st.bitrate} kbps`;
        tagsWrap.appendChild(br);
      } else if (st.codec) {
        const cd = document.createElement('span');
        cd.className = 'sp-meta-tag sp-meta-tag-accent';
        cd.textContent = st.codec;
        tagsWrap.appendChild(cd);
      }
      card.appendChild(tagsWrap);

      const footer = document.createElement('div');
      footer.className = 'world-station-footer';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'world-play-btn';
      playBtn.textContent = isPlaying ? `❚❚ ${t('playing')}` : `▶ ${t('play')}`;
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        playStation(st);
      });

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      const saved = isFav(st.id);
      favBtn.className = 'world-fav-btn' + (saved ? ' is-fav' : '');
      favBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      favBtn.setAttribute('aria-label', saved ? 'Remove favorite' : 'Add favorite');
      favBtn.textContent = saved ? '♥' : '♡';
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(st);
      });

      footer.appendChild(playBtn);
      footer.appendChild(favBtn);
      card.appendChild(footer);

      card.addEventListener('click', () => playStation(st));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          playStation(st);
        }
      });

      els.grid.appendChild(card);
    });
  }

  function destroyHls() {
    if (state.hls) {
      try { state.hls.destroy(); } catch (_) {}
      state.hls = null;
    }
  }

  function playStation(station) {
    if (!station) return;
    const url = safeHttpUrl(station.streamUrl);
    if (!url) return;

    if (state.currentStation && state.currentStation.id === station.id) {
      if (els.audio.paused) {
        els.audio.play().catch(() => {
          els.dockSub.textContent = t('streamError');
        });
      } else {
        els.audio.pause();
      }
      return;
    }

    destroyHls();
    state.currentStation = station;
    els.dock.hidden = false;
    els.dockTitle.textContent = station.name;
    els.dockSub.textContent = t('connecting');
    els.dockPlay.textContent = '❚❚';
    const logoUrl = safeHttpUrl(station.favicon);
    els.dockLogo.src = logoUrl || './image/defaultplayerimg.webp';
    els.dockLogo.referrerPolicy = 'no-referrer';
    els.dockLogo.onerror = () => { els.dockLogo.src = './image/defaultplayerimg.webp'; };

    const isHls = Boolean(station.hls || /\.m3u8(\?|$)/i.test(url));
    els.audio.volume = Number(els.dockVol.value) || 0.85;

    if (isHls && window.Hls && window.Hls.isSupported()) {
      const hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: false,
        liveSyncDurationCount: 2,
        liveMaxLatencyDurationCount: 6,
        maxBufferLength: 12
      });
      state.hls = hls;
      hls.loadSource(url);
      hls.attachMedia(els.audio);
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        els.audio.play().catch(() => {
          els.dockSub.textContent = t('streamError');
        });
      });
      hls.on(window.Hls.Events.ERROR, (_, data) => {
        if (data && data.fatal) {
          els.dockSub.textContent = t('streamError');
          destroyHls();
        }
      });
    } else {
      els.audio.src = url;
      els.audio.load();
      els.audio.play().catch(() => {
        els.dockSub.textContent = t('streamError');
      });
    }

    renderStations();
  }

  function stopAndCloseDock() {
    destroyHls();
    els.audio.pause();
    els.audio.removeAttribute('src');
    els.audio.load();
    state.currentStation = null;
    els.dock.hidden = true;
    renderStations();
  }

  // Audio events
  els.audio.addEventListener('playing', () => {
    els.dockPlay.textContent = '❚❚';
    const sub = state.currentStation ? [state.currentStation.country, t('playing')].filter(Boolean).join(' · ') : t('playing');
    els.dockSub.textContent = sub;
    renderStations();
  });
  els.audio.addEventListener('waiting', () => {
    if (state.currentStation) els.dockSub.textContent = t('buffering');
  });
  els.audio.addEventListener('pause', () => {
    els.dockPlay.textContent = '▶';
    if (state.currentStation) els.dockSub.textContent = t('paused');
    renderStations();
  });
  els.audio.addEventListener('error', () => {
    if (state.currentStation) {
      els.dockSub.textContent = t('streamError');
      els.dockPlay.textContent = '▶';
    }
  });

  // Controls
  els.dockPlay.addEventListener('click', () => {
    if (!state.currentStation) return;
    if (els.audio.paused) {
      els.audio.play().catch(() => { els.dockSub.textContent = t('streamError'); });
    } else {
      els.audio.pause();
    }
  });
  els.dockStop.addEventListener('click', stopAndCloseDock);
  els.dockVol.addEventListener('input', () => {
    els.audio.volume = Number(els.dockVol.value) || 0;
  });

  let searchTimer = null;
  els.search.addEventListener('input', () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      state.name = els.search.value;
      state.favOnly = false;
      els.favFilter.classList.remove('is-active');
      loadStations(false);
    }, 320);
  });

  els.country.addEventListener('change', () => {
    state.countrycode = els.country.value;
    state.favOnly = false;
    els.favFilter.classList.remove('is-active');
    loadStations(false);
  });

  els.order.addEventListener('change', () => {
    state.order = els.order.value;
    loadStations(false);
  });

  els.favFilter.addEventListener('click', () => {
    state.favOnly = !state.favOnly;
    els.favFilter.classList.toggle('is-active', state.favOnly);
    renderStations();
  });

  els.loadMore.addEventListener('click', () => {
    state.offset += state.limit;
    loadStations(true);
  });

  window.addEventListener('iradio:langchange', (e) => {
    const next = (e?.detail?.lang || '').slice(0, 2).toLowerCase();
    if (next && next !== state.lang) applyLang(next, true);
  });

  // Init
  applyLang(window.i18n?.lang || state.lang, true);
  loadCountries();
  loadStations(false);
})();
