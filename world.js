(function () {
  const FAV_KEY = 'iradio_world_favorites';
  const LANG_KEY = 'iradio_lang';
  const HERO_COLLAPSED_KEY = 'iradio_world_hero_collapsed';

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
      sourceNote: 'Tap any station to play',
      loadMore: 'Load more stations',
      live: 'Live',
      connecting: 'Connecting…',
      buffering: 'Buffering…',
      paused: 'Paused',
      streamError: 'Stream unavailable',
      noResults: 'No stations matched your filters. Try another country or category.',
      noFavs: 'No saved world favorites yet. Tap the heart on any station to save it here.',
      showing: (n) => `Showing ${n} stations`,
      loading: 'Loading world stations…',
      errorLoad: 'Unable to load world stations right now. Please try again.',
      nowPlayingLabel: 'Station details',
      savedFavsLabel: 'Saved favorites',
      infoAria: 'Station info',
      favAddAria: 'Add to favorites',
      favRemoveAria: 'Remove from favorites',
      saveShort: 'Save',
      savedShort: 'Saved',
      languageLabel: 'Language',
      international: 'International',
      hideHero: 'Hide',
      showHero: 'Show'
    },
    fr: {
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
      sourceNote: 'Appuyez sur une station pour écouter',
      loadMore: 'Charger plus',
      live: 'En direct',
      connecting: 'Connexion…',
      buffering: 'Chargement…',
      paused: 'En pause',
      streamError: 'Flux indisponible',
      noResults: 'Aucune station trouvée pour ces filtres.',
      noFavs: 'Aucun favori enregistré pour le moment.',
      showing: (n) => `${n} stations affichées`,
      loading: 'Chargement des stations…',
      errorLoad: 'Impossible de charger les stations mondiales.',
      nowPlayingLabel: 'Détails de la station',
      savedFavsLabel: 'Favoris enregistrés',
      infoAria: 'Infos de la station',
      favAddAria: 'Ajouter aux favoris',
      favRemoveAria: 'Retirer des favoris',
      saveShort: 'Sauver',
      savedShort: 'Sauvé',
      languageLabel: 'Langue',
      international: 'International',
      hideHero: 'Masquer',
      showHero: 'Afficher'
    },
    ar: {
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
      sourceNote: 'اضغط على أي محطة للتشغيل',
      loadMore: 'تحميل المزيد',
      live: 'مباشر',
      connecting: 'جارٍ الاتصال…',
      buffering: 'جارٍ التحميل…',
      paused: 'متوقف',
      streamError: 'البث غير متاح',
      noResults: 'لا توجد محطات مطابقة للبحث.',
      noFavs: 'لا توجد محطات عالمية في المفضلة بعد.',
      showing: (n) => `عرض ${n} محطة`,
      loading: 'جارٍ تحميل الإذاعات العالمية…',
      errorLoad: 'تعذر تحميل الإذاعات حالياً. يرجى المحاولة لاحقاً.',
      nowPlayingLabel: 'تفاصيل المحطة',
      savedFavsLabel: 'المحطات المفضلة',
      infoAria: 'معلومات المحطة',
      favAddAria: 'إضافة إلى المفضلة',
      favRemoveAria: 'إزالة من المفضلة',
      saveShort: 'حفظ',
      savedShort: 'محفوظة',
      languageLabel: 'اللغة',
      international: 'دولية',
      hideHero: 'إخفاء',
      showHero: 'إظهار'
    }
  };

  const failedIcons = new Set();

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
    openInfoId: null,
    heroCollapsed: loadHeroCollapsed(),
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
    cover: document.getElementById('coverimg'),
    artist: document.getElementById('artist'),
    songTitle: document.getElementById('song-title'),
    indicator: document.getElementById('indicator'),
    indicatorLabel: document.querySelector('#indicator .indicator-label'),
    prevBtn: document.getElementById('prev-button'),
    playPauseBtn: document.getElementById('play-pause-button'),
    playPauseImg: document.getElementById('play-pause-button-img'),
    nextBtn: document.getElementById('next-button'),
    webBtn: document.getElementById('web-btn'),
    favBtn: document.getElementById('player-fav-btn'),
    favLabel: document.querySelector('#player-fav-btn .player-fav-label'),
    sidebarNow: document.getElementById('world-sidebar-now'),
    sidebarCodec: document.getElementById('world-sidebar-codec'),
    sidebarLoc: document.getElementById('world-sidebar-location'),
    sidebarLang: document.getElementById('world-sidebar-lang'),
    sidebarTags: document.getElementById('world-sidebar-tags'),
    sidebarFavs: document.getElementById('world-sidebar-favs'),
    sidebarFavCount: document.getElementById('world-sidebar-fav-count'),
    sidebarFavList: document.getElementById('world-sidebar-fav-list'),
    hero: document.getElementById('world-hero'),
    heroToggle: document.getElementById('world-hero-toggle'),
    heroToggleLabel: document.querySelector('#world-hero-toggle .sp-hero-toggle-label')
  };

  function loadHeroCollapsed() {
    try {
      return localStorage.getItem(HERO_COLLAPSED_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function saveHeroCollapsed(val) {
    try {
      localStorage.setItem(HERO_COLLAPSED_KEY, val ? '1' : '0');
    } catch (_) {}
  }

  function syncHeroToggle() {
    if (!els.hero || !els.heroToggle) return;
    const collapsed = Boolean(state.heroCollapsed);
    els.hero.classList.toggle('is-collapsed', collapsed);
    els.heroToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    if (els.heroToggleLabel) {
      els.heroToggleLabel.textContent = collapsed ? t('showHero') : t('hideHero');
    }
  }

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
    syncPlayerFav();
    renderSidebarFavorites();
    renderStations();
  }

  function setIndicator(mode, labelText) {
    if (!els.indicator) return;
    els.indicator.classList.remove('is-paused', 'is-buffering', 'is-playing', 'is-error');
    els.indicator.classList.add(mode);
    if (els.indicatorLabel) els.indicatorLabel.textContent = labelText;
    els.indicator.setAttribute('aria-label', `Playback status: ${labelText}`);
    els.indicator.title = labelText;
  }

  function setPlayPauseIcon(isPlaying) {
    if (els.playPauseImg) {
      els.playPauseImg.src = isPlaying ? './image/pause.png' : './image/play.png';
    }
  }

  function formatSpec(station) {
    if (!station) return '';
    const parts = [];
    if (station.bitrate > 0) parts.push(`${station.bitrate}k`);
    else if (station.codec) parts.push(String(station.codec).toUpperCase().slice(0, 6));
    return parts.join('');
  }

  function formatFullSpec(station) {
    if (!station) return '';
    const parts = [];
    if (station.codec) parts.push(String(station.codec).toUpperCase());
    if (station.bitrate > 0) parts.push(`${station.bitrate} kbps`);
    return parts.join(' · ');
  }

  function parseTags(raw, maxCount = 3) {
    return String(raw || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, maxCount);
  }

  function syncPlayerFav() {
    if (!els.favBtn) return;
    if (!state.currentStation) {
      els.favBtn.hidden = true;
      return;
    }
    const saved = isFav(state.currentStation.id);
    els.favBtn.hidden = false;
    els.favBtn.classList.toggle('is-favorite', saved);
    els.favBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    els.favBtn.setAttribute('aria-label', saved ? t('favRemoveAria') : t('favAddAria'));
    els.favBtn.title = saved ? t('favRemoveAria') : t('favAddAria');
    if (els.favLabel) els.favLabel.textContent = saved ? t('savedShort') : t('saveShort');
  }

  function syncPlayerWebBtn() {
    if (!els.webBtn) return;
    const home = state.currentStation ? safeHttpUrl(state.currentStation.homepage) : '';
    if (home) {
      els.webBtn.hidden = false;
      els.webBtn.dataset.href = home;
    } else {
      els.webBtn.hidden = true;
      delete els.webBtn.dataset.href;
    }
  }

  function syncSidebarNow() {
    if (!els.sidebarNow) return;
    const st = state.currentStation;
    if (!st) {
      els.sidebarNow.hidden = true;
      return;
    }
    els.sidebarNow.hidden = false;
    if (els.sidebarCodec) {
      const spec = formatFullSpec(st);
      els.sidebarCodec.textContent = spec;
      els.sidebarCodec.hidden = !spec;
    }
    if (els.sidebarLoc) {
      els.sidebarLoc.textContent = [st.country || st.countryCode, st.state].filter(Boolean).join(' · ') || t('international');
    }
    if (els.sidebarLang) {
      if (st.language) {
        els.sidebarLang.textContent = `${t('languageLabel')}: ${st.language}`;
        els.sidebarLang.hidden = false;
      } else {
        els.sidebarLang.hidden = true;
      }
    }
    if (els.sidebarTags) {
      els.sidebarTags.innerHTML = '';
      parseTags(st.tags, 4).forEach((tg) => {
        const chip = document.createElement('span');
        chip.className = 'world-sidebar-tag';
        chip.textContent = tg;
        els.sidebarTags.appendChild(chip);
      });
      els.sidebarTags.hidden = els.sidebarTags.children.length === 0;
    }
  }

  function renderSidebarFavorites() {
    if (!els.sidebarFavs || !els.sidebarFavList) return;
    const favs = state.favorites.slice(0, 6);
    if (favs.length === 0) {
      els.sidebarFavs.hidden = true;
      return;
    }
    els.sidebarFavs.hidden = false;
    if (els.sidebarFavCount) els.sidebarFavCount.textContent = String(state.favorites.length);
    els.sidebarFavList.innerHTML = '';

    favs.forEach((st) => {
      const row = document.createElement('button');
      row.type = 'button';
      const active = state.currentStation && state.currentStation.id === st.id;
      row.className = 'world-sidebar-fav-item' + (active ? ' is-active' : '');
      row.addEventListener('click', () => playStation(st));

      const iconUrl = safeHttpUrl(st.favicon);
      if (iconUrl && !failedIcons.has(iconUrl)) {
        const img = document.createElement('img');
        img.src = iconUrl;
        img.alt = '';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => {
          failedIcons.add(iconUrl);
          img.replaceWith(makeMiniFallback(st.name));
        };
        row.appendChild(img);
      } else {
        row.appendChild(makeMiniFallback(st.name));
      }

      const txt = document.createElement('span');
      txt.className = 'world-sidebar-fav-name';
      txt.textContent = st.name;
      row.appendChild(txt);

      els.sidebarFavList.appendChild(row);
    });
  }

  function makeMiniFallback(name) {
    const fb = document.createElement('span');
    fb.className = 'world-sidebar-fav-fb';
    fb.textContent = makeInitials(name);
    return fb;
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  function createInfoIcon() {
    const svg = createSvgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    svg.appendChild(createSvgEl('circle', { cx: '12', cy: '12', r: '9' }));
    svg.appendChild(createSvgEl('line', { x1: '12', y1: '11', x2: '12', y2: '16' }));
    svg.appendChild(createSvgEl('circle', { cx: '12', cy: '7.5', r: '0.8', fill: 'currentColor', stroke: 'none' }));
    return svg;
  }

  function createCloseIcon() {
    const svg = createSvgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'aria-hidden': 'true' });
    svg.appendChild(createSvgEl('path', { d: 'M18 6 6 18M6 6l12 12' }));
    return svg;
  }

  function createHeartIcon(filled) {
    const svg = createSvgEl('svg', { viewBox: '0 0 24 24', fill: filled ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': '2.1', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    svg.appendChild(createSvgEl('path', { d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' }));
    return svg;
  }

  function applyLang(lang, fromEvent = false) {
    const normalized = lang === 'ar' || lang === 'fr' ? lang : 'en';
    state.lang = normalized;
    if (!fromEvent) {
      localStorage.setItem(LANG_KEY, normalized);
    }
    const shell = document.querySelector('.sp-shell');
    if (shell) shell.setAttribute('dir', normalized === 'ar' ? 'rtl' : 'ltr');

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
    syncPlayerFav();
    syncSidebarNow();
    syncHeroToggle();
    renderTagChips();
    renderSidebarFavorites();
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

  function getActiveList() {
    return state.favOnly ? state.favorites : state.stations;
  }

  function renderStations() {
    const list = getActiveList();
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
      const isSelected = state.currentStation && state.currentStation.id === st.id;
      const isPlaying = isSelected && !els.audio.paused;
      const infoOpen = state.openInfoId === st.id;
      const saved = isFav(st.id);

      const card = document.createElement('article');
      card.className = 'world-tile' +
        (isSelected ? ' is-selected' : '') +
        (isPlaying ? ' is-playing' : '') +
        (infoOpen ? ' is-info-open' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `${st.name} — ${st.country || t('international')}`);
      card.dataset.stationId = st.id;

      // Full-bleed square artwork stage with frosted floating actions
      const media = document.createElement('div');
      media.className = 'world-tile-media';

      const iconUrl = safeHttpUrl(st.favicon);
      if (iconUrl && !failedIcons.has(iconUrl)) {
        const img = document.createElement('img');
        img.className = 'world-tile-img';
        img.src = iconUrl;
        img.alt = st.name;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.addEventListener('error', () => {
          failedIcons.add(iconUrl);
          const fb = document.createElement('div');
          fb.className = 'world-tile-fallback';
          fb.textContent = makeInitials(st.name);
          img.replaceWith(fb);
        });
        media.appendChild(img);
      } else {
        const fb = document.createElement('div');
        fb.className = 'world-tile-fallback';
        fb.textContent = makeInitials(st.name);
        media.appendChild(fb);
      }

      // Top-left frosted info trigger
      const infoBtn = document.createElement('button');
      infoBtn.type = 'button';
      infoBtn.className = 'world-tile-action world-tile-info-btn' + (infoOpen ? ' is-active' : '');
      infoBtn.setAttribute('aria-label', t('infoAria'));
      infoBtn.setAttribute('aria-expanded', infoOpen ? 'true' : 'false');
      infoBtn.title = t('infoAria');
      infoBtn.appendChild(infoOpen ? createCloseIcon() : createInfoIcon());
      infoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.openInfoId = state.openInfoId === st.id ? null : st.id;
        renderStations();
      });
      media.appendChild(infoBtn);

      // Top-right frosted favorite heart trigger
      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = 'world-tile-action world-tile-fav-btn' + (saved ? ' is-fav' : '');
      favBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      favBtn.setAttribute('aria-label', saved ? t('favRemoveAria') : t('favAddAria'));
      favBtn.title = saved ? t('favRemoveAria') : t('favAddAria');
      favBtn.appendChild(createHeartIcon(saved));
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(st);
      });
      media.appendChild(favBtn);

      // Bottom-left audio quality micro-tag
      const spec = formatSpec(st);
      if (spec) {
        const specBadge = document.createElement('span');
        specBadge.className = 'world-tile-spec';
        specBadge.textContent = spec;
        media.appendChild(specBadge);
      }

      // Bottom-right animated live equalizer when playing
      if (isPlaying) {
        const eq = document.createElement('span');
        eq.className = 'world-tile-eq';
        eq.setAttribute('aria-hidden', 'true');
        eq.appendChild(document.createElement('i'));
        eq.appendChild(document.createElement('i'));
        eq.appendChild(document.createElement('i'));
        media.appendChild(eq);
      }

      // On-artwork frosted info overlay (next-gen reveal)
      if (infoOpen) {
        const overlay = document.createElement('div');
        overlay.className = 'world-tile-info-overlay';
        overlay.addEventListener('click', (e) => {
          e.stopPropagation();
          state.openInfoId = null;
          renderStations();
        });

        const ovLoc = document.createElement('div');
        ovLoc.className = 'world-tile-ov-loc';
        ovLoc.textContent = [st.country || st.countryCode, st.state].filter(Boolean).join(' · ') || t('international');
        overlay.appendChild(ovLoc);

        const fullSpec = formatFullSpec(st);
        if (fullSpec) {
          const ovSpec = document.createElement('div');
          ovSpec.className = 'world-tile-ov-spec';
          ovSpec.textContent = fullSpec;
          overlay.appendChild(ovSpec);
        }

        if (st.language) {
          const ovLang = document.createElement('div');
          ovLang.className = 'world-tile-ov-lang';
          ovLang.textContent = st.language;
          overlay.appendChild(ovLang);
        }

        const ovTags = parseTags(st.tags, 3);
        if (ovTags.length > 0) {
          const ovTagsWrap = document.createElement('div');
          ovTagsWrap.className = 'world-tile-ov-tags';
          ovTags.forEach((tg) => {
            const pill = document.createElement('span');
            pill.textContent = tg;
            ovTagsWrap.appendChild(pill);
          });
          overlay.appendChild(ovTagsWrap);
        }

        media.appendChild(overlay);
      }

      card.appendChild(media);

      // Minimal 2-line caption directly under the artwork
      const meta = document.createElement('div');
      meta.className = 'world-tile-meta';
      const title = document.createElement('h3');
      title.className = 'world-tile-title';
      title.textContent = st.name;
      const sub = document.createElement('p');
      sub.className = 'world-tile-sub';
      sub.textContent = st.country || st.countryCode || t('international');
      meta.appendChild(title);
      meta.appendChild(sub);
      card.appendChild(meta);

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
        setIndicator('is-buffering', t('connecting'));
        els.audio.play().catch(() => {
          setIndicator('is-error', t('streamError'));
          setPlayPauseIcon(false);
        });
      } else {
        els.audio.pause();
      }
      return;
    }

    destroyHls();
    state.currentStation = station;
    state.openInfoId = null;

    if (els.artist) els.artist.textContent = station.name;
    if (els.songTitle) {
      const details = [station.country || station.countryCode, formatFullSpec(station)].filter(Boolean).join(' · ');
      els.songTitle.textContent = details || t('connecting');
      els.songTitle.classList.add('has-live-meta');
    }
    if (els.cover) {
      const logoUrl = safeHttpUrl(station.favicon);
      els.cover.src = logoUrl || './image/defaultplayerimg.webp';
      els.cover.referrerPolicy = 'no-referrer';
      els.cover.onerror = () => { els.cover.src = './image/defaultplayerimg.webp'; };
    }
    setIndicator('is-buffering', t('connecting'));
    setPlayPauseIcon(true);
    syncPlayerFav();
    syncPlayerWebBtn();
    syncSidebarNow();
    renderSidebarFavorites();

    const isHls = Boolean(station.hls || /\.m3u8(\?|$)/i.test(url));
    els.audio.volume = 0.85;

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
          setIndicator('is-error', t('streamError'));
          setPlayPauseIcon(false);
        });
      });
      hls.on(window.Hls.Events.ERROR, (_, data) => {
        if (data && data.fatal) {
          setIndicator('is-error', t('streamError'));
          setPlayPauseIcon(false);
          destroyHls();
        }
      });
    } else {
      els.audio.src = url;
      els.audio.load();
      els.audio.play().catch(() => {
        setIndicator('is-error', t('streamError'));
        setPlayPauseIcon(false);
      });
    }

    renderStations();
  }

  function stepStation(delta) {
    const list = getActiveList();
    if (!list.length) return;
    if (!state.currentStation) {
      playStation(list[0]);
      return;
    }
    const idx = list.findIndex((s) => s.id === state.currentStation.id);
    const nextIdx = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
    playStation(list[nextIdx]);
  }

  // Audio events -> sync exact homepage #music-widget
  els.audio.addEventListener('playing', () => {
    setIndicator('is-playing', t('live'));
    setPlayPauseIcon(true);
    if (state.currentStation && els.songTitle) {
      const details = [state.currentStation.country || state.currentStation.countryCode, formatFullSpec(state.currentStation)].filter(Boolean).join(' · ');
      els.songTitle.textContent = details || t('live');
    }
    renderStations();
  });
  els.audio.addEventListener('waiting', () => {
    if (state.currentStation) setIndicator('is-buffering', t('buffering'));
  });
  els.audio.addEventListener('pause', () => {
    setPlayPauseIcon(false);
    if (state.currentStation) setIndicator('is-paused', t('paused'));
    renderStations();
  });
  els.audio.addEventListener('error', () => {
    if (state.currentStation) {
      setIndicator('is-error', t('streamError'));
      setPlayPauseIcon(false);
    }
  });

  // Player controls
  if (els.playPauseBtn) {
    els.playPauseBtn.addEventListener('click', () => {
      if (!state.currentStation) {
        const list = getActiveList();
        if (list.length) playStation(list[0]);
        return;
      }
      if (els.audio.paused) {
        setIndicator('is-buffering', t('connecting'));
        els.audio.play().catch(() => {
          setIndicator('is-error', t('streamError'));
          setPlayPauseIcon(false);
        });
      } else {
        els.audio.pause();
      }
    });
  }
  if (els.prevBtn) els.prevBtn.addEventListener('click', () => stepStation(-1));
  if (els.nextBtn) els.nextBtn.addEventListener('click', () => stepStation(1));
  if (els.favBtn) {
    els.favBtn.addEventListener('click', () => {
      if (state.currentStation) toggleFav(state.currentStation);
    });
  }
  if (els.webBtn) {
    els.webBtn.addEventListener('click', () => {
      const href = els.webBtn.dataset.href;
      if (href && safeHttpUrl(href)) {
        window.open(href, '_blank', 'noopener,noreferrer');
      }
    });
  }

  // Close open card info overlay on Escape or outside click
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.openInfoId !== null) {
      state.openInfoId = null;
      renderStations();
    }
  });
  document.addEventListener('click', (e) => {
    if (state.openInfoId !== null && !e.target.closest('.world-tile')) {
      state.openInfoId = null;
      renderStations();
    }
  });

  // Filters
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

  if (els.heroToggle) {
    els.heroToggle.addEventListener('click', () => {
      state.heroCollapsed = !state.heroCollapsed;
      saveHeroCollapsed(state.heroCollapsed);
      syncHeroToggle();
    });
  }

  // Init
  applyLang(window.i18n?.lang || state.lang, true);
  syncHeroToggle();
  renderSidebarFavorites();
  loadCountries();
  loadStations(false);
})();
