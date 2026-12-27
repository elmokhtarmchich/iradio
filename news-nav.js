(function () {
  const NEWS_BRAND_SVG =
    '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<rect x="1" y="1" width="30" height="30" fill="#FCFAF7" stroke="#1B1A17" stroke-width="2"/>' +
      '<rect x="1" y="1" width="30" height="8" fill="#9A2C18"/>' +
      '<line x1="1" y1="9" x2="31" y2="9" stroke="#1B1A17" stroke-width="1.5"/>' +
      '<rect x="5.5" y="12.5" width="9" height="12" fill="#1B1A17"/>' +
      '<text x="10" y="21.5" text-anchor="middle" fill="#FCFAF7" font-family="Georgia, serif" font-weight="700" font-size="9">N</text>' +
      '<line x1="17.5" y1="14" x2="26.5" y2="14" stroke="#1B1A17" stroke-width="2" stroke-linecap="square"/>' +
      '<line x1="17.5" y1="18" x2="26.5" y2="18" stroke="#5C5A54" stroke-width="1.6" stroke-linecap="square"/>' +
      '<line x1="17.5" y1="21.5" x2="24" y2="21.5" stroke="#5C5A54" stroke-width="1.6" stroke-linecap="square"/>' +
      '<line x1="5.5" y1="27" x2="26.5" y2="27" stroke="#9A2C18" stroke-width="1.5" stroke-linecap="square"/>' +
    '</svg>';

  const IRADIO_LOGO_SVG =
    '<svg class="nb-app-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<rect x="1" y="1" width="30" height="30" rx="6" fill="#0B1910" stroke="#43A38C" stroke-width="2"/>' +
      '<rect x="6" y="11" width="20" height="13" rx="2.5" fill="#162A20" stroke="#56C9AB" stroke-width="1.5"/>' +
      '<path d="M10 11l10-4.5" stroke="#56C9AB" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="12" cy="17.5" r="2.6" fill="#56C9AB"/>' +
      '<line x1="17.5" y1="15.8" x2="22.5" y2="15.8" stroke="#E6EDF3" stroke-width="1.6" stroke-linecap="round"/>' +
      '<line x1="17.5" y1="19.2" x2="22.5" y2="19.2" stroke="#E6EDF3" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>' +
    '</svg>';

  const EVENTS_LOGO_SVG =
    '<svg class="nb-app-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<rect x="1" y="1" width="30" height="30" rx="6" fill="#0D1318" stroke="#00FFAA" stroke-width="1.8"/>' +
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

  const FEED_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 5h12a2 2 0 0 1 2 2v12H6a2 2 0 0 1-2-2V5z"/>' +
      '<path d="M18 9h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/>' +
      '<path d="M8 9h6M8 13h6M8 17h4"/>' +
    '</svg>';

  const ARCHIVE_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="4" width="18" height="4" rx="1"/>' +
      '<path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/>' +
      '<path d="M10 12h4"/>' +
    '</svg>';

  const LEGAL_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3l7 3v5.5c0 4.6-3 8.4-7 9.5-4-1.1-7-4.9-7-9.5V6l7-3z"/>' +
      '<path d="M9.5 12.2l1.8 1.8 3.4-3.8"/>' +
    '</svg>';

  const THEME_STORAGE_KEY = 'iradio_news_theme';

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
    ar: { feed: 'الأخبار', archive: 'الأرشيف', legal: 'قانوني', apps: 'تطبيقات', radio: 'iRadio', events: 'فعاليات', toDark: 'تفعيل الوضع الداكن', toLight: 'تفعيل الوضع الفاتح' },
    fr: { feed: 'Fil', archive: 'Archives', legal: 'Légal', apps: 'Apps', radio: 'iRadio', events: 'Événements', toDark: 'Activer le mode sombre', toLight: 'Activer le mode clair' },
    en: { feed: 'Feed', archive: 'Archive', legal: 'Legal', apps: 'Apps', radio: 'iRadio', events: 'Events', toDark: 'Switch to dark mode', toLight: 'Switch to light mode' }
  };

  function getStoredTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {}
    return 'light';
  }

  function applyTheme(theme, persist) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (_) {}
    }
    syncThemeButton();
  }

  function syncThemeButton() {
    const btn = document.getElementById('nb-theme-toggle');
    if (!btn) return;
    const lang = getLang();
    const l = LABELS[lang];
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const label = isDark ? l.toLight : l.toDark;
    btn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', String(isDark));
  }

  function mountThemeToggle() {
    const actions = document.querySelector('.nb-header-actions');
    if (!actions) return;
    let btn = document.getElementById('nb-theme-toggle');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'nb-theme-toggle';
      btn.className = 'nb-theme-btn';
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        applyTheme(isDark ? 'light' : 'dark', true);
      });
      const langSwitch = actions.querySelector('.nb-lang-switch');
      if (langSwitch && langSwitch.nextSibling) {
        actions.insertBefore(btn, langSwitch.nextSibling);
      } else {
        actions.appendChild(btn);
      }
    }
    syncThemeButton();
  }

  function getLang() {
    const raw = (document.documentElement.getAttribute('data-lang') || document.documentElement.getAttribute('lang') || 'ar').slice(0, 2).toLowerCase();
    return raw === 'fr' || raw === 'en' ? raw : 'ar';
  }

  function renderNewsNav() {
    const body = document.body;
    if (!body) return;
    const lang = getLang();
    const l = LABELS[lang];
    const active = body.dataset.newsPage || (window.location.pathname.toLowerCase().includes('legal') ? 'legal' : 'feed');
    const isLegal = active === 'legal';

    body.classList.add('has-nb-rail');

    // Desktop standalone archival rail
    let rail = document.getElementById('nb-rail');
    if (!rail) {
      rail = document.createElement('nav');
      rail.id = 'nb-rail';
      rail.className = 'nb-rail';
      rail.setAttribute('aria-label', 'iRadio News navigation');
      body.insertBefore(rail, body.firstChild);
    }

    const archiveHref = isLegal ? '/news.html#news-archive-section' : '#news-archive-section';

    rail.innerHTML =
      `<a class="nb-rail-brand" href="/news.html" title="news.iradio.ma" aria-label="iRadio News Home">${NEWS_BRAND_SVG}</a>` +
      `<div class="nb-rail-group">` +
        `<a class="nb-rail-item${!isLegal ? ' is-active' : ''}" href="/news.html"${!isLegal ? ' aria-current="page"' : ''} title="${l.feed}">` +
          `<span class="nb-rail-icon">${FEED_ICON}</span><span class="nb-rail-label">${l.feed}</span>` +
        `</a>` +
        `<a class="nb-rail-item" href="${archiveHref}" title="${l.archive}">` +
          `<span class="nb-rail-icon">${ARCHIVE_ICON}</span><span class="nb-rail-label">${l.archive}</span>` +
        `</a>` +
        `<a class="nb-rail-item${isLegal ? ' is-active' : ''}" href="/news-legal.html"${isLegal ? ' aria-current="page"' : ''} title="${l.legal}">` +
          `<span class="nb-rail-icon">${LEGAL_ICON}</span><span class="nb-rail-label">${l.legal}</span>` +
        `</a>` +
      `</div>` +
      `<div class="nb-rail-spacer"></div>` +
      `<div class="nb-rail-divider" aria-hidden="true"></div>` +
      `<div class="nb-rail-section-label">${l.apps}</div>` +
      `<div class="nb-rail-group">` +
        `<a class="nb-rail-item is-app" href="https://iradio.ma/" target="_blank" rel="noopener noreferrer" title="iRadio.ma — Radio">` +
          `<span class="nb-rail-icon nb-rail-logo-wrap">${IRADIO_LOGO_SVG}</span><span class="nb-rail-label">${l.radio}</span>` +
        `</a>` +
        `<a class="nb-rail-item is-app" href="https://events.iradio.ma/" target="_blank" rel="noopener noreferrer" title="events.iradio.ma">` +
          `<span class="nb-rail-icon nb-rail-logo-wrap">${EVENTS_LOGO_SVG}</span><span class="nb-rail-label">${l.events}</span>` +
        `</a>` +
      `</div>`;

    // Mobile standalone bottom nav
    let bottom = document.getElementById('nb-mobile-nav');
    if (!bottom) {
      bottom = document.createElement('nav');
      bottom.id = 'nb-mobile-nav';
      bottom.className = 'nb-mobile-nav';
      bottom.setAttribute('aria-label', 'iRadio News mobile navigation');
      body.appendChild(bottom);
    }

    bottom.innerHTML =
      `<a class="nb-bottom-item${!isLegal ? ' is-active' : ''}" href="/news.html"${!isLegal ? ' aria-current="page"' : ''}>${FEED_ICON}<span>${l.feed}</span></a>` +
      `<a class="nb-bottom-item" href="${archiveHref}">${ARCHIVE_ICON}<span>${l.archive}</span></a>` +
      `<a class="nb-bottom-item${isLegal ? ' is-active' : ''}" href="/news-legal.html"${isLegal ? ' aria-current="page"' : ''}>${LEGAL_ICON}<span>${l.legal}</span></a>` +
      `<a class="nb-bottom-item is-app" href="https://events.iradio.ma/" target="_blank" rel="noopener noreferrer">${EVENTS_LOGO_SVG}<span>${l.events}</span></a>` +
      `<a class="nb-bottom-item is-app" href="https://iradio.ma/" target="_blank" rel="noopener noreferrer">${IRADIO_LOGO_SVG}<span>${l.radio}</span></a>`;

    mountThemeToggle();
  }

  applyTheme(getStoredTheme(), false);

  document.addEventListener('DOMContentLoaded', renderNewsNav);
  window.addEventListener('iradio:langchange', renderNewsNav);
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_STORAGE_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
      applyTheme(e.newValue, false);
    }
  });
})();
