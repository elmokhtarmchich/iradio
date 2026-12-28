const test = require('node:test');
const assert = require('node:assert/strict');

const {
  detectMoroccoCity,
  detectEventCategory,
  normalizeSourceName,
  isGenericNewsTitle,
  isRelevantMoroccoEvent,
  parseRssFeed
} = require('./lib/rss-fetcher');
const { applyLangAndSourceQuotas } = require('./fetch-news');
const { buildAnnualEvents } = require('./fetch-events');

test('detectMoroccoCity does not confuse English/French "sale" with Rabat-Salé', () => {
  assert.equal(detectMoroccoCity('Flash sale on winter flights'), 'Morocco');
  assert.equal(detectMoroccoCity('Point de vente et sale en ligne'), 'Morocco');
  assert.equal(detectMoroccoCity('Festival à Salé ce week-end'), 'Rabat');
  assert.equal(detectMoroccoCity('Rabat-Salé-Kénitra forum'), 'Rabat');
  assert.equal(detectMoroccoCity('مهرجان في مدينة سلا'), 'Rabat');
});

test('detectEventCategory avoids misclassifying sports ceremonies as Music', () => {
  assert.equal(detectEventCategory('الاتحاد السنغالي يحتج على جوائز المغرب في حفل (كاف)', ''), 'Sports');
  assert.equal(detectEventCategory('المغرب يتحرك لاستضافة نهائي كأس العالم 2030 وحفل القرعة', ''), 'Sports');
  assert.equal(detectEventCategory('Mawazine concert à Rabat', ''), 'Music');
  assert.equal(detectEventCategory('حفل موسيقي كبير في الدار البيضاء', ''), 'Music');
});

test('isRelevantMoroccoEvent filters foreign events, airport lounges, and generic titles', () => {
  assert.equal(isRelevantMoroccoEvent('أخبار المغرب العاجلة', '', 'inews.ma'), false);
  assert.equal(isRelevantMoroccoEvent('Casablanca : Emirates ouvre un nouveau salon au Terminal 2', '', 'Air Journal'), false);
  assert.equal(isRelevantMoroccoEvent('السعودية: غدا انطلاق مهرجان تمور الأحساء المصنعة 2027', '', 'inews.ma'), false);
  assert.equal(isRelevantMoroccoEvent('المغرب ضيف شرف مهرجان خورفكان البحري بالإمارات', '', 'مدار21'), false);
  assert.equal(isRelevantMoroccoEvent('Rabat Hosts Festival Showcasing Morocco’s Historic Caftans', '', 'Barlaman Today'), true);
  assert.equal(isRelevantMoroccoEvent('Marrakech : plus de 160 artisans réunis au Salon régional de l’artisanat', '', 'Medi1 News'), true);
});

test('normalizeSourceName cleans URLs and taglines', () => {
  assert.equal(normalizeSourceName('https://inews.ma/'), 'inews.ma');
  assert.equal(normalizeSourceName('Le360 - Le média des actualités du Maroc'), 'Le360');
  assert.equal(normalizeSourceName('Yabiladi.com'), 'Yabiladi');
  assert.equal(isGenericNewsTitle('أخبار المغرب العاجلة'), true);
});

test('parseRssFeed supports Atom entries and normalizes source', () => {
  const atomXml = `<?xml version="1.0" encoding="utf-8"?>
  <feed xmlns="http://www.w3.org/2005/Atom">
    <entry>
      <title>Marrakech hosts tech summit</title>
      <link href="https://example.com/marrakech-tech" />
      <updated>2026-12-27T10:00:00Z</updated>
      <summary>Tech leaders gather in Marrakech.</summary>
    </entry>
  </feed>`;
  const parsed = parseRssFeed(atomXml, { source: 'https://www.example.com/', lang: 'en' });
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].source, 'example.com');
  assert.equal(parsed[0].city, 'Marrakech');
  assert.equal(parsed[0].url, 'https://example.com/marrakech-tech');
});

test('applyLangAndSourceQuotas balances AR/FR/EN and caps single sources', () => {
  const items = [];
  for (let i = 0; i < 20; i++) {
    items.push({
      title: `TelQuel exclusive story number ${i} about Casablanca economy`,
      url: `https://telquel.ma/story-${i}`,
      source: 'TelQuel',
      lang: 'fr',
      publishedAt: new Date(Date.UTC(2026, 11, 27, 12, i)).toISOString()
    });
  }
  for (let i = 0; i < 10; i++) {
    items.push({
      title: `Hespress Arabic headline number ${i} about Rabat`,
      url: `https://hespress.com/ar-${i}`,
      source: 'Hespress',
      lang: 'ar',
      publishedAt: new Date(Date.UTC(2026, 11, 27, 11, i)).toISOString()
    });
  }
  const balanced = applyLangAndSourceQuotas(items, { maxItems: 90, maxPerLang: 30, maxPerSource: 6 });
  assert.equal(balanced.filter((x) => x.source === 'TelQuel').length, 6);
  assert.equal(balanced.filter((x) => x.source === 'Hespress').length, 6);
});

test('buildAnnualEvents rolls past dates forward and includes i18n', () => {
  const events = buildAnnualEvents(new Date('2026-12-27T00:00:00Z'));
  assert.equal(events.length > 0, true);
  const marathon = events.find((e) => e.city === 'Marrakech' && e.category === 'Sports');
  assert.ok(marathon);
  assert.equal(marathon.startDate, '2027-01-25');
  assert.ok(marathon.i18n && marathon.i18n.ar && marathon.i18n.fr && marathon.i18n.en);
});
