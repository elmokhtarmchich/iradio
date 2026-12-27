(function () {
  const EVENTS_BRAND_SVG =
    '<svg class="et-brand-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<rect x="1" y="1" width="30" height="30" rx="5" fill="#0D1318" stroke="#00FFAA" stroke-width="1.8"/>' +
      '<rect x="5.5" y="7.5" width="21" height="19" rx="2.5" fill="#111920" stroke="#00FFAA" stroke-width="1.5"/>' +
      '<path d="M5.5 12.5h21" stroke="#00FFAA" stroke-width="1.5"/>' +
      '<rect x="9.5" y="4.5" width="2.4" height="5" rx="1" fill="#00FFAA"/>' +
      '<rect x="20.1" y="4.5" width="2.4" height="5" rx="1" fill="#00FFAA"/>' +
      '<rect x="9.5" y="16" width="3.2" height="3.2" rx="0.6" fill="#00FFAA"/>' +
      '<rect x="14.4" y="16" width="3.2" height="3.2" rx="0.6" fill="#E6EDF3"/>' +
      '<rect x="19.3" y="16" width="3.2" height="3.2" rx="0.6" fill="#E6EDF3" fill-opacity="0.45"/>' +
      '<rect x="9.5" y="21" width="3.2" height="3.2" rx="0.6" fill="#E6EDF3" fill-opacity="0.45"/>' +
      '<rect x="14.4" y="21" width="3.2" height="3.2" rx="0.6" fill="#00FFAA"/>' +
      '<rect x="19.3" y="21" width="3.2" height="3.2" rx="0.6" fill="#E6EDF3"/>' +
    '</svg>';

  const IRADIO_LOGO_SVG =
    '<svg class="et-app-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<rect x="1" y="1" width="30" height="30" rx="6" fill="#0B1910" stroke="#43A38C" stroke-width="2"/>' +
      '<rect x="6" y="11" width="20" height="13" rx="2.5" fill="#162A20" stroke="#56C9AB" stroke-width="1.5"/>' +
      '<path d="M10 11l10-4.5" stroke="#56C9AB" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="12" cy="17.5" r="2.6" fill="#56C9AB"/>' +
      '<line x1="17.5" y1="15.8" x2="22.5" y2="15.8" stroke="#E6EDF3" stroke-width="1.6" stroke-linecap="round"/>' +
      '<line x1="17.5" y1="19.2" x2="22.5" y2="19.2" stroke="#E6EDF3" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>' +
    '</svg>';

  const NEWS_LOGO_SVG =
    '<svg class="et-app-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<rect x="1" y="1" width="30" height="30" rx="6" fill="#FCFAF7" stroke="#1B1A17" stroke-width="2"/>' +
      '<rect x="1" y="1" width="30" height="8" rx="5" fill="#9A2C18"/>' +
      '<rect x="1" y="5" width="30" height="4" fill="#9A2C18"/>' +
      '<line x1="1" y1="9" x2="31" y2="9" stroke="#1B1A17" stroke-width="1.5"/>' +
      '<rect x="5.5" y="12.5" width="9" height="12" rx="1" fill="#1B1A17"/>' +
      '<text x="10" y="21.5" text-anchor="middle" fill="#FCFAF7" font-family="Georgia, serif" font-weight="700" font-size="9">N</text>' +
      '<line x1="17.5" y1="14" x2="26.5" y2="14" stroke="#1B1A17" stroke-width="2" stroke-linecap="square"/>' +
      '<line x1="17.5" y1="18" x2="26.5" y2="18" stroke="#5C5A54" stroke-width="1.6" stroke-linecap="square"/>' +
      '<line x1="17.5" y1="21.5" x2="24" y2="21.5" stroke="#5C5A54" stroke-width="1.6" stroke-linecap="square"/>' +
      '<line x1="5.5" y1="27" x2="26.5" y2="27" stroke="#9A2C18" stroke-width="1.5" stroke-linecap="square"/>' +
    '</svg>';

  const LIST_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="8" y1="6" x2="21" y2="6"/>' +
      '<line x1="8" y1="12" x2="21" y2="12"/>' +
      '<line x1="8" y1="18" x2="21" y2="18"/>' +
      '<circle cx="4" cy="6" r="1" fill="currentColor"/>' +
      '<circle cx="4" cy="12" r="1" fill="currentColor"/>' +
      '<circle cx="4" cy="18" r="1" fill="currentColor"/>' +
    '</svg>';

  const CAL_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="5" width="18" height="16" rx="2"/>' +
      '<path d="M16 3v4M8 3v4M3 10h18"/>' +
      '<path d="M8 14h2M14 14h2M8 17.5h2"/>' +
    '</svg>';

  const LEGAL_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3l7 3v5.5c0 4.6-3 8.4-7 9.5-4-1.1-7-4.9-7-9.5V6l7-3z"/>' +
      '<path d="M9.5 12.2l1.8 1.8 3.4-3.8"/>' +
    '</svg>';

  const ARROW_SVG =
    '<svg class="et-app-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5 11L11 5M6.5 5H11v4.5"/>' +
    '</svg>';

  const THEME_STORAGE_KEY = 'iradio_events_theme';

  const SUN_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4"/>' +
      '<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>' +
    '</svg>';

  const MOON_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>' +
    '</svg>';

  const LABELS = {
    en: { badge: 'EVENTS.IRADIO.MA', list: 'Events List', listShort: 'List', cal: 'Calendar', legal: 'Legal & Privacy', legalShort: 'Legal', apps: 'Sister Apps', radio: 'iRadio', news: 'News', toLight: 'Switch to light mode', toDark: 'Switch to dark mode' },
    fr: { badge: 'EVENTS.IRADIO.MA', list: 'Liste', listShort: 'Liste', cal: 'Calendrier', legal: 'Légal & Vie privée', legalShort: 'Légal', apps: 'Autres Apps', radio: 'iRadio', news: 'Actus', toLight: 'Activer le mode clair', toDark: 'Activer le mode sombre' },
    ar: { badge: 'EVENTS.IRADIO.MA', list: 'القائمة', listShort: 'قائمة', cal: 'التقويم', legal: 'قانوني والخصوصية', legalShort: 'قانوني', apps: 'تطبيقات شقيقة', radio: 'iRadio', news: 'أخبار', toLight: 'تفعيل الوضع الفاتح', toDark: 'تفعيل الوضع الداكن' }
  };

  function getStoredTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}
    return 'dark';
  }

  function applyTheme(theme, persist) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (_) {}
    }
    syncThemeButton();
  }

  function syncThemeButton() {
    const btn = document.getElementById('et-theme-toggle');
    if (!btn) return;
    const lang = getLang();
    const l = LABELS[lang];
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const label = isLight ? l.toDark : l.toLight;
    btn.innerHTML = isLight ? MOON_ICON : SUN_ICON;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', String(isLight));
  }

  function mountThemeToggle() {
    const actions = document.querySelector('.et-topbar-actions');
    if (!actions) return;
    let btn = document.getElementById('et-theme-toggle');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'et-theme-toggle';
      btn.className = 'et-theme-btn';
      btn.addEventListener('click', () => {
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        applyTheme(isLight ? 'dark' : 'light', true);
      });
      const langGroup = actions.querySelector('.et-lang-group');
      if (langGroup && langGroup.nextSibling) {
        actions.insertBefore(btn, langGroup.nextSibling);
      } else {
        actions.appendChild(btn);
      }
    }
    syncThemeButton();
  }

  function getLang() {
    const raw = (document.documentElement.getAttribute('data-lang') || document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
    return raw === 'ar' || raw === 'fr' ? raw : 'en';
  }

  function renderEventsNav() {
    const body = document.body;
    if (!body) return;
    const lang = getLang();
    const l = LABELS[lang];
    const isLegal = body.dataset.eventsPage === 'legal' || window.location.pathname.toLowerCase().includes('legal');
    const isCal = !isLegal && new URLSearchParams(window.location.search).get('view') === 'calendar';

    body.classList.add('has-et-sidebar');

    let sidebar = document.getElementById('et-sidebar');
    if (!sidebar) {
      sidebar = document.createElement('aside');
      sidebar.id = 'et-sidebar';
      sidebar.className = 'et-sidebar';
      sidebar.setAttribute('aria-label', 'Events navigation');
      body.insertBefore(sidebar, body.firstChild);
    }

    sidebar.innerHTML =
      `<div class="et-sidebar-head">` +
        `<a class="et-brand-link" href="/events.html" aria-label="events.iradio.ma Home">` +
          `${EVENTS_BRAND_SVG}` +
          `<span class="et-brand-text"><span class="et-brand-title">Events</span><span class="et-brand-sub" dir="ltr">events.iradio.ma</span></span>` +
        `</a>` +
        `<span class="et-rail-badge" dir="ltr">${l.badge}</span>` +
      `</div>` +
      `<nav class="et-sidebar-nav" aria-label="Events sections">` +
        `<div class="et-nav-group">` +
          `<a class="et-nav-item${!isLegal && !isCal ? ' is-active' : ''}" href="/events.html" data-ev-nav="list"${!isLegal && !isCal ? ' aria-current="page"' : ''}>` +
            `<span class="et-nav-icon">${LIST_ICON}</span><span>${l.list}</span>` +
          `</a>` +
          `<a class="et-nav-item${isCal ? ' is-active' : ''}" href="/events.html?view=calendar" data-ev-nav="calendar"${isCal ? ' aria-current="page"' : ''}>` +
            `<span class="et-nav-icon">${CAL_ICON}</span><span>${l.cal}</span>` +
          `</a>` +
          `<a class="et-nav-item${isLegal ? ' is-active' : ''}" href="/events-legal.html"${isLegal ? ' aria-current="page"' : ''}>` +
            `<span class="et-nav-icon">${LEGAL_ICON}</span><span>${l.legal}</span>` +
          `</a>` +
        `</div>` +
        `<div class="et-nav-spacer"></div>` +
        `<div class="et-nav-divider" aria-hidden="true"></div>` +
        `<div class="et-nav-section-label">${l.apps}</div>` +
        `<div class="et-nav-group et-nav-group-apps">` +
          `<a class="et-nav-item is-app is-app-radio" href="https://iradio.ma/" target="_blank" rel="noopener noreferrer">` +
            `${IRADIO_LOGO_SVG}` +
            `<span class="et-app-meta"><strong>${l.radio}</strong><small dir="ltr">iradio.ma</small></span>` +
            `${ARROW_SVG}` +
          `</a>` +
          `<a class="et-nav-item is-app is-app-news" href="https://news.iradio.ma/" target="_blank" rel="noopener noreferrer">` +
            `${NEWS_LOGO_SVG}` +
            `<span class="et-app-meta"><strong>${l.news}</strong><small dir="ltr">news.iradio.ma</small></span>` +
            `${ARROW_SVG}` +
          `</a>` +
        `</div>` +
      `</nav>`;

    // Wire in-page view switches on events.html so switching List/Calendar stays instant
    if (!isLegal) {
      sidebar.querySelectorAll('[data-ev-nav]').forEach((link) => {
        link.addEventListener('click', (e) => {
          const target = link.dataset.evNav;
          const btn = document.getElementById(target === 'calendar' ? 'ev-view-calendar' : 'ev-view-list');
          if (btn) {
            e.preventDefault();
            btn.click();
            sidebar.querySelectorAll('[data-ev-nav]').forEach((n) => {
              const match = n.dataset.evNav === target;
              n.classList.toggle('is-active', match);
              if (match) n.setAttribute('aria-current', 'page');
              else n.removeAttribute('aria-current');
            });
          }
        });
      });
    }

    // Mobile bottom bar
    let bottom = document.getElementById('et-mobile-nav');
    if (!bottom) {
      bottom = document.createElement('nav');
      bottom.id = 'et-mobile-nav';
      bottom.className = 'et-mobile-nav';
      bottom.setAttribute('aria-label', 'Events mobile navigation');
      body.appendChild(bottom);
    }

    bottom.innerHTML =
      `<a class="et-bottom-item${!isLegal && !isCal ? ' is-active' : ''}" href="/events.html" data-ev-nav="list">${LIST_ICON}<span>${l.listShort}</span></a>` +
      `<a class="et-bottom-item${isCal ? ' is-active' : ''}" href="/events.html?view=calendar" data-ev-nav="calendar">${CAL_ICON}<span>${l.cal}</span></a>` +
      `<a class="et-bottom-item${isLegal ? ' is-active' : ''}" href="/events-legal.html">${LEGAL_ICON}<span>${l.legalShort}</span></a>` +
      `<a class="et-bottom-item is-app" href="https://news.iradio.ma/" target="_blank" rel="noopener noreferrer">${NEWS_LOGO_SVG}<span>${l.news}</span></a>` +
      `<a class="et-bottom-item is-app" href="https://iradio.ma/" target="_blank" rel="noopener noreferrer">${IRADIO_LOGO_SVG}<span>${l.radio}</span></a>`;

    if (!isLegal) {
      bottom.querySelectorAll('[data-ev-nav]').forEach((link) => {
        link.addEventListener('click', (e) => {
          const target = link.dataset.evNav;
          const btn = document.getElementById(target === 'calendar' ? 'ev-view-calendar' : 'ev-view-list');
          if (btn) {
            e.preventDefault();
            btn.click();
            bottom.querySelectorAll('[data-ev-nav]').forEach((n) => n.classList.toggle('is-active', n.dataset.evNav === target));
          }
        });
      });
    }

    mountThemeToggle();
  }

  applyTheme(getStoredTheme(), false);

  document.addEventListener('DOMContentLoaded', renderEventsNav);
  window.addEventListener('iradio:langchange', renderEventsNav);
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyTheme(e.newValue, false);
    }
  });
  window.addEventListener('events:viewchange', (e) => {
    const view = e?.detail?.view || 'list';
    document.querySelectorAll('[data-ev-nav]').forEach((n) => {
      const match = n.dataset.evNav === view;
      n.classList.toggle('is-active', match);
      if (match) n.setAttribute('aria-current', 'page');
      else n.removeAttribute('aria-current');
    });
  });
})();
