(function () {
  const LANG_KEY = 'iradio_lang';
  const CATEGORIES = ['All', 'Politics', 'Economy', 'Sports', 'Culture', 'Society', 'Morocco'];
  const ARCHIVE_STEP = 12;

  const I18N = {
    ar: {
      navBack: 'استمع الآن ←',
      toplineFeed: 'تغطية إخبارية تلقائية',
      editionLabel: (count) => `الأرشيف المباشر · ${count} خبر`,
      title: 'أخبار المغرب',
      subtitle: 'أحدث الأخبار المغربية مجمعة تلقائياً من مصادر عربية وفرنسية وإنجليزية موثوقة بروابط مباشرة وتغطية متواصلة.',
      searchPh: 'ابحث في العناوين، المواضيع، والمدن...',
      allLangs: 'جميع اللغات',
      allSources: 'جميع المصادر',
      allSourcesCount: (n) => `جميع المصادر (${n})`,
      featuredLabel: 'الخبر الرئيسي',
      featuredNo: '№ 01',
      readFull: 'اقرأ المقال الكامل ←',
      readShort: 'اقرأ المقال ←',
      statArticles: 'مقال نشط',
      statSources: 'مصدر إخباري',
      wireTitle: 'آخر المستجدات',
      wireTag: 'الأحدث',
      archiveTitle: 'المزيد من الأخبار',
      archiveMeta: (shown, total) => `عرض ${shown} من أصل ${total} خبر إضافي`,
      loadMore: 'عرض المزيد من الأخبار',
      updated: (d) => `آخر تحديث: ${d}`,
      footerStatus: (d, n) => (d ? `آخر تحديث: ${d} · ${n} خبر متوفر` : `${n} خبر متوفر`),
      loading: 'جارٍ تحميل الأخبار…',
      empty: 'لا توجد أخبار مطابقة لهذه الفلاتر.',
      error: 'تعذر تحميل الأخبار حالياً.',
      footRadio: 'إذاعات',
      footWorld: 'العالم',
      footEvents: 'فعاليات',
      footSubmit: 'إضافة قناة',
      footLegal: 'قانوني',
      cats: {
        All: 'الكل',
        Politics: 'سياسة',
        Economy: 'اقتصاد',
        Sports: 'رياضة',
        Culture: 'ثقافة',
        Society: 'مجتمع',
        Morocco: 'المغرب'
      }
    },
    fr: {
      navBack: 'Écouter →',
      toplineFeed: 'Flux RSS automatisé',
      editionLabel: (count) => `Édition Maroc · ${count} articles`,
      title: 'Actualités du Maroc',
      subtitle: 'Les dernières dépêches marocaines agrégées automatiquement en arabe, français et anglais avec liens directs vers les sources.',
      searchPh: 'Rechercher un titre, sujet ou ville...',
      allLangs: 'Toutes les langues',
      allSources: 'Toutes les sources',
      allSourcesCount: (n) => `Toutes les sources (${n})`,
      featuredLabel: 'À la une',
      featuredNo: 'N° 01',
      readFull: 'Lire l’article complet →',
      readShort: 'Lire →',
      statArticles: 'Articles actifs',
      statSources: 'Sources',
      wireTitle: 'Fil continu',
      wireTag: 'RÉCENT',
      archiveTitle: 'Autres dépêches',
      archiveMeta: (shown, total) => `${shown} sur ${total} articles supplémentaires`,
      loadMore: 'Afficher plus d’articles',
      updated: (d) => `Mis à jour : ${d}`,
      footerStatus: (d, n) => (d ? `Mis à jour : ${d} · ${n} articles disponibles` : `${n} articles disponibles`),
      loading: 'Chargement des actualités…',
      empty: 'Aucun article ne correspond à ces filtres.',
      error: 'Impossible de charger les actualités.',
      footRadio: 'Radio',
      footWorld: 'Monde',
      footEvents: 'Événements',
      footSubmit: 'Proposer',
      footLegal: 'Légal',
      cats: {
        All: 'Tout',
        Politics: 'Politique',
        Economy: 'Économie',
        Sports: 'Sports',
        Culture: 'Culture',
        Society: 'Société',
        Morocco: 'Maroc'
      }
    },
    en: {
      navBack: 'Listen Live →',
      toplineFeed: 'Automated RSS Feed',
      editionLabel: (count) => `Morocco Edition · ${count} stories`,
      title: 'Moroccan News',
      subtitle: 'Fresh headlines automatically aggregated from trusted Moroccan Arabic, French, and English outlets with direct links to original reporting.',
      searchPh: 'Search headlines, topics, or cities...',
      allLangs: 'All Languages',
      allSources: 'All Sources',
      allSourcesCount: (n) => `All Sources (${n})`,
      featuredLabel: 'Featured Dispatch',
      featuredNo: 'No. 01',
      readFull: 'Read full article →',
      readShort: 'Read →',
      statArticles: 'Active articles',
      statSources: 'News sources',
      wireTitle: 'Latest Dispatches',
      wireTag: 'LATEST',
      archiveTitle: 'More Stories',
      archiveMeta: (shown, total) => `Showing ${shown} of ${total} additional stories`,
      loadMore: 'Load more stories',
      updated: (d) => `Updated ${d}`,
      footerStatus: (d, n) => (d ? `Updated ${d} · ${n} stories indexed` : `${n} stories indexed`),
      loading: 'Loading Moroccan news…',
      empty: 'No news articles match these filters.',
      error: 'Unable to load news right now.',
      footRadio: 'Radio',
      footWorld: 'World',
      footEvents: 'Events',
      footSubmit: 'Submit Channel',
      footLegal: 'Legal',
      cats: {
        All: 'All',
        Politics: 'Politics',
        Economy: 'Economy',
        Sports: 'Sports',
        Culture: 'Culture',
        Society: 'Society',
        Morocco: 'Morocco'
      }
    }
  };

  let state = {
    lang: getStoredLang(),
    articleLang: 'all',
    source: 'all',
    category: 'All',
    query: '',
    items: [],
    sources: [],
    updatedAt: '',
    archiveLimit: ARCHIVE_STEP
  };

  const els = {
    spread: document.getElementById('news-spread'),
    archiveSection: document.getElementById('news-archive-section'),
    archiveGrid: document.getElementById('news-archive-grid'),
    archiveMeta: document.getElementById('news-archive-meta'),
    archiveActions: document.getElementById('news-archive-actions'),
    loadMoreBtn: document.getElementById('news-load-more'),
    search: document.getElementById('news-search'),
    langFilter: document.getElementById('news-lang-filter'),
    sourceFilter: document.getElementById('news-source-filter'),
    categories: document.getElementById('news-categories'),
    toplineEdition: document.getElementById('news-topline-edition'),
    toplineUpdated: document.getElementById('news-topline-updated'),
    footerStatus: document.getElementById('news-footer-status')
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

  function safeHttpUrl(url) {
    if (!url || typeof url !== 'string') return '';
    try {
      const u = new URL(url);
      return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '';
    } catch (_) {
      return '';
    }
  }

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    try {
      return d.toLocaleDateString(state.lang === 'ar' ? 'ar-MA' : state.lang === 'fr' ? 'fr-FR' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_) {
      return d.toISOString().slice(0, 10);
    }
  }

  function formatTimeOnly(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    try {
      return d.toLocaleTimeString(state.lang === 'ar' ? 'ar-MA' : state.lang === 'fr' ? 'fr-FR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_) {
      return d.toISOString().slice(11, 16);
    }
  }

  function createMediaFallback(source, category) {
    const box = document.createElement('div');
    box.className = 'nb-media-fallback';
    const title = document.createElement('span');
    title.textContent = source || 'iRadio.ma';
    const sub = document.createElement('small');
    sub.textContent = catLabel(category || 'Morocco');
    box.appendChild(title);
    box.appendChild(sub);
    return box;
  }

  function getFilteredItems() {
    const q = state.query.trim().toLowerCase();
    return state.items.filter((item) => {
      if (!safeHttpUrl(item.url)) return false;
      if (state.articleLang !== 'all' && item.lang !== state.articleLang) return false;
      if (state.source !== 'all' && item.source !== state.source) return false;
      if (state.category !== 'All' && item.category !== state.category) return false;
      if (q) {
        const hay = `${item.title || ''} ${item.summary || ''} ${item.source || ''} ${item.city || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateStatusChrome(filteredCount) {
    const updatedLabel = formatDate(state.updatedAt);
    const total = state.items.length || filteredCount;
    if (els.toplineEdition) {
      els.toplineEdition.textContent = t('editionLabel')(filteredCount || total);
    }
    if (els.toplineUpdated) {
      els.toplineUpdated.textContent = updatedLabel ? t('updated')(updatedLabel) : t('toplineFeed');
    }
    if (els.footerStatus) {
      els.footerStatus.textContent = t('footerStatus')(updatedLabel, filteredCount);
    }
  }

  function renderCategories() {
    els.categories.innerHTML = '';
    CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nb-cat-btn' + (state.category === cat ? ' is-active' : '');
      btn.textContent = catLabel(cat);
      btn.setAttribute('aria-pressed', state.category === cat ? 'true' : 'false');
      btn.addEventListener('click', () => {
        state.category = cat;
        state.archiveLimit = ARCHIVE_STEP;
        renderCategories();
        renderNews();
      });
      els.categories.appendChild(btn);
    });
  }

  function renderSourceFilter() {
    const prev = state.source;
    els.sourceFilter.innerHTML = '';
    const first = document.createElement('option');
    first.value = 'all';
    first.textContent = state.sources.length ? t('allSourcesCount')(state.sources.length) : t('allSources');
    els.sourceFilter.appendChild(first);
    state.sources.forEach((src) => {
      const opt = document.createElement('option');
      opt.value = src;
      opt.textContent = src;
      els.sourceFilter.appendChild(opt);
    });
    if (prev && (prev === 'all' || state.sources.includes(prev))) {
      els.sourceFilter.value = prev;
    }
  }

  function buildStoryCard(item) {
    const safeUrl = safeHttpUrl(item.url);
    const card = document.createElement('article');
    card.className = 'nb-story-card';
    card.setAttribute('dir', item.lang === 'ar' ? 'rtl' : 'ltr');

    const top = document.createElement('div');

    const meta = document.createElement('div');
    meta.className = 'nb-story-meta';
    meta.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    const srcEl = document.createElement('span');
    srcEl.className = 'nb-meta-source';
    srcEl.textContent = item.source || 'News';
    const dateEl = document.createElement('span');
    dateEl.className = 'nb-time-num';
    dateEl.textContent = formatDate(item.publishedAt);
    meta.appendChild(srcEl);
    meta.appendChild(dateEl);
    top.appendChild(meta);

    const h3 = document.createElement('h3');
    h3.className = 'nb-story-title';
    const titleLink = document.createElement('a');
    titleLink.href = safeUrl;
    titleLink.target = '_blank';
    titleLink.rel = 'noopener noreferrer';
    titleLink.textContent = item.title || '';
    h3.appendChild(titleLink);
    top.appendChild(h3);

    if (item.summary) {
      const p = document.createElement('p');
      p.className = 'nb-story-desc';
      p.textContent = item.summary;
      top.appendChild(p);
    }

    card.appendChild(top);

    const foot = document.createElement('div');
    foot.className = 'nb-story-foot';
    foot.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    const catMeta = document.createElement('span');
    const langCode = (item.lang || 'fr').toUpperCase();
    const loc = item.city && item.city !== 'Morocco' ? item.city : langCode;
    catMeta.textContent = `${catLabel(item.category || 'Morocco')} · ${loc}`;
    const link = document.createElement('a');
    link.href = safeUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = t('readShort');
    foot.appendChild(catMeta);
    foot.appendChild(link);
    card.appendChild(foot);

    return card;
  }

  function buildLeadPanel(item) {
    const safeUrl = safeHttpUrl(item.url);
    const panel = document.createElement('article');
    panel.className = 'nb-lead-panel';

    const rule = document.createElement('div');
    rule.className = 'nb-rule-label';
    const ruleLeft = document.createElement('span');
    ruleLeft.textContent = t('featuredLabel');
    const ruleRight = document.createElement('span');
    ruleRight.textContent = t('featuredNo');
    rule.appendChild(ruleLeft);
    rule.appendChild(ruleRight);
    panel.appendChild(rule);

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'nb-lead-media-wrap';
    const imgUrl = safeHttpUrl(item.imageUrl);
    if (imgUrl) {
      const img = document.createElement('img');
      img.src = imgUrl;
      img.alt = item.title || item.source || 'Morocco news';
      img.loading = 'eager';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => {
        img.replaceWith(createMediaFallback(item.source, item.category));
      });
      mediaWrap.appendChild(img);
    } else {
      mediaWrap.appendChild(createMediaFallback(item.source, item.category));
    }
    panel.appendChild(mediaWrap);

    const content = document.createElement('div');
    content.style.display = 'flex';
    content.style.flexDirection = 'column';
    content.style.flex = '1';
    content.setAttribute('dir', item.lang === 'ar' ? 'rtl' : 'ltr');

    const meta = document.createElement('div');
    meta.className = 'nb-meta-line';
    meta.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    const srcSpan = document.createElement('span');
    srcSpan.className = 'nb-meta-source';
    srcSpan.textContent = item.source || 'News';
    const sep1 = document.createElement('span');
    sep1.className = 'nb-meta-sep';
    sep1.setAttribute('aria-hidden', 'true');
    sep1.textContent = '·';
    const catSpan = document.createElement('span');
    catSpan.textContent = catLabel(item.category || 'Morocco');
    const sep2 = document.createElement('span');
    sep2.className = 'nb-meta-sep';
    sep2.setAttribute('aria-hidden', 'true');
    sep2.textContent = '·';
    const dateSpan = document.createElement('span');
    dateSpan.className = 'nb-time-num';
    dateSpan.textContent = formatDate(item.publishedAt);
    meta.append(srcSpan, sep1, catSpan, sep2, dateSpan);
    content.appendChild(meta);

    const h2 = document.createElement('h2');
    h2.className = 'nb-lead-headline';
    const h2Link = document.createElement('a');
    h2Link.href = safeUrl;
    h2Link.target = '_blank';
    h2Link.rel = 'noopener noreferrer';
    h2Link.textContent = item.title || '';
    h2.appendChild(h2Link);
    content.appendChild(h2);

    if (item.summary) {
      const p = document.createElement('p');
      p.className = 'nb-lead-summary';
      p.textContent = item.summary;
      content.appendChild(p);
    }

    const dock = document.createElement('div');
    dock.className = 'nb-lead-dock';
    dock.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    const langCity = document.createElement('span');
    langCity.textContent = `${(item.lang || 'ar').toUpperCase()}${item.city && item.city !== 'Morocco' ? ` · ${item.city.toUpperCase()}` : ''}`;
    const readLink = document.createElement('a');
    readLink.className = 'nb-read-link';
    readLink.href = safeUrl;
    readLink.target = '_blank';
    readLink.rel = 'noopener noreferrer';
    readLink.textContent = t('readFull');
    dock.appendChild(langCity);
    dock.appendChild(readLink);
    content.appendChild(dock);

    panel.appendChild(content);
    return panel;
  }

  function buildLedgerRail(wireItems, filteredCount, sourceCount) {
    const rail = document.createElement('aside');
    rail.className = 'nb-ledger-rail';

    const tally = document.createElement('div');
    tally.className = 'nb-tally-board';

    const unit1 = document.createElement('div');
    unit1.className = 'nb-tally-unit';
    const num1 = document.createElement('div');
    num1.className = 'nb-tally-num';
    num1.id = 'news-stat-count';
    num1.textContent = String(filteredCount);
    const lbl1 = document.createElement('div');
    lbl1.className = 'nb-tally-label';
    lbl1.textContent = t('statArticles');
    unit1.append(num1, lbl1);

    const unit2 = document.createElement('div');
    unit2.className = 'nb-tally-unit';
    const num2 = document.createElement('div');
    num2.className = 'nb-tally-num';
    num2.id = 'news-stat-sources';
    num2.textContent = String(sourceCount);
    const lbl2 = document.createElement('div');
    lbl2.className = 'nb-tally-label';
    lbl2.textContent = t('statSources');
    unit2.append(num2, lbl2);

    tally.append(unit1, unit2);
    rail.appendChild(tally);

    const wireCard = document.createElement('div');
    wireCard.className = 'nb-wire-card';

    const wireHeader = document.createElement('div');
    wireHeader.className = 'nb-wire-header';
    const whTitle = document.createElement('span');
    whTitle.textContent = t('wireTitle');
    const whTag = document.createElement('span');
    whTag.className = 'nb-wire-tag';
    whTag.textContent = t('wireTag');
    wireHeader.append(whTitle, whTag);
    wireCard.appendChild(wireHeader);

    const wireList = document.createElement('div');
    wireList.className = 'nb-wire-list';

    if (wireItems.length === 0) {
      const note = document.createElement('p');
      note.style.margin = '0';
      note.style.fontSize = '13px';
      note.style.color = 'var(--nb-ink-dim)';
      note.textContent = t('empty');
      wireList.appendChild(note);
    } else {
      wireItems.forEach((item) => {
        const safeUrl = safeHttpUrl(item.url);
        const entry = document.createElement('div');
        entry.className = 'nb-wire-item';
        entry.setAttribute('dir', item.lang === 'ar' ? 'rtl' : 'ltr');

        const meta = document.createElement('div');
        meta.className = 'nb-wire-meta';
        meta.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
        const src = document.createElement('span');
        src.textContent = item.source || 'News';
        const time = document.createElement('span');
        time.className = 'nb-time-num';
        time.textContent = formatTimeOnly(item.publishedAt);
        meta.append(src, time);

        const a = document.createElement('a');
        a.className = 'nb-wire-link';
        a.href = safeUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = item.title || '';

        entry.append(meta, a);
        wireList.appendChild(entry);
      });
    }

    wireCard.appendChild(wireList);
    rail.appendChild(wireCard);
    return rail;
  }

  function renderNews() {
    const filtered = getFilteredItems();
    const filteredSources = new Set(filtered.map((x) => x.source).filter(Boolean)).size;
    updateStatusChrome(filtered.length);

    els.spread.innerHTML = '';
    els.archiveGrid.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'nb-state-box';
      empty.textContent = t('empty');
      els.spread.appendChild(empty);
      els.archiveSection.hidden = true;
      return;
    }

    const leadItem = filtered[0];
    const gazetteItems = filtered.slice(1, 7);
    const wireItems = filtered.slice(7, 13);
    const archiveItems = filtered.slice(13);

    // Column 1: Featured Dispatch
    els.spread.appendChild(buildLeadPanel(leadItem));

    // Column 2: 2x3 Gazette Center Grid
    const center = document.createElement('div');
    center.className = 'nb-center-gazette';
    gazetteItems.forEach((item) => {
      center.appendChild(buildStoryCard(item));
    });
    els.spread.appendChild(center);

    // Column 3: Tally Board + Live Wire (fallback to latest items if filtered set is tiny)
    const effectiveWire = wireItems.length > 0 ? wireItems : filtered.slice(1, 6);
    const displaySources = state.source === 'all' && !state.query && state.category === 'All' && state.articleLang === 'all'
      ? state.sources.length
      : filteredSources;
    els.spread.appendChild(buildLedgerRail(effectiveWire, filtered.length, displaySources));

    // Full Archive Ledger below the fold so all stories remain browsable
    if (archiveItems.length > 0) {
      els.archiveSection.hidden = false;
      const visible = archiveItems.slice(0, state.archiveLimit);
      visible.forEach((item) => {
        els.archiveGrid.appendChild(buildStoryCard(item));
      });
      els.archiveMeta.textContent = t('archiveMeta')(visible.length, archiveItems.length);
      const hasMore = archiveItems.length > visible.length;
      els.archiveActions.hidden = !hasMore;
      if (hasMore) {
        els.loadMoreBtn.textContent = t('loadMore');
      }
    } else {
      els.archiveSection.hidden = true;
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
      btn.setAttribute('aria-pressed', btn.dataset.setLang === lang ? 'true' : 'false');
    });
    document.querySelectorAll('[data-t]').forEach((el) => {
      const v = t(el.dataset.t);
      if (typeof v === 'string') el.textContent = v;
    });
    document.querySelectorAll('[data-t-ph]').forEach((el) => {
      const v = t(el.dataset.tPh);
      if (typeof v === 'string') el.setAttribute('placeholder', v);
    });

    renderCategories();
    renderSourceFilter();
    if (state.items.length > 0) {
      renderNews();
    } else {
      updateStatusChrome(0);
    }
    window.dispatchEvent(new CustomEvent('iradio:langchange', { detail: { lang } }));
  }

  async function loadNews() {
    els.spread.innerHTML = `<div class="nb-state-box">${t('loading')}</div>`;
    let payload = null;
    try {
      const res = await fetch('/api/news');
      if (res.ok) payload = await res.json();
    } catch (_) {}

    if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
      try {
        const staticRes = await fetch('./data/news.json');
        if (staticRes.ok) payload = await staticRes.json();
      } catch (_) {}
    }

    if (!payload || !Array.isArray(payload.items)) {
      els.spread.innerHTML = `<div class="nb-state-box">${t('error')}</div>`;
      return;
    }

    state.items = payload.items;
    state.updatedAt = payload.updatedAt || '';
    state.sources = [...new Set(payload.items.map((x) => x.source).filter(Boolean))].sort();
    renderSourceFilter();
    renderNews();
  }

  els.search.addEventListener('input', () => {
    state.query = els.search.value;
    state.archiveLimit = ARCHIVE_STEP;
    renderNews();
  });
  els.langFilter.addEventListener('change', () => {
    state.articleLang = els.langFilter.value;
    state.archiveLimit = ARCHIVE_STEP;
    renderNews();
  });
  els.sourceFilter.addEventListener('change', () => {
    state.source = els.sourceFilter.value;
    state.archiveLimit = ARCHIVE_STEP;
    renderNews();
  });
  els.loadMoreBtn.addEventListener('click', () => {
    state.archiveLimit += ARCHIVE_STEP;
    renderNews();
  });
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.setLang));
  });

  applyLang(state.lang);
  loadNews();
})();
