(function () {
  const NAV_ITEMS = [
    {
      id: 'morocco',
      href: 'index.html',
      labels: { en: 'Radio', fr: 'Radio', ar: 'إذاعات' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-4"/><circle cx="8.5" cy="14" r="2.2"/><path d="M14 12.5h4M14 15.5h4"/></svg>',
      primary: true,
      bottom: true
    },
    {
      id: 'featured',
      href: 'index.html?view=featured',
      labels: { en: 'Best', fr: 'Sélection', ar: 'المميزة' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 14.9 8.6 21.6 9.5 16.7 14.1 17.9 20.8 12 17.5 6.1 20.8 7.3 14.1 2.4 9.5 9.1 8.6 12 2.5"/></svg>',
      primary: true,
      bottom: false
    },
    {
      id: 'world',
      href: 'world.html',
      labels: { en: 'World', fr: 'Monde', ar: 'العالم' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/></svg>',
      primary: true,
      bottom: true
    },
    {
      id: 'news',
      href: 'news.html',
      labels: { en: 'News', fr: 'Actus', ar: 'أخبار' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h13a1 1 0 0 1 1 1v13H6a2 2 0 0 1-2-2V5z"/><path d="M18 9h2a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2h-1"/><path d="M8 9h6M8 13h6M8 16h3"/></svg>',
      primary: true,
      bottom: true
    },
    {
      id: 'events',
      href: 'events.html',
      labels: { en: 'Events', fr: 'Événements', ar: 'فعاليات' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/></svg>',
      primary: true,
      bottom: true
    },
    {
      id: 'submit',
      href: 'submit-channel.html',
      labels: { en: 'Submit', fr: 'Proposer', ar: 'إضافة قناة' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 8v8M8 12h8"/></svg>',
      primary: true,
      bottom: true
    },
    {
      id: 'faq',
      href: 'faq.html',
      labels: { en: 'FAQ', fr: 'FAQ', ar: 'الأسئلة' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.5a2.6 2.6 0 1 1 4.2 2c-.9.7-1.6 1.2-1.6 2.3"/><path d="M12 17h.01"/></svg>',
      primary: false,
      bottom: false
    },
    {
      id: 'legal',
      href: 'legal.html',
      labels: { en: 'Legal', fr: 'Légal', ar: 'قانوني' },
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.6-3 8.4-7 9.5-4-1.1-7-4.9-7-9.5V6l7-3z"/><path d="M9.5 12.2l1.8 1.8 3.4-3.8"/></svg>',
      primary: false,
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

    body.classList.add('has-iradio-rail');

    // 1. Desktop Google Fonts-style slim left rail
    let rail = document.getElementById('iradio-rail');
    if (!rail) {
      rail = document.createElement('nav');
      rail.id = 'iradio-rail';
      rail.className = 'iradio-rail';
      rail.setAttribute('aria-label', 'Primary sections');
      body.appendChild(rail);
    }

    const primaryItems = NAV_ITEMS.filter(i => i.primary);
    const secondaryItems = NAV_ITEMS.filter(i => !i.primary);

    const buildRailLink = (item) => {
      const label = labelFor(item, lang);
      const isActive = item.id === activeId;
      return `<a class="iradio-rail-item${isActive ? ' is-active' : ''}" href="${item.href}"${isActive ? ' aria-current="page"' : ''} title="${label}">` +
        `<span class="iradio-rail-icon-wrap">${item.icon}</span>` +
        `<span class="iradio-rail-label">${label}</span>` +
        `</a>`;
    };

    rail.innerHTML =
      `<div class="iradio-rail-group">${primaryItems.map(buildRailLink).join('')}</div>` +
      `<div class="iradio-rail-spacer"></div>` +
      `<div class="iradio-rail-divider" aria-hidden="true"></div>` +
      `<div class="iradio-rail-group">${secondaryItems.map(buildRailLink).join('')}</div>`;

    // 2. Mobile navigation
    if (isIndexPlayer) {
      // On index.html, inject a compact scrollable strip right inside #main so bottom sticky player is unobstructed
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
        strip.innerHTML = NAV_ITEMS.filter(i => i.id !== 'featured').map(item => {
          const label = labelFor(item, lang);
          const isActive = item.id === activeId;
          return `<a class="iradio-strip-link${isActive ? ' is-active' : ''}" href="${item.href}"${isActive ? ' aria-current="page"' : ''}>${item.icon}<span>${label}</span></a>`;
        }).join('');
      }

      // Also inject all section links into the mobile slide-in drawer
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
        grid.innerHTML = NAV_ITEMS.map(item => {
          const label = labelFor(item, lang);
          const isActive = item.id === activeId;
          return `<a class="mobile-drawer-nav-link${isActive ? ' is-active' : ''}" href="${item.href}"${isActive ? ' aria-current="page"' : ''}>${item.icon}<span>${label}</span></a>`;
        }).join('');
      }
    } else {
      // On content pages (world/news/events/submit/faq/legal/etc.), use fixed bottom tab bar on mobile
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
        return `<a class="iradio-bottom-item${isActive ? ' is-active' : ''}" href="${item.href}"${isActive ? ' aria-current="page"' : ''}>${item.icon}<span>${label}</span></a>`;
      }).join('');
    }
  }

  document.addEventListener('DOMContentLoaded', renderRail);
  window.addEventListener('iradio:langchange', renderRail);
})();
