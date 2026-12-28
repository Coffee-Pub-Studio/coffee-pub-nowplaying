'use strict';
// Audiobookshelf (audiobooks and podcasts) as a source, next to Plex, Spotify and ListenBrainz.
//
// Per profile: people run their own Audiobookshelf servers, so each profile gives its own server address and an API
// key made for its own Audiobookshelf user (Sources > Audiobookshelf). API keys need Audiobookshelf 2.26 or newer.
// Any user's key works; it only ever sees that user's own listening. Keys live only in DATA_DIR/audiobookshelf.json
// (never in config.json, never sent back to a browser).
//
// What's playing: GET /api/me/listening-sessions (newest first). The apps sync the open session every few seconds
// while playing, which moves its currentTime / timeListening / updatedAt. There is no paused flag, and a session is
// left open long after the listener stops, so:
//   - playing = the position or listening time moved in the last ABS_STILL_MS;
//   - paused  = not moving; dropped altogether after ABS_DROP_MS.
// The saved session has no chapters, so the book's chapters come from GET /api/items/<id>?expanded=1 (cached).
// Books show chapter by chapter: each chapter behaves like a song (third line = chapter, progress bar = the chapter),
// with the whole book's progress in track.book. Read-only: Audiobookshelf can't pause another app.
// Downloaded books played offline in the phone apps only reach the server later, so they don't show live.
//
// Endpoints (the admin, or the profile itself):
//   POST /api/abs/connect { user, url, apiKey }   save and test; apiKey '' keeps the saved key (same server only)
//   POST /api/abs/test { user }                    test the saved connection
//   POST /api/abs/disconnect { user }
// Cover art: /art?path=abs/<profile>/<libraryItemId>&w= (server.js serveArt -> cover()).
const fs = require('fs');
const path = require('path');

const POLL_MS = 5000;              // while listening
const OPEN_MS = 8000;              // paused (so a resume shows quickly)
const IDLE_MS = 20000;             // nothing open
const STILL_MS = 45000;            // no movement for this long = paused (apps sync every few seconds while playing)
const STILL_MAX_MS = 6 * 60000;    // ... but some apps (Absorb on iPhone) sync less often: learn each session's rhythm, up to this
// How long a session may go quiet and still count as playing: 45 s, or longer for an app seen syncing less often
// (1.5 x its last gap between syncs + 15 s).
const dropFor = (o) => Math.max(DROP_MS, (o.gap || 0) * 3);
const stillFor = (o) => Math.min(STILL_MAX_MS, Math.max(STILL_MS, (o.gap || 0) * 1.5 + 15000));
const DROP_MS = 10 * 60000;        // paused this long = stopped
const FRESH_MS = 60000;            // first sight: counts as playing if Audiobookshelf heard from the app this recently
const ITEM_TTL_MS = 60 * 60000;    // chapters cache
const PREFIX = 'abs:';
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const GENERIC_CH = /^\s*(chapter|track|part|ch\.?)?\s*\d+\s*$/i;

function createAbs(h) {
  const file = h.DATA_DIR ? path.join(h.DATA_DIR, 'audiobookshelf.json') : '';
  let store = { users: {} };
  try { if (file && fs.existsSync(file)) store = JSON.parse(fs.readFileSync(file, 'utf8')) || store; } catch (e) { console.warn('[abs] could not read audiobookshelf.json:', e.message); }
  if (!store.users || typeof store.users !== 'object') store.users = {};
  function save() {
    if (!file) return;
    try { fs.writeFileSync(file + '.tmp', JSON.stringify(store, null, 2), { mode: 0o600 }); fs.renameSync(file + '.tmp', file); } catch (e) { console.warn('[abs] could not save:', e.message); }
  }
  const conn = (id) => { const c = store.users[id]; return c && c.url && c.apiKey ? c : null; };
  const live = new Map();   // profile id -> { sessions, at, nextAt, busy, error, seen: Map(session id -> { ct, tl, changedAt }) }
  const items = new Map();  // url|itemId -> { at, chapters, episodes }

  async function api(c, apiPath, accept) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
    try {
      return await fetch(c.url + apiPath, { headers: { Authorization: 'Bearer ' + c.apiKey, Accept: accept || 'application/json', 'User-Agent': h.APP_UA }, signal: ctl.signal, redirect: 'error' });
    } catch (e) {
      const why = e.name === 'AbortError' ? 'did not answer' : (e.cause && (e.cause.code || e.cause.message)) || e.message || e;
      throw new Error('Could not reach Audiobookshelf (' + why + ').' + (/redirect/i.test(String(why)) ? ' Use the address it ends up at, for example https:// instead of http://.' : ''));
    } finally { clearTimeout(t); }
  }
  const why = (st) => st === 401 ? 'Audiobookshelf did not accept the API key (wrong, expired or switched off).' : 'Audiobookshelf answered ' + st + '.';

  // The book's library item id. Sessions synced from a phone's download can come without one: then find the book
  // among the user's items in progress (by its book / episode id).
  const byMedia = new Map();   // url|bookId or episodeId -> libraryItemId
  async function itemIdFor(c, s) {
    if (ID_RE.test(String(s.libraryItemId || ''))) return String(s.libraryItemId);
    const mid = String(s.episodeId || s.bookId || ''); if (!mid) return '';
    const k = c.url + '|' + mid;
    if (byMedia.has(k)) return byMedia.get(k);
    try {
      const r = await api(c, '/api/me/items-in-progress?limit=25');
      if (r.ok) {
        const j = await r.json().catch(() => ({}));
        for (const li of (Array.isArray(j.libraryItems) ? j.libraryItems : [])) {
          if (!li || !ID_RE.test(String(li.id || ''))) continue;
          if (li.media && li.media.id) byMedia.set(c.url + '|' + li.media.id, li.id);
          if (li.recentEpisode && li.recentEpisode.id) byMedia.set(c.url + '|' + li.recentEpisode.id, li.id);
        }
      }
    } catch (e) { /* try again next poll */ }
    if (byMedia.size > 500) byMedia.clear();
    return byMedia.get(k) || '';
  }

  async function itemInfo(c, id, s) {
    if (!ID_RE.test(id)) return { chapters: [], cover: false };
    const k = c.url + '|' + id, hit = items.get(k);
    if (!hit || Date.now() - hit.at > ITEM_TTL_MS) {
      const e = { at: Date.now(), chapters: [], episodes: {}, cover: false }; items.set(k, e);
      try {
        const r = await api(c, '/api/items/' + id + '?expanded=1');
        if (r.ok) { const j = await r.json().catch(() => ({})), m = j.media || {};
          e.cover = !!m.coverPath;
          e.chapters = Array.isArray(m.chapters) ? m.chapters : [];
          for (const ep of (Array.isArray(m.episodes) ? m.episodes : [])) if (ep && ep.id) e.episodes[ep.id] = Array.isArray(ep.chapters) ? ep.chapters : [];
        } else e.at = Date.now() - ITEM_TTL_MS + 60000; // try again in a minute
      } catch (x) { e.at = Date.now() - ITEM_TTL_MS + 60000; }
      if (items.size > 300) items.delete(items.keys().next().value);
    }
    const e = items.get(k);
    return { chapters: s.episodeId ? (e.episodes[s.episodeId] || []) : e.chapters, cover: e.cover };
  }

  async function pollFor(u) {
    const c = conn(u.id); if (!c) { live.delete(u.id); return; }
    const l = live.get(u.id) || { sessions: [], at: 0, nextAt: 0, busy: false, error: '', seen: new Map() }; live.set(u.id, l);
    if (l.url !== c.url) { l.url = c.url; l.sessions = []; l.seen.clear(); l.nextAt = 0; }
    if (l.busy || Date.now() < l.nextAt) return;
    l.busy = true;
    try {
      const res = await api(c, '/api/me/listening-sessions?itemsPerPage=5&page=0');
      if (!res.ok) { l.error = why(res.status); l.sessions = []; }
      else {
        const j = await res.json().catch(() => ({}));
        const list = (Array.isArray(j.sessions) ? j.sessions : []).filter((s) => s && s.id);
        for (const s of list) {
          const ct = Number(s.currentTime) || 0, tl = Number(s.timeListening) || 0, o = l.seen.get(s.id);
          if (!o) l.seen.set(s.id, { ct, tl, changedAt: Math.abs(Date.now() - (Number(s.updatedAt) || 0)) < FRESH_MS ? Date.now() : 0 });
          else if (o.ct !== ct || o.tl !== tl) {
            // A sync whose position moved about as far as the clock (up to 3x speed) since the last one = played all along:
            // remember that gap as this app's rhythm. A seek or a resume after a pause doesn't count.
            const gap = o.changedAt ? Date.now() - o.changedAt : 0, moved = (ct - o.ct) * 1000;
            if (gap > 0 && moved > gap * 0.5 && moved < gap * 3.2 + 5000) o.gap = gap;
            o.ct = ct; o.tl = tl; o.changedAt = Date.now();
          }
        }
        for (const id of l.seen.keys()) if (!list.some((s) => s.id === id)) l.seen.delete(id);
        for (const s of list) {
          const o = l.seen.get(s.id); if (!o || Date.now() - o.changedAt >= dropFor(o)) continue;
          s._item = await itemIdFor(c, s);
          const inf = await itemInfo(c, s._item, s);
          s._chapters = inf.chapters; s._cover = !!(s._item && (inf.cover || s.coverPath));
        }
        l.sessions = list; l.error = '';
      }
      l.at = Date.now();
    } catch (e) { l.error = String(e.message || e); }
    finally {
      l.busy = false;
      const quiet = l.sessions.reduce((m, s) => { const o = l.seen.get(s.id); return o ? Math.min(m, Date.now() - o.changedAt - dropFor(o) + DROP_MS) : m; }, Infinity);
      const anyLive = l.sessions.some((s) => { const o = l.seen.get(s.id); return o && Date.now() - o.changedAt < stillFor(o); });
      l.nextAt = Date.now() + (anyLive ? POLL_MS : quiet < DROP_MS ? OPEN_MS : IDLE_MS);
    }
  }
  function poll() { for (const u of h.users()) if (!h.on(u)) live.delete(u.id); else if (conn(u.id)) pollFor(u).catch(() => {}); }

  function devName(d) {
    d = d || {};
    const where = d.deviceName || [d.manufacturer, d.model].filter(Boolean).join(' ') || d.osName || d.browserName || '';
    const app = String(d.clientName || 'Audiobookshelf').replace(/^Abs\b/i, 'Audiobookshelf');
    return (where ? app + ' on ' + where : app).slice(0, 80);
  }
  // One listening session -> a Plex-session-shaped item (see pickSession in server.js).
  function itemFor(u, l, s) {
    const o = l.seen.get(s.id); if (!o) return null;
    const still = Date.now() - o.changedAt;
    if (still > dropFor(o)) return null;
    const playing = still < stillFor(o);
    const md = s.mediaMetadata || {}, pod = s.mediaType === 'podcast';
    const dur = Math.max(0, Number(s.duration) || 0);
    // Between syncs the app keeps playing: move the position on ourselves (capped).
    let pos = (Number(s.currentTime) || 0) + (playing ? Math.min(still, stillFor(o)) / 1000 : 0);
    if (dur) pos = Math.min(dur, pos);
    const chs = (s._chapters || []).filter((x) => x && isFinite(x.start) && isFinite(x.end) && x.end > x.start).sort((a, b) => a.start - b.start);
    let ci = -1; for (let i = 0; i < chs.length; i++) if (chs[i].start <= pos + 0.001) ci = i;
    const ch = ci >= 0 ? chs[ci] : null;
    const author = String(s.displayAuthor || md.authorName || md.author || '');
    const narrator = String(md.narratorName || (Array.isArray(md.narrators) ? md.narrators.join(', ') : '') || '');
    let title, artist, album;
    if (pod) { title = String(s.displayTitle || ''); artist = String(md.title || author); album = author && author !== artist ? author : ''; }
    else {
      title = String(s.displayTitle || md.title || ''); artist = author;
      album = ch ? ('Chapter ' + (ci + 1) + ' of ' + chs.length + (ch.title && !GENERIC_CH.test(ch.title) ? ' \u00b7 ' + String(ch.title).trim() : '')) : (narrator ? 'Read by ' + narrator : '');
    }
    const cDur = ch ? (ch.end - ch.start) : dur, cPos = ch ? Math.max(0, pos - ch.start) : pos;
    const d = s.deviceInfo || {}, devKey = String(d.deviceId || d.id || s.id).replace(/[^A-Za-z0-9._-]/g, '').slice(0, 64) || 'device';
    return {
      type: 'track', _abs: u.id,
      title, grandparentTitle: artist, parentTitle: album, parentYear: null, // a book's published year is usually this edition's, so leave it out
      duration: Math.round(cDur * 1000), viewOffset: Math.round(cPos * 1000),
      thumb: s._cover ? 'abs/' + u.id + '/' + s._item : '',
      Player: { machineIdentifier: PREFIX + devKey, title: devName(d), product: 'Audiobookshelf', platform: String(d.osName || d.browserName || ''), state: playing ? 'playing' : 'paused' },
      User: { title: String((store.users[u.id] || {}).name || '') },
      Media: [{ container: pod ? 'Podcast' : 'Audiobook' }],
      _absBook: {
        kind: pod ? 'podcast' : 'book', narrator: pod ? '' : narrator,
        pct: dur ? Math.round(pos / dur * 1000) / 10 : 0, left: dur ? Math.max(0, Math.round(dur - pos)) : 0,
        chapter: ch ? ci + 1 : 0, chapters: chs.length,
      },
    };
  }
  function itemsFor(u) {
    if (!h.on(u)) return []; // switched off in Settings > Sources
    const l = live.get(u.id); if (!conn(u.id) || !l || Date.now() - l.at > 120000) return [];
    const out = [], byDev = new Set();
    for (const s of l.sessions) { const it = itemFor(u, l, s); if (it && !byDev.has(it.Player.machineIdentifier)) { byDev.add(it.Player.machineIdentifier); out.push(it); } }
    return out;
  }
  // For Settings (publicConfig): never the key.
  function info(u) {
    const c = store.users[u.id] || {}, l = live.get(u.id) || {}, it = itemsFor(u)[0];
    return { connected: !!conn(u.id), url: c.url || '', name: c.name || '', version: c.version || '', error: (conn(u.id) && l.error) || '',
      playing: it ? { title: it.title, artist: it.grandparentTitle, state: it.Player.state } : null };
  }

  async function test(c) {
    try {
      const st = await api(c, '/status'); const sj = st.ok ? await st.json().catch(() => ({})) : {};
      if (!st.ok || sj.app !== 'audiobookshelf') return { ok: false, message: 'Something answered at that address, but it isn\'t Audiobookshelf.' };
      const me = await api(c, '/api/me');
      if (!me.ok) return { ok: false, message: why(me.status) };
      const mj = await me.json().catch(() => ({}));
      const r = await api(c, '/api/me/listening-sessions?itemsPerPage=1&page=0');
      if (!r.ok) return { ok: false, message: why(r.status) };
      const j = await r.json().catch(() => ({})), last = (j.sessions || [])[0];
      let covers = '';
      if (last) {   // check covers come through for the last book listened to
        const id = await itemIdFor(c, last);
        if (!id) covers = ' Covers: couldn\u2019t tell which book that was, so no cover for it.';
        else { try { const cr = await api(c, '/api/items/' + id + '/cover?width=400&format=jpeg', 'image/*'); const ct = cr.headers.get('content-type') || '';
          covers = cr.ok && /^image\//i.test(ct) ? ' Covers: working.' : ' Covers: Audiobookshelf answered ' + cr.status + (ct && !/^image\//i.test(ct) ? ' (' + ct.split(';')[0] + ', not a picture)' : '') + ' for the cover.';
          if (cr.body && cr.body.cancel) cr.body.cancel().catch(() => {}); } catch (e) { covers = ' Covers: ' + (e.message || e); } }
      }
      return { ok: true, name: String(mj.username || '').slice(0, 80), version: String(sj.serverVersion || '').slice(0, 20),
        message: 'Working. Signed in to Audiobookshelf ' + (sj.serverVersion || '') + ' as ' + (mj.username || 'this user') + '.' + (last && last.displayTitle ? ' Last listened: \u201c' + last.displayTitle + '\u201d.' : '') + covers + ' Books you play show up under Players within a few seconds.' };
    } catch (e) { return { ok: false, message: String(e.message || e) }; }
  }

  async function cover(p, w) {
    const m = /^abs\/([A-Za-z0-9_-]{1,64})\/([A-Za-z0-9_-]{1,64})$/.exec(p); if (!m) return null;
    const c = conn(m[1]); if (!c) return null;
    const q = (w >= 64 && w <= 2000) ? '?width=' + w + '&format=jpeg' : '';
    return api(c, '/api/items/' + m[2] + '/cover' + q, 'image/*');
  }

  async function handle(req, res, u, p) {
    if (p === '/api/abs/debug' && req.method === 'GET') {   // what the server sees right now, for working out timing problems
      const s = h.getSession(req), cu = h.cfgUser(String(u.searchParams.get('user') || ''));
      if (!s || !cu || !(s.role === 'admin' || s.user === cu.id)) { h.json(res, { ok: false, error: 'Sign in as this profile or the admin' }, 403); return true; }
      const l = live.get(cu.id) || { sessions: [], seen: new Map() }, now = Date.now();
      h.json(res, { ok: true, now, connected: !!conn(cu.id), error: l.error || '', polledSecAgo: l.at ? Math.round((now - l.at) / 1000) : null,
        sessions: (l.sessions || []).map((x) => { const o = l.seen.get(x.id) || {};
          return { title: x.displayTitle, device: devName(x.deviceInfo), libraryItemId: x.libraryItemId || null, item: x._item || null, cover: !!x._cover, chapters: (x._chapters || []).length,
            currentTime: x.currentTime, timeListening: x.timeListening, updatedSecAgo: Math.round((now - (Number(x.updatedAt) || 0)) / 1000),
            quietSec: o.changedAt ? Math.round((now - o.changedAt) / 1000) : null, syncGapSec: o.gap ? Math.round(o.gap / 1000) : null,
            playingIfQuietUnderSec: Math.round(stillFor(o) / 1000), state: o.changedAt && now - o.changedAt < stillFor(o) ? 'playing' : (o.changedAt && now - o.changedAt < dropFor(o) ? 'paused' : 'stopped') }; }),
        shown: itemsFor(cu).map((x) => ({ title: x.title, chapter: x.parentTitle, state: x.Player.state, player: x.Player.title })) });
      return true;
    }
    if (!['/api/abs/connect', '/api/abs/test', '/api/abs/disconnect'].includes(p)) return false;
    if (req.method !== 'POST') { h.json(res, { ok: false, error: 'POST only' }, 405); return true; }
    const s = h.getSession(req); if (!s) { h.json(res, { ok: false, error: 'Sign in first' }, 401); return true; }
    const b = await h.readJson(req, res); if (!b) return true;
    const cu = h.cfgUser(String(b.user || ''));
    if (!cu || !(s.role === 'admin' || s.user === cu.id)) { h.json(res, { ok: false, error: 'Not allowed' }, 403); return true; }
    const old = store.users[cu.id] || {};
    if (p === '/api/abs/disconnect') {
      delete store.users[cu.id]; live.delete(cu.id); save();
      h.audit(`audiobookshelf disconnected for ${cu.id} by ${s.user} ip=${h.clientIp(req)}`);
      h.json(res, { ok: true, info: info(cu) }); return true;
    }
    if (p === '/api/abs/test') {
      const c = conn(cu.id); if (!c) { h.json(res, { ok: false, message: 'Not connected yet.' }); return true; }
      const t = await test(c); if (t.ok && (t.name !== c.name || t.version !== c.version)) { c.name = t.name; c.version = t.version; save(); }
      h.json(res, Object.assign({ info: info(cu) }, t)); return true;
    }
    const url = cleanUrl(b.url), key = String(b.apiKey || '').trim();
    if (!url) { h.json(res, { ok: false, message: 'Type the address you open Audiobookshelf at, starting with http:// or https://' }); return true; }
    if (key && !/^[\x21-\x7e]{16,4096}$/.test(key)) { h.json(res, { ok: false, message: 'That does not look like an Audiobookshelf API key.' }); return true; }
    const useKey = key || (old.url === url ? old.apiKey : '');   // a saved key is never sent to a different server
    if (!useKey) { h.json(res, { ok: false, message: 'Paste an API key too (Audiobookshelf: Settings > Users > API Keys).' }); return true; }
    const c = { url, apiKey: useKey }, t = await test(c);
    if (!t.ok) { h.json(res, Object.assign({ info: info(cu) }, t)); return true; }   // keep the old connection until a new one works
    store.users[cu.id] = { url, apiKey: useKey, name: t.name, version: t.version, connectedAt: Date.now() };
    live.delete(cu.id); save();
    h.audit(`audiobookshelf connected for ${cu.id} by ${s.user} ip=${h.clientIp(req)}`);
    pollFor(cu).catch(() => {});
    h.json(res, Object.assign({ saved: true, info: info(cu) }, t)); return true;
  }

  return { poll, itemsFor, info, cover, handle, PREFIX };
}

// http(s) address, no query or trailing slash ('' = invalid). A sub-path (Audiobookshelf behind /audiobookshelf) is kept.
function cleanUrl(x) {
  try {
    const s = String(x || '').trim(); if (!s) return '';
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : 'https://' + s);
    if (!/^https?:$/.test(u.protocol) || u.username || u.password) return '';
    return (u.origin + u.pathname).replace(/\/+$/, '');
  } catch (e) { return ''; }
}

module.exports = { createAbs };
