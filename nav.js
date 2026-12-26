(function () {
  const NEWS_LOGO_SVG =
    '<svg class="iradio-app-logo iradio-app-logo-news" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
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

  const EVENTS_LOGO_SVG =
    '<svg class="iradio-app-logo iradio-app-logo-events" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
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

  const EXTERNAL_ARROW_SVG =
    '<svg class="iradio-app-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5 11L11 5M6.5 5H11v4.5"/>' +
    '</svg>';

  const SECTION_LABELS = {
    apps: { en: 'Apps', fr: 'Apps', ar: 'تطبيقات' }
  };

  const NAV_ITEMS = [
    {
      id: 'morocco',
      href: 'index.html',
      labels: { en: 'Radio', fr: 'Radio', ar: 'إذاعات' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-4"/><circle cx="8.5" cy="14" r="2.2"/><path d="M14 12.5h4M14 15.5h4"/></svg>',
      group: 'radio',
      bottom: true
    },
    {
      id: 'featured',
      href: 'index.html?view=featured',
      labels: { en: 'Best', fr: 'Sélection', ar: 'المميزة' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 14.9 8.6 21.6 9.5 16.7 14.1 17.9 20.8 12 17.5 6.1 20.8 7.3 14.1 2.4 9.5 9.1 8.6 12 2.5"/></svg>',
      group: 'radio',
      bottom: false
    },
    {
      id: 'world',
      href: 'world.html',
      labels: { en: 'World', fr: 'Monde', ar: 'العالم' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/></svg>',
      group: 'radio',
      bottom: true
    },
    {
      id: 'submit',
      href: 'submit-channel.html',
      labels: { en: 'Submit', fr: 'Proposer', ar: 'إضافة قناة' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 8v8M8 12h8"/></svg>',
      group: 'radio',
      bottom: true
    },
    {
      id: 'news',
      href: 'https://news.iradio.ma/',
      labels: { en: 'News', fr: 'Actus', ar: 'أخبار' },
      domain: 'news.iradio.ma',
      icon: NEWS_LOGO_SVG,
      group: 'apps',
      isApp: true,
      external: true,
      bottom: true
    },
    {
      id: 'events',
      href: 'https://events.iradio.ma/',
      labels: { en: 'Events', fr: 'Événements', ar: 'فعاليات' },
      domain: 'events.iradio.ma',
      icon: EVENTS_LOGO_SVG,
      group: 'apps',
      isApp: true,
      external: true,
      bottom: true
    },
    {
      id: 'faq',
      href: 'faq.html',
      labels: { en: 'FAQ', fr: 'FAQ', ar: 'الأسئلة' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.5a2.6 2.6 0 1 1 4.2 2c-.9.7-1.6 1.2-1.6 2.3"/><path d="M12 17h.01"/></svg>',
      group: 'meta',
      bottom: false
    },
    {
      id: 'legal',
      href: 'legal.html',
      labels: { en: 'Legal', fr: 'Légal', ar: 'قانوني' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.6-3 8.4-7 9.5-4-1.1-7-4.9-7-9.5V6l7-3z"/><path d="M9.5 12.2l1.8 1.8 3.4-3.8"/></svg>',
      group: 'meta',
      bottom: false
    }
  ];

  function getLang() {
    const htmlLang = document.documentElement.getAttribute('data-lang') || document.documentElement.getAttribute('lang') || 'en';
    const short = htmlLang.slice(0, 2).toLowerCase();
    return short === 'ar' || short === 'fr' ? short : 'en';
  }

  function detectActiveId() {
    const forced = document.body?.dataset?.navPage;
    if (forced) return forced;
    const p = (window.location.pathname || '/').toLowerCase();
    if (p.includes('world')) return 'world';
    if (p.includes('news')) return 'news';
    if (p.includes('events')) return 'events';
    if (p.includes('submit-channel')) return 'submit';
    if (p.includes('faq')) return 'faq';
    if (p.includes('legal') || p.includes('privacy')) return 'legal';
    if (window.location.search.includes('view=featured')) return 'featured';
    return 'morocco';
  }

  function labelFor(item, lang) {
    return item.labels[lang] || item.labels.en;
  }

  function renderRail() {
    const body = document.body;
    if (!body) return;
    const activeId = detectActiveId();
    const lang = getLang();
    const isIndexPlayer = body.dataset.i18nPage === 'index';
    const appsHeading = SECTION_LABELS.apps[lang] || SECTION_LABELS.apps.en;

    body.classList.add('has-iradio-rail');

    // 1. Desktop left navigation rail
    let rail = document.getElementById('iradio-rail');
    if (!rail) {
      rail = document.createElement('nav');
      rail.id = 'iradio-rail';
      rail.className = 'iradio-rail';
      rail.setAttribute('aria-label', 'Primary sections');
      body.appendChild(rail);
    }

    const radioItems = NAV_ITEMS.filter(i => i.group === 'radio');
    const appItems = NAV_ITEMS.filter(i => i.group === 'apps');
    const metaItems = NAV_ITEMS.filter(i => i.group === 'meta');

    const buildRailLink = (item) => {
      const label = labelFor(item, lang);
      const isActive = item.id === activeId;
      const appClass = item.isApp ? ` is-app is-app-${item.id}` : '';
      const title = item.domain ? `${label} — ${item.domain}` : label;
      const textHtml = item.isApp
        ? `<span class="iradio-rail-text"><span class="iradio-rail-label">${label}</span><span class="iradio-rail-domain" dir="ltr">${item.domain}</span></span>${EXTERNAL_ARROW_SVG}`
        : `<span class="iradio-rail-label">${label}</span>`;

      const extAttrs = item.external || item.isApp ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a class="iradio-rail-item${appClass}${isActive ? ' is-active' : ''}" href="${item.href}"${extAttrs}${isActive ? ' aria-current="page"' : ''} title="${title}">` +
        `<span class="iradio-rail-icon-wrap${item.isApp ? ' is-app-logo-wrap' : ''}">${item.icon}</span>` +
        textHtml +
        `</a>`;
    };

    rail.innerHTML =
      `<div class="iradio-rail-group iradio-rail-group-radio">${radioItems.map(buildRailLink).join('')}</div>` +
      `<div class="iradio-rail-divider" aria-hidden="true"></div>` +
      `<div class="iradio-rail-section-label">${appsHeading}</div>` +
      `<div class="iradio-rail-group iradio-rail-group-apps" role="group" aria-label="${appsHeading}">${appItems.map(buildRailLink).join('')}</div>` +
      `<div class="iradio-rail-spacer"></div>` +
      `<div class="iradio-rail-divider" aria-hidden="true"></div>` +
      `<div class="iradio-rail-group iradio-rail-group-meta">${metaItems.map(buildRailLink).join('')}</div>`;

    // 2. Mobile navigation
    if (isIndexPlayer) {
      const mainEl = document.getElementById('main');
      if (mainEl) {
        let strip = document.getElementById('iradio-mobile-section-strip');
        if (!strip) {
          strip = document.createElement('nav');
          strip.id = 'iradio-mobile-section-strip';
          strip.className = 'iradio-mobile-section-strip';
          strip.setAttribute('aria-label', 'Explore sections');
          mainEl.insertBefore(strip, mainEl.firstChild);
        }
        const stripLink = (item) => {
          const label = labelFor(item, lang);
          const isActive = item.id === activeId;
          const extAttrs = item.external || item.isApp ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<a class="iradio-strip-link${item.isApp ? ` is-app is-app-${item.id}` : ''}${isActive ? ' is-active' : ''}" href="${item.href}"${extAttrs}${isActive ? ' aria-current="page"' : ''}>${item.icon}<span>${label}</span></a>`;
        };
        strip.innerHTML =
          radioItems.filter(i => i.id !== 'featured').map(stripLink).join('') +
          `<span class="iradio-strip-sep" aria-hidden="true"></span>` +
          appItems.map(stripLink).join('') +
          `<span class="iradio-strip-sep" aria-hidden="true"></span>` +
          metaItems.map(stripLink).join('');
      }

      const drawer = document.getElementById('mobile-menu-drawer');
      if (drawer) {
        let grid = document.getElementById('mobile-drawer-nav-grid');
        if (!grid) {
          grid = document.createElement('nav');
          grid.id = 'mobile-drawer-nav-grid';
          grid.className = 'mobile-drawer-nav-grid';
          grid.setAttribute('aria-label', 'Site sections');
          const quickActions = drawer.querySelector('.mobile-drawer-quick-actions');
          if (quickActions && quickActions.nextSibling) {
            drawer.insertBefore(grid, quickActions.nextSibling);
          } else {
            drawer.appendChild(grid);
          }
        }
        const drawerLink = (item) => {
          const label = labelFor(item, lang);
          const isActive = item.id === activeId;
          if (item.isApp) {
            return `<a class="mobile-drawer-nav-link is-app is-app-${item.id}${isActive ? ' is-active' : ''}" href="${item.href}" target="_blank" rel="noopener noreferrer"${isActive ? ' aria-current="page"' : ''}>` +
              `${item.icon}` +
              `<span class="mobile-drawer-app-meta"><strong>${label}</strong><small dir="ltr">${item.domain}</small></span>` +
              `${EXTERNAL_ARROW_SVG}` +
              `</a>`;
          }
          return `<a class="mobile-drawer-nav-link${isActive ? ' is-active' : ''}" href="${item.href}"${isActive ? ' aria-current="page"' : ''}>${item.icon}<span>${label}</span></a>`;
        };
        grid.innerHTML =
          radioItems.map(drawerLink).join('') +
          `<div class="mobile-drawer-section-label">${appsHeading}</div>` +
          appItems.map(drawerLink).join('') +
          `<div class="mobile-drawer-divider" aria-hidden="true"></div>` +
          metaItems.map(drawerLink).join('');
      }
    } else {
      body.classList.add('has-bottom-nav');
      let bottomNav = document.getElementById('iradio-mobile-bottom-nav');
      if (!bottomNav) {
        bottomNav = document.createElement('nav');
        bottomNav.id = 'iradio-mobile-bottom-nav';
        bottomNav.className = 'iradio-mobile-bottom-nav';
        bottomNav.setAttribute('aria-label', 'Mobile navigation');
        body.appendChild(bottomNav);
      }
      bottomNav.innerHTML = NAV_ITEMS.filter(i => i.bottom).map(item => {
        const label = labelFor(item, lang);
        const isActive = item.id === activeId;
        const extAttrs = item.external || item.isApp ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a class="iradio-bottom-item${item.isApp ? ` is-app is-app-${item.id}` : ''}${isActive ? ' is-active' : ''}" href="${item.href}"${extAttrs}${isActive ? ' aria-current="page"' : ''}>${item.icon}<span>${label}</span></a>`;
      }).join('');
    }
  }

  document.addEventListener('DOMContentLoaded', renderRail);
  window.addEventListener('iradio:langchange', renderRail);
})();
