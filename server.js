'use strict';

/**
 * plex-nowplaying
 * Zero-dependency service that shows what ONE Plex user is listening to, plus
 * an ambient screen (clock over last cover + their all-time listening stats).
 * The Plex token stays server-side; album art is proxied through /art.
 *
 * Endpoints:
 *   GET /                 the display page
 *   GET /api/nowplaying   JSON: current track (or idle, with last track)
 *   GET /api/stats        JSON: his top artists/tracks/albums + totals
 *   GET /art?path=...     proxied Plex image
 *   GET /healthz          "ok"
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

// ---- Config ----------------------------------------------------------------
const PORT = parseInt(process.env.PORT || '8097', 10);
const PLEX_BASE_URL = (process.env.PLEX_BASE_URL || '').replace(/\/+$/, '');
const PLEX_TOKEN = process.env.PLEX_TOKEN || '';
const MATCH_USER = (process.env.PLEX_USERNAME || '').trim().toLowerCase();
const MATCH_PLAYER = (process.env.PLAYER_NAME || '').trim().toLowerCase();
const POLL_MS = Math.max(1000, parseInt(process.env.POLL_INTERVAL_MS || '3000', 10));
const STATS_REFRESH_MS = Math.max(60000, parseInt(process.env.STATS_REFRESH_MS || '900000', 10)); // 15 min
const TOP_N = Math.max(3, parseInt(process.env.TOP_N || '5', 10));
const HISTORY_PAGE = 1000;
const HISTORY_MAX_PAGES = 10; // cap work; totals still use true totalSize
const DATA_DIR = process.env.DATA_DIR || ''; // optional: persists the stats cache across restarts

if (!PLEX_BASE_URL || !PLEX_TOKEN) {
  console.error('[plex-nowplaying] Missing PLEX_BASE_URL or PLEX_TOKEN.');
  process.exit(1);
}

const INDEX_PATH = path.join(__dirname, 'public', 'index.html');

// ---- State -----------------------------------------------------------------
let latest = { state: 'starting', updatedAt: Date.now() };
let lastTrack = null;                              // last track we saw (for ambient backdrop)
let hisAccountId = process.env.PLEX_ACCOUNT_ID || null;
let stats = { ready: false, updatedAt: 0 };

function statsCachePath() { return DATA_DIR ? path.join(DATA_DIR, 'stats.json') : ''; }
function loadStatsCache() {
  const p = statsCachePath(); if (!p) return;
  try {
    const s = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (s && s.ready) { stats = s; console.log('[plex-nowplaying] loaded cached stats from', p); }
  } catch (e) { /* no cache yet */ }
}
function saveStatsCache() {
  const p = statsCachePath(); if (!p) return;
  try { fs.writeFileSync(p, JSON.stringify(stats)); } catch (e) { /* data dir not writable; ignore */ }
}

// ---- Plex helpers ----------------------------------------------------------
async function plexFetch(plexPath) {
  const sep = plexPath.includes('?') ? '&' : '?';
  const url = `${PLEX_BASE_URL}${plexPath}${sep}X-Plex-Token=${encodeURIComponent(PLEX_TOKEN)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Plex responded ${res.status}`);
  return res;
}

function sessionMatches(m) {
  if (m.type !== 'track') return false;
  const user = ((m.User && m.User.title) || '').toLowerCase();
  const player = ((m.Player && (m.Player.title || m.Player.product)) || '').toLowerCase();
  const userOk = MATCH_USER ? user === MATCH_USER : true;
  const playerOk = MATCH_PLAYER ? player.includes(MATCH_PLAYER) : true;
  return userOk && playerOk;
}

// ---- Now playing poll ------------------------------------------------------
async function poll() {
  try {
    const res = await plexFetch('/status/sessions');
    const data = await res.json();
    const items = (data && data.MediaContainer && data.MediaContainer.Metadata) || [];
    const m = items.find(sessionMatches);

    if (m) {
      // Learn his account id from the live session if we don't have it yet.
      if (!hisAccountId && m.User && m.User.id) {
        hisAccountId = m.User.id;
        refreshStats().catch(() => {});
      }
      const media = (m.Media && m.Media[0]) || {};
      const track = {
        state: (m.Player && m.Player.state) || 'playing',
        title: m.title || '',
        artist: m.grandparentTitle || '',
        album: m.parentTitle || '',
        year: m.parentYear || m.year || null,
        duration: m.duration || 0,
        viewOffset: m.viewOffset || 0,
        thumb: m.thumb || m.parentThumb || m.grandparentThumb || '',
        player: (m.Player && (m.Player.title || m.Player.product)) || '',
        user: (m.User && m.User.title) || '',
        format: (media.container || media.audioCodec || '').toUpperCase(),
        bitrate: media.bitrate || null,
        rating: typeof m.userRating === 'number' ? m.userRating : null,
        playCount: m.viewCount || 0,
        lastViewedAt: m.lastViewedAt || null,
        updatedAt: Date.now(),
      };
      lastTrack = { title: track.title, artist: track.artist, album: track.album, thumb: track.thumb };
      latest = track;
    } else {
      latest = { state: 'idle', last: lastTrack, updatedAt: Date.now() };
    }
  } catch (err) {
    latest = { state: 'error', message: String((err && err.message) || err), last: lastTrack, updatedAt: Date.now() };
    console.error('[plex-nowplaying] poll error:', err.message || err);
  }
}

// ---- Resolve his Plex account id (for stats) -------------------------------
async function resolveAccount() {
  if (hisAccountId) return;
  try {
    const res = await plexFetch('/accounts');
    const data = await res.json();
    const accounts = (data.MediaContainer && (data.MediaContainer.Account || data.MediaContainer.Directory)) || [];
    const match = accounts.find((a) => (a.name || a.title || '').toLowerCase() === MATCH_USER);
    if (match) {
      hisAccountId = match.id;
      console.log(`[plex-nowplaying] resolved account "${MATCH_USER}" -> id ${hisAccountId}`);
    } else {
      console.warn(`[plex-nowplaying] could not resolve account for "${MATCH_USER}" from /accounts; will learn from a live session.`);
    }
  } catch (e) {
    console.warn('[plex-nowplaying] /accounts lookup failed:', e.message || e);
  }
}

// ---- Stats from his play history -------------------------------------------
function topFromMap(map, n) {
  return Object.values(map).sort((a, b) => b.count - a.count).slice(0, n);
}

async function refreshStats() {
  if (!hisAccountId) { await resolveAccount(); }
  if (!hisAccountId) { if (!stats.ready) stats = { ready: false, reason: 'no-account', updatedAt: Date.now() }; return; }

  try {
    const artists = {}, tracks = {}, albums = {};
    let totalPlays = 0, sumDur = 0, fetched = 0;

    for (let page = 0; page < HISTORY_MAX_PAGES; page++) {
      const start = page * HISTORY_PAGE;
      const res = await plexFetch(
        `/status/sessions/history/all?accountID=${encodeURIComponent(hisAccountId)}` +
        `&sort=viewedAt:desc&X-Plex-Container-Start=${start}&X-Plex-Container-Size=${HISTORY_PAGE}`
      );
      const data = await res.json();
      const mc = (data && data.MediaContainer) || {};
      const items = (mc.Metadata || []).filter((e) => e.type === 'track');
      if (page === 0) totalPlays = mc.totalSize || items.length;

      for (const e of items) {
        fetched++;
        if (e.duration) sumDur += e.duration;
        const artist = e.grandparentTitle || 'Unknown';
        const aKey = e.grandparentRatingKey || artist;
        (artists[aKey] || (artists[aKey] = { name: artist, count: 0 })).count++;

        const tKey = e.ratingKey || (artist + '|' + (e.title || ''));
        (tracks[tKey] || (tracks[tKey] = { title: e.title || '', artist, count: 0 })).count++;

        const album = e.parentTitle || '';
        const alKey = e.parentRatingKey || (artist + '|' + album);
        const al = albums[alKey] || (albums[alKey] = { album, artist, thumb: e.parentThumb || e.grandparentThumb || '', count: 0 });
        al.count++;
        if (!al.thumb && (e.parentThumb || e.thumb)) al.thumb = e.parentThumb || e.thumb;
      }

      const total = mc.totalSize || items.length;
      if (start + HISTORY_PAGE >= total || items.length === 0) break;
    }

    // Approximate all-time listening hours: avg track length * true total plays.
    const avgDur = fetched > 0 ? sumDur / fetched : 0;
    const estMs = avgDur * totalPlays;
    const hours = estMs > 0 ? Math.round(estMs / 3600000) : null;

    stats = {
      ready: true,
      timeframe: 'all-time',
      topArtists: topFromMap(artists, TOP_N),
      topTracks: topFromMap(tracks, TOP_N),
      topAlbums: topFromMap(albums, Math.min(TOP_N, 4)),
      totals: { plays: totalPlays, hours, artists: Object.keys(artists).length },
      updatedAt: Date.now(),
    };
    saveStatsCache();
    console.log(`[plex-nowplaying] stats refreshed: ${totalPlays} plays, ${stats.topArtists.length} top artists`);
  } catch (e) {
    console.error('[plex-nowplaying] stats error:', e.message || e);
    if (!stats.ready) stats = { ready: false, reason: 'error', message: String(e.message || e), updatedAt: Date.now() };
  }
}

// ---- HTTP ------------------------------------------------------------------
async function serveArt(res, u) {
  const p = u.searchParams.get('path') || '';
  if (!/^\/(library|photo)\//.test(p)) { res.writeHead(400); return res.end('bad path'); }
  try {
    const upstream = await plexFetch(p);
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(200, {
      'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
      'Cache-Control': 'public, max-age=86400',
    });
    res.end(buf);
  } catch (e) { res.writeHead(502); res.end('art error'); }
}

function json(res, obj) {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  let u;
  try { u = new URL(req.url, 'http://localhost'); } catch { res.writeHead(400); return res.end('bad request'); }

  if (u.pathname === '/api/nowplaying') return json(res, latest);
  if (u.pathname === '/api/stats') return json(res, stats);
  if (u.pathname === '/art') return serveArt(res, u);
  if (u.pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (u.pathname === '/' || u.pathname === '/index.html') {
    // Read fresh each request so editing index.html on the NAS takes effect on
    // reload — no container restart needed for front-end tweaks.
    try {
      const html = fs.readFileSync(INDEX_PATH);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(html);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      return res.end('index.html not found');
    }
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('not found');
});

// ---- Boot ------------------------------------------------------------------
server.listen(PORT, () => {
  console.log(`[plex-nowplaying] listening on :${PORT}`);
  console.log(`[plex-nowplaying] Plex: ${PLEX_BASE_URL}  user="${MATCH_USER || '(any)'}"`);
});

setInterval(poll, POLL_MS);
poll();

loadStatsCache();
resolveAccount().then(() => refreshStats()).catch(() => {});
setInterval(() => { refreshStats().catch(() => {}); }, STATS_REFRESH_MS);
