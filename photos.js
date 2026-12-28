'use strict';
// Photos for the Photos background and the Photo widget (Screens step 4).
//
// Each profile picks where its photos come from on Settings > Connections > Photos:
//   - Plex photo libraries (read with the server's own Plex token, scaled by Plex's photo transcoder), and
//   - photos uploaded from Settings (resized in the browser, kept in DATA_DIR/photos/<profile>/).
// Settings and the upload list live in DATA_DIR/photos.json. Photos are as private as the rest of a profile: the list
// and the pictures are only served to the same people and displays that may see that profile (viewableIds).
//
// Art (museum collections and pictures kept from links) is served here too, as sets art-*; see art.js.
//
// Endpoints:
//   GET  /api/photos?user=&set=all|uploads|plex-<key>|art-all|art-finds|art-<collection>  -> { status, photos: [{ id }] }      (display)
//   GET  /api/photo?user=&id=&w=                         -> the picture, scaled to about w   (display)
//   GET  /api/photos/settings?user=                      -> sources and uploads               (Settings)
//   POST /api/photos/settings { user, plex: [keys], uploads: bool }
//   POST /api/photos/upload?user=&w=&h=&name=  (body = the image bytes: JPEG, PNG or WebP)
//   POST /api/photos/delete { user, id }
// Step 5, more sources:
//   - Folders on the server (admin): PHOTOS_ROOT (default /photos, map a NAS share there read-only) holds folders the
//     admin names and gives to profiles (Admin > Photo Folders); each profile then ticks the ones it wants.
//       GET/POST /api/photos/folders (admin)
//   - Google Photos: the person signs in to Google once per pick (calendar.js's app, photospicker scope), picks photos
//     in Google Photos, and the server copies them into the profile's uploads. No Google token is kept.
//       GET /api/photos/google?user= -> { state: idle|picking|copying|done|error, pickerUri, copied, total, error }
//   - Apple: a public iCloud Shared Album link (Public Website on). Unofficial iCloud web endpoints; copies are kept
//     in DATA_DIR/photos/<profile>/apple-<album>/ and synced hourly.
//       POST /api/photos/apple { user, url } | /api/photos/apple/remove { user, id } | /api/photos/apple/sync { user, id }
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createArt } = require('./art');

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const MAX_UPLOADS = 1000;
const MAX_PLEX = 5000;          // photos read from one Plex library
const PLEX_PAGE = 500;
const PLEX_TTL_MS = 30 * 60 * 1000;
const PHOTOS_ROOT = path.resolve(process.env.PHOTOS_ROOT || '/photos');
const MAX_FOLDER = 5000;        // photos read from one server folder
const MAX_APPLE = 500;          // photos copied from one shared album
const APPLE_SYNC_MS = 60 * 60 * 1000;
const PICKER_API = process.env.GPHOTOS_PICKER_URL || 'https://photospicker.googleapis.com/v1';
const IMG_EXT = /\.(jpe?g|png|webp)$/i;

function createPhotos(h) {
  const file = h.DATA_DIR ? path.join(h.DATA_DIR, 'photos.json') : '';
  const dirFor = (id) => (h.DATA_DIR ? path.join(h.DATA_DIR, 'photos', id.replace(/[^a-zA-Z0-9._-]/g, '_')) : '');
  let store = { users: {} };
  try { if (file && fs.existsSync(file)) store = JSON.parse(fs.readFileSync(file, 'utf8')) || store; } catch (e) { console.warn('[photos] could not read photos.json:', e.message); }
  if (!store.users || typeof store.users !== 'object') store.users = {};
  if (!Array.isArray(store.folders)) store.folders = [];
  // Admin's limit on the space each profile's photo copies (uploads, Google picks, Apple albums) may use. 0 = no limit.
  if (!(Number(store.capMB) >= 0)) store.capMB = 2048;
  const capBytes = () => Number(store.capMB) > 0 ? Number(store.capMB) * 1048576 : 0;
  function full(id, extra) { const c = capBytes(); return c > 0 && storageOf(id).used + (extra || 0) > c; }
  const FULL_MSG = () => 'This profile has reached its photo storage limit (' + store.capMB + ' MB, set by the admin under Admin › Photo Folders). Delete some photos first.';
  function save() {
    if (!file) return;
    try { fs.writeFileSync(file + '.tmp', JSON.stringify(store, null, 2)); fs.renameSync(file + '.tmp', file); } catch (e) { console.warn('[photos] could not save:', e.message); }
  }
  function rec(id) {
    let r = store.users[id];
    if (!r || typeof r !== 'object') r = store.users[id] = {};
    if (!Array.isArray(r.plex)) r.plex = [];
    if (typeof r.uploads !== 'boolean') r.uploads = true;
    if (!Array.isArray(r.files)) r.files = [];
    if (!Array.isArray(r.folders)) r.folders = [];
    if (!Array.isArray(r.apple)) r.apple = [];
    return r;
  }

  // ---- Plex photo libraries (cached in memory) ----
  // A profile reads its own Plex server if it signed in to one (Sources > Plex), else the shared one. Everything is
  // cached per server (h.plexKey: '' = shared, 'u:<profile>' = a profile's own).
  const libsBy = new Map();     // server key -> { at, list, error }
  const libsOf = (uid) => libsBy.get(h.plexKey(uid)) || { at: 0, list: [], error: '' };
  const plexCache = new Map(); // server key|section key -> { at, items: [{ id, src, w, h, date }], error, busy }
  const ck = (uid, key) => h.plexKey(uid) + '|' + key;
  async function plexJson(p, uid) { const res = await h.plexFetch(p, uid); return res.json(); }
  async function libraries(uid, force) {
    if (!h.hasPlex(uid)) return [];
    const sk = h.plexKey(uid), libs = libsOf(uid);
    if (!force && libs.at && Date.now() - libs.at < PLEX_TTL_MS) return libs.list;
    try {
      const d = await plexJson('/library/sections', uid);
      libsBy.set(sk, { at: Date.now(), error: '', list: ((d.MediaContainer && d.MediaContainer.Directory) || []).filter((x) => x.type === 'photo').map((x) => ({ key: String(x.key), title: String(x.title || 'Photos').slice(0, 80) })) });
    } catch (e) { libsBy.set(sk, { at: Date.now(), list: libs.list, error: String(e.message || e) }); }
    return libsOf(uid).list;
  }
  function plexItem(m) {
    const md = (m.Media && m.Media[0]) || {}, part = (md.Part && md.Part[0]) || {};
    const src = String(part.key || m.thumb || '');
    if (!/^\/library\//.test(src)) return null;
    return { id: 'p-' + String(m.ratingKey).replace(/[^0-9]/g, ''), src, w: Number(md.width) || 0, h: Number(md.height) || 0, date: String(m.originallyAvailableAt || '').slice(0, 10) };
  }
  // A Plex photo library's photos. Plex libraries differ in what answers: try the flat photo listing, then search,
  // then walk the library's folders and albums. c.how / c.error say what was tried (shown in Settings).
  async function plexPhotos(uid, key) {
    const cacheKey = ck(uid, key);
    let c = plexCache.get(cacheKey);
    const ttl = c && c.items.length ? PLEX_TTL_MS : 2 * 60 * 1000;   // an empty answer is asked again soon
    if (c && (c.busy || Date.now() - c.at < ttl)) return c.busy ? (c.items.length ? c.items : c.busy) : c.items;
    c = c || { at: 0, items: [], error: '', how: '' }; plexCache.set(cacheKey, c);
    c.busy = (async () => {
      const items = [], seen = new Set(), notes = [];
      function add(m) {
        // A photo has a Media entry; albums (also type "photo" in some Plex versions) don't.
        const t = String(m.type || ''); if ((t && t !== 'photo') || !Array.isArray(m.Media) || !m.Media.length) return false;
        const it = plexItem(m); if (!it || it.id === 'p-' || seen.has(it.id)) return false;
        seen.add(it.id); items.push(it); return true;
      }
      async function paged(base, label) {
        let n = 0, other = 0;
        for (let start = 0; start < MAX_PLEX && items.length < MAX_PLEX; start += PLEX_PAGE) {
          const d = await plexJson(base + (base.includes('?') ? '&' : '?') + `X-Plex-Container-Start=${start}&X-Plex-Container-Size=${PLEX_PAGE}`, uid);
          const mc = d.MediaContainer || {}, list = mc.Metadata || [];
          for (const m of list) { if (add(m)) n++; else other++; }
          if (list.length < PLEX_PAGE || (mc.totalSize != null && start + list.length >= Number(mc.totalSize))) break;
        }
        notes.push(label + ': ' + n + (other ? ' (+' + other + ' other)' : ''));
        return n;
      }
      // Folders and albums, depth first, at most 400 Plex calls.
      async function walk(rootPath) {
        let calls = 0, n = 0;
        const queue = [rootPath];
        while (queue.length && calls < 400 && items.length < MAX_PLEX) {
          const pth = queue.shift(); calls++;
          let d; try { d = await plexJson(pth, uid); } catch (e) { continue; }
          const mc = d.MediaContainer || {};
          for (const m of (mc.Metadata || []).concat(mc.Directory || [])) {
            const t = String(m.type || '');
            if (Array.isArray(m.Media) && m.Media.length) { if (add(m)) n++; }
            else if (m.key && /^\/library\//.test(String(m.key)) && (t === 'photoalbum' || t === 'photo' || !t || m.leafCount != null || /\/children$/.test(String(m.key)))) queue.push(String(m.key));
          }
        }
        notes.push('folders: ' + n + ' (' + calls + ' calls)');
        return n;
      }
      const sec = '/library/sections/' + encodeURIComponent(key);
      try {
        if (!(await paged(sec + '/all?type=13', 'all?type=13'))) {
          if (!(await paged(sec + '/search?type=13', 'search?type=13'))) await walk(sec + '/all');
        }
        c.items = items; c.how = notes.join(', ');
        c.error = items.length ? '' : 'Plex returned no photos (' + c.how + ')';
      } catch (e) { c.error = String(e.message || e); c.how = notes.join(', '); }
      c.at = Date.now();
      return c.items;
    })().finally(() => { c.busy = null; });
    return c.busy;
  }
  function findPlex(uid, id) {
    const pre = h.plexKey(uid) + '|';
    for (const [k, c] of plexCache) { if (!k.startsWith(pre)) continue; const it = c.items.find((x) => x.id === id); if (it) return it; }
    return null;
  }

  // ---- Folders on the server (admin) ----
  const folderCache = new Map(); // folder id -> { at, items: [{ id, rel, date }], error, busy }
  let realRoot = '';
  function rootReal() { try { realRoot = fs.realpathSync(PHOTOS_ROOT); } catch (e) { realRoot = ''; } return realRoot; }
  // A folder's real path, only if it sits inside PHOTOS_ROOT.
  function folderDir(f) {
    const root = rootReal(); if (!root || !f) return '';
    try { const d = fs.realpathSync(path.join(root, f.path || '')); return (d === root || d.startsWith(root + path.sep)) ? d : ''; } catch (e) { return ''; }
  }
  function foldersFor(id) { return store.folders.filter((f) => (f.users || []).includes(id)); }
  async function folderPhotos(f) {
    let c = folderCache.get(f.id);
    if (c && (c.busy || Date.now() - c.at < PLEX_TTL_MS)) return c.busy && !c.items.length ? c.busy : c.items;
    c = c || { at: 0, items: [], error: '' }; folderCache.set(f.id, c);
    c.busy = (async () => {
      const dir = folderDir(f), items = [];
      if (!dir) { c.error = 'That folder is not inside ' + PHOTOS_ROOT; c.items = []; c.at = Date.now(); return c.items; }
      async function walk(d, rel, depth) {
        if (items.length >= MAX_FOLDER || depth > 8) return;
        let list; try { list = await fs.promises.readdir(d, { withFileTypes: true }); } catch (e) { return; }
        list.sort((a, b) => a.name.localeCompare(b.name));
        for (const e of list) {
          if (items.length >= MAX_FOLDER) return;
          if (e.name.startsWith('.') || e.name.startsWith('@')) continue;   // hidden, and QNAP's @Recently-Snapshot etc.
          const r2 = rel ? rel + '/' + e.name : e.name;
          if (e.isDirectory()) await walk(path.join(d, e.name), r2, depth + 1);
          else if (e.isFile() && IMG_EXT.test(e.name)) {
            let date = ''; try { date = new Date((await fs.promises.stat(path.join(d, e.name))).mtimeMs).toISOString().slice(0, 10); } catch (x) { /* none */ }
            items.push({ id: 'f-' + f.id + '-' + crypto.createHash('sha1').update(r2).digest('hex').slice(0, 14), rel: r2, date });
          }
        }
      }
      await walk(dir, '', 0);
      c.items = items; c.error = items.length ? '' : 'No photos found in that folder'; c.at = Date.now();
      return c.items;
    })().finally(() => { c.busy = null; });
    return c.busy;
  }
  function listDirs() {
    const root = rootReal(), out = []; if (!root) return out;
    (function walk(d, rel, depth) {
      if (depth > 2 || out.length > 300) return;
      let list; try { list = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
      list.filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('@')).sort((a, b) => a.name.localeCompare(b.name)).forEach((e) => {
        const r2 = rel ? rel + '/' + e.name : e.name; out.push(r2); walk(path.join(d, e.name), r2, depth + 1);
      });
    })(root, '', 0);
    return out;
  }

  // ---- Google Photos Picker: one pick at a time per profile, copied into the uploads ----
  const picks = new Map(); // profile id -> { state, token, exp, session, pickerUri, copied, total, error, at, timer }
  async function gp(method, apiPath, tok, body) {
    const res = await fetch(PICKER_API + apiPath, { method, headers: Object.assign({ Authorization: 'Bearer ' + tok, Accept: 'application/json' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((d.error && d.error.message) || ('Google Photos answered ' + res.status));
    return d;
  }
  function secs(v, def) { const m = /^(\d+(?:\.\d+)?)s$/.exec(String(v || '')); return m ? Number(m[1]) : def; }
  async function startPick(id, token, expiresIn) {
    const old = picks.get(id); if (old && old.timer) clearTimeout(old.timer);
    const P = { state: 'picking', token, exp: Date.now() + expiresIn * 1000, copied: 0, total: 0, error: '', at: Date.now(), pickerUri: '', session: '' };
    picks.set(id, P);
    let d;
    try { d = await gp('POST', '/sessions', token, {}); }
    catch (e) { P.state = 'error'; P.token = ''; P.error = 'Google Photos said: ' + String(e.message || e); throw e; }
    P.session = d.id; P.pickerUri = d.pickerUri || '';
    const every = Math.max(3, Math.min(30, secs(d.pollingConfig && d.pollingConfig.pollInterval, 5))) * 1000;
    const until = Math.min(P.exp - 120000, Date.now() + secs(d.pollingConfig && d.pollingConfig.timeoutIn, 1800) * 1000);
    async function poll() {
      P.timer = 0;
      if (picks.get(id) !== P) return;
      try {
        const s2 = await gp('GET', '/sessions/' + encodeURIComponent(P.session), P.token);
        if (s2.mediaItemsSet) return copyPicked(id, P);
      } catch (e) { P.state = 'error'; P.error = String(e.message || e); return; }
      if (Date.now() > until) { P.state = 'error'; P.error = 'Nothing was picked in time. Start again.'; gp('DELETE', '/sessions/' + encodeURIComponent(P.session), P.token).catch(() => {}); return; }
      P.timer = setTimeout(poll, every);
    }
    P.timer = setTimeout(poll, every);
  }
  async function copyPicked(id, P) {
    P.state = 'copying';
    try {
      const items = []; let pageToken = '';
      for (let page = 0; page < 20; page++) {
        const q = '/mediaItems?sessionId=' + encodeURIComponent(P.session) + '&pageSize=100' + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
        const d = await gp('GET', q, P.token);
        (d.mediaItems || []).forEach((m) => { const mf = m.mediaFile || {}; if (mf.baseUrl && /^image\//i.test(mf.mimeType || '') && m.type !== 'VIDEO') items.push(m); });
        if (!d.nextPageToken) break; pageToken = d.nextPageToken;
      }
      P.total = items.length;
      const r = rec(id), dir = dirFor(id);
      fs.mkdirSync(dir, { recursive: true });
      for (const m of items) {
        if (r.files.length >= MAX_UPLOADS) { P.error = 'Stopped at ' + MAX_UPLOADS + ' photos.'; break; }
        if (full(id)) { P.error = 'Stopped: ' + FULL_MSG(); break; }
        try {
          const res = await fetch(m.mediaFile.baseUrl + '=w2560-h2560', { headers: { Authorization: 'Bearer ' + P.token } });
          if (!res.ok) continue;
          const buf = Buffer.from(await res.arrayBuffer()), ext = sniff(buf); if (!ext) continue;
          const fid = 'u-' + crypto.randomBytes(5).toString('hex');
          fs.writeFileSync(path.join(dir, fid + '.' + ext), buf);
          const md = m.mediaFile.mediaFileMetadata || {};
          const w0 = Number(md.width) || 0, h0 = Number(md.height) || 0, k = w0 && h0 ? Math.min(1, 2560 / Math.max(w0, h0)) : 1;
          r.files.push({ id: fid, ext, w: Math.round(w0 * k), h: Math.round(h0 * k), name: String(m.mediaFile.filename || '').slice(0, 120), date: String(m.createTime || '').slice(0, 10), at: Date.now(), from: 'google' });
          P.copied++;
        } catch (e) { /* skip that one */ }
      }
      save();
      P.state = 'done';
    } catch (e) { P.state = 'error'; P.error = String(e.message || e); }
    gp('DELETE', '/sessions/' + encodeURIComponent(P.session), P.token).catch(() => {});
    P.token = '';
  }
  function pickView(id) {
    const P = picks.get(id); if (!P) return { state: 'idle' };
    return { state: P.state, pickerUri: P.state === 'picking' ? P.pickerUri : '', copied: P.copied, total: P.total, error: P.error };
  }

  // ---- Apple iCloud Shared Albums (public website link) ----
  // Unofficial: the same endpoints icloud.com's shared album web page uses. The album's partition comes from its token;
  // a 330 answer names the right host in X-Apple-MMe-Host.
  const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  function appleToken(url) { const m = /(?:sharedalbum\/#|^)([A-Za-z0-9]{10,40})$/.exec(String(url || '').trim()); return m ? m[1] : ''; }
  function appleHost(tok) {
    const b62 = (str) => [...str].reduce((n, ch) => n * 62 + Math.max(0, B62.indexOf(ch)), 0);
    const n = tok[0] === 'A' ? b62(tok[1]) : b62(tok.slice(1, 3));
    return 'p' + (n < 10 ? '0' + n : n) + '-sharedstreams.icloud.com';
  }
  async function applePost(al, what, body) {
    let host = al.host || appleHost(al.token);
    for (let i = 0; i < 3; i++) {
      const res = await fetch('https://' + host + '/' + al.token + '/sharedstreams/' + what, { method: 'POST', headers: { 'Content-Type': 'text/plain', Origin: 'https://www.icloud.com' }, body: JSON.stringify(body), redirect: 'manual' });
      if (res.status === 330) {
        const d = await res.json().catch(() => ({}));
        const nh = res.headers.get('x-apple-mme-host') || d['X-Apple-MMe-Host']; if (!nh) throw new Error('iCloud moved the album but did not say where');
        host = al.host = String(nh); continue;
      }
      if (res.status === 404) throw new Error('iCloud does not know that album (is Public Website on?)');
      if (!res.ok) throw new Error('iCloud answered ' + res.status);
      return res.json();
    }
    throw new Error('iCloud kept moving the album');
  }
  const appleBusy = new Map();
  function appleDir(id, al) { return path.join(dirFor(id), 'apple-' + al.id); }
  async function syncApple(id, al) {
    const key = id + '/' + al.id; if (appleBusy.get(key)) return appleBusy.get(key);
    const job = (async () => {
      try {
        const d = await applePost(al, 'webstream', { streamCtag: null });
        al.name = String(d.streamName || al.name || 'Shared album').slice(0, 80);
        const want = [];
        for (const ph of d.photos || []) {
          if (String(ph.mediaAssetType || '').toLowerCase() === 'video') continue;
          let best = null; for (const k of Object.keys(ph.derivatives || {})) { const dv = ph.derivatives[k]; if (dv && dv.checksum && (!best || Number(dv.width) > Number(best.width))) best = dv; }
          if (best && ph.photoGuid) want.push({ guid: String(ph.photoGuid), ck: String(best.checksum), w: Number(best.width) || 0, h: Number(best.height) || 0, date: String(ph.dateCreated || '').slice(0, 10) });
          if (want.length >= MAX_APPLE) break;
        }
        const have = new Map((al.items || []).map((x) => [x.guid, x]));
        const need = want.filter((x) => !have.has(x.guid));
        const dir = appleDir(id, al); fs.mkdirSync(dir, { recursive: true });
        let capHit = false;
        for (let i = 0; i < need.length && !capHit; i += 25) {
          const part = need.slice(i, i + 25);
          const u2 = await applePost(al, 'webasseturls', { photoGuids: part.map((x) => x.guid) });
          for (const x of part) {
            if (full(id)) { capHit = true; break; }
            const loc = (u2.items || {})[x.ck]; if (!loc || !loc.url_location) continue;
            try {
              const res = await fetch('https://' + loc.url_location + loc.url_path); if (!res.ok) continue;
              const buf = Buffer.from(await res.arrayBuffer()), ext = sniff(buf); if (!ext) continue;
              const pid = 'a-' + al.id + '-' + crypto.createHash('sha1').update(x.guid).digest('hex').slice(0, 14);
              fs.writeFileSync(path.join(dir, pid + '.' + ext), buf);
              have.set(x.guid, { guid: x.guid, id: pid, ext, w: x.w, h: x.h, date: x.date });
            } catch (e) { /* next time */ }
          }
        }
        // Photos taken out of the album go here too.
        const keepG = new Set(want.map((x) => x.guid));
        for (const [g, x] of have) if (!keepG.has(g)) { try { fs.unlinkSync(path.join(dir, x.id + '.' + x.ext)); } catch (e) { /* gone */ } have.delete(g); }
        al.items = [...have.values()]; al.error = capHit ? 'Not all copied: ' + FULL_MSG() : ''; al.at = Date.now();
      } catch (e) { al.error = String(e.message || e).slice(0, 200); al.at = Date.now(); }
      save();
    })().finally(() => appleBusy.delete(key));
    appleBusy.set(key, job);
    return job;
  }
  setInterval(() => {
    for (const [id, r] of Object.entries(store.users)) for (const al of (r.apple || [])) if (Date.now() - (al.at || 0) > APPLE_SYNC_MS) syncApple(id, al).catch(() => {});
  }, 5 * 60 * 1000).unref();

  // ---- Who may do what ----
  function canEdit(s, cu) { return !!(s && cu && (s.role === 'admin' || s.user === cu.id)); }
  function viewUser(req, u) {
    const id = h.pickViewId(req, String(u.searchParams.get('user') || ''));
    return id ? h.cfgUser(id) : null;
  }

  // A profile's photos for one set ('all', 'uploads' or 'plex-<key>'), and why there are none when there are none:
  // { photos, sources (how many sources the set maps to), loading (sources still being read), errors: [text] }.
  // A source that takes longer than a few seconds to list (a big Plex library) counts as loading and keeps reading
  // in the background, so the display gets an answer quickly and asks again.
  const STILL = {};
  function soon(p, ms) { let t; return Promise.race([p, new Promise((r) => { t = setTimeout(() => r(STILL), ms); if (t.unref) t.unref(); })]).finally(() => clearTimeout(t)); }
  async function listFor(cu, set) {
    const r = rec(cu.id), out = [], info = { sources: 0, loading: 0, errors: [] };
    const want = String(set || 'all');
    if ((want === 'all' && r.uploads) || want === 'uploads') { info.sources++; r.files.forEach((f) => out.push({ id: f.id, w: f.w || 0, h: f.h || 0, date: f.date || '' })); }
    const mineF = foldersFor(cu.id).filter((f) => r.folders.includes(f.id));
    for (const f of (want === 'all' ? mineF : mineF.filter((x) => want === 'folder-' + x.id))) {
      info.sources++;
      const items = await soon(folderPhotos(f), 6000);
      if (items === STILL) { info.loading++; continue; }
      (Array.isArray(items) ? items : []).forEach((x) => out.push({ id: x.id, w: 0, h: 0, date: x.date }));
      const c = folderCache.get(f.id); if (c && c.error && !(c.items || []).length) info.errors.push((f.name || 'Folder') + ': ' + c.error);
    }
    for (const al of (want === 'all' ? r.apple : r.apple.filter((x) => want === 'apple-' + x.id))) {
      info.sources++;
      (al.items || []).forEach((x) => out.push({ id: x.id, w: x.w, h: x.h, date: x.date }));
      if (!(al.items || []).length) { if (al.error) info.errors.push((al.name || 'Shared album') + ': ' + al.error); else if (!al.at || appleBusy.has(cu.id + '/' + al.id)) info.loading++; }
    }
    const keys = want === 'all' ? r.plex : (/^plex-/.test(want) && r.plex.includes(want.slice(5)) ? [want.slice(5)] : []);
    for (const k of keys) {
      info.sources++;
      if (!h.hasPlex(cu.id)) { info.errors.push('Plex is not connected for this profile (Settings > Sources > Plex)'); continue; }
      const items = await soon(plexPhotos(cu.id, k), 6000);
      if (items === STILL) { info.loading++; continue; }
      (Array.isArray(items) ? items : []).forEach((x) => out.push({ id: x.id, w: x.w, h: x.h, date: x.date }));
      const c = plexCache.get(ck(cu.id, k)); if (c && c.error && !(c.items || []).length) info.errors.push('Plex: ' + c.error);
    }
    art.list(cu.id, want, info).forEach((x) => out.push(x));
    info.photos = out;
    return info;
  }
  // Space used by a profile's copies (uploads + Google picks, Apple albums) and free space on the data disk.
  function storageOf(id) {
    const r = rec(id), dir = dirFor(id), sz = (f) => { try { return fs.statSync(f).size; } catch (e) { return 0; } };
    let uploads = 0, apple = 0, appleCount = 0;
    if (dir) {
      r.files.forEach((f) => { uploads += sz(path.join(dir, f.id + '.' + f.ext)); });
      r.apple.forEach((al) => (al.items || []).forEach((x) => { apple += sz(path.join(dir, 'apple-' + al.id, x.id + '.' + x.ext)); appleCount++; }));
    }
    let free = null, total = null;
    try { if (h.DATA_DIR && fs.statfsSync) { const s2 = fs.statfsSync(h.DATA_DIR); free = s2.bavail * s2.bsize; total = s2.blocks * s2.bsize; } } catch (e) { /* unknown */ }
    const kept = art.findSizes(id);
    return { used: uploads + apple + kept.art, art: kept.art, artCount: kept.artCount, uploads, uploadCount: r.files.length, apple, appleCount, free, total, cap: capBytes() };
  }
  function settingsView(cu) {
    const r = rec(cu.id);
    return {
      ok: true, canUpload: !!file, plexReady: h.hasPlex(cu.id), plexError: libsOf(cu.id).error || '',
      libraries: libsOf(cu.id).list.map((l) => {
        const c = plexCache.get(ck(cu.id, l.key));
        return { key: l.key, title: l.title, on: r.plex.includes(l.key), count: c ? c.items.length : null, error: c ? c.error : '' };
      }),
      uploads: r.uploads,
      files: r.files.map((f) => ({ id: f.id, w: f.w, h: f.h, name: f.name || '', at: f.at || 0 })),
      folders: foldersFor(cu.id).map((f) => { const c = folderCache.get(f.id); return { id: f.id, name: f.name, on: r.folders.includes(f.id), count: c ? c.items.length : null, error: c ? c.error : '' }; }),
      googleReady: !!(h.googleReady && h.googleReady()), google: pickView(cu.id),
      storage: storageOf(cu.id),
      apple: r.apple.map((al) => ({ id: al.id, name: al.name || 'Shared album', count: (al.items || []).length, error: al.error || '', at: al.at || 0, busy: appleBusy.has(cu.id + '/' + al.id) })),
    };
  }

  function readRaw(req, limit) {
    return new Promise((resolve, reject) => {
      const parts = []; let size = 0;
      req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else parts.push(c); });
      req.on('end', () => resolve(Buffer.concat(parts)));
      req.on('error', reject);
    });
  }
  function sniff(b) {
    if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
    if (b.length > 8 && b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
    if (b.length > 12 && b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return 'webp';
    return '';
  }
  const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

  const art = createArt({ DATA_DIR: h.DATA_DIR, rec, save, dirFor, full, fullMsg: FULL_MSG, storageOf, sniff, canEdit, readRaw, cfgUser: h.cfgUser, getSession: h.getSession, sameOrigin: h.sameOrigin, json: h.json, readJson: h.readJson });

  async function handle(req, res, u, p) {
    if (p.startsWith('/api/art/')) return art.handle(req, res, u, p);
    if (p === '/api/photos') {
      const cu = viewUser(req, u); if (!cu) return h.json(res, { status: 'locked', photos: [] }, 403), true;
      if (h.hasPlex(cu.id) && rec(cu.id).plex.length && !libsOf(cu.id).at) libraries(cu.id).catch(() => {});
      // status: ok | none (this screen's photo set maps to no source: nothing ticked, or a source since removed) |
      // loading (a source is still being read) | error (every source failed; error says why) | empty (sources fine,
      // no photos in them). loading is also set beside ok while a source is still being read.
      const set = String(u.searchParams.get('set') || 'all'), L = await listFor(cu, set), photos = L.photos;
      const status = photos.length ? 'ok' : !L.sources ? 'none' : L.loading ? 'loading' : L.errors.length ? 'error' : 'empty';
      return h.json(res, { status, set, loading: L.loading, error: L.errors.join('; ').slice(0, 300), photos: photos.slice(0, 6000) }), true;
    }
    if (p === '/api/photo') {
      const cu = viewUser(req, u); if (!cu) { res.writeHead(403); res.end('locked'); return true; }
      const id = String(u.searchParams.get('id') || ''), r = rec(cu.id);
      const w = Math.max(160, Math.min(3840, parseInt(u.searchParams.get('w'), 10) || 1920));
      if (/^u-[0-9a-f]{10}$/.test(id)) {
        const f = r.files.find((x) => x.id === id); if (!f) { res.writeHead(404); res.end('no photo'); return true; }
        try {
          const buf = fs.readFileSync(path.join(dirFor(cu.id), f.id + '.' + f.ext));
          res.writeHead(200, { 'Content-Type': TYPES[f.ext] || 'image/jpeg', 'Cache-Control': 'private, max-age=86400' });
          res.end(buf);
        } catch (e) { res.writeHead(404); res.end('no photo'); }
        return true;
      }
      if (/^p-\d+$/.test(id) && h.hasPlex(cu.id)) {
        let it = findPlex(cu.id, id);
        if (!it) { for (const k of r.plex) await plexPhotos(cu.id, k); it = findPlex(cu.id, id); }
        // Only photos from this profile's own libraries.
        const mine = it && r.plex.some((k) => ((plexCache.get(ck(cu.id, k)) || {}).items || []).includes(it));
        if (!mine) { res.writeHead(404); res.end('no photo'); return true; }
        try {
          let up = null;
          try {
            const t = await h.plexFetch(`/photo/:/transcode?width=${w}&height=${w}&minSize=1&upscale=0&url=${encodeURIComponent(it.src)}`, cu.id);
            if (t.ok && /^image\//i.test(t.headers.get('content-type') || '')) up = t;
          } catch (e) { /* the original instead */ }
          if (!up) up = await h.plexFetch(it.src, cu.id);
          const ct = up.headers.get('content-type') || 'image/jpeg';
          if (!/^image\//i.test(ct)) { res.writeHead(415); res.end('not an image'); return true; }
          const buf = Buffer.from(await up.arrayBuffer());
          res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'private, max-age=86400' });
          res.end(buf);
        } catch (e) { res.writeHead(502); res.end('photo error'); }
        return true;
      }
      if (/^[mk]-/.test(id)) {
        let pic = null; try { pic = await art.picture(cu.id, id, w); } catch (e) { res.writeHead(502); res.end('the museum did not send the picture'); return true; }
        if (!pic) { res.writeHead(404); res.end('no photo'); return true; }
        res.writeHead(200, { 'Content-Type': TYPES[pic.ext] || 'image/jpeg', 'Cache-Control': 'private, max-age=86400' });
        res.end(pic.buf);
        return true;
      }
      let m = /^f-([a-z0-9]{1,12})-[0-9a-f]{14}$/.exec(id);
      if (m && r.folders.includes(m[1])) {
        const f = foldersFor(cu.id).find((x) => x.id === m[1]), dir = folderDir(f);
        const it = f && ((folderCache.get(f.id) || {}).items || []).find((x) => x.id === id);
        if (dir && it) {
          const full = path.resolve(dir, it.rel);
          if (full.startsWith(dir + path.sep)) {
            try {
              const ext = path.extname(full).slice(1).toLowerCase().replace('jpeg', 'jpg');
              const st = await fs.promises.stat(full);
              res.writeHead(200, { 'Content-Type': TYPES[ext] || 'image/jpeg', 'Content-Length': st.size, 'Cache-Control': 'private, max-age=86400' });
              fs.createReadStream(full).pipe(res);
              return true;
            } catch (e) { /* 404 below */ }
          }
        }
      }
      m = /^a-([0-9a-f]{8})-[0-9a-f]{14}$/.exec(id);
      if (m) {
        const al = r.apple.find((x) => x.id === m[1]), it = al && (al.items || []).find((x) => x.id === id);
        if (it) {
          try {
            const buf = fs.readFileSync(path.join(appleDir(cu.id, al), it.id + '.' + it.ext));
            res.writeHead(200, { 'Content-Type': TYPES[it.ext] || 'image/jpeg', 'Cache-Control': 'private, max-age=86400' });
            res.end(buf); return true;
          } catch (e) { /* 404 below */ }
        }
      }
      res.writeHead(404); res.end('no photo'); return true;
    }
    // Admin only: what Plex answers for a photo library (shapes only, no pictures), to see why a library lists nothing.
    if (p === '/api/photos/plexdebug') {
      const s = h.getSession(req); if (!s || s.role !== 'admin') return h.json(res, { ok: false, error: 'Admin sign-in required' }, 401), true;
      const out = { libraries: await libraries('', true), cache: [...plexCache.entries()].map(([k, c]) => ({ key: k, count: c.items.length, error: c.error, how: c.how || '', at: c.at })), tries: [] };
      const key = String(u.searchParams.get('key') || (out.libraries[0] || {}).key || '');
      const sec = '/library/sections/' + encodeURIComponent(key);
      for (const q of [sec + '/all?type=13&X-Plex-Container-Start=0&X-Plex-Container-Size=5', sec + '/search?type=13&X-Plex-Container-Start=0&X-Plex-Container-Size=5', sec + '/all?X-Plex-Container-Start=0&X-Plex-Container-Size=5']) {
        try {
          const d = await plexJson(q, ''), mc = d.MediaContainer || {};
          const shape = (m) => ({ type: m.type, key: m.key, ratingKey: m.ratingKey, hasMedia: Array.isArray(m.Media) ? m.Media.length : 0, part: !!(m.Media && m.Media[0] && m.Media[0].Part && m.Media[0].Part[0] && m.Media[0].Part[0].key), leafCount: m.leafCount, childCount: m.childCount });
          out.tries.push({ q: q.replace(/X-Plex-Container-[^&]*&?/g, ''), size: mc.size, totalSize: mc.totalSize, viewGroup: mc.viewGroup, metadata: (mc.Metadata || []).slice(0, 3).map(shape), directory: (mc.Directory || []).slice(0, 3).map(shape), keys: Object.keys(mc) });
        } catch (e) { out.tries.push({ q, error: String(e.message || e) }); }
      }
      plexCache.delete(ck('', key)); out.now = (await plexPhotos('', key)).length; out.after = { error: (plexCache.get(ck('', key)) || {}).error, how: (plexCache.get(ck('', key)) || {}).how };
      return h.json(res, out), true;
    }
    if (p === '/api/photos/folders') {
      const s = h.getSession(req); if (!s || s.role !== 'admin') return h.json(res, { ok: false, error: 'Admin sign-in required' }, 401), true;
      const view = () => ({ ok: true, capMB: Number(store.capMB) || 0, usage: h.users().map((x) => ({ id: x.id, label: x.label, used: storageOf(x.id).used })), root: PHOTOS_ROOT, rootOk: !!rootReal(), dirs: listDirs(), profiles: h.users().map((x) => ({ id: x.id, label: x.label })),
        folders: store.folders.map((f) => { const c = folderCache.get(f.id); return Object.assign({}, f, { count: c ? c.items.length : null, error: c ? c.error : (folderDir(f) ? '' : 'Not found') }); }) });
      if (req.method !== 'POST') return h.json(res, view()), true;
      const b = await h.readJson(req, res); if (!b) return true;
      if (b.capMB != null) { const c = Math.round(Number(b.capMB)); if (!(c >= 0 && c <= 10000000)) return h.json(res, { ok: false, error: 'The limit must be a number of MB (0 = no limit).' }, 400), true; store.capMB = c; save(); }
      if (!Array.isArray(b.folders)) return h.json(res, view()), true;
      const ids = new Set(h.users().map((x) => x.id)), next = [];
      for (const it of (Array.isArray(b.folders) ? b.folders : []).slice(0, 30)) {
        if (!it || typeof it !== 'object') continue;
        const rel = String(it.path || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
        if (rel.split('/').some((x) => x === '..')) return h.json(res, { ok: false, error: 'Folders must be inside ' + PHOTOS_ROOT }, 400), true;
        const old = it.id && store.folders.find((f) => f.id === it.id);
        const f = { id: old ? old.id : crypto.randomBytes(4).toString('hex'), name: String(it.name || rel.split('/').pop() || 'Photos').slice(0, 60), path: rel, users: (Array.isArray(it.users) ? it.users : []).map(String).filter((x) => ids.has(x)) };
        if (!folderDir(f)) return h.json(res, { ok: false, error: 'Folder not found under ' + PHOTOS_ROOT + ': ' + (rel || '(top)') }, 400), true;
        if (old && old.path !== f.path) folderCache.delete(f.id);
        next.push(f);
      }
      store.folders = next; save();
      for (const f of next) { folderCache.delete(f.id); await folderPhotos(f).catch(() => {}); }
      return h.json(res, view()), true;
    }
    if (p === '/api/photos/google/cancel' && req.method === 'POST') {
      const s = h.getSession(req); const b = await h.readJson(req, res); if (!b) return true;
      const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      const P = picks.get(cu.id);
      if (P) { if (P.timer) clearTimeout(P.timer); if (P.session && P.token) gp('DELETE', '/sessions/' + encodeURIComponent(P.session), P.token).catch(() => {}); P.token = ''; picks.delete(cu.id); }
      return h.json(res, Object.assign({ ok: true }, pickView(cu.id))), true;
    }
    if (p === '/api/photos/google') {
      const s = h.getSession(req); const cu = h.cfgUser(String(u.searchParams.get('user') || ''));
      if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      return h.json(res, Object.assign({ ok: true }, pickView(cu.id))), true;
    }
    if (p.startsWith('/api/photos/apple') && req.method === 'POST') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      const b = await h.readJson(req, res); if (!b) return true;
      const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      if (!file) return h.json(res, { ok: false, error: 'Shared albums need a data folder (DATA_DIR) on the server.' }, 400), true;
      const r = rec(cu.id);
      if (p === '/api/photos/apple') {
        const tok = appleToken(b.url); if (!tok) return h.json(res, { ok: false, error: 'Paste the album\'s public link, like https://www.icloud.com/sharedalbum/#B0aB…' }, 400), true;
        if (r.apple.some((x) => x.token === tok)) return h.json(res, { ok: false, error: 'That album is already added.' }, 400), true;
        if (r.apple.length >= 10) return h.json(res, { ok: false, error: 'Ten shared albums at most.' }, 400), true;
        const al = { id: crypto.randomBytes(4).toString('hex'), token: tok, name: '', host: '', items: [], error: '', at: 0 };
        r.apple.push(al); save();
        await syncApple(cu.id, al);
        return h.json(res, settingsView(cu)), true;
      }
      const al = r.apple.find((x) => x.id === String(b.id || '')); if (!al) return h.json(res, { ok: false, error: 'No such album' }, 404), true;
      if (p === '/api/photos/apple/sync') { await syncApple(cu.id, al); return h.json(res, settingsView(cu)), true; }
      if (p === '/api/photos/apple/remove') {
        try { fs.rmSync(appleDir(cu.id, al), { recursive: true, force: true }); } catch (e) { /* gone */ }
        r.apple = r.apple.filter((x) => x !== al); save();
        return h.json(res, settingsView(cu)), true;
      }
      return false;
    }
    if (p === '/api/photos/settings') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      if (req.method !== 'POST') {
        const cu = h.cfgUser(String(u.searchParams.get('user') || ''));
        if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
        await libraries(cu.id, u.searchParams.get('refresh') === '1');
        const r = rec(cu.id); for (const k of r.plex) await plexPhotos(cu.id, k);
        for (const f of foldersFor(cu.id)) if (r.folders.includes(f.id)) { const c = folderCache.get(f.id); if (!c || !c.at) await folderPhotos(f); }
        return h.json(res, settingsView(cu)), true;
      }
      const b = await h.readJson(req, res); if (!b) return true;
      const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      const r = rec(cu.id), known = (await libraries(cu.id)).map((l) => l.key);
      if (Array.isArray(b.plex)) r.plex = b.plex.map(String).filter((k, i, a) => known.includes(k) && a.indexOf(k) === i).slice(0, 20);
      if (typeof b.uploads === 'boolean') r.uploads = b.uploads;
      if (Array.isArray(b.folders)) { const ok = foldersFor(cu.id).map((f) => f.id); r.folders = b.folders.map(String).filter((x, i, a) => ok.includes(x) && a.indexOf(x) === i); }
      save();
      for (const k of r.plex) await plexPhotos(cu.id, k);
      for (const f of foldersFor(cu.id)) if (r.folders.includes(f.id)) await folderPhotos(f);
      return h.json(res, settingsView(cu)), true;
    }
    if (p === '/api/photos/upload' && req.method === 'POST') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      if (!h.sameOrigin(req)) return h.json(res, { ok: false, error: 'bad origin' }, 403), true;
      const cu = h.cfgUser(String(u.searchParams.get('user') || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      if (!file) return h.json(res, { ok: false, error: 'Uploads need a data folder (DATA_DIR) on the server.' }, 400), true;
      const r = rec(cu.id);
      if (r.files.length >= MAX_UPLOADS) return h.json(res, { ok: false, error: 'This profile already has ' + MAX_UPLOADS + ' photos. Delete some first.' }, 400), true;
      if (full(cu.id)) return h.json(res, { ok: false, error: FULL_MSG() }, 400), true;
      let buf; try { buf = await readRaw(req, MAX_UPLOAD_BYTES); } catch (e) { return h.json(res, { ok: false, error: 'That photo is too big (12 MB at most).' }, 413), true; }
      const ext = sniff(buf); if (!ext) return h.json(res, { ok: false, error: 'Only JPEG, PNG or WebP photos.' }, 415), true;
      if (full(cu.id, buf.length)) return h.json(res, { ok: false, error: FULL_MSG() }, 400), true;
      const id = 'u-' + crypto.randomBytes(5).toString('hex'), dir = dirFor(cu.id);
      try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, id + '.' + ext), buf); }
      catch (e) { return h.json(res, { ok: false, error: 'Could not save the photo: ' + e.message }, 500), true; }
      const num = (k) => Math.max(0, Math.min(20000, parseInt(u.searchParams.get(k), 10) || 0));
      const date = /^\d{4}-\d{2}-\d{2}$/.test(u.searchParams.get('date') || '') ? u.searchParams.get('date') : '';
      r.files.push({ id, ext, w: num('w'), h: num('h'), name: String(u.searchParams.get('name') || '').replace(/[\u0000-\u001f]/g, '').slice(0, 120), date, at: Date.now() });
      save();
      return h.json(res, { ok: true, id, count: r.files.length }), true;
    }
    if (p === '/api/photos/delete' && req.method === 'POST') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      const b = await h.readJson(req, res); if (!b) return true;
      const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      const r = rec(cu.id), ids = (Array.isArray(b.ids) ? b.ids : [b.id]).map(String);
      r.files = r.files.filter((f) => {
        if (!ids.includes(f.id)) return true;
        try { fs.unlinkSync(path.join(dirFor(cu.id), f.id + '.' + f.ext)); } catch (e) { /* already gone */ }
        return false;
      });
      save();
      return h.json(res, settingsView(cu)), true;
    }
    return false;
  }
  return { handle, startPick };
}

module.exports = { createPhotos };
