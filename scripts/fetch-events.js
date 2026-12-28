#!/usr/bin/env node
// Automated Morocco Events aggregator for events.iradio.ma / events.html
// Combines live event news RSS feeds with curated major annual Morocco events.

const fs = require('fs');
const path = require('path');
const {
  parseRssFeed,
  fetchRssText,
  deduplicateByTitleAndUrl,
  detectMoroccoCity,
  detectEventCategory,
  isRelevantMoroccoEvent,
  makeStableId
} = require('./lib/rss-fetcher');

const EVENT_FEEDS = [
  {
    source: 'Google News Events FR',
    lang: 'fr',
    isGoogleNews: true,
    url: 'https://news.google.com/rss/search?q=(festival+OR+concert+OR+salon+OR+event)+Maroc&hl=fr&gl=MA&ceid=MA:fr'
  },
  {
    source: 'Google News Events EN',
    lang: 'en',
    isGoogleNews: true,
    url: 'https://news.google.com/rss/search?q=(festival+OR+conference+OR+concert+OR+marathon)+Morocco&hl=en-US&gl=US&ceid=US:en'
  },
  {
    source: 'Google News Events AR',
    lang: 'ar',
    isGoogleNews: true,
    url: 'https://news.google.com/rss/search?q=(%D9%85%D9%87%D8%B1%D8%AC%D8%A7%D9%86+OR+%D9%85%D8%B9%D8%B1%D8%B6+OR+%D8%AD%D9%81%D9%84)+%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8&hl=ar&gl=MA&ceid=MA:ar'
  }
];

// Curated flagship annual Moroccan cultural, music, tech & sports calendar entries
// Dates automatically roll forward to the next upcoming edition relative to the current year.
const ANNUAL_HIGHLIGHTS = [
  {
    key: 'marrakech-marathon',
    title: 'Marathon International de Marrakech',
    city: 'Marrakech',
    category: 'Sports',
    month: 1,
    day: 25,
    durationDays: 1,
    venue: 'Avenue de la Ménara, Marrakech',
    url: 'https://www.marathon-marrakech.com/',
    summary: 'Annual international marathon and half-marathon drawing thousands of runners across Marrakech palm groves and historic walls.',
    i18n: {
      ar: {
        title: 'الماراثون الدولي لمراكش',
        venue: 'شارع المنارة، مراكش',
        summary: 'ماراثون ونصف ماراثون دولي سنوي يستقطب آلاف العدائين عبر واحات النخيل وأسوار مراكش التاريخية.'
      },
      fr: {
        title: 'Marathon International de Marrakech',
        venue: 'Avenue de la Ménara, Marrakech',
        summary: 'Marathon et semi-marathon international annuel réunissant des milliers de coureurs à travers Marrakech.'
      },
      en: {
        title: 'Marrakech International Marathon',
        venue: 'Avenue de la Menara, Marrakech',
        summary: 'Annual international marathon and half-marathon drawing thousands of runners across Marrakech palm groves and historic walls.'
      }
    }
  },
  {
    key: 'salon-livre-rabat',
    title: 'SIEL — Salon International de l’Édition et du Livre',
    city: 'Rabat',
    category: 'Expo & Forum',
    month: 4,
    day: 16,
    durationDays: 10,
    venue: 'OLM Souissi, Rabat',
    url: 'https://siel.ma/',
    summary: 'Morocco’s premier international book fair featuring publishers, author talks, debates, and cultural panels.',
    i18n: {
      ar: {
        title: 'المعرض الدولي للنشر والكتاب (SIEL)',
        venue: 'فضاء OLM السويسي، الرباط',
        summary: 'الموعد الثقافي الأبرز في المغرب بمشاركة دور النشر، الندوات الفكرية، ولقاءات الكتّاب والقراء.'
      },
      fr: {
        title: 'SIEL — Salon International de l’Édition et du Livre',
        venue: 'OLM Souissi, Rabat',
        summary: 'Le grand rendez-vous du livre au Maroc : éditeurs, rencontres d’auteurs, débats et conférences culturelles.'
      },
      en: {
        title: 'SIEL — Rabat International Book Fair',
        venue: 'OLM Souissi, Rabat',
        summary: 'Morocco’s premier international book fair featuring publishers, author talks, debates, and cultural panels.'
      }
    }
  },
  {
    key: 'gitex-africa',
    title: 'GITEX Africa Morocco',
    city: 'Marrakech',
    category: 'Tech & Business',
    month: 4,
    day: 14,
    durationDays: 3,
    venue: 'Place Bab Jdid, Marrakech',
    url: 'https://www.gitexafrica.com/',
    summary: 'Africa’s largest tech and startup exhibition bringing together AI leaders, founders, investors, and innovators.',
    i18n: {
      ar: {
        title: 'جيتكس إفريقيا المغرب (GITEX Africa)',
        venue: 'ساحة باب الجديد، مراكش',
        summary: 'أكبر معرض للتكنولوجيا والشركات الناشئة في إفريقيا، يجمع رواد الذكاء الاصطناعي والمستثمرين والمبتكرين.'
      },
      fr: {
        title: 'GITEX Africa Morocco',
        venue: 'Place Bab Jdid, Marrakech',
        summary: 'Le plus grand salon tech et startups d’Afrique réunissant leaders de l’IA, fondateurs et investisseurs.'
      },
      en: {
        title: 'GITEX Africa Morocco',
        venue: 'Place Bab Jdid, Marrakech',
        summary: 'Africa’s largest tech and startup exhibition bringing together AI leaders, founders, investors, and innovators.'
      }
    }
  },
  {
    key: 'fes-sacred-music',
    title: 'Festival de Fès des Musiques Sacrées du Monde',
    city: 'Fes',
    category: 'Music',
    month: 5,
    day: 22,
    durationDays: 9,
    venue: 'Bab Al Makina & historic venues, Fes',
    url: 'https://fesfestival.com/',
    summary: 'Iconic spiritual and world music festival uniting artists from across the Mediterranean, Africa, Asia, and Europe.',
    i18n: {
      ar: {
        title: 'مهرجان فاس للموسيقى الروحية العالمية',
        venue: 'باب الماكينة والمواقع التاريخية، فاس',
        summary: 'مهرجان عريق للموسيقى الروحية والتراث العالمي يجمع فنانين من حوض المتوسط وإفريقيا وآسيا وأوروبا.'
      },
      fr: {
        title: 'Festival de Fès des Musiques Sacrées du Monde',
        venue: 'Bab Al Makina & lieux historiques, Fès',
        summary: 'Festival emblématique de musiques spirituelles et du monde réunissant des artistes des cinq continents.'
      },
      en: {
        title: 'Fes Festival of World Sacred Music',
        venue: 'Bab Al Makina & historic venues, Fes',
        summary: 'Iconic spiritual and world music festival uniting artists from across the Mediterranean, Africa, Asia, and Europe.'
      }
    }
  },
  {
    key: 'mawazine-rabat',
    title: 'Mawazine — Rythmes du Monde',
    city: 'Rabat',
    category: 'Music',
    month: 6,
    day: 19,
    durationDays: 9,
    venue: 'OLM Souissi, Bouregreg & Rabat stages',
    url: 'https://www.mawazine.ma/',
    summary: 'One of the world’s biggest music festivals with free outdoor stages celebrating Moroccan, Arabic, African, and global stars.',
    i18n: {
      ar: {
        title: 'مهرجان موازين — إيقاعات العالم',
        venue: 'منصات السويسي وأبي رقراق والرباط',
        summary: 'أحد أكبر المهرجانات الموسيقية في العالم بمنصات مفتوحة تحتفي بنجوم المغرب والعالم العربي وإفريقيا والعالم.'
      },
      fr: {
        title: 'Mawazine — Rythmes du Monde',
        venue: 'OLM Souissi, Bouregreg & scènes de Rabat',
        summary: 'L’un des plus grands festivals de musique au monde célébrant les scènes marocaines, arabes, africaines et internationales.'
      },
      en: {
        title: 'Mawazine — Rhythms of the World',
        venue: 'OLM Souissi, Bouregreg & Rabat stages',
        summary: 'One of the world’s biggest music festivals with free outdoor stages celebrating Moroccan, Arabic, African, and global stars.'
      }
    }
  },
  {
    key: 'gnaoua-essaouira',
    title: 'Festival Gnaoua et Musiques du Monde',
    city: 'Essaouira',
    category: 'Music',
    month: 6,
    day: 25,
    durationDays: 3,
    venue: 'Place Moulay Hassan & Essaouira coast',
    url: 'https://www.festival-gnaoua.net/',
    summary: 'Celebrated fusion of Gnaoua masters with jazz, blues, reggae, and contemporary world musicians on the Atlantic coast.',
    i18n: {
      ar: {
        title: 'مهرجان كناوة وموسيقى العالم',
        venue: 'ساحة مولاي الحسن وساحل الصويرة',
        summary: 'لقاء فني يمزج بين معلمي فن كناوة وموسيقى الجاز والبلوز والريغي وموسيقى العالم بالصويرة.'
      },
      fr: {
        title: 'Festival Gnaoua et Musiques du Monde',
        venue: 'Place Moulay Hassan & côte d’Essaouira',
        summary: 'Rencontre légendaire entre maîtres gnaouas et artistes internationaux de jazz, blues et musiques du monde.'
      },
      en: {
        title: 'Gnaoua and World Music Festival',
        venue: 'Place Moulay Hassan & Essaouira coast',
        summary: 'Celebrated fusion of Gnaoua masters with jazz, blues, reggae, and contemporary world musicians on the Atlantic coast.'
      }
    }
  },
  {
    key: 'timitar-agadir',
    title: 'Festival Timitar — Signs & Cultures',
    city: 'Agadir',
    category: 'Culture',
    month: 7,
    day: 9,
    durationDays: 4,
    venue: 'Place Al Amal & Théâtre de Verdure, Agadir',
    url: 'https://www.timitar.ma/',
    summary: 'Flagship festival celebrating Amazigh heritage and music alongside international guest performers in Agadir.',
    i18n: {
      ar: {
        title: 'مهرجان تيميتار — علامات وثقافات',
        venue: 'ساحة الأمل ومسرح الهواء الطلق، أكادير',
        summary: 'مهرجان يحتفي بالتراث والموسيقى الأمازيغية إلى جانب عروض فنية من مختلف ثقافات العالم في أكادير.'
      },
      fr: {
        title: 'Festival Timitar — Signes et Cultures',
        venue: 'Place Al Amal & Théâtre de Verdure, Agadir',
        summary: 'Festival majeur célébrant la culture et la musique amazighes aux côtés d’artistes internationaux à Agadir.'
      },
      en: {
        title: 'Timitar Festival — Signs & Cultures',
        venue: 'Place Al Amal & Theatre de Verdure, Agadir',
        summary: 'Flagship festival celebrating Amazigh heritage and music alongside international guest performers in Agadir.'
      }
    }
  },
  {
    key: 'tanjazz-tangier',
    title: 'Tanjazz Festival',
    city: 'Tangier',
    category: 'Music',
    month: 9,
    day: 18,
    durationDays: 3,
    venue: 'Palais des Institutions Italiennes, Tangier',
    url: 'https://tanjazz.org/',
    summary: 'International jazz festival lighting up historic palaces and waterfront terraces overlooking the Strait of Gibraltar.',
    i18n: {
      ar: {
        title: 'مهرجان طنجاز (Tanjazz)',
        venue: 'قصر المؤسسات الإيطالية، طنجة',
        summary: 'مهرجان دولي لموسيقى الجاز يحيي القصور التاريخية وشرفات طنجة المطلة على مضيق جبل طارق.'
      },
      fr: {
        title: 'Festival Tanjazz',
        venue: 'Palais des Institutions Italiennes, Tanger',
        summary: 'Festival international de jazz animant les palais historiques et terrasses de Tanger face au détroit.'
      },
      en: {
        title: 'Tanjazz Festival',
        venue: 'Palais des Institutions Italiennes, Tangier',
        summary: 'International jazz festival lighting up historic palaces and waterfront terraces overlooking the Strait of Gibraltar.'
      }
    }
  },
  {
    key: 'dakhla-kitesurf',
    title: 'Dakhla International Wind & Kitesurf Challenge',
    city: 'Dakhla',
    category: 'Sports',
    month: 10,
    day: 10,
    durationDays: 6,
    venue: 'Dakhla Lagoon',
    url: 'https://visitmorocco.com/',
    summary: 'Watersports gathering featuring international windsurfing and kitesurfing athletes at Dakhla’s famous lagoon.',
    i18n: {
      ar: {
        title: 'بطولة الداخلة الدولية للكايت سورف والألواح الشراعية',
        venue: 'بحيرة الداخلة',
        summary: 'تظاهرة رياضية بحرية دولية تجمع أبطال التزلج الشراعي وركوب الأمواج في بحيرة الداخلة.'
      },
      fr: {
        title: 'Défi International Wind & Kitesurf de Dakhla',
        venue: 'Lagune de Dakhla',
        summary: 'Rendez-vous nautique réunissant les meilleurs riders internationaux de windsurf et kitesurf à Dakhla.'
      },
      en: {
        title: 'Dakhla International Wind & Kitesurf Challenge',
        venue: 'Dakhla Lagoon',
        summary: 'Watersports gathering featuring international windsurfing and kitesurfing athletes at Dakhla’s famous lagoon.'
      }
    }
  },
  {
    key: 'fifm-marrakech',
    title: 'Festival International du Film de Marrakech',
    city: 'Marrakech',
    category: 'Film',
    month: 11,
    day: 27,
    durationDays: 9,
    venue: 'Palais des Congrès & Jemaa el-Fna, Marrakech',
    url: 'https://marrakech-festival.com/',
    summary: 'Red-carpet international film festival hosting global directors, premieres, masterclasses, and open-air screenings.',
    i18n: {
      ar: {
        title: 'المهرجان الدولي للفيلم بمراكش (FIFM)',
        venue: 'قصر المؤتمرات وساحة جامع الفنا، مراكش',
        summary: 'تظاهرة سينمائية عالمية تستضيف المخرجين والنجوم مع عروض حصرية ولقاءات سينمائية في الهواء الطلق.'
      },
      fr: {
        title: 'Festival International du Film de Marrakech',
        venue: 'Palais des Congrès & Jemaa el-Fna, Marrakech',
        summary: 'Grand festival cinématographique international : avant-premières, masterclasses et projections en plein air.'
      },
      en: {
        title: 'Marrakech International Film Festival',
        venue: 'Palais des Congres & Jemaa el-Fna, Marrakech',
        summary: 'Red-carpet international film festival hosting global directors, premieres, masterclasses, and open-air screenings.'
      }
    }
  },
  {
    key: 'salon-auto-casablanca',
    title: 'Forum & Expo Casablanca Events',
    city: 'Casablanca',
    category: 'Expo & Forum',
    month: 12,
    day: 18,
    durationDays: 4,
    venue: 'Foire Internationale de Casablanca',
    url: 'https://visitmorocco.com/',
    summary: 'Year-end cultural, design, and lifestyle showcase hosted in Morocco’s economic capital.',
    i18n: {
      ar: {
        title: 'ملتقى ومعرض الدار البيضاء للفعاليات',
        venue: 'المعرض الدولي للدار البيضاء',
        summary: 'معرض سنوي ختامي للثقافة والتصميم والابتكار في العاصمة الاقتصادية للمغرب.'
      },
      fr: {
        title: 'Forum & Expo Casablanca Events',
        venue: 'Foire Internationale de Casablanca',
        summary: 'Rendez-vous annuel dédié à la culture, au design et aux expositions à Casablanca.'
      },
      en: {
        title: 'Casablanca Forum & Expo Events',
        venue: 'Foire Internationale de Casablanca',
        summary: 'Year-end cultural, design, and lifestyle showcase hosted in Morocco’s economic capital.'
      }
    }
  }
];

function buildAnnualEvents(now = new Date()) {
  const year = now.getUTCFullYear();
  const todayMidnight = Date.UTC(year, now.getUTCMonth(), now.getUTCDate());

  return ANNUAL_HIGHLIGHTS.map((item) => {
    let targetYear = year;
    let startMs = Date.UTC(targetYear, item.month - 1, item.day);
    // Keep events visible if within the last 14 days, otherwise advance to next year
    if (startMs < todayMidnight - 14 * 86400000) {
      targetYear += 1;
      startMs = Date.UTC(targetYear, item.month - 1, item.day);
    }
    const endMs = startMs + Math.max(0, (item.durationDays || 1) - 1) * 86400000;
    return {
      id: makeStableId('ev-annual', `${item.key}-${targetYear}`),
      title: item.title,
      summary: item.summary,
      url: item.url,
      source: 'iRadio Morocco Calendar',
      lang: 'fr',
      city: item.city,
      venue: item.venue,
      category: item.category,
      startDate: new Date(startMs).toISOString().slice(0, 10),
      endDate: new Date(endMs).toISOString().slice(0, 10),
      isFeatured: true,
      origin: 'calendar',
      i18n: item.i18n
    };
  }).sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
}

async function buildEventsPayload(maxItems = 72) {
  const annual = buildAnnualEvents();
  const results = await Promise.allSettled(
    EVENT_FEEDS.map(async (feed) => {
      const xml = await fetchRssText(feed.url, 10000);
      if (!xml) return [];
      return parseRssFeed(xml, feed)
        .filter((item) => isRelevantMoroccoEvent(item.title, item.summary, item.source))
        .slice(0, 20)
        .map((item) => {
          const text = `${item.title} ${item.summary}`;
          return {
            id: makeStableId('ev', item.url),
            title: item.title,
            summary: item.summary,
            url: item.url,
            source: item.source,
            lang: item.lang,
            city: detectMoroccoCity(text),
            venue: '',
            category: detectEventCategory(item.title, item.summary),
            startDate: item.publishedAt.slice(0, 10),
            endDate: item.publishedAt.slice(0, 10),
            isFeatured: false,
            origin: 'news'
          };
        });
    })
  );

  const feedItems = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value.length > 0) {
      feedItems.push(...r.value);
    }
  }

  const dedupedFeed = deduplicateByTitleAndUrl(feedItems)
    .sort((a, b) => String(b.startDate).localeCompare(String(a.startDate)))
    .slice(0, Math.max(0, maxItems - annual.length));

  const combined = [...annual, ...dedupedFeed];
  const cities = [...new Set(combined.map((e) => e.city).filter(Boolean))].sort();
  const categories = [...new Set(combined.map((e) => e.category).filter(Boolean))].sort();

  return {
    updatedAt: new Date().toISOString(),
    total: combined.length,
    cities,
    categories,
    items: combined
  };
}

async function main() {
  const dataDir = path.join(__dirname, '..', 'data');
  const outPath = path.join(dataDir, 'events.json');
  fs.mkdirSync(dataDir, { recursive: true });

  const payload = await buildEventsPayload(72);
  const liveNewsCount = payload.items.filter((i) => i.origin === 'news').length;

  // If all RSS event feeds failed, preserve previous event news items from disk
  if (liveNewsCount === 0 && fs.existsSync(outPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(outPath, 'utf8'));
      const prevNews = Array.isArray(prev.items) ? prev.items.filter((i) => i.origin === 'news') : [];
      if (prevNews.length > 0) {
        console.warn('[fetch-events] All RSS event feeds returned 0 items; preserving previous event news items from disk.');
        payload.items = [...payload.items, ...prevNews].slice(0, 72);
        payload.total = payload.items.length;
        payload.cities = [...new Set(payload.items.map((e) => e.city).filter(Boolean))].sort();
        payload.categories = [...new Set(payload.items.map((e) => e.category).filter(Boolean))].sort();
      }
    } catch (_) {}
  }

  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Updated data/events.json with ${payload.items.length} events (${payload.items.filter((i) => i.origin === 'calendar').length} calendar, ${payload.items.filter((i) => i.origin === 'news').length} news) across ${payload.cities.length} cities.`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Failed to update events:', err);
    process.exitCode = 1;
  });
}

module.exports = { buildEventsPayload, EVENT_FEEDS, ANNUAL_HIGHLIGHTS, buildAnnualEvents };
