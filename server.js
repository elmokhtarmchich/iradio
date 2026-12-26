const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const net = require('net');
const dns = require('dns').promises;
const zlib = require('zlib');
const crypto = require('crypto');
const { buildNewsPayload } = require('./scripts/fetch-news');
const { buildEventsPayload } = require('./scripts/fetch-events');

const port = Number(process.env.PORT) || 3000;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.woff': 'application/font-woff',
  '.ttf': 'application/font-ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'application/font-otf',
  '.wasm': 'application/wasm',
  '.m3u8': 'application/x-mpegURL',
  '.mp3': 'audio/mpeg',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const ALLOWED_ROOT_FILES = new Set([
  'index.html',
  'about.html',
  'contact.html',
  'donate.html',
  'privacy.html',
  'world.html',
  'news.html',
  'news-legal.html',
  'events.html',
  'events-legal.html',
  'submit-channel.html',
  'faq.html',
  'legal.html',
  'style.css',
  'topnav.css',
  'contact.css',
  'playerstyle.css',
  'nav.css',
  'subpages.css',
  'news-broadside.css',
  'events-terminal.css',
  'audioPlayer.js',
  'nav.js',
  'news-nav.js',
  'events-nav.js',
  'world.js',
  'news.js',
  'events.js',
  'header.js',
  'i18n.js',
  'indicator.js',
  'webbtn.js',
  'scrollhint.js',
  'offline.js',
  'script.js',
  'index.js',
  'sw.js',
  'structured-data.js',
  'stations.json',
  'manifest.webmanifest',
  'sitemap.xml',
  'robots.txt',
  'ads.txt',
  'BingSiteAuth.xml',
  '2a72c72b-55a7-4b7e-909d-03b9f47e3a98.txt',
  'Amiri-Bold.ttf',
  'full-leadgen-light.png'
]);

const ALLOWED_PUBLIC_DIRS = new Set(['favicon_io', 'icon', 'image']);
const ALLOWED_DATA_FILES = new Set(['news.json', 'events.json']);
const CLEAN_ROUTES = new Map([
  ['/world', 'world.html'],
  ['/world/', 'world.html'],
  ['/news', 'news.html'],
  ['/news/', 'news.html'],
  ['/news-legal', 'news-legal.html'],
  ['/news/legal', 'news-legal.html'],
  ['/news/legal/', 'news-legal.html'],
  ['/events', 'events.html'],
  ['/events/', 'events.html'],
  ['/events-legal', 'events-legal.html'],
  ['/events/legal', 'events-legal.html'],
  ['/events/legal/', 'events-legal.html'],
  ['/submit-channel', 'submit-channel.html'],
  ['/submit-channel/', 'submit-channel.html'],
  ['/submit', 'submit-channel.html'],
  ['/faq', 'faq.html'],
  ['/faq/', 'faq.html'],
  ['/legal', 'legal.html'],
  ['/legal/', 'legal.html'],
  ['/about', 'about.html'],
  ['/contact', 'contact.html'],
  ['/donate', 'donate.html'],
  ['/privacy', 'privacy.html']
]);

const RADIO_BROWSER_HOSTS = [
  'https://all.api.radio-browser.info',
  'https://de1.api.radio-browser.info'
];

let stationsCache = null;
let stationsCacheMtimeMs = 0;
const staticAssetCache = new Map();
const MAX_STATIC_CACHE_BYTES = 512 * 1024;
const MAX_STATIC_CACHE_ENTRIES = 160;
const nowPlayingCache = new Map();
const NOW_PLAYING_TTL_MS = 15000;
const NOW_PLAYING_MAX_CACHE = 200;

const worldCountriesCache = { data: null, timestamp: 0 };
const worldStationsCache = new Map();
const newsFeedCache = { data: null, timestamp: 0 };
const eventsFeedCache = { data: null, timestamp: 0 };
const WORLD_COUNTRIES_TTL_MS = 30 * 60 * 1000;
const WORLD_STATIONS_TTL_MS = 5 * 60 * 1000;
const FEED_CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_WORLD_CACHE = 80;
const MAX_SUBMISSION_BYTES = 16 * 1024;
const VALID_SUBMISSION_TYPES = new Set(['new', 'update', 'broken']);

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg', '.xml', '.txt']);
const IMMUTABLE_MEDIA_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.ico',
  '.woff', '.woff2', '.ttf', '.eot', '.otf', '.wasm'
]);

function getCacheControlForAsset(extname, fileName, hasVersionQuery) {
  if (fileName === 'stations.json') {
    return 'public, max-age=300, stale-while-revalidate=86400';
  }
  if (extname === '.html' || fileName === 'sw.js' || extname === '.webmanifest') {
    return 'public, max-age=0, must-revalidate';
  }
  if (IMMUTABLE_MEDIA_EXTS.has(extname)) {
    return 'public, max-age=31536000, immutable';
  }
  if (extname === '.css' || extname === '.js') {
    return hasVersionQuery
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=604800, stale-while-revalidate=86400';
  }
  if (extname === '.xml' || extname === '.txt') {
    return 'public, max-age=3600';
  }
  return 'public, max-age=86400';
}

function pickAcceptedEncoding(acceptEncodingHeader, extname, size) {
  if (!COMPRESSIBLE_EXTS.has(extname) || size < 512 || !acceptEncodingHeader) {
    return null;
  }
  const header = String(acceptEncodingHeader).toLowerCase();
  if (header.includes('br') && typeof zlib.brotliCompressSync === 'function') {
    return 'br';
  }
  if (header.includes('gzip')) {
    return 'gzip';
  }
  return null;
}

function buildEtag(stats, encoding) {
  const base = `${Math.floor(stats.mtimeMs).toString(36)}-${stats.size.toString(36)}`;
  return encoding ? `"${base}-${encoding}"` : `"${base}"`;
}

function matchesIfNoneMatch(headerValue, etag) {
  if (!headerValue || !etag) return false;
  const normalizedTarget = etag.replace(/^W\//, '');
  return String(headerValue)
    .split(',')
    .map(part => part.trim())
    .some(candidate => candidate === '*' || candidate.replace(/^W\//, '') === normalizedTarget);
}

function setStaticCacheEntry(key, value) {
  if (staticAssetCache.size >= MAX_STATIC_CACHE_ENTRIES) {
    const oldestKey = staticAssetCache.keys().next().value;
    if (oldestKey !== undefined) staticAssetCache.delete(oldestKey);
  }
  staticAssetCache.set(key, value);
}

function loadStations() {
  const stationsPath = path.join(__dirname, 'stations.json');
  try {
    const stat = fs.statSync(stationsPath);
    if (stationsCache && stat.mtimeMs === stationsCacheMtimeMs) {
      return stationsCache;
    }
    const raw = fs.readFileSync(stationsPath, 'utf8');
    const parsed = JSON.parse(raw);
    stationsCache = new Map(parsed.map(st => [Number(st.id), st]));
    stationsCacheMtimeMs = stat.mtimeMs;
  } catch (err) {
    console.error('Failed to load stations.json:', err);
    if (!stationsCache) stationsCache = new Map();
  }
  return stationsCache;
}

function isPrivateOrReservedIpv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && (parts[2] === 0 || parts[2] === 2)) return true;
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateOrReservedIp(ip) {
  if (!ip || typeof ip !== 'string') return true;
  const normalized = ip.split('%')[0].toLowerCase();
  const family = net.isIP(normalized);
  if (family === 4) {
    return isPrivateOrReservedIpv4(normalized);
  }
  if (family === 6) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('::ffff:')) {
      return isPrivateOrReservedIp(normalized.slice('::ffff:'.length));
    }
    if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) {
      return true;
    }
    if (normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('ff')) {
      return true;
    }
    return false;
  }
  return true;
}

async function resolveSafePublicUrl(rawUrl) {
  let parsedUrl;
  try {
    parsedUrl = new URL(String(rawUrl || '').split('#')[0]);
  } catch (_) {
    return null;
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return null;
  }
  if (parsedUrl.username || parsedUrl.password) {
    return null;
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    return null;
  }

  if (net.isIP(hostname)) {
    return isPrivateOrReservedIp(hostname) ? null : parsedUrl;
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records || records.length === 0) return null;
    if (records.some(r => isPrivateOrReservedIp(r.address))) {
      return null;
    }
    return parsedUrl;
  } catch (_) {
    return null;
  }
}

function fixLatin1Utf8(str) {
  if (!str || typeof str !== 'string') return '';
  if (!/[\u0080-\u00ff]/.test(str)) return str;
  try {
    const decoded = Buffer.from(str, 'latin1').toString('utf8');
    return decoded.includes('\uFFFD') ? str : decoded;
  } catch (_) {
    return str;
  }
}

function cleanMetadataString(raw, stationTitle) {
  if (!raw || typeof raw !== 'string') return null;
  let cleaned = fixLatin1Utf8(raw)
    .replace(/\0+$/g, '')
    .replace(/^\s*-\s*|\s*-\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  if (
    lower === 'unknown' ||
    lower === 'unknown - unknown' ||
    lower === 'unspecified' ||
    lower === 'genre' ||
    lower === 'streamtitle' ||
    lower === 'now playing' ||
    lower === 'n/a'
  ) {
    return null;
  }

  if (stationTitle && lower === stationTitle.trim().toLowerCase()) {
    return null;
  }

  return cleaned;
}

async function fetchJsonWithTimeout(url, timeoutMs = 2800, redirects = 0) {
  const safeUrl = await resolveSafePublicUrl(url);
  if (!safeUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(safeUrl.href, {
      signal: controller.signal,
      redirect: 'manual',
      headers: { 'User-Agent': 'iRadio-NowPlaying/1.0' }
    });
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (location && redirects < 2) {
        const nextUrl = new URL(location, safeUrl.href).href;
        return await fetchJsonWithTimeout(nextUrl, timeoutMs, redirects + 1);
      }
      return null;
    }
    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function tryCompanionJsonMetadata(streamUrl, stationTitle) {
  const parsedUrl = await resolveSafePublicUrl(streamUrl);
  if (!parsedUrl) return null;

  const origin = parsedUrl.origin;
  const pathname = parsedUrl.pathname || '';
  const hostname = parsedUrl.hostname.toLowerCase();

  // 1. AzuraCast companion API (/api/nowplaying)
  if (hostname.includes('asurahosting.com') || pathname === '/radio.mp3') {
    const npList = await fetchJsonWithTimeout(`${origin}/api/nowplaying`);
    if (Array.isArray(npList)) {
      const targetPort = parsedUrl.port;
      const match = npList.find(item => {
        const listenUrl = item?.station?.listen_url || '';
        return (targetPort && listenUrl.includes(`:${targetPort}`)) || listenUrl.includes(parsedUrl.host);
      });
      if (match) {
        const songText = cleanMetadataString(match?.now_playing?.song?.text, stationTitle);
        const desc = cleanMetadataString(match?.station?.description, stationTitle);
        if (songText || desc) {
          return {
            nowPlaying: songText,
            description: desc,
            genre: null,
            source: 'azuracast-api'
          };
        }
      }
    }
  }

  // 2. Icecast JSON status (/status-json.xsl) — skip Infomaniak (401)
  if (!hostname.includes('infomaniak.') && !hostname.includes('zeno.') && !hostname.includes('radioking.')) {
    const statusJson = await fetchJsonWithTimeout(`${origin}/status-json.xsl`);
    const rawSources = statusJson?.icestats?.source;
    if (rawSources) {
      const sources = Array.isArray(rawSources) ? rawSources : [rawSources];
      const match = sources.find(src => (src?.listenurl || '').includes(pathname)) || sources[0];
      if (match) {
        const title = cleanMetadataString(match.title || match.yp_currently_playing, stationTitle);
        const desc = cleanMetadataString(match.server_description, stationTitle);
        const genre = cleanMetadataString(match.genre, stationTitle);
        if (title || desc || genre) {
          return {
            nowPlaying: title,
            description: desc,
            genre,
            source: 'icecast-json'
          };
        }
      }
    }
  }

  // 3. Shoutcast v2 JSON stats (/stats?json=1)
  if (pathname.includes(';stream') || parsedUrl.port) {
    const statsJson = await fetchJsonWithTimeout(`${origin}/stats?json=1`);
    if (statsJson && typeof statsJson === 'object' && 'songtitle' in statsJson) {
      const songTitle = cleanMetadataString(statsJson.songtitle, stationTitle);
      const genre = cleanMetadataString(statsJson.servergenre, stationTitle);
      const serverTitle = cleanMetadataString(statsJson.servertitle, stationTitle);
      if (songTitle || genre || serverTitle) {
        return {
          nowPlaying: songTitle,
          description: serverTitle,
          genre,
          source: 'shoutcast-json'
        };
      }
    }
  }

  return null;
}

async function probeIcyMetadata(rawUrl, stationTitle, redirects = 0) {
  const parsedUrl = await resolveSafePublicUrl(rawUrl);
  if (!parsedUrl) return null;

  return new Promise((resolve) => {
    const lib = parsedUrl.protocol === 'https:' ? https : http;
    let settled = false;
    const finish = (val) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };

    const req = lib.request(
      parsedUrl,
      {
        method: 'GET',
        headers: {
          'Icy-MetaData': '1',
          'User-Agent': 'iRadio-NowPlaying/1.0'
        },
        timeout: 3500
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects < 4) {
          res.destroy();
          try {
            const nextUrl = new URL(res.headers.location, parsedUrl.href).href;
            return probeIcyMetadata(nextUrl, stationTitle, redirects + 1).then(finish);
          } catch (_) {
            return finish(null);
          }
        }

        const contentType = (res.headers['content-type'] || '').toLowerCase();
        if (contentType.includes('mpegurl')) {
          res.destroy();
          return finish({ nowPlaying: null, description: null, genre: null, source: 'hls' });
        }

        const icyDesc = cleanMetadataString(res.headers['icy-description'], stationTitle);
        const icyGenre = cleanMetadataString(res.headers['icy-genre'], stationTitle);
        const metaint = parseInt(res.headers['icy-metaint'] || '0', 10);

        if (!metaint || metaint <= 0 || metaint > 262144) {
          res.destroy();
          return finish({
            nowPlaying: null,
            description: icyDesc,
            genre: icyGenre,
            source: 'icy-headers'
          });
        }

        let buf = Buffer.alloc(0);
        const maxRead = metaint + 4096;

        res.on('data', (chunk) => {
          buf = Buffer.concat([buf, chunk]);
          if (buf.length >= metaint + 1) {
            const metaLen = buf[metaint] * 16;
            if (buf.length >= metaint + 1 + metaLen) {
              const metaRaw = buf.slice(metaint + 1, metaint + 1 + metaLen).toString('utf8');
              const match = metaRaw.match(/StreamTitle='([^']*)'/i);
              const streamTitle = match ? cleanMetadataString(match[1], stationTitle) : null;
              res.destroy();
              return finish({
                nowPlaying: streamTitle,
                description: icyDesc,
                genre: icyGenre,
                source: 'icy'
              });
            }
          }
          if (buf.length > maxRead) {
            res.destroy();
            return finish({
              nowPlaying: null,
              description: icyDesc,
              genre: icyGenre,
              source: 'icy-headers'
            });
          }
        });

        res.on('error', () => finish({ nowPlaying: null, description: icyDesc, genre: icyGenre, source: 'icy-headers' }));
        res.on('close', () => finish({ nowPlaying: null, description: icyDesc, genre: icyGenre, source: 'icy-headers' }));
      }
    );

    req.on('timeout', () => {
      req.destroy();
      finish(null);
    });
    req.on('error', () => finish(null));
    req.end();
  });
}

async function resolveStationNowPlaying(station) {
  const cached = nowPlayingCache.get(station.id);
  if (cached && Date.now() - cached.timestamp < NOW_PLAYING_TTL_MS) {
    return { ...cached.data, cached: true };
  }

  const cleanStreamUrl = (station.streamUrl || '').split('#')[0];
  let result = null;

  if (!cleanStreamUrl) {
    result = { nowPlaying: null, description: null, genre: null, source: 'none' };
  } else if (!cleanStreamUrl.match(/\.m3u8(\?|$)/i) && !cleanStreamUrl.includes('proxy.iradio.ma')) {
    result = await tryCompanionJsonMetadata(cleanStreamUrl, station.title);
    if (!result || !result.nowPlaying) {
      const icyResult = await probeIcyMetadata(cleanStreamUrl, station.title);
      if (icyResult) {
        result = {
          nowPlaying: icyResult.nowPlaying || result?.nowPlaying || null,
          description: icyResult.description || result?.description || null,
          genre: icyResult.genre || result?.genre || null,
          source: icyResult.nowPlaying ? icyResult.source : (result?.source || icyResult.source)
        };
      }
    }
  } else {
    result = { nowPlaying: null, description: null, genre: null, source: 'hls' };
  }

  const payload = {
    stationId: station.id,
    nowPlaying: result?.nowPlaying || null,
    description: result?.description || null,
    genre: result?.genre || null,
    source: result?.source || 'none',
    cached: false
  };

  if (nowPlayingCache.size >= NOW_PLAYING_MAX_CACHE) {
    const oldestKey = nowPlayingCache.keys().next().value;
    if (oldestKey !== undefined) nowPlayingCache.delete(oldestKey);
  }
  nowPlayingCache.set(station.id, { timestamp: Date.now(), data: payload });
  return payload;
}

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Content-Security-Policy', "base-uri 'self'; object-src 'none'");
}

function resolvePublicAssetPath(pathname) {
  if (!pathname || pathname.includes('\0') || pathname.includes('\\')) {
    return { status: 400, filePath: null };
  }

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch (_) {
    return { status: 400, filePath: null };
  }

  if (decoded.includes('\0') || decoded.includes('\\')) {
    return { status: 400, filePath: null };
  }

  const relativePath = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  if (!relativePath) {
    return { status: 200, filePath: path.join(__dirname, 'index.html') };
  }

  const segments = relativePath.split('/');
  if (segments.some(seg => !seg || seg === '.' || seg === '..' || seg.startsWith('.'))) {
    return { status: 403, filePath: null };
  }

  const resolvedPath = path.resolve(__dirname, relativePath);
  if (!resolvedPath.startsWith(__dirname + path.sep)) {
    return { status: 403, filePath: null };
  }

  if (segments.length === 1) {
    if (!ALLOWED_ROOT_FILES.has(segments[0])) {
      return { status: 404, filePath: null };
    }
    return { status: 200, filePath: resolvedPath };
  }

  // Only allow specific read-only public feed files inside /data (never channel-submissions.json)
  if (segments.length === 2 && segments[0] === 'data') {
    if (!ALLOWED_DATA_FILES.has(segments[1])) {
      return { status: 404, filePath: null };
    }
    const dataRoot = path.resolve(__dirname, 'data') + path.sep;
    if (!resolvedPath.startsWith(dataRoot)) {
      return { status: 403, filePath: null };
    }
    return { status: 200, filePath: resolvedPath };
  }

  if (!ALLOWED_PUBLIC_DIRS.has(segments[0])) {
    return { status: 404, filePath: null };
  }

  const dirRoot = path.resolve(__dirname, segments[0]) + path.sep;
  if (!resolvedPath.startsWith(dirRoot)) {
    return { status: 403, filePath: null };
  }

  return { status: 200, filePath: resolvedPath };
}

function sanitizeTextField(val, maxLen, singleLine = true) {
  if (typeof val !== 'string') return '';
  let out = val.trim();
  if (singleLine) {
    out = out.replace(/[\r\n\t]+/g, ' ');
  }
  return out.slice(0, maxLen);
}

function sanitizeHttpUrlField(val) {
  if (typeof val !== 'string' || !val.trim()) return '';
  try {
    const parsed = new URL(val.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href.slice(0, 500);
    }
    return '';
  } catch (_) {
    return '';
  }
}

async function fetchRadioBrowserJson(apiPath, timeoutMs = 6500) {
  for (const base of RADIO_BROWSER_HOSTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${base}${apiPath}`, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'iRadioMa-WorldExplorer/1.0 (+https://iradio.ma)',
          Accept: 'application/json'
        }
      });
      if (!res.ok) continue;
      return await res.json();
    } catch (_) {
      // Try next Radio Browser mirror
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

function readJsonFileFallback(relativeFile) {
  try {
    const fullPath = path.join(__dirname, relativeFile);
    if (!fs.existsSync(fullPath)) return null;
    return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (_) {
    return null;
  }
}

function readRequestBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  applySecurityHeaders(res);

  let parsedReqUrl;
  try {
    parsedReqUrl = new URL(req.url || '/', `http://localhost:${port}`);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const urlWithoutQuery = parsedReqUrl.pathname;

  const cleanRouteTarget = CLEAN_ROUTES.get(urlWithoutQuery.toLowerCase());
  const effectivePath = cleanRouteTarget ? `/${cleanRouteTarget}` : urlWithoutQuery;

  if (req.method === 'OPTIONS') {
    if (urlWithoutQuery === '/api/submit-channel') {
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.writeHead(204);
      res.end();
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.writeHead(204);
    res.end();
    return;
  }

  if (urlWithoutQuery === '/api/submit-channel') {
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8', Allow: 'POST, OPTIONS' });
      res.end(JSON.stringify({ success: false, message: 'Method not allowed' }));
      return;
    }

    try {
      const rawBody = await readRequestBody(req, MAX_SUBMISSION_BYTES);
      const data = JSON.parse(rawBody || '{}');
      const requestType = VALID_SUBMISSION_TYPES.has(data?.requestType) ? data.requestType : 'new';
      const channelName = sanitizeTextField(data?.channelName, 120);
      const category = sanitizeTextField(data?.category, 80);
      const country = sanitizeTextField(data?.country, 80) || 'Morocco';
      const region = sanitizeTextField(data?.region, 80);
      const language = sanitizeTextField(data?.language, 60);
      const frequency = sanitizeTextField(data?.frequency, 60);
      const streamUrl = sanitizeHttpUrlField(data?.streamUrl);
      const websiteUrl = sanitizeHttpUrlField(data?.websiteUrl);
      const logoUrl = sanitizeHttpUrlField(data?.logoUrl);
      const contactName = sanitizeTextField(data?.contactName, 120);
      const contactEmail = sanitizeTextField(data?.contactEmail, 254);
      const notes = sanitizeTextField(data?.notes, 2000, false);

      if (!channelName || !category || !region || !contactEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: false, message: 'Please fill all required fields with a valid email address.' }));
        return;
      }

      if (requestType !== 'broken' && !streamUrl) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: false, message: 'Please provide a valid http:// or https:// stream URL.' }));
        return;
      }

      const dataDir = path.join(__dirname, 'data');
      const storePath = path.join(dataDir, 'channel-submissions.json');
      fs.mkdirSync(dataDir, { recursive: true });

      let existing = [];
      if (fs.existsSync(storePath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8'));
          if (Array.isArray(parsed)) existing = parsed;
        } catch (_) {
          existing = [];
        }
      }

      const record = {
        id: `sub-${crypto.randomBytes(6).toString('hex')}`,
        submittedAt: new Date().toISOString(),
        status: 'pending',
        requestType,
        channelName,
        category,
        country,
        region,
        language,
        frequency,
        streamUrl,
        websiteUrl,
        logoUrl,
        contactName,
        contactEmail,
        notes
      };

      existing.unshift(record);
      fs.writeFileSync(storePath, JSON.stringify(existing.slice(0, 500), null, 2) + '\n', 'utf8');

      res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({
        success: true,
        id: record.id,
        message: 'Submission received! Our team will review your channel shortly.'
      }));
    } catch (err) {
      const tooLarge = err && err.message === 'PAYLOAD_TOO_LARGE';
      res.writeHead(tooLarge ? 413 : 400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        success: false,
        message: tooLarge ? 'Submission payload is too large.' : 'Invalid JSON submission.'
      }));
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD, OPTIONS' });
    res.end('Method Not Allowed');
    return;
  }

  if (urlWithoutQuery === '/api/world-countries') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

    const now = Date.now();
    if (worldCountriesCache.data && now - worldCountriesCache.timestamp < WORLD_COUNTRIES_TTL_MS) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=1800' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(worldCountriesCache.data));
      return;
    }

    const raw = await fetchRadioBrowserJson('/json/countries?order=stationcount&reverse=true&limit=140');
    const countries = Array.isArray(raw)
      ? raw
          .filter((c) => c && typeof c.iso_3166_1 === 'string' && c.iso_3166_1.length === 2 && Number(c.stationcount) >= 5)
          .map((c) => ({
            code: c.iso_3166_1.toUpperCase(),
            name: sanitizeTextField(c.name, 80) || c.iso_3166_1.toUpperCase(),
            stationCount: Number(c.stationcount) || 0
          }))
          .slice(0, 120)
      : [];

    if (countries.length > 0) {
      worldCountriesCache.data = countries;
      worldCountriesCache.timestamp = now;
    }

    res.writeHead(countries.length > 0 ? 200 : 502, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': countries.length > 0 ? 'public, max-age=1800' : 'no-store'
    });
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(countries));
    return;
  }

  if (urlWithoutQuery === '/api/world-stations') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

    const countrycode = sanitizeTextField(parsedReqUrl.searchParams.get('countrycode') || '', 2).toUpperCase().replace(/[^A-Z]/g, '');
    const tag = sanitizeTextField(parsedReqUrl.searchParams.get('tag') || '', 40).toLowerCase().replace(/[^a-z0-9\s-]/g, '');
    const name = sanitizeTextField(parsedReqUrl.searchParams.get('name') || '', 60);
    const rawOrder = sanitizeTextField(parsedReqUrl.searchParams.get('order') || 'clickcount', 20);
    const order = ['clickcount', 'votes', 'name', 'bitrate'].includes(rawOrder) ? rawOrder : 'clickcount';
    const limit = Math.min(60, Math.max(12, parseInt(parsedReqUrl.searchParams.get('limit') || '36', 10) || 36));
    const offset = Math.max(0, Math.min(1000, parseInt(parsedReqUrl.searchParams.get('offset') || '0', 10) || 0));

    const query = new URLSearchParams({
      hidebroken: 'true',
      order,
      reverse: order === 'name' ? 'false' : 'true',
      limit: String(limit),
      offset: String(offset)
    });
    if (countrycode.length === 2) query.set('countrycode', countrycode);
    if (tag) query.set('tag', tag);
    if (name) query.set('name', name);

    const cacheKey = query.toString();
    const cached = worldStationsCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < WORLD_STATIONS_TTL_MS) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(cached.data));
      return;
    }

    const raw = await fetchRadioBrowserJson(`/json/stations/search?${cacheKey}`);
    const stations = Array.isArray(raw)
      ? raw
          .map((s) => {
            const streamUrl = sanitizeHttpUrlField(s?.url_resolved || s?.url || '');
            if (!streamUrl) return null;
            return {
              id: sanitizeTextField(s?.stationuuid || '', 64),
              name: sanitizeTextField(s?.name || 'Untitled Station', 110),
              country: sanitizeTextField(s?.country || '', 70),
              countryCode: sanitizeTextField(s?.countrycode || '', 2).toUpperCase(),
              state: sanitizeTextField(s?.state || '', 60),
              language: sanitizeTextField(s?.language || '', 50),
              tags: sanitizeTextField(s?.tags || '', 120),
              favicon: sanitizeHttpUrlField(s?.favicon || ''),
              homepage: sanitizeHttpUrlField(s?.homepage || ''),
              codec: sanitizeTextField(s?.codec || '', 16),
              bitrate: Number(s?.bitrate) || 0,
              votes: Number(s?.votes) || 0,
              clickCount: Number(s?.clickcount) || 0,
              hls: Number(s?.hls) === 1,
              streamUrl
            };
          })
          .filter(Boolean)
      : [];

    if (stations.length > 0) {
      if (worldStationsCache.size >= MAX_WORLD_CACHE) {
        const oldestKey = worldStationsCache.keys().next().value;
        if (oldestKey !== undefined) worldStationsCache.delete(oldestKey);
      }
      worldStationsCache.set(cacheKey, { timestamp: Date.now(), data: stations });
    }

    res.writeHead(stations.length > 0 || Array.isArray(raw) ? 200 : 502, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300'
    });
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(stations));
    return;
  }

  if (urlWithoutQuery === '/api/news') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    const now = Date.now();
    if (newsFeedCache.data && now - newsFeedCache.timestamp < FEED_CACHE_TTL_MS) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(newsFeedCache.data));
      return;
    }

    const diskFallback = readJsonFileFallback('data/news.json');
    if (diskFallback && Array.isArray(diskFallback.items) && diskFallback.items.length > 0) {
      newsFeedCache.data = diskFallback;
      newsFeedCache.timestamp = now;
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(diskFallback));
      return;
    }

    try {
      const fresh = await buildNewsPayload(84);
      newsFeedCache.data = fresh;
      newsFeedCache.timestamp = now;
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(fresh));
    } catch (_) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ updatedAt: new Date().toISOString(), total: 0, sources: [], items: [] }));
    }
    return;
  }

  if (urlWithoutQuery === '/api/events') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    const now = Date.now();
    if (eventsFeedCache.data && now - eventsFeedCache.timestamp < FEED_CACHE_TTL_MS) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(eventsFeedCache.data));
      return;
    }

    const diskFallback = readJsonFileFallback('data/events.json');
    if (diskFallback && Array.isArray(diskFallback.items) && diskFallback.items.length > 0) {
      eventsFeedCache.data = diskFallback;
      eventsFeedCache.timestamp = now;
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(diskFallback));
      return;
    }

    try {
      const fresh = await buildEventsPayload(72);
      eventsFeedCache.data = fresh;
      eventsFeedCache.timestamp = now;
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(fresh));
    } catch (_) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ updatedAt: new Date().toISOString(), total: 0, cities: [], categories: [], items: [] }));
    }
    return;
  }

  if (urlWithoutQuery === '/api/stations') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

    const stationsList = Array.from(loadStations().values());
    const payload = JSON.stringify(stationsList);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=86400'
    });
    res.end(req.method === 'HEAD' ? undefined : payload);
    return;
  }

  if (urlWithoutQuery === '/api/now-playing') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

    const rawId = parsedReqUrl.searchParams.get('stationId') || parsedReqUrl.searchParams.get('id');
    const stationId = Number(rawId);
    if (!Number.isInteger(stationId) || stationId <= 0) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Invalid stationId' }));
      return;
    }

    const stations = loadStations();
    const station = stations.get(stationId);

    if (!station) {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Station not found' }));
      return;
    }

    try {
      const metadata = await resolveStationNowPlaying(station);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(metadata));
    } catch (_) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ stationId: station.id, nowPlaying: null, description: null, genre: null, source: 'error' }));
    }
    return;
  }

  const assetCheck = resolvePublicAssetPath(effectivePath);
  if (!assetCheck.filePath) {
    res.writeHead(assetCheck.status, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(assetCheck.status === 403 ? '<h1>403 Forbidden</h1>' : assetCheck.status === 400 ? '<h1>400 Bad Request</h1>' : '<h1>404 Not Found</h1>');
    return;
  }

  const extname = String(path.extname(assetCheck.filePath)).toLowerCase();
  const fileName = path.basename(assetCheck.filePath);
  const mimeType = mimeTypes[extname] || 'application/octet-stream';
  const hasVersionQuery = parsedReqUrl.searchParams.has('v');
  const cacheControl = getCacheControlForAsset(extname, fileName, hasVersionQuery);

  fs.stat(assetCheck.filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(statErr && statErr.code !== 'ENOENT' && statErr.code !== 'EISDIR' ? 500 : 404, {
        'Content-Type': statErr && statErr.code !== 'ENOENT' && statErr.code !== 'EISDIR'
          ? 'text/plain; charset=utf-8'
          : 'text/html; charset=utf-8'
      });
      res.end(statErr && statErr.code !== 'ENOENT' && statErr.code !== 'EISDIR'
        ? 'Internal Server Error'
        : '<h1>404 Not Found</h1>');
      return;
    }

    const encoding = pickAcceptedEncoding(req.headers['accept-encoding'], extname, stats.size);
    const etag = buildEtag(stats, encoding);
    const lastModified = stats.mtime.toUTCString();

    const responseHeaders = {
      'Content-Type': mimeType,
      'Cache-Control': cacheControl,
      'ETag': etag,
      'Last-Modified': lastModified
    };
    if (COMPRESSIBLE_EXTS.has(extname)) {
      responseHeaders['Vary'] = 'Accept-Encoding';
    }

    const ifNoneMatch = req.headers['if-none-match'];
    const ifModifiedSince = req.headers['if-modified-since'];
    if (
      (ifNoneMatch && matchesIfNoneMatch(ifNoneMatch, etag)) ||
      (!ifNoneMatch && ifModifiedSince && Date.parse(ifModifiedSince) >= Math.floor(stats.mtimeMs / 1000) * 1000)
    ) {
      res.writeHead(304, {
        'Cache-Control': cacheControl,
        'ETag': etag,
        'Last-Modified': lastModified,
        ...(COMPRESSIBLE_EXTS.has(extname) ? { 'Vary': 'Accept-Encoding' } : {})
      });
      res.end();
      return;
    }

    const cacheKey = `${assetCheck.filePath}:${Math.floor(stats.mtimeMs)}:${encoding || 'raw'}`;
    const cachedBody = staticAssetCache.get(cacheKey);
    if (cachedBody) {
      if (encoding) responseHeaders['Content-Encoding'] = encoding;
      responseHeaders['Content-Length'] = String(cachedBody.length);
      res.writeHead(200, responseHeaders);
      res.end(req.method === 'HEAD' ? undefined : cachedBody);
      return;
    }

    fs.readFile(assetCheck.filePath, (readErr, rawContent) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Server Error');
        return;
      }

      let body = rawContent;
      if (encoding === 'br') {
        body = zlib.brotliCompressSync(rawContent, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 }
        });
      } else if (encoding === 'gzip') {
        body = zlib.gzipSync(rawContent, { level: 6 });
      }

      if (rawContent.length <= MAX_STATIC_CACHE_BYTES) {
        setStaticCacheEntry(cacheKey, body);
      }

      if (encoding) responseHeaders['Content-Encoding'] = encoding;
      responseHeaders['Content-Length'] = String(body.length);
      res.writeHead(200, responseHeaders);
      res.end(req.method === 'HEAD' ? undefined : body);
    });
  });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${port}/`);
});
