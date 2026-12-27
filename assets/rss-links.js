(function () {
  var isEvents = Boolean(
    document.body && document.body.dataset.eventsPage === 'events'
  ) || /events/i.test(location.pathname) || /^events\./i.test(location.hostname);
  var endpointHost = isEvents ? 'events.iradio.ma' : 'news.iradio.ma';

  var allowedHosts = {
    'news.iradio.ma': new Set([
      'hespress.com', 'www.hespress.com', 'fr.hespress.com', 'en.hespress.com',
      'telquel.ma', 'www.telquel.ma',
      'yabiladi.com', 'www.yabiladi.com',
      'news.google.com'
    ]),
    'events.iradio.ma': new Set([
      'news.google.com',
      'marathon-marrakech.com', 'www.marathon-marrakech.com',
      'siel.ma', 'www.siel.ma',
      'gitexafrica.com', 'www.gitexafrica.com',
      'fesfestival.com', 'www.fesfestival.com',
      'mawazine.ma', 'www.mawazine.ma',
      'festival-gnaoua.net', 'www.festival-gnaoua.net',
      'timitar.ma', 'www.timitar.ma',
      'tanjazz.org', 'www.tanjazz.org',
      'visitmorocco.com', 'www.visitmorocco.com',
      'marrakech-festival.com', 'www.marrakech-festival.com'
    ])
  };
  var internalHost = /(^|\.)iradio\.ma$/i;

  function rewrite(anchor) {
    if (anchor.dataset.rssDone) return;
    var href = anchor.getAttribute('href');
    if (!href) return;

    var destination;
    try {
      destination = new URL(href, location.href);
    } catch (_) {
      return;
    }

    if (destination.protocol !== 'https:') return;
    if (destination.username || destination.password) return;
    if (internalHost.test(destination.hostname)) return;
    if (!allowedHosts[endpointHost].has(destination.hostname)) return;

    anchor.href = 'https://' + endpointHost + '/rss?url=' + encodeURIComponent(destination.href);
    anchor.relList.add('noopener');
    anchor.dataset.rssDone = '1';
  }

  function scan(root) {
    (root || document).querySelectorAll('a[href]').forEach(rewrite);
  }

  scan();

  new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(function (node) {
        if (node.nodeType !== 1) return;
        if (node.matches && node.matches('a[href]')) rewrite(node);
        if (node.querySelectorAll) scan(node);
      });
    });
  }).observe(document.body, { childList: true, subtree: true });
})();
