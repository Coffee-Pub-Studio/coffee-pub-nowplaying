'use strict';
// Photos for the Photos background and the Photo widget (Screens step 4).
//
// Each profile picks where its photos come from on Settings > Connections > Photos:
//   - Plex photo libraries (read with the server's own Plex token, scaled by Plex's photo transcoder), and
//   - photos uploaded from Settings (resized in the browser, kept in DATA_DIR/photos/<profile>/).
// Settings and the upload list live in DATA_DIR/photos.json. Photos are as private as the rest of a profile: the list
// and the pictures are only served to the same people and displays that may see that profile (viewableIds).
//
// Endpoints:
//   GET  /api/photos?user=&set=all|uploads|plex-<key>  -> { status, photos: [{ id }] }      (display)
//   GET  /api/photo?user=&id=&w=                         -> the picture, scaled to about w   (display)
//   GET  /api/photos/settings?user=                      -> sources and uploads               (Settings)
//   POST /api/photos/settings { user, plex: [keys], uploads: bool }
//   POST /api/photos/upload?user=&w=&h=&name=  (body = the image bytes: JPEG, PNG or WebP)
//   POST /api/photos/delete { user, id }
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const MAX_UPLOADS = 1000;
const MAX_PLEX = 5000;          // photos read from one Plex library
const PLEX_PAGE = 500;
const PLEX_TTL_MS = 30 * 60 * 1000;

function createPhotos(h) {
  const file = h.DATA_DIR ? path.join(h.DATA_DIR, 'photos.json') : '';
  const dirFor = (id) => (h.DATA_DIR ? path.join(h.DATA_DIR, 'photos', id.replace(/[^a-zA-Z0-9._-]/g, '_')) : '');
  let store = { users: {} };
  try { if (file && fs.existsSync(file)) store = JSON.parse(fs.readFileSync(file, 'utf8')) || store; } catch (e) { console.warn('[photos] could not read photos.json:', e.message); }
  if (!store.users || typeof store.users !== 'object') store.users = {};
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
    return r;
  }

  // ---- Plex photo libraries (cached in memory) ----
  let libs = { at: 0, list: [], error: '' };
  const plexCache = new Map(); // section key -> { at, items: [{ id, src, w, h, date }], error, busy }
  async function plexJson(p) { const res = await h.plexFetch(p); return res.json(); }
  async function libraries(force) {
    if (!h.hasPlex()) return [];
    if (!force && libs.at && Date.now() - libs.at < PLEX_TTL_MS) return libs.list;
    try {
      const d = await plexJson('/library/sections');
      libs = { at: Date.now(), error: '', list: ((d.MediaContainer && d.MediaContainer.Directory) || []).filter((x) => x.type === 'photo').map((x) => ({ key: String(x.key), title: String(x.title || 'Photos').slice(0, 80) })) };
    } catch (e) { libs = { at: Date.now(), list: libs.list, error: String(e.message || e) }; }
    return libs.list;
  }
  function plexItem(m) {
    const md = (m.Media && m.Media[0]) || {}, part = (md.Part && md.Part[0]) || {};
    const src = String(part.key || m.thumb || '');
    if (!/^\/library\//.test(src)) return null;
    return { id: 'p-' + String(m.ratingKey).replace(/[^0-9]/g, ''), src, w: Number(md.width) || 0, h: Number(md.height) || 0, date: String(m.originallyAvailableAt || '').slice(0, 10) };
  }
  async function plexPhotos(key) {
    let c = plexCache.get(key);
    if (c && (c.busy || Date.now() - c.at < PLEX_TTL_MS)) return c.busy ? (c.items.length ? c.items : c.busy) : c.items;
    c = c || { at: 0, items: [], error: '' }; plexCache.set(key, c);
    c.busy = (async () => {
      const items = [];
      try {
        for (let start = 0; start < MAX_PLEX; start += PLEX_PAGE) {
          const d = await plexJson(`/library/sections/${encodeURIComponent(key)}/all?type=13&X-Plex-Container-Start=${start}&X-Plex-Container-Size=${PLEX_PAGE}`);
          const mc = d.MediaContainer || {}, list = mc.Metadata || [];
          for (const m of list) { const it = plexItem(m); if (it && it.id !== 'p-') items.push(it); }
          if (list.length < PLEX_PAGE) break;
        }
        c.items = items; c.error = '';
      } catch (e) { c.error = String(e.message || e); }
      c.at = Date.now();
      return c.items;
    })().finally(() => { c.busy = null; });
    return c.busy;
  }
  function findPlex(id) {
    for (const c of plexCache.values()) { const it = c.items.find((x) => x.id === id); if (it) return it; }
    return null;
  }

  // ---- Who may do what ----
  function canEdit(s, cu) { return !!(s && cu && (s.role === 'admin' || s.user === cu.id)); }
  function viewUser(req, u) {
    const id = h.pickViewId(req, String(u.searchParams.get('user') || ''));
    return id ? h.cfgUser(id) : null;
  }

  // A profile's photos for one set ('all', 'uploads' or 'plex-<key>').
  async function listFor(cu, set) {
    const r = rec(cu.id), out = [];
    const want = String(set || 'all');
    if ((want === 'all' && r.uploads) || want === 'uploads') r.files.forEach((f) => out.push({ id: f.id, w: f.w || 0, h: f.h || 0, date: f.date || '' }));
    const keys = want === 'all' ? r.plex : (/^plex-/.test(want) && r.plex.includes(want.slice(5)) ? [want.slice(5)] : []);
    for (const k of keys) {
      if (!h.hasPlex()) break;
      const items = await plexPhotos(k);
      (Array.isArray(items) ? items : []).forEach((x) => out.push({ id: x.id, w: x.w, h: x.h, date: x.date }));
    }
    return out;
  }
  function settingsView(cu) {
    const r = rec(cu.id);
    return {
      ok: true, canUpload: !!file, plexReady: h.hasPlex(), plexError: libs.error || '',
      libraries: libs.list.map((l) => {
        const c = plexCache.get(l.key);
        return { key: l.key, title: l.title, on: r.plex.includes(l.key), count: c ? c.items.length : null, error: c ? c.error : '' };
      }),
      uploads: r.uploads,
      files: r.files.map((f) => ({ id: f.id, w: f.w, h: f.h, name: f.name || '', at: f.at || 0 })),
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

  async function handle(req, res, u, p) {
    if (p === '/api/photos') {
      const cu = viewUser(req, u); if (!cu) return h.json(res, { status: 'locked', photos: [] }, 403), true;
      if (h.hasPlex() && rec(cu.id).plex.length && !libs.at) libraries().catch(() => {});
      const photos = await listFor(cu, u.searchParams.get('set'));
      return h.json(res, { status: photos.length ? 'ok' : 'empty', photos: photos.slice(0, 6000) }), true;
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
      if (/^p-\d+$/.test(id) && h.hasPlex()) {
        let it = findPlex(id);
        if (!it) { for (const k of r.plex) await plexPhotos(k); it = findPlex(id); }
        // Only photos from this profile's own libraries.
        const mine = it && r.plex.some((k) => ((plexCache.get(k) || {}).items || []).includes(it));
        if (!mine) { res.writeHead(404); res.end('no photo'); return true; }
        try {
          let up = null;
          try {
            const t = await h.plexFetch(`/photo/:/transcode?width=${w}&height=${w}&minSize=1&upscale=0&url=${encodeURIComponent(it.src)}`);
            if (t.ok && /^image\//i.test(t.headers.get('content-type') || '')) up = t;
          } catch (e) { /* the original instead */ }
          if (!up) up = await h.plexFetch(it.src);
          const ct = up.headers.get('content-type') || 'image/jpeg';
          if (!/^image\//i.test(ct)) { res.writeHead(415); res.end('not an image'); return true; }
          const buf = Buffer.from(await up.arrayBuffer());
          res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'private, max-age=86400' });
          res.end(buf);
        } catch (e) { res.writeHead(502); res.end('photo error'); }
        return true;
      }
      res.writeHead(404); res.end('no photo'); return true;
    }
    if (p === '/api/photos/settings') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      if (req.method !== 'POST') {
        const cu = h.cfgUser(String(u.searchParams.get('user') || ''));
        if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
        await libraries(u.searchParams.get('refresh') === '1');
        const r = rec(cu.id); for (const k of r.plex) { const c = plexCache.get(k); if (!c || !c.at) await plexPhotos(k); }
        return h.json(res, settingsView(cu)), true;
      }
      const b = await h.readJson(req, res); if (!b) return true;
      const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      const r = rec(cu.id), known = (await libraries()).map((l) => l.key);
      if (Array.isArray(b.plex)) r.plex = b.plex.map(String).filter((k, i, a) => known.includes(k) && a.indexOf(k) === i).slice(0, 20);
      if (typeof b.uploads === 'boolean') r.uploads = b.uploads;
      save();
      for (const k of r.plex) await plexPhotos(k);
      return h.json(res, settingsView(cu)), true;
    }
    if (p === '/api/photos/upload' && req.method === 'POST') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      if (!h.sameOrigin(req)) return h.json(res, { ok: false, error: 'bad origin' }, 403), true;
      const cu = h.cfgUser(String(u.searchParams.get('user') || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      if (!file) return h.json(res, { ok: false, error: 'Uploads need a data folder (DATA_DIR) on the server.' }, 400), true;
      const r = rec(cu.id);
      if (r.files.length >= MAX_UPLOADS) return h.json(res, { ok: false, error: 'This profile already has ' + MAX_UPLOADS + ' photos. Delete some first.' }, 400), true;
      let buf; try { buf = await readRaw(req, MAX_UPLOAD_BYTES); } catch (e) { return h.json(res, { ok: false, error: 'That photo is too big (12 MB at most).' }, 413), true; }
      const ext = sniff(buf); if (!ext) return h.json(res, { ok: false, error: 'Only JPEG, PNG or WebP photos.' }, 415), true;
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
  return { handle };
}

module.exports = { createPhotos };
