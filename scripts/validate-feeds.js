#!/usr/bin/env node
// Validates data/news.json and data/events.json structure, URLs, dates, and invariants.

const fs = require('fs');
const path = require('path');
const { isGenericNewsTitle } = require('./lib/rss-fetcher');

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function isValidHttpUrl(value) {
  if (typeof value !== 'string' || !value) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value)) return false;
  return !Number.isNaN(Date.parse(value));
}

function validateNews(newsPath) {
  const data = JSON.parse(fs.readFileSync(newsPath, 'utf8'));
  assert(isValidIsoDate(data.updatedAt), 'news.json: invalid updatedAt');
  assert(Array.isArray(data.items) && data.items.length > 0, 'news.json: items must be a non-empty array');
  assert(data.total === data.items.length, 'news.json: total mismatch');
  assert(Array.isArray(data.sources) && data.sources.length > 0, 'news.json: sources must be non-empty');

  const ids = new Set();
  for (const [idx, item] of data.items.entries()) {
    assert(typeof item.id === 'string' && item.id.length > 0, `news.json[${idx}]: missing id`);
    assert(!ids.has(item.id), `news.json[${idx}]: duplicate id ${item.id}`);
    ids.add(item.id);
    assert(typeof item.title === 'string' && !isGenericNewsTitle(item.title), `news.json[${idx}]: invalid/generic title`);
    assert(isValidHttpUrl(item.url), `news.json[${idx}]: invalid url`);
    assert(['ar', 'fr', 'en'].includes(item.lang), `news.json[${idx}]: invalid lang ${item.lang}`);
    assert(typeof item.source === 'string' && item.source.length > 0, `news.json[${idx}]: missing source`);
    assert(isValidIsoDate(item.publishedAt), `news.json[${idx}]: invalid publishedAt`);
  }
  return data.items.length;
}

function validateEvents(eventsPath) {
  const data = JSON.parse(fs.readFileSync(eventsPath, 'utf8'));
  assert(isValidIsoDate(data.updatedAt), 'events.json: invalid updatedAt');
  assert(Array.isArray(data.items) && data.items.length > 0, 'events.json: items must be a non-empty array');
  assert(data.total === data.items.length, 'events.json: total mismatch');
  assert(Array.isArray(data.cities) && data.cities.length > 0, 'events.json: cities must be non-empty');
  assert(Array.isArray(data.categories) && data.categories.length > 0, 'events.json: categories must be non-empty');

  const ids = new Set();
  let calendarCount = 0;
  for (const [idx, item] of data.items.entries()) {
    assert(typeof item.id === 'string' && item.id.length > 0, `events.json[${idx}]: missing id`);
    assert(!ids.has(item.id), `events.json[${idx}]: duplicate id ${item.id}`);
    ids.add(item.id);
    assert(typeof item.title === 'string' && item.title.length >= 6, `events.json[${idx}]: invalid title`);
    assert(isValidHttpUrl(item.url), `events.json[${idx}]: invalid url`);
    assert(item.origin === 'calendar' || item.origin === 'news', `events.json[${idx}]: invalid origin ${item.origin}`);
    assert(/^\d{4}-\d{2}-\d{2}$/.test(item.startDate), `events.json[${idx}]: invalid startDate ${item.startDate}`);
    assert(/^\d{4}-\d{2}-\d{2}$/.test(item.endDate), `events.json[${idx}]: invalid endDate ${item.endDate}`);
    assert(item.endDate >= item.startDate, `events.json[${idx}]: endDate before startDate`);
    if (item.origin === 'calendar') calendarCount += 1;
  }
  assert(calendarCount > 0, 'events.json: must contain at least one calendar event');
  return { total: data.items.length, calendarCount };
}

function main() {
  const dataDir = path.join(__dirname, '..', 'data');
  const newsCount = validateNews(path.join(dataDir, 'news.json'));
  const evStats = validateEvents(path.join(dataDir, 'events.json'));
  console.log(`Validated data/news.json (${newsCount} items) and data/events.json (${evStats.total} items, ${evStats.calendarCount} calendar).`);
}

if (require.main === module) {
  main();
}

module.exports = { validateNews, validateEvents };
