(function () {
  const LANG_KEY = 'iradio_lang';
  const I18N = {
    en: {
      badge: 'MA · EVENTS',
      crumb: 'CALENDAR',
      navBack: 'iRadio.ma ↗',
      footList: 'List',
      footCal: 'Calendar',
      footLegal: 'Legal & Privacy',
      kicker: 'events.iradio.ma · Live Cultural Calendar',
      title: 'Morocco Events',
      subtitle: 'Track Morocco’s flagship festivals, concerts, film screenings, tech summits, marathons, and latest event announcements—filterable by city and category.',
      statEvents: 'Events',
      statCities: 'Cities',
      tabCalendar: 'Verified Calendar',
      tabNews: 'Event News',
      searchPh: 'Search festivals, concerts, cities...',
      allCities: 'All Cities',
      allCats: 'All',
      viewList: 'List',
      viewCal: 'Calendar',
      details: 'Details →',
      highlight: 'Annual Highlight',
      newsEvent: 'Event News',
      showing: (n) => (n === 1 ? '1 event' : `${n} events`),
      empty: 'No events matched your filters.',
      error: 'Unable to load events right now.',
      updated: (d) => `Updated ${d}`,
      dows: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      cats: {
        All: 'All',
        Music: 'Music',
        Film: 'Film',
        'Tech & Business': 'Tech & Business',
        Sports: 'Sports',
        'Expo & Forum': 'Expo & Forum',
        Culture: 'Culture',
        Festival: 'Festival'
      },
      cities: {
        Morocco: 'Morocco',
        Casablanca: 'Casablanca',
        Rabat: 'Rabat',
        Marrakech: 'Marrakech',
        Tangier: 'Tangier',
        Fes: 'Fes',
        Agadir: 'Agadir',
        Essaouira: 'Essaouira',
        Meknes: 'Meknes',
        Oujda: 'Oujda',
        Tetouan: 'Tetouan',
        Chefchaouen: 'Chefchaouen',
        Dakhla: 'Dakhla',
        Laayoune: 'Laayoune',
        Ouarzazate: 'Ouarzazate',
        Ifrane: 'Ifrane',
        Kenitra: 'Kenitra',
        'El Jadida': 'El Jadida'
      }
    },
    fr: {
      badge: 'MA · ÉVÉNEMENTS',
      crumb: 'CALENDRIER',
      navBack: 'iRadio.ma ↗',
      footList: 'Liste',
      footCal: 'Calendrier',
      footLegal: 'Légal & Confidentialité',
      kicker: 'events.iradio.ma · Calendrier Culturel',
      title: 'Événements au Maroc',
      subtitle: 'Suivez les festivals, concerts, salons, marathons et annonces culturelles partout au Maroc. Filtrez par ville et catégorie.',
      statEvents: 'Événements',
      statCities: 'Villes',
      tabCalendar: 'Calendrier vérifié',
      tabNews: 'Actus événements',
      searchPh: 'Rechercher festivals, concerts, villes...',
      allCities: 'Toutes les villes',
      allCats: 'Tout',
      viewList: 'Liste',
      viewCal: 'Calendrier',
      details: 'Détails →',
      highlight: 'Rendez-vous annuel',
      newsEvent: 'Actu événement',
      showing: (n) => (n <= 1 ? `${n} événement` : `${n} événements`),
      empty: 'Aucun événement ne correspond à vos filtres.',
      error: 'Impossible de charger les événements.',
      updated: (d) => `Mis à jour ${d}`,
      dows: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
      cats: {
        All: 'Tout',
        Music: 'Musique',
        Film: 'Cinéma',
        'Tech & Business': 'Tech & Business',
        Sports: 'Sports',
        'Expo & Forum': 'Salons & Forums',
        Culture: 'Culture',
        Festival: 'Festival'
      },
      cities: {
        Morocco: 'Maroc',
        Casablanca: 'Casablanca',
        Rabat: 'Rabat',
        Marrakech: 'Marrakech',
        Tangier: 'Tanger',
        Fes: 'Fès',
        Agadir: 'Agadir',
        Essaouira: 'Essaouira',
        Meknes: 'Meknès',
        Oujda: 'Oujda',
        Tetouan: 'Tétouan',
        Chefchaouen: 'Chefchaouen',
        Dakhla: 'Dakhla',
        Laayoune: 'Laâyoune',
        Ouarzazate: 'Ouarzazate',
        Ifrane: 'Ifrane',
        Kenitra: 'Kénitra',
        'El Jadida': 'El Jadida'
      }
    },
    ar: {
      badge: 'المغرب · فعاليات',
      crumb: 'التقويم',
      navBack: 'iRadio.ma ↗',
      footList: 'القائمة',
      footCal: 'التقويم',
      footLegal: 'قانوني والخصوصية',
      kicker: 'events.iradio.ma · أجندة الفعاليات',
      title: 'فعاليات المغرب',
      subtitle: 'تابع أبرز المهرجانات والحفلات والمعارض والملتقيات والأخبار الثقافية في مختلف المدن المغربية.',
      statEvents: 'فعالية',
      statCities: 'مدينة',
      tabCalendar: 'التقويم المعتمد',
      tabNews: 'أخبار الفعاليات',
      searchPh: 'ابحث عن مهرجان أو حفل أو مدينة...',
      allCities: 'جميع المدن',
      allCats: 'الكل',
      viewList: 'قائمة',
      viewCal: 'تقويم',
      details: 'التفاصيل ←',
      highlight: 'حدث سنوي بارز',
      newsEvent: 'خبر فعالية',
      showing: (n) => `${n} فعالية`,
      empty: 'لا توجد فعاليات مطابقة للبحث.',
      error: 'تعذر تحميل الفعاليات حالياً.',
      updated: (d) => `آخر تحديث: ${d}`,
      dows: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
      cats: {
        All: 'الكل',
        Music: 'موسيقى',
        Film: 'سينما',
        'Tech & Business': 'تكنولوجيا وأعمال',
        Sports: 'رياضة',
        'Expo & Forum': 'معارض ومنتديات',
        Culture: 'ثقافة',
        Festival: 'مهرجان'
      },
      cities: {
        Morocco: 'المغرب',
        Casablanca: 'الدار البيضاء',
        Rabat: 'الرباط',
        Marrakech: 'مراكش',
        Tangier: 'طنجة',
        Fes: 'فاس',
        Agadir: 'أكادير',
        Essaouira: 'الصويرة',
        Meknes: 'مكناس',
        Oujda: 'وجدة',
        Tetouan: 'تطوان',
        Chefchaouen: 'شفشاون',
        Dakhla: 'الداخلة',
        Laayoune: 'العيون',
        Ouarzazate: 'ورزازات',
        Ifrane: 'إفران',
        Kenitra: 'القنيطرة',
        'El Jadida': 'الجديدة'
      }
    }
  };

  const now = new Date();
  let state = {
    lang: getStoredLang(),
    originTab: 'calendar',
    city: 'all',
    category: 'All',
    query: '',
    view: new URLSearchParams(window.location.search).get('view') === 'calendar' ? 'calendar' : 'list',
    calYear: now.getUTCFullYear(),
    calMonth: now.getUTCMonth(),
    items: [],
    cities: [],
    categories: [],
    updatedAt: ''
  };

  const els = {
    search: document.getElementById('ev-search'),
    city: document.getElementById('ev-city'),
    categories: document.getElementById('ev-categories'),
    tabCalendar: document.getElementById('ev-tab-calendar'),
    tabNews: document.getElementById('ev-tab-news'),
    viewToggle: document.getElementById('ev-view-toggle'),
    viewList: document.getElementById('ev-view-list'),
    viewCal: document.getElementById('ev-view-calendar'),
    calWrap: document.getElementById('ev-calendar-wrap'),
    calTitle: document.getElementById('ev-cal-title'),
    calGrid: document.getElementById('ev-cal-grid'),
    calPrev: document.getElementById('ev-cal-prev'),
    calNext: document.getElementById('ev-cal-next'),
    grid: document.getElementById('ev-grid'),
    resultText: document.getElementById('ev-result-text'),
    updatedText: document.getElementById('ev-updated-text'),
    statCount: document.getElementById('ev-stat-count'),
    statCities: document.getElementById('ev-stat-cities')
  };

  function getStoredLang() {
    const saved = (localStorage.getItem(LANG_KEY) || '').toLowerCase().slice(0, 2);
    if (saved === 'ar' || saved === 'fr' || saved === 'en') return saved;
    return 'ar';
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.ar[key] || key;
  }

  function catLabel(cat) {
    const map = (I18N[state.lang] && I18N[state.lang].cats) || I18N.en.cats;
    return map[cat] || cat;
  }

  function cityLabel(city) {
    const map = (I18N[state.lang] && I18N[state.lang].cities) || I18N.en.cities;
    return map[city] || city;
  }

  function localizedEvent(ev) {
    const tr = ev.i18n && ev.i18n[state.lang];
    return {
      title: (tr && tr.title) || ev.title,
      summary: (tr && tr.summary) || ev.summary,
      venue: (tr && tr.venue) || ev.venue
    };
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

  function getLocale() {
    return state.lang === 'ar' ? 'ar-MA' : state.lang === 'fr' ? 'fr-FR' : 'en-US';
  }

  function parseIsoParts(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || ''));
    if (!m) return null;
    return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) };
  }

  function getMonthShort(dateStr) {
    const p = parseIsoParts(dateStr);
    if (!p) return '—';
    const d = new Date(Date.UTC(p.year, p.month, p.day));
    return d.toLocaleDateString(getLocale(), { month: 'short', timeZone: 'UTC' });
  }

  function getDayNum(dateStr) {
    const p = parseIsoParts(dateStr);
    return p ? String(p.day) : '—';
  }

  function formatDateRange(startDate, endDate) {
    if (!startDate || !endDate || endDate <= startDate) return '';
    const sp = parseIsoParts(startDate);
    const ep = parseIsoParts(endDate);
    if (!sp || !ep) return '';
    const s = new Date(Date.UTC(sp.year, sp.month, sp.day));
    const e = new Date(Date.UTC(ep.year, ep.month, ep.day));
    const fmt = (d) => d.toLocaleDateString(getLocale(), { month: 'short', day: 'numeric', timeZone: 'UTC' });
    return `${fmt(s)} – ${fmt(e)}`;
  }

  function getTabItems() {
    return state.items.filter((ev) => (ev.origin === 'news' ? 'news' : 'calendar') === state.originTab);
  }

  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    return getTabItems().filter((ev) => {
      if (state.city !== 'all' && ev.city !== state.city) return false;
      if (state.category !== 'All' && ev.category !== state.category) return false;
      if (q) {
        const loc = localizedEvent(ev);
        const hay = `${ev.title} ${loc.title} ${ev.summary} ${loc.summary} ${ev.city} ${cityLabel(ev.city)} ${ev.venue || ''} ${loc.venue || ''} ${ev.category} ${catLabel(ev.category)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateTabCounts() {
    const calCount = state.items.filter((e) => e.origin !== 'news').length;
    const newsCount = state.items.filter((e) => e.origin === 'news').length;
    if (els.tabCalendar) {
      els.tabCalendar.textContent = `${t('tabCalendar')} (${calCount})`;
      els.tabCalendar.classList.toggle('is-active', state.originTab === 'calendar');
      els.tabCalendar.setAttribute('aria-selected', state.originTab === 'calendar' ? 'true' : 'false');
    }
    if (els.tabNews) {
      els.tabNews.textContent = `${t('tabNews')} (${newsCount})`;
      els.tabNews.classList.toggle('is-active', state.originTab === 'news');
      els.tabNews.setAttribute('aria-selected', state.originTab === 'news' ? 'true' : 'false');
    }
  }

  function applyLang(lang) {
    state.lang = lang;
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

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
    renderCityOptions();
    updateTabCounts();
    if (state.updatedAt) {
      const d = new Date(state.updatedAt);
      if (!Number.isNaN(d.getTime())) {
        els.updatedText.textContent = t('updated')(d.toLocaleDateString(getLocale()));
      }
    }
    renderCategories();
    renderAll();
    window.dispatchEvent(new CustomEvent('iradio:langchange', { detail: { lang } }));
  }

  function renderCityOptions() {
    const prev = state.city;
    const tabItems = getTabItems();
    const cities = [...new Set(tabItems.map((e) => e.city).filter(Boolean))].sort();
    const first = document.createElement('option');
    first.value = 'all';
    first.textContent = t('allCities');
    els.city.innerHTML = '';
    els.city.appendChild(first);
    cities.forEach((city) => {
      const opt = document.createElement('option');
      opt.value = city;
      opt.textContent = cityLabel(city);
      els.city.appendChild(opt);
    });
    if (prev && (prev === 'all' || cities.includes(prev))) {
      els.city.value = prev;
    } else {
      state.city = 'all';
      els.city.value = 'all';
    }
  }

  function renderCategories() {
    const tabItems = getTabItems();
    const cats = [...new Set(tabItems.map((e) => e.category).filter(Boolean))].sort();
    if (state.category !== 'All' && !cats.includes(state.category)) {
      state.category = 'All';
    }
    const list = ['All', ...cats];
    els.categories.innerHTML = '';
    list.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'et-chip' + (state.category === cat ? ' is-active' : '');
      btn.textContent = cat === 'All' ? t('allCats') : catLabel(cat);
      btn.addEventListener('click', () => {
        state.category = cat;
        renderCategories();
        renderAll();
      });
      els.categories.appendChild(btn);
    });
  }

  function renderCalendar(filtered) {
    const year = state.calYear;
    const month = state.calMonth;
    const firstDay = new Date(Date.UTC(year, month, 1));
    const startOffset = firstDay.getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const todayStr = new Date().toISOString().slice(0, 10);

    els.calTitle.textContent = firstDay.toLocaleDateString(getLocale(), { month: 'long', year: 'numeric', timeZone: 'UTC' });
    els.calGrid.innerHTML = '';

    const dows = t('dows');
    dows.forEach((dw) => {
      const el = document.createElement('div');
      el.className = 'event-cal-dow';
      el.textContent = dw;
      els.calGrid.appendChild(el);
    });

    const monthStartStr = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const monthEndStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;

    const mapByDate = new Map();
    filtered
      .filter((ev) => ev.origin !== 'news')
      .forEach((ev) => {
        const start = String(ev.startDate || '').slice(0, 10);
        const end = String(ev.endDate || start).slice(0, 10);
        if (!start) return;
        const clampedStart = start < monthStartStr ? monthStartStr : start;
        const clampedEnd = end > monthEndStr ? monthEndStr : end;
        if (clampedEnd < monthStartStr || clampedStart > monthEndStr) return;

        const sp = parseIsoParts(clampedStart);
        const ep = parseIsoParts(clampedEnd);
        if (!sp || !ep) return;
        for (let d = sp.day; d <= ep.day; d++) {
          const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          if (!mapByDate.has(key)) mapByDate.set(key, []);
          mapByDate.get(key).push(ev);
        }
      });

    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    for (let i = 0; i < totalCells; i++) {
      const dayNum = i - startOffset + 1;
      const cell = document.createElement('div');
      cell.className = 'event-cal-cell';

      if (dayNum < 1 || dayNum > daysInMonth) {
        cell.classList.add('is-outside');
        els.calGrid.appendChild(cell);
        continue;
      }

      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      if (dateStr === todayStr) cell.classList.add('is-today');

      const numEl = document.createElement('span');
      numEl.className = 'event-cal-daynum';
      numEl.textContent = String(dayNum);
      cell.appendChild(numEl);

      const dayEvents = mapByDate.get(dateStr) || [];
      dayEvents.slice(0, 3).forEach((ev) => {
        const loc = localizedEvent(ev);
        const href = safeHttpUrl(ev.url);
        const link = document.createElement('a');
        link.className = 'event-cal-item';
        link.href = href || '#';
        if (href) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        link.title = `${loc.title} (${cityLabel(ev.city)})`;
        link.textContent = loc.title;
        cell.appendChild(link);
      });

      els.calGrid.appendChild(cell);
    }
  }

  function renderList(filtered) {
    els.grid.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'et-state';
      empty.textContent = t('empty');
      els.grid.appendChild(empty);
      return;
    }

    filtered.forEach((ev) => {
      const loc = localizedEvent(ev);
      const href = safeHttpUrl(ev.url);
      const card = document.createElement('article');
      card.className = 'et-card event-card';
      const cardDir = ev.origin === 'calendar' ? (state.lang === 'ar' ? 'rtl' : 'ltr') : (ev.lang === 'ar' ? 'rtl' : 'ltr');
      card.setAttribute('dir', cardDir);

      const top = document.createElement('div');
      top.className = 'event-card-top';

      const dateBox = document.createElement('div');
      dateBox.className = 'event-date-box';
      const mon = document.createElement('span');
      mon.className = 'event-date-month';
      mon.textContent = getMonthShort(ev.startDate);
      const day = document.createElement('span');
      day.className = 'event-date-day';
      day.textContent = getDayNum(ev.startDate);
      dateBox.appendChild(mon);
      dateBox.appendChild(day);

      const metaWrap = document.createElement('div');
      metaWrap.className = 'et-card-meta-wrap';

      const title = document.createElement('h3');
      title.className = 'et-card-title';
      if (href) {
        const a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = loc.title;
        title.appendChild(a);
      } else {
        title.textContent = loc.title;
      }

      const badges = document.createElement('div');
      badges.className = 'et-card-tags';

      const cityTag = document.createElement('span');
      cityTag.className = 'et-meta-tag et-meta-tag-accent';
      cityTag.textContent = cityLabel(ev.city || 'Morocco');
      badges.appendChild(cityTag);

      const catTag = document.createElement('span');
      catTag.className = 'et-meta-tag';
      catTag.textContent = catLabel(ev.category || 'Festival');
      badges.appendChild(catTag);

      const range = ev.origin === 'calendar' ? formatDateRange(ev.startDate, ev.endDate) : '';
      if (range) {
        const rangeTag = document.createElement('span');
        rangeTag.className = 'et-meta-tag';
        rangeTag.textContent = range;
        badges.appendChild(rangeTag);
      }

      if (ev.isFeatured) {
        const feat = document.createElement('span');
        feat.className = 'et-meta-tag et-meta-tag-highlight';
        feat.textContent = `★ ${t('highlight')}`;
        badges.appendChild(feat);
      }

      metaWrap.appendChild(title);
      metaWrap.appendChild(badges);
      top.appendChild(dateBox);
      top.appendChild(metaWrap);
      card.appendChild(top);

      if (loc.summary) {
        const p = document.createElement('p');
        p.className = 'et-card-excerpt';
        p.textContent = loc.summary;
        card.appendChild(p);
      }

      const footer = document.createElement('div');
      footer.className = 'et-card-footer';
      const venue = document.createElement('span');
      venue.className = 'et-card-venue';
      venue.textContent = loc.venue || ev.source || (ev.isFeatured ? t('highlight') : t('newsEvent'));
      footer.appendChild(venue);

      if (href) {
        const link = document.createElement('a');
        link.className = 'et-read-link';
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = t('details');
        footer.appendChild(link);
      }
      card.appendChild(footer);
      els.grid.appendChild(card);
    });
  }

  function renderAll() {
    const filtered = getFiltered();
    const isCalTab = state.originTab === 'calendar';
    els.resultText.textContent = t('showing')(filtered.length);
    if (els.viewToggle) els.viewToggle.hidden = !isCalTab;
    els.calWrap.hidden = !(isCalTab && state.view === 'calendar');
    els.viewList.classList.toggle('is-active', state.view === 'list');
    els.viewCal.classList.toggle('is-active', state.view === 'calendar');
    if (isCalTab && state.view === 'calendar') {
      renderCalendar(filtered);
    }
    renderList(filtered);
  }

  async function loadEvents() {
    els.grid.innerHTML = `<div class="et-state">Loading…</div>`;
    let payload = null;
    try {
      const res = await fetch('/api/events');
      if (res.ok) payload = await res.json();
    } catch (_) {}

    if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
      try {
        const res = await fetch('./data/events.json');
        if (res.ok) payload = await res.json();
      } catch (_) {}
    }

    if (!payload || !Array.isArray(payload.items)) {
      els.grid.innerHTML = `<div class="et-state">${t('error')}</div>`;
      return;
    }

    state.items = payload.items;
    state.cities = [...new Set(payload.items.map((e) => e.city).filter(Boolean))].sort();
    state.categories = [...new Set(payload.items.map((e) => e.category).filter(Boolean))].sort();
    state.updatedAt = payload.updatedAt || '';

    els.statCount.textContent = String(state.items.length);
    els.statCities.textContent = String(state.cities.length);
    if (state.updatedAt) {
      const d = new Date(state.updatedAt);
      if (!Number.isNaN(d.getTime())) {
        els.updatedText.textContent = t('updated')(d.toLocaleDateString(getLocale()));
      }
    }
    updateTabCounts();
    renderCityOptions();
    renderCategories();
    renderAll();
  }

  if (els.tabCalendar) {
    els.tabCalendar.addEventListener('click', () => {
      state.originTab = 'calendar';
      updateTabCounts();
      renderCityOptions();
      renderCategories();
      renderAll();
    });
  }
  if (els.tabNews) {
    els.tabNews.addEventListener('click', () => {
      state.originTab = 'news';
      updateTabCounts();
      renderCityOptions();
      renderCategories();
      renderAll();
    });
  }
  els.search.addEventListener('input', () => { state.query = els.search.value; renderAll(); });
  els.city.addEventListener('change', () => { state.city = els.city.value; renderAll(); });
  els.viewList.addEventListener('click', () => {
    state.view = 'list';
    renderAll();
    window.dispatchEvent(new CustomEvent('events:viewchange', { detail: { view: 'list' } }));
  });
  els.viewCal.addEventListener('click', () => {
    state.originTab = 'calendar';
    state.view = 'calendar';
    updateTabCounts();
    renderCityOptions();
    renderCategories();
    renderAll();
    window.dispatchEvent(new CustomEvent('events:viewchange', { detail: { view: 'calendar' } }));
  });
  els.calPrev.addEventListener('click', () => {
    state.calMonth -= 1;
    if (state.calMonth < 0) { state.calMonth = 11; state.calYear -= 1; }
    renderAll();
  });
  els.calNext.addEventListener('click', () => {
    state.calMonth += 1;
    if (state.calMonth > 11) { state.calMonth = 0; state.calYear += 1; }
    renderAll();
  });
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.setLang));
  });

  applyLang(state.lang);
  loadEvents();
})();
