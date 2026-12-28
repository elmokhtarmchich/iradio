#!/usr/bin/env node
// Automated Moroccan news aggregator for news.iradio.ma / news.html
// Writes normalized, deduplicated articles to data/news.json

const fs = require('fs');
const path = require('path');
const {
  parseRssFeed,
  fetchRssText,
  deduplicateByTitleAndUrl,
  isGenericNewsTitle
} = require('./lib/rss-fetcher');

const MAX_ITEMS = 90;
const MAX_PER_LANG = 30;
const MAX_PER_SOURCE = 6;

const NEWS_FEEDS = [
  { source: 'Hespress', lang: 'ar', url: 'https://www.hespress.com/feed' },
  { source: 'Hespress FR', lang: 'fr', url: 'https://fr.hespress.com/feed' },
  { source: 'Hespress EN', lang: 'en', url: 'https://en.hespress.com/feed' },
  { source: 'TelQuel', lang: 'fr', url: 'https://telquel.ma/feed' },
  { source: 'Yabiladi', lang: 'ar', url: 'https://www.yabiladi.com/rss/index.xml' },
  { source: 'Yabiladi FR', lang: 'fr', url: 'https://www.yabiladi.com/rss/fr.xml' },
  { source: 'Google News MA', lang: 'fr', isGoogleNews: true, url: 'https://news.google.com/rss/search?q=Maroc&hl=fr&gl=MA&ceid=MA:fr' },
  { source: 'Google News MA', lang: 'ar', isGoogleNews: true, url: 'https://news.google.com/rss/search?q=%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8&hl=ar&gl=MA&ceid=MA:ar' },
  { source: 'Google News MA', lang: 'en', isGoogleNews: true, url: 'https://news.google.com/rss/search?q=Morocco&hl=en-US&gl=US&ceid=US:en' }
];

function applyLangAndSourceQuotas(items, {
  maxItems = MAX_ITEMS,
  maxPerLang = MAX_PER_LANG,
  maxPerSource = MAX_PER_SOURCE
} = {}) {
  const deduped = deduplicateByTitleAndUrl(items)
    .filter((item) => item && !isGenericNewsTitle(item.title))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const byLang = new Map([['ar', []], ['fr', []], ['en', []]]);
  for (const item of deduped) {
    const lang = byLang.has(item.lang) ? item.lang : 'fr';
    byLang.get(lang).push(item);
  }

  const selected = [];
  for (const [, langItems] of byLang) {
    const sourceCounts = new Map();
    let langCount = 0;
    for (const item of langItems) {
      if (langCount >= maxPerLang) break;
      const srcKey = (item.source || 'unknown').toLowerCase();
      const count = sourceCounts.get(srcKey) || 0;
      if (count >= maxPerSource) continue;
      sourceCounts.set(srcKey, count + 1);
      selected.push(item);
      langCount += 1;
    }
  }

  return selected
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, maxItems);
}

async function buildNewsPayload(maxItems = MAX_ITEMS) {
  const results = await Promise.allSettled(
    NEWS_FEEDS.map(async (feed) => {
      const xml = await fetchRssText(feed.url, 10000);
      if (!xml) return { feed: `${feed.source} (${feed.lang})`, items: [] };
      const parsed = parseRssFeed(xml, feed).slice(0, 24);
      return { feed: `${feed.source} (${feed.lang})`, items: parsed };
    })
  );

  const allItems = [];
  const activeFeedCount = results.filter((r) => r.status === 'fulfilled' && r.value.items.length > 0).length;
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value.items.length > 0) {
      allItems.push(...r.value.items);
    }
  }

  const balanced = applyLangAndSourceQuotas(allItems, { maxItems });
  const activeSources = [...new Set(balanced.map((item) => item.source).filter(Boolean))].sort();

  return {
    updatedAt: new Date().toISOString(),
    total: balanced.length,
    activeFeedCount,
    sources: activeSources,
    items: balanced
  };
}

async function main() {
  const dataDir = path.join(__dirname, '..', 'data');
  const outPath = path.join(dataDir, 'news.json');
  fs.mkdirSync(dataDir, { recursive: true });

  const payload = await buildNewsPayload(MAX_ITEMS);
  if (payload.items.length === 0) {
    console.error('All news feeds returned 0 articles; keeping existing data/news.json');
    process.exitCode = 1;
    return;
  }

  const { activeFeedCount, ...diskPayload } = payload;
  fs.writeFileSync(outPath, JSON.stringify(diskPayload, null, 2) + '\n', 'utf8');
  console.log(`Updated data/news.json with ${diskPayload.items.length} articles from ${diskPayload.sources.length} sources (${activeFeedCount}/${NEWS_FEEDS.length} feeds active).`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Failed to update news:', err);
    process.exitCode = 1;
  });
}

module.exports = {
  buildNewsPayload,
  applyLangAndSourceQuotas,
  NEWS_FEEDS,
  MAX_ITEMS,
  MAX_PER_LANG,
  MAX_PER_SOURCE
};
