const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const port = Number(process.env.PORT) || 3000;

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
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
  '.xml': 'application/xml',
  '.txt': 'text/plain'
};

let stationsCache = null;
const nowPlayingCache = new Map();
const NOW_PLAYING_TTL_MS = 15000;

function loadStations() {
  if (stationsCache) return stationsCache;
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'stations.json'), 'utf8');
    const parsed = JSON.parse(raw);
    stationsCache = new Map(parsed.map(st => [Number(st.id), st]));
  } catch (err) {
    console.error('Failed to load stations.json:', err);
    stationsCache = new Map();
  }
  return stationsCache;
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

async function fetchJsonWithTimeout(url, timeoutMs = 2800) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'iRadio-NowPlaying/1.0' }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function tryCompanionJsonMetadata(streamUrl, stationTitle) {
  let parsedUrl;
  try {
    parsedUrl = new URL(streamUrl.split('#')[0]);
  } catch (_) {
    return null;
  }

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

function probeIcyMetadata(rawUrl, stationTitle, redirects = 0) {
  return new Promise((resolve) => {
    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl.split('#')[0]);
    } catch (_) {
      return resolve(null);
    }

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

  if (!cleanStreamUrl.match(/\.m3u8(\?|$)/i) && !cleanStreamUrl.includes('proxy.iradio.ma')) {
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

  nowPlayingCache.set(station.id, { timestamp: Date.now(), data: payload });
  return payload;
}

const server = http.createServer(async (req, res) => {
  console.log(`${req.method} ${req.url}`);

  // Handle CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  const parsedReqUrl = new URL(req.url || '/', `http://localhost:${port}`);
  const urlWithoutQuery = parsedReqUrl.pathname;

  if (req.method === 'GET' && urlWithoutQuery === '/api/now-playing') {
    const stationId = Number(parsedReqUrl.searchParams.get('stationId') || parsedReqUrl.searchParams.get('id'));
    const stations = loadStations();
    const station = stations.get(stationId);

    if (!station) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Station not found' }));
      return;
    }

    try {
      const metadata = await resolveStationNowPlaying(station);
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(metadata));
    } catch (err) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ stationId: station.id, nowPlaying: null, description: null, genre: null, source: 'error' }));
    }
    return;
  }

  // Default to index.html for root
  const relativePath = urlWithoutQuery === '/' ? 'index.html' : urlWithoutQuery.replace(/^\/+/, '');
  const filePath = path.resolve(__dirname, relativePath);

  if (!filePath.startsWith(__dirname + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/html' });
    res.end('<h1>403 Forbidden</h1>');
    return;
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const mimeType = mimeTypes[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT' || error.code === 'EISDIR') {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 Not Found</h1>');
      } else {
        res.writeHead(500);
        res.end(`Server Error: ${error.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': mimeType });
      res.end(content);
    }
  });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${port}/`);
});
