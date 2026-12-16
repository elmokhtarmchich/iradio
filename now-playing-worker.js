// Cloudflare Worker for /api/now-playing on iradio.ma
// Map route in Cloudflare Dashboard -> Workers Routes: iradio.ma/api/now-playing*

const NOW_PLAYING_TTL_SECONDS = 15;
const STATIONS_TTL_MS = 5 * 60 * 1000;

let cachedStations = null;
let cachedStationsAt = 0;

function cleanMetadataString(raw, stationTitle) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw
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

function isBlockedHostname(hostname) {
  const host = (hostname || '').toLowerCase();
  if (!host) return true;
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  // Block raw IPv4/IPv6 private, loopback, link-local, and metadata literals
  if (/^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) {
    return true;
  }
  if (host === '[::1]' || host === '[::]' || host.startsWith('[fe8') || host.startsWith('[fc') || host.startsWith('[fd')) {
    return true;
  }
  return false;
}

function parseSafePublicHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').split('#')[0]);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.username || parsed.password) return null;
    if (isBlockedHostname(parsed.hostname)) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

async function fetchJsonWithTimeout(rawUrl, timeoutMs = 2800, redirects = 0) {
  const safeUrl = parseSafePublicHttpUrl(rawUrl);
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
      const loc = res.headers.get('location');
      if (loc && redirects < 2) {
        return await fetchJsonWithTimeout(new URL(loc, safeUrl.href).href, timeoutMs, redirects + 1);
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

async function tryZenoSseMetadata(streamUrl, stationTitle) {
  const parsed = parseSafePublicHttpUrl(streamUrl);
  if (!parsed) return null;
  const host = parsed.hostname.toLowerCase();
  if (!host.includes('zeno.fm') && !host.includes('zenolive.com')) return null;

  const mountId = parsed.pathname.split('/').filter(Boolean).pop();
  if (!mountId || !/^[a-z0-9_-]+$/i.test(mountId)) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2800);
  let reader = null;
  try {
    const res = await fetch(`https://api.zeno.fm/mounts/metadata/subscribe/${encodeURIComponent(mountId)}`, {
      signal: controller.signal,
      headers: { Accept: 'text/event-stream' }
    });
    if (!res.ok || !res.body) return null;

    reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = '';
    while (text.length < 4096) {
      const { value, done } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      const dataMatch = text.match(/data:\s*(\{[^\n\r]*\})/);
      if (dataMatch) {
        const parsedJson = JSON.parse(dataMatch[1]);
        const songTitle = cleanMetadataString(parsedJson.streamTitle, stationTitle);
        if (songTitle) {
          return {
            nowPlaying: songTitle,
            description: null,
            genre: null,
            source: 'zeno-sse'
          };
        }
        break;
      }
    }
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
    try {
      await reader?.cancel();
    } catch (_) {}
  }
  return null;
}

async function tryCompanionJsonMetadata(streamUrl, stationTitle) {
  const zenoResult = await tryZenoSseMetadata(streamUrl, stationTitle);
  if (zenoResult) return zenoResult;

  const parsedUrl = parseSafePublicHttpUrl(streamUrl);
  if (!parsedUrl) return null;

  const origin = parsedUrl.origin;
  const pathname = parsedUrl.pathname || '';
  const hostname = parsedUrl.hostname.toLowerCase();

  // 1. AzuraCast companion API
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

  // 2. Icecast JSON status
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

  // 3. Shoutcast v2 JSON stats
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
  const safeUrl = parseSafePublicHttpUrl(rawUrl);
  if (!safeUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3200);
  let reader = null;

  try {
    const res = await fetch(safeUrl.href, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'Icy-MetaData': '1',
        'User-Agent': 'iRadio-NowPlaying/1.0'
      }
    });

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (loc && redirects < 4) {
        clearTimeout(timer);
        return await probeIcyMetadata(new URL(loc, safeUrl.href).href, stationTitle, redirects + 1);
      }
      return null;
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('mpegurl')) {
      return { nowPlaying: null, description: null, genre: null, source: 'hls' };
    }

    const icyDesc = cleanMetadataString(res.headers.get('icy-description'), stationTitle);
    const icyGenre = cleanMetadataString(res.headers.get('icy-genre'), stationTitle);
    const metaint = parseInt(res.headers.get('icy-metaint') || '0', 10);

    if (!metaint || metaint <= 0 || metaint > 262144 || !res.body) {
      return {
        nowPlaying: null,
        description: icyDesc,
        genre: icyGenre,
        source: 'icy-headers'
      };
    }

    reader = res.body.getReader();
    const chunks = [];
    let totalBytes = 0;
    const maxRead = metaint + 4096;

    while (totalBytes < maxRead) {
      const { value, done } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      totalBytes += value.byteLength;

      if (totalBytes >= metaint + 1) {
        const merged = new Uint8Array(totalBytes);
        let offset = 0;
        for (const chunk of chunks) {
          merged.set(chunk, offset);
          offset += chunk.byteLength;
        }
        const metaLen = merged[metaint] * 16;
        if (totalBytes >= metaint + 1 + metaLen) {
          const metaSlice = merged.slice(metaint + 1, metaint + 1 + metaLen);
          const metaRaw = new TextDecoder('utf-8', { fatal: false }).decode(metaSlice);
          const match = metaRaw.match(/StreamTitle='([^']*)'/i);
          const streamTitle = match ? cleanMetadataString(match[1], stationTitle) : null;
          return {
            nowPlaying: streamTitle,
            description: icyDesc,
            genre: icyGenre,
            source: 'icy'
          };
        }
      }
    }

    return {
      nowPlaying: null,
      description: icyDesc,
      genre: icyGenre,
      source: 'icy-headers'
    };
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
    try {
      await reader?.cancel();
    } catch (_) {}
  }
}

async function loadStationsList(requestUrl) {
  if (cachedStations && Date.now() - cachedStationsAt < STATIONS_TTL_MS) {
    return cachedStations;
  }

  const origin = new URL(requestUrl).origin;
  const candidates = [
    `${origin}/api/stations`,
    `${origin}/stations.json?v=worker`
  ];

  for (const url of candidates) {
    const data = await fetchJsonWithTimeout(url, 3000);
    if (Array.isArray(data) && data.length > 0) {
      cachedStations = new Map(data.map(st => [Number(st.id), st]));
      cachedStationsAt = Date.now();
      return cachedStations;
    }
  }

  return cachedStations || new Map();
}

export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'X-Content-Type-Options': 'nosniff'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { ...corsHeaders, Allow: 'GET, HEAD, OPTIONS' }
      });
    }

    const reqUrl = new URL(request.url);
    const rawId = reqUrl.searchParams.get('stationId') || reqUrl.searchParams.get('id');
    const stationId = Number(rawId);

    if (!Number.isInteger(stationId) || stationId <= 0) {
      return new Response(JSON.stringify({ error: 'Invalid stationId' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' }
      });
    }

    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const cacheKey = new Request(`${reqUrl.origin}/api/now-playing?stationId=${stationId}`, { method: 'GET' });
    if (cache) {
      const edgeCached = await cache.match(cacheKey);
      if (edgeCached) {
        const cloned = new Response(request.method === 'HEAD' ? null : edgeCached.body, edgeCached);
        Object.entries(corsHeaders).forEach(([k, v]) => cloned.headers.set(k, v));
        return cloned;
      }
    }

    const stations = await loadStationsList(request.url);
    const station = stations.get(stationId);
    if (!station) {
      return new Response(JSON.stringify({ error: 'Station not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' }
      });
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

    const jsonResponse = new Response(request.method === 'HEAD' ? null : JSON.stringify(payload), {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': `public, max-age=${NOW_PLAYING_TTL_SECONDS}`
      }
    });

    if (cache && ctx?.waitUntil && request.method === 'GET') {
      ctx.waitUntil(cache.put(cacheKey, jsonResponse.clone()));
    }

    return jsonResponse;
  }
};
