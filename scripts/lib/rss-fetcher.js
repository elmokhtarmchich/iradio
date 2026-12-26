// Shared RSS fetching, safe XML parsing, deduplication, and Morocco classifiers
// Used by scripts/fetch-news.js, scripts/fetch-events.js, and server.js API endpoints.

const CRYPTO = require('crypto');

const HTML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  hellip: '...',
  ndash: '–',
  mdash: '—',
  laquo: '«',
  raquo: '»'
};

function decodeHtmlEntities(input) {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (full, name) => {
      const lower = name.toLowerCase();
      return Object.prototype.hasOwnProperty.call(HTML_ENTITIES, lower) ? HTML_ENTITIES[lower] : full;
    });
}

function stripHtml(input) {
  if (!input || typeof input !== 'string') return '';
  return decodeHtmlEntities(input)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = decodeHtmlEntities(rawUrl).trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch (_) {
    return '';
  }
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(re);
  return match ? match[1] : '';
}

function extractImageFromItem(block) {
  const mediaMatch = block.match(/<(?:media:content|media:thumbnail|enclosure)[^>]+url=["']([^"']+)["'][^>]*>/i);
  if (mediaMatch) {
    const safe = sanitizeHttpUrl(mediaMatch[1]);
    if (safe && /\.(?:jpe?g|png|webp|gif)(?:\?|$)/i.test(safe)) return safe;
    if (safe && /media|image|img|cdn|photo|thumb/i.test(mediaMatch[0])) return safe;
  }
  const desc = decodeHtmlEntities(extractTag(block, 'description') + ' ' + extractTag(block, 'content:encoded'));
  const imgMatch = desc.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch) {
    return sanitizeHttpUrl(imgMatch[1]);
  }
  return '';
}

function detectNewsCategory(title, summary) {
  const raw = `${title} ${summary}`;
  const text = raw.toLowerCase();
  if (/\bCAN\b/.test(raw) || /\b(football|coupe|botola|sport|sports|match|marathon|tennis|olympic|olympique|motorsport|fifa|caf)\b/.test(text) || /(lions de l'atlas|كرة|رياضة|المنتخب|الوداد|الرجاء|مباراة|بطولة|كأس)/.test(text)) {
    return 'Sports';
  }
  if (/\b(economy|economic|bank|banque|bourse|budget|gdp|pib|invest|investment|startup|tech|digital|cyber|energy|finance)\b/.test(text) || /(économ|marché|énergie|اقتصاد|بنك|بورصة|استثمار|تكنولوجيا|طاقة|مالية)/.test(text)) {
    return 'Economy';
  }
  if (/\b(festival|concert|music|cinema|film|culture|expo|exhibition|art|theatre|book|livre|mawazine|gnaoua)\b/.test(text) || /(مهرجان|ثقافة|سينما|فيلم|فن|موسيقى|معرض|كتاب)/.test(text)) {
    return 'Culture';
  }
  if (/\b(gouvernement|parlement|diplomat|election|elect|politics|political|politique|sahara|onu|king|royal)\b/.test(text) || /(roi |mohammed vi|minist|élection|حكومة|برلمان|الملك|دبلوماسي|وزير|سياسة|الصحراء|مجلس)/.test(text)) {
    return 'Politics';
  }
  if (/\b(weather|health|education|school|society|social|rain|scholarship)\b/.test(text) || /(météo|pluie|route|santé|éducation|école|ecole|société|طقس|أمطار|صحة|تعليم|مجتمع|شغل|ماء)/.test(text)) {
    return 'Society';
  }
  return 'Morocco';
}

const MOROCCO_CITIES = [
  { city: 'Casablanca', regex: /\b(casablanca|casa)\b|الدار البيضاء|كازابلانكا/i },
  { city: 'Rabat', regex: /\b(rabat|salé|sale)\b|الرباط|سلا/i },
  { city: 'Marrakech', regex: /\b(marrakech|marrakesh)\b|مراكش/i },
  { city: 'Tangier', regex: /\b(tangier|tanger)\b|طنجة/i },
  { city: 'Fes', regex: /\b(fes|fès|fez)\b|فاس/i },
  { city: 'Agadir', regex: /\bagadir\b|أكادير|اكادير/i },
  { city: 'Essaouira', regex: /\b(essaouira|gnaoua)\b|الصويرة/i },
  { city: 'Meknes', regex: /\b(meknes|meknès)\b|مكناس/i },
  { city: 'Oujda', regex: /\boujda\b|وجدة/i },
  { city: 'Tetouan', regex: /\b(tetouan|tétouan)\b|تطوان/i },
  { city: 'Chefchaouen', regex: /\bchefchaouen\b|شفشاون/i },
  { city: 'Dakhla', regex: /\bdakhla\b|الداخلة/i },
  { city: 'Laayoune', regex: /\b(laayoune|laâyoune)\b|العيون/i },
  { city: 'Ouarzazate', regex: /\bouarzazate\b|ورزازات/i },
  { city: 'Ifrane', regex: /\bifrane\b|إفران/i },
  { city: 'Kenitra', regex: /\b(kenitra|kénitra)\b|القنيطرة/i },
  { city: 'El Jadida', regex: /\bel jadida\b|الجديدة/i }
];

function detectMoroccoCity(text) {
  const input = String(text || '');
  for (const entry of MOROCCO_CITIES) {
    if (entry.regex.test(input)) {
      return entry.city;
    }
  }
  return 'Morocco';
}

function detectEventCategory(title, summary) {
  const text = `${title} ${summary}`.toLowerCase();
  if (/(music|musique|concert|mawazine|gnaoua|timitar|dj |jazz|rap|موسيقى|حفل|موازين|كناوة|تيميتار|غناء)/.test(text)) {
    return 'Music';
  }
  if (/(film|cinema|cinéma|fifm|screen|movie|سينما|فيلم)/.test(text)) {
    return 'Film';
  }
  if (/(tech|gitex|startup|digital|ai |cyber|innovation|hackathon|تكنولوجيا|رقمي|الابتكار|ذكاء)/.test(text)) {
    return 'Tech & Business';
  }
  if (/(marathon|sport|football|cup|coupe|tournoi|race|course|triathlon|surf|ماراثون|رياضة|بطولة|كأس)/.test(text)) {
    return 'Sports';
  }
  if (/(salon|expo|exhibition|forum|summit|conference|conférence|siel|book|livre|معرض|ملتقى|مؤتمر|منتدى|ندوة|كتاب)/.test(text)) {
    return 'Expo & Forum';
  }
  if (/(festival|culture|art|theatre|théâtre|heritage|مهرجان|ثقافة|فن|مسرح|تراث)/.test(text)) {
    return 'Culture';
  }
  return 'Festival';
}

function makeStableId(prefix, seed) {
  return `${prefix}-${CRYPTO.createHash('sha1').update(String(seed)).digest('hex').slice(0, 12)}`;
}

function parseRssFeed(xml, feedMeta) {
  if (!xml || typeof xml !== 'string') return [];
  const items = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  for (const block of itemMatches) {
    const rawTitle = extractTag(block, 'title');
    let title = stripHtml(rawTitle);
    const link = sanitizeHttpUrl(extractTag(block, 'link') || extractTag(block, 'guid'));
    if (!title || !link) continue;

    // Google News titles often end with " - Source Name"
    let source = feedMeta.source;
    if (feedMeta.isGoogleNews) {
      const sourceTag = stripHtml(extractTag(block, 'source'));
      if (sourceTag) {
        source = sourceTag;
        const suffix = ` - ${sourceTag}`;
        if (title.endsWith(suffix)) {
          title = title.slice(0, -suffix.length).trim();
        }
      } else {
        const dashIdx = title.lastIndexOf(' - ');
        if (dashIdx > 20) {
          source = title.slice(dashIdx + 3).trim();
          title = title.slice(0, dashIdx).trim();
        }
      }
    }

    const rawDesc = extractTag(block, 'description') || extractTag(block, 'content:encoded');
    let summary = stripHtml(rawDesc);
    if (feedMeta.isGoogleNews && summary.length > 0 && summary.toLowerCase().startsWith(title.toLowerCase().slice(0, 24))) {
      summary = '';
    }
    if (summary.length > 260) {
      summary = summary.slice(0, 257).replace(/\s+\S*$/, '') + '…';
    }

    const rawDate = stripHtml(extractTag(block, 'pubDate') || extractTag(block, 'dc:date'));
    const parsedDate = rawDate ? new Date(rawDate) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();

    const imageUrl = extractImageFromItem(block);
    const category = detectNewsCategory(title, summary);

    items.push({
      id: makeStableId('n', link),
      title: title.slice(0, 220),
      summary,
      url: link,
      source: source.slice(0, 60),
      lang: feedMeta.lang,
      category,
      city: detectMoroccoCity(`${title} ${summary}`),
      imageUrl,
      publishedAt
    });
  }

  return items;
}

async function fetchRssText(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; iRadioMaFeedBot/1.0; +https://iradio.ma)',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8'
      }
    });
    if (!res.ok) return '';
    return await res.text();
  } catch (_) {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function deduplicateByTitleAndUrl(items) {
  const seenUrls = new Set();
  const seenTitles = new Set();
  const out = [];
  for (const item of items) {
    const urlKey = (item.url || '').toLowerCase();
    const titleKey = (item.title || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 80);
    if (!urlKey || seenUrls.has(urlKey) || (titleKey.length > 18 && seenTitles.has(titleKey))) {
      continue;
    }
    seenUrls.add(urlKey);
    if (titleKey.length > 18) seenTitles.add(titleKey);
    out.push(item);
  }
  return out;
}

module.exports = {
  decodeHtmlEntities,
  stripHtml,
  sanitizeHttpUrl,
  parseRssFeed,
  fetchRssText,
  deduplicateByTitleAndUrl,
  detectMoroccoCity,
  detectEventCategory,
  detectNewsCategory,
  makeStableId
};
