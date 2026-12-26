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
      dows: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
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
      dows: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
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
      dows: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت']
    }
  };

  const now = new Date();
  let state = {
    lang: getStoredLang(),
    city: 'all',
    category: 'All',
    query: '',
    view: new URLSearchParams(window.location.search).get('view') === 'calendar' ? 'calendar' : 'list',
    calYear: now.getFullYear(),
    calMonth: now.getMonth(),
    items: [],
    cities: [],
    categories: [],
    updatedAt: ''
  };

  const els = {
    search: document.getElementById('ev-search'),
    city: document.getElementById('ev-city'),
    categories: document.getElementById('ev-categories'),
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

  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    return state.items.filter((ev) => {
      if (state.city !== 'all' && ev.city !== state.city) return false;
      if (state.category !== 'All' && ev.category !== state.category) return false;
      if (q) {
        const hay = `${ev.title} ${ev.summary} ${ev.city} ${ev.venue || ''} ${ev.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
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
    if (els.city && els.city.options.length > 0) {
      els.city.options[0].textContent = t('allCities');
    }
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
    const first = document.createElement('option');
    first.value = 'all';
    first.textContent = t('allCities');
    els.city.innerHTML = '';
    els.city.appendChild(first);
    state.cities.forEach((city) => {
      const opt = document.createElement('option');
      opt.value = city;
      opt.textContent = city;
      els.city.appendChild(opt);
    });
  }

  function renderCategories() {
    const list = ['All', ...state.categories];
    els.categories.innerHTML = '';
    list.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'et-chip' + (state.category === cat ? ' is-active' : '');
      btn.textContent = cat === 'All' ? t('allCats') : cat;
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
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayStr = new Date().toISOString().slice(0, 10);

    els.calTitle.textContent = firstDay.toLocaleDateString(getLocale(), { month: 'long', year: 'numeric' });
    els.calGrid.innerHTML = '';

    const dows = t('dows');
    dows.forEach((dw) => {
      const el = document.createElement('div');
      el.className = 'event-cal-dow';
      el.textContent = dw;
      els.calGrid.appendChild(el);
    });

    const mapByDate = new Map();
    filtered.forEach((ev) => {
      const key = String(ev.startDate || '').slice(0, 10);
      if (!key) return;
      if (!mapByDate.has(key)) mapByDate.set(key, []);
      mapByDate.get(key).push(ev);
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
        const href = safeHttpUrl(ev.url);
        const link = document.createElement('a');
        link.className = 'event-cal-item';
        link.href = href || '#';
        if (href) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        link.title = `${ev.title} (${ev.city})`;
        link.textContent = ev.title;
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
      const href = safeHttpUrl(ev.url);
      const card = document.createElement('article');
      card.className = 'et-card event-card';
      if (ev.lang === 'ar') card.setAttribute('dir', 'rtl');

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
        a.textContent = ev.title;
        title.appendChild(a);
      } else {
        title.textContent = ev.title;
      }

      const badges = document.createElement('div');
      badges.className = 'et-card-tags';

      const cityTag = document.createElement('span');
      cityTag.className = 'et-meta-tag et-meta-tag-accent';
      cityTag.textContent = ev.city || 'Morocco';
      badges.appendChild(cityTag);

      const catTag = document.createElement('span');
      catTag.className = 'et-meta-tag';
      catTag.textContent = ev.category || 'Event';
      badges.appendChild(catTag);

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

      if (ev.summary) {
        const p = document.createElement('p');
        p.className = 'et-card-excerpt';
        p.textContent = ev.summary;
        card.appendChild(p);
      }

      const footer = document.createElement('div');
      footer.className = 'et-card-footer';
      const venue = document.createElement('span');
      venue.className = 'et-card-venue';
      venue.textContent = ev.venue || ev.source || (ev.isFeatured ? t('highlight') : t('newsEvent'));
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
    els.resultText.textContent = t('showing')(filtered.length);
    els.calWrap.hidden = state.view !== 'calendar';
    els.viewList.classList.toggle('is-active', state.view === 'list');
    els.viewCal.classList.toggle('is-active', state.view === 'calendar');
    if (state.view === 'calendar') {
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
    renderCityOptions();
    renderCategories();
    renderAll();
  }

  els.search.addEventListener('input', () => { state.query = els.search.value; renderAll(); });
  els.city.addEventListener('change', () => { state.city = els.city.value; renderAll(); });
  els.viewList.addEventListener('click', () => {
    state.view = 'list';
    renderAll();
    window.dispatchEvent(new CustomEvent('events:viewchange', { detail: { view: 'list' } }));
  });
  els.viewCal.addEventListener('click', () => {
    state.view = 'calendar';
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
