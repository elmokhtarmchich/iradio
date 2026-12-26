#!/usr/bin/env node
// Automated Moroccan news aggregator for news.iradio.ma / news.html
// Writes normalized, deduplicated articles to data/news.json

const fs = require('fs');
const path = require('path');
const {
  parseRssFeed,
  fetchRssText,
  deduplicateByTitleAndUrl
} = require('./lib/rss-fetcher');

const NEWS_FEEDS = [
  { source: 'Hespress', lang: 'ar', url: 'https://www.hespress.com/feed' },
  { source: 'Hespress FR', lang: 'fr', url: 'https://fr.hespress.com/feed' },
  { source: 'Hespress EN', lang: 'en', url: 'https://en.hespress.com/feed' },
  { source: 'TelQuel', lang: 'fr', url: 'https://telquel.ma/feed' },
  { source: 'Yabiladi', lang: 'ar', url: 'https://www.yabiladi.com/rss/index.xml' },
  { source: 'Yabiladi FR', lang: 'fr', url: 'https://www.yabiladi.com/rss/fr.xml' },
  { source: 'Google News MA', lang: 'fr', isGoogleNews: true, url: 'https://news.google.com/rss/search?q=Maroc&hl=fr&gl=MA&ceid=MA:fr' },
  { source: 'Google News MA', lang: 'ar', isGoogleNews: true, url: 'https://news.google.com/rss/search?q=%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8&hl=ar&gl=MA&ceid=MA:ar' }
];

async function buildNewsPayload(maxItems = 84) {
  const results = await Promise.allSettled(
    NEWS_FEEDS.map(async (feed) => {
      const xml = await fetchRssText(feed.url, 10000);
      if (!xml) return { feed: feed.source, items: [] };
      const parsed = parseRssFeed(xml, feed).slice(0, 18);
      return { feed: feed.source, items: parsed };
    })
  );

  const allItems = [];
  const activeSources = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value.items.length > 0) {
      activeSources.push(r.value.feed);
      allItems.push(...r.value.items);
    }
  }

  const deduped = deduplicateByTitleAndUrl(allItems)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, maxItems);

  return {
    updatedAt: new Date().toISOString(),
    total: deduped.length,
    sources: [...new Set(activeSources)],
    items: deduped
  };
}

async function main() {
  const dataDir = path.join(__dirname, '..', 'data');
  const outPath = path.join(dataDir, 'news.json');
  fs.mkdirSync(dataDir, { recursive: true });

  const payload = await buildNewsPayload(84);
  if (payload.items.length === 0 && fs.existsSync(outPath)) {
    console.warn('No live news items retrieved; keeping existing data/news.json');
    return;
  }

  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Updated data/news.json with ${payload.items.length} articles from ${payload.sources.length} feeds.`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Failed to update news:', err);
    process.exitCode = 1;
  });
}

module.exports = { buildNewsPayload, NEWS_FEEDS };
