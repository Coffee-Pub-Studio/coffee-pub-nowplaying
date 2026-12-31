'use strict';

/**
 * coffee-pub-nowplaying
 * Shows what Plex users are listening to (Plexamp playback), plus an ambient
 * screen (clock + weather + all-time listening stats). One install can serve
 * several people — each physical frame opens /?user=<id>.
 *
 * The Plex token stays server-side; album art is proxied through /art.
 *
 * Endpoints:
 *   GET /                     the display page (?user=<id>)
 *   GET /config               the settings page
 *   GET /api/nowplaying?user= JSON: current track (or idle, with last track)
 *   GET /api/stats?user=      JSON: top artists/tracks/albums + totals
 *   GET /api/weather?user=    JSON: current weather for the user's location
 *   GET /api/news|sports|stocks?user=  JSON: headlines, scores, quotes for the News/Sports/Stocks widgets (feeds.js)
 *   GET /api/config           JSON: display settings only (public; no accounts, locations or secrets)
 *   GET/POST /api/admin/config  full settings (sign-in required; people only see/edit their own profile)
 *   POST /api/login, /api/logout, /api/password   sign-in (see ADMIN_PASSWORD)
 *   GET /api/geocode?q=       JSON: city search (Open-Meteo), for the config UI
 *   POST /api/control         playback command to the person's Plex player (sign-in, or a display paired to that profile)
 *   POST /api/pair/request    a display asks to control playback; GET /api/pair/status  has it been approved?
 *   GET /api/pair/list, POST /api/pair/decide, POST /api/pair/remove   approve/deny/remove displays (sign-in required)
 *   POST /api/agent           a Raspberry Pi helper checks in (status) and picks up a queued command
 *   GET /api/displays, POST /api/displays/update|identify|command|remove   every display that checked in; name it, set its profile (admin)
 *   POST /api/display/apps    the Android TV app's page says which apps its TV has (for the Apps row in the display's menu)
 *   GET /art?path=...         proxied Plex image (or album art from i.scdn.co / coverartarchive.org)
 *   GET /spotify/connect?user=, /spotify/callback   connect a profile's Spotify account (sign-in required)
 *   POST /api/spotify/app, /api/spotify/disconnect  Spotify app keys (admin); disconnect a profile's Spotify
 *   GET /api/spotify/debug?user= what Spotify reports for a profile right now (admin; for devices that don't show up)
 *   POST /api/spotify/test       check the app keys (admin) or one profile's connection (Settings setup guide)
 *   POST /api/listenbrainz/check check a ListenBrainz username (Settings > Players)
 *   POST /api/sources             switch one source of a profile's Now Playing on or off: { user, source, on }
 *   POST /api/abs/connect|disconnect|test  a profile's own Audiobookshelf server (see audiobookshelf.js)
 *   POST /api/speakers/report|art          the Android TV app reports Cast / Sonos speakers on its network (see speakers.js)
 *   POST /api/plex/pin|pin/check|servers|server|test|disconnect  a profile's own Plex sign-in and server (see plexauth.js)
 *   GET /api/calendar?user=, /api/calendar/settings, /calendar/connect ...   Events widget: Google Calendar / iCal (see calendar.js)
 *   GET /healthz              "ok"
 */

const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { createCalendar } = require('./calendar');
const { createPhotos } = require('./photos');
const { createFeeds } = require('./feeds');
const LayoutGrid = require('./public/widgets/layout-grid.js'); // custom layouts: shared with the display and Settings
const { createAbs } = require('./audiobookshelf');
const { createSpeakers } = require('./speakers');
const { createPlexAuth } = require('./plexauth');

// ---- Environment (connection + seed values) --------------------------------
const PORT = parseInt(process.env.PORT || '8097', 10);
const PLEX_BASE_URL = (process.env.PLEX_BASE_URL || '').replace(/\/+$/, '');
const PLEX_TOKEN = process.env.PLEX_TOKEN || '';
const POLL_MS = Math.max(1000, parseInt(process.env.POLL_INTERVAL_MS || '3000', 10));
const STATS_REFRESH_MS = Math.max(60000, parseInt(process.env.STATS_REFRESH_MS || '900000', 10)); // 15 min
const WEATHER_REFRESH_MS = Math.max(300000, parseInt(process.env.WEATHER_REFRESH_MS || '900000', 10)); // 15 min
const TOP_N = Math.max(3, parseInt(process.env.TOP_N || '10', 10));
const HISTORY_PAGE = 1000;
const HISTORY_MAX_PAGES = 10;
const DATA_DIR = process.env.DATA_DIR || '';

// Plex is optional: without PLEX_BASE_URL / PLEX_TOKEN the server runs on Spotify and ListenBrainz alone
// (no Plex players, listening stats, Plex lyrics or Plex art).
// Each profile can also sign in to its own Plex (Sources > Plex, plexauth.js); profiles that don't use the shared one.
const HAS_PLEX = !!(PLEX_BASE_URL && PLEX_TOKEN);
if (!HAS_PLEX) console.warn('[nowplaying] PLEX_BASE_URL / PLEX_TOKEN not set: no shared Plex server (profiles can still sign in to their own).');

const PUBLIC_DIR = path.join(__dirname, 'public');
// Background scenes that live in their own files (public/scenes/); one manifest line per background.
const SCENES = require('./public/scenes/manifest.js');
// Theme registry: every installable item (background, clock face, album art frame) in one list, served to the pages as
// /themes/registry.js (window.NP_THEMES, plus window.NP_SCENE_LIST for the scene engine). Built-in faces and frames are
// listed in public/themes/builtin.js; theme packs the admin uploads (Settings > Themes) live in DATA_DIR/themes/<pack>/,
// checked by themes.js. A pack's items are saved as "<pack>/<item>". Switched-off packs still count as valid ids on
// the server (so a profile's pick comes back when the pack is switched on again) but are not served to displays.
const PACK_TOOLS = require('./themes.js');
const BUILTIN_ALL = require('./public/themes/builtin.js');
// Built-in themes (bundles): {id, label, description, items: ["kind:id"]}. Their items are grouped under the theme's name.
const BUILTIN_BUNDLES = BUILTIN_ALL.filter((x) => x.kind === 'bundle');
const BUILTIN_THEMES = BUILTIN_ALL.filter((x) => x.kind !== 'bundle').concat(SCENES.map((x) => ({ kind: 'background', id: x.id, label: x.label, group: x.group || '', file: x.file || x.id, src: '/scenes/' + (x.file || x.id) + '.js' })));
// Every item in a built-in theme takes the theme's name (Thomas), unless the bundle names it otherwise.
BUILTIN_BUNDLES.forEach((bd) => bd.items.forEach((k) => { const it = BUILTIN_THEMES.find((x) => x.kind + ':' + x.id === k); if (it) { it.group = bd.label; it.bundle = bd.id; it.label = (bd.labels && bd.labels[k]) || bd.label; } }));
// How powerful a player each part and theme needs (power: 'low' | 'medium' | 'high'), from tools/theme-perf.js. Parts and
// themes that were never measured (theme packs) have none.
const PERF_SCORES = (() => { try { return require('./public/themes/perf.json'); } catch (e) { return {}; } })();
const powerOf = (set, key) => PACK_TOOLS.powerLevel((PERF_SCORES[set] || {})[key], set === 'themes' || set === 'parts' ? key : '');
// A part's share of a whole theme's load, and its own level.
const partPower = (kind, id) => { const key = kind + ':' + id, v = (PERF_SCORES.parts || {})[key]; if (typeof v !== 'number') return {};
  const load = Math.round(kind === 'frame' || kind === 'panel' ? v * PACK_TOOLS.LEVELS.glass : v); return { load, power: PACK_TOOLS.powerLevel(load, key) }; };
BUILTIN_THEMES.forEach((x) => Object.assign(x, partPower(x.kind, x.id)));
const PACKS_DIR = DATA_DIR ? path.join(DATA_DIR, 'themes') : '';
let PACKS = [], EXAMPLE_ZIP = null;            // installed packs: {id, name, author, version, license, description, items, enabled, error?}
let THEMES = [], SCENE_IDS = [], FACE_IDS = [], FRAME_IDS = [], PANEL_IDS = ['glass', 'holiday'], THEMES_JS = '';
function packStatePath() { return PACKS_DIR ? path.join(PACKS_DIR, 'state.json') : ''; }
// state.json: { off: [pack ids switched off], builtinOff: ["kind:id" of built-in items switched off] }
function readPackState() {
  try { const j = JSON.parse(fs.readFileSync(packStatePath(), 'utf8'));
    return { off: Array.isArray(j.off) ? j.off.map(String) : [], builtinOff: Array.isArray(j.builtinOff) ? j.builtinOff.map(String) : [] };
  } catch (e) { return { off: [], builtinOff: [] }; }
}
function writePackState(st) { try { fs.mkdirSync(PACKS_DIR, { recursive: true }); fs.writeFileSync(packStatePath(), JSON.stringify(st, null, 2)); } catch (e) { console.warn('[themes] could not save state:', e.message); } }
// Built-in items the admin can't switch off: the defaults everything falls back to.
const THEME_LOCKED = ['face:classic', 'frame:clean', 'background:album', 'background:color', 'panel:glass'];
const themeKey = (x) => x.kind + ':' + x.id;
function loadPacks() {
  PACKS = [];
  if (!PACKS_DIR) return;
  let dirs = [];
  try { dirs = fs.readdirSync(PACKS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && PACK_TOOLS.ID_RE.test(d.name)).map((d) => d.name).sort(); } catch (e) { return; }
  const off = readPackState().off;
  for (const dir of dirs) {
    let r;
    try { r = PACK_TOOLS.checkPack(PACK_TOOLS.readDir(path.join(PACKS_DIR, dir))); } catch (e) { r = { ok: false, errors: [e.message], manifest: null }; }
    const m = r.manifest || {};
    if (r.ok && m.id !== dir) r = { ok: false, errors: ['folder name ' + dir + ' does not match theme.json id ' + m.id], manifest: m };
    if (!r.ok) console.warn('[themes] pack ' + dir + ' failed its checks and is not loaded: ' + r.errors.join('; '));
    const hash = r.ok ? require('crypto').createHash('sha1').update(JSON.stringify(m) + m.items.map((it) => fs.statSync(path.join(PACKS_DIR, dir, it.file)).mtimeMs).join()).digest('hex').slice(0, 8) : '';
    PACKS.push({ id: dir, name: String(m.name || dir), author: String(m.author || ''), version: String(m.version || ''), license: String(m.license || ''), artStyle: r.ok && m.artStyle || '',
      description: String(m.description || ''), enabled: r.ok && !off.includes(dir), error: r.ok ? '' : r.errors.join(' '),
      items: r.ok ? m.items.map((it) => ({ kind: it.kind, id: dir + '/' + it.id, label: String(it.label), group: String(it.group || m.name), file: it.file,
        chimes: it.kind === 'face' && !!it.chimes, time: (it.kind === 'face' && it.time) || undefined, src: '/themes/packs/' + dir + '/' + it.file + '?h=' + hash, pack: dir, author: String(m.author || '') })) : [] });
  }
}
function rebuildThemes() {
  const packItems = (on) => [].concat(...PACKS.filter((x) => !on || x.enabled).map((x) => x.items));
  const all = BUILTIN_THEMES.concat(packItems(false));
  const ids = (kind) => all.filter((x) => x.kind === kind).map((x) => x.id);
  SCENE_IDS = ids('background'); FACE_IDS = ids('face'); FRAME_IDS = ids('frame'); PANEL_IDS = ids('panel');
  // Switched-off built-ins stay valid ids (a profile's pick comes back when it is on again) but are not served:
  // displays fall back to the defaults, and Settings lists them as "(off)" (window.NP_THEMES_OFF).
  const bOff = readPackState().builtinOff.filter((k) => !THEME_LOCKED.includes(k));
  const isOff = (x) => !x.pack && bOff.includes(themeKey(x));
  THEMES = BUILTIN_THEMES.filter((x) => !isOff(x)).concat(packItems(true)).map((x) => { const o = Object.assign({}, x); delete o.file; return o; });
  const offList = BUILTIN_THEMES.filter(isOff).map((x) => ({ kind: x.kind, id: x.id, label: x.label, group: x.group || '' }));
  const scenes = THEMES.filter((x) => x.kind === 'background' && !x.core).map((x) => ({ id: x.id, label: x.label, group: x.group || '', src: x.src }));
  THEMES_JS = 'window.NP_THEMES=' + JSON.stringify(THEMES).replace(/</g, '\\u003c') + ';\nwindow.NP_SCENE_LIST=' + JSON.stringify(scenes).replace(/</g, '\\u003c') +
    ';\nwindow.NP_THEMES_OFF=' + JSON.stringify(offList).replace(/</g, '\\u003c') +
    ';\nwindow.NP_POWER=' + JSON.stringify({ medium: PACK_TOOLS.LEVELS.medium, high: PACK_TOOLS.LEVELS.high, moving: PACK_TOOLS.LEVELS.moving,
      style: Object.fromEntries(PACK_TOOLS.ART_STYLES.map((s) => [s, partPower('style', s)])) }) +
    ';\nwindow.NP_THEME_SETS=' + JSON.stringify(themeSets()).replace(/</g, '\\u003c') + ';\nwindow.NPThemeSets=' + themeSetsWithMine + ';\n';
}
// Every theme a profile can use: its own (display.myThemes, the Custom Themes in Settings > Theme) first, then NP_THEME_SETS. Runs in
// the pages (window.NPThemeSets, Settings and the display), so it is written for old browsers and uses only its argument
// and the registry. A part that was removed or switched off is left out, like in the other themes.
function themeSetsWithMine(d) {
  var live = window.NP_THEMES || [];
  return ((d && d.myThemes) || []).map(function (m) {
    var items = ['background', 'face', 'frame', 'panel'].map(function (k) { return k + ':' + m[k]; }).filter(function (key) {
      return key === 'panel:none' || live.some(function (x) { return x.kind + ':' + x.id === key; }); });
    // Its rating: the loads of its parts added up, and never under its most demanding part. A part nobody measured leaves it
    // unrated, unless the others make it High already. A frame only shows on Album Cover ('standard'), and frames and
    // panels only weigh over a moving background.
    var L = window.NP_POWER, sum = 0, high = false, unknown = false, still = false;
    ['background', 'face', 'frame', 'panel', 'style'].forEach(function (k) {
      if (k === 'panel' && m[k] === 'none' || k === 'frame' && m.style && m.style !== 'standard') return;
      var v = k === 'style' ? L.style[m.style || 'standard'] : live.filter(function (x) { return x.kind === k && x.id === m[k]; })[0];
      if (!v || !v.power) { unknown = true; return; }
      if (k === 'background') still = v.load < L.moving;
      if (v.power === 'high') high = true;
      if (!(still && (k === 'frame' || k === 'panel'))) sum += v.load; });
    var power = high || sum >= L.high ? 'high' : unknown ? '' : sum >= L.medium ? 'medium' : 'low';
    return { id: m.id, label: m.name, mine: true, power: power, items: items.concat('style:' + (m.style || 'standard')) };
  }).concat(window.NP_THEME_SETS || []);
}
// Whole themes a profile can pick in Settings > Theme: built-in bundles and switched-on packs, each with the items that
// are switched on now (a theme with none left is not offered). A theme that suggests a Now Playing Style (artStyle)
// also lists it as "style:<npStyle>", so display.npStyle = 'theme' follows it like the other kinds.
function themeSets() {
  const live = (k) => THEMES.some((x) => themeKey(x) === k);
  const bundles = BUILTIN_BUNDLES.map((b) => ({ id: 'bundle:' + b.id, label: b.label, group: b.group || '', description: b.description || '', builtin: true, power: powerOf('themes', b.id), powerBalanced: powerOf('balanced', b.id), items: b.items.filter(live) }));
  const packs = PACKS.filter((x) => x.enabled).map((x) => ({ id: 'pack:' + x.id, label: x.name, description: x.description, author: x.author, items: x.items.map(themeKey) }));
  const sug = {};
  BUILTIN_BUNDLES.forEach((b) => { sug['bundle:' + b.id] = b.artStyle; }); PACKS.forEach((x) => { sug['pack:' + x.id] = x.artStyle; });
  return bundles.concat(packs).filter((t) => t.items.length).map((t) => { if (sug[t.id]) t.items = t.items.concat('style:' + sug[t.id]); return t; });
}
loadPacks();
rebuildThemes();
const INDEX_PATH = path.join(PUBLIC_DIR, 'index.html');
const CONFIG_PAGE_PATH = path.join(PUBLIC_DIR, 'config.html');
const TV_APK_URL = process.env.TV_APK_URL || 'https://github.com/Coffee-Pub-Studio/coffee-pub-nowplaying/releases/download/android-tv/NowPlayingTV.apk';
const BUILD_ID = (process.env.BUILD_ID || 'dev').slice(0, 7);
let CONFIG_REV = Date.now().toString(36); // bumps when settings are saved, so open displays reload and pick them up

// ---- Config (persisted to DATA_DIR/config.json) ----------------------------
// Shape:
// { users: [ { id, login (app sign-in name, not a music-service name), label, plexUsername, playerName, accountId, sourcesOff,
//              weather: { enabled, lat, lon, label, unit } } ],
//   defaultUserId, display: { pauseGraceMs, perf } }
// Stat pages on the Clock & Stats screen, in default order. display.statPages = [{id,on}] (order = rotation order).
const STAT_PAGES = ['artists', 'totals', 'tracks', 'activity', 'albums'];
function normalizeStatPages(list) {
  const out = [], seen = new Set();
  for (const x of (Array.isArray(list) ? list : [])) {
    const id = x && String(x.id); if (!STAT_PAGES.includes(id) || seen.has(id)) continue;
    seen.add(id); out.push({ id, on: x.on !== false });
  }
  for (const id of STAT_PAGES) if (!seen.has(id)) out.push({ id, on: true });
  if (!out.some((x) => x.on)) out[0].on = true;
  return out;
}
const NP_CYCLE_STYLES = ['standard', 'lp', 'picture', 'cassette', 'cassette-art', '8track', 'cd', 'cd-art', 'zune', 'phone'];
const NP_ERA_DEFAULTS = [
  { style: 'lp', enabled: true, from: null, to: 1969 },
  { style: 'picture', enabled: false, from: null, to: null },
  { style: '8track', enabled: true, from: 1970, to: 1979 },
  { style: 'cassette', enabled: true, from: 1980, to: 1989 },
  { style: 'cassette-art', enabled: false, from: null, to: null },
  { style: 'cd', enabled: true, from: 1990, to: 1999 },
  { style: 'cd-art', enabled: false, from: null, to: null },
  { style: 'zune', enabled: true, from: 2000, to: 2009 },
  { style: 'phone', enabled: true, from: 2010, to: null },
];
function normalizeEras(list) {
  const yr = function (v) { const n = parseInt(v, 10); return isFinite(n) ? Math.max(1800, Math.min(2200, n)) : null; };
  return NP_ERA_DEFAULTS.map(function (def) {
    const got = Array.isArray(list) ? list.find(function (e) { return e && e.style === def.style; }) : null;
    return got ? { style: def.style, enabled: !!got.enabled, from: yr(got.from), to: yr(got.to) } : Object.assign({}, def);
  });
}
const NP_STYLES = ['lp', 'picture', 'cassette', 'cassette-art', '8track', 'cd', 'cd-art', 'zune', 'phone', 'random', 'cycle', 'decade'];
// Performance modes: full (everything), balanced (the old "Lite": fewer particles, lower frame rate, no glass blur),
// light (balanced + animated backgrounds hold a still frame). Old saves had a lite flag: true = balanced.
const PERF_MODES = ['full', 'balanced', 'light'];
function normPerf(v, legacyLite) {
  if (PERF_MODES.includes(v)) return v;
  if (typeof legacyLite === 'boolean') return legacyLite ? 'balanced' : 'full';
  return null;
}
// Screen resolutions a Pi can be set to from Settings > Displays ('' = leave the Pi's own setting alone).
const PI_RES = ['1920x1080', '1600x900', '1280x720'];
// Screen orientation per display: '' or 'auto' = follow the screen's shape, or side by side / stacked.
const DISP_LAYOUTS = ['auto', 'horizontal', 'vertical'];
// Clock & Stats layouts (shape) and what can go in a slot; Fact Cards styles and fact groups.
const AM_LAYOUTS = ['single', 'dual', 'bigright', 'bigleft', 'hero', 'triple', 'corner', 'fullcorner', 'crawls', 'quad', 'leftsplit', 'rightsplit', 'custom'];
// 'stats' (the old top-list pages) became Fact Cards; old configs map onto 'facts'. 'rotate' takes turns between
// the widgets ticked for that slot (amRotate[i]).
// Photo can be in up to three slots (photo, photo2, photo3), each with its own photos and timing (screen keys
// Photo2 / Photo3 hold what differs from the Photos section); every other widget appears once per screen.
// artpic = Art (museum pictures and the person's own finds, art.js); 'art' was already Now Playing's Album Art.
const AM_WIDGETS = ['clock', 'facts', 'weather', 'events', 'week', 'month', 'photo', 'photo2', 'photo3', 'artpic', 'news', 'sports', 'stocks', 'apps', 'none', 'rotate'];
const ROT_WIDGETS = ['clock', 'facts', 'weather', 'events', 'week', 'month', 'photo', 'photo2', 'photo3', 'artpic', 'news', 'sports', 'stocks', 'apps'];
// Now Playing layouts: the same shapes. '' = the classic view (npView), which older profiles keep until a layout is
// picked. Album Art, Song Info and Lyrics only go here. Lyrics never rotates; alone it is Song Info with the lyrics
// on (no lyrics = Song Info), next to a Song Info slot it is just the lines (no lyrics = an empty slot).
const NP_WIDGETS = ['art', 'info', 'lyrics', 'clock', 'facts', 'weather', 'events', 'week', 'month', 'photo', 'photo2', 'photo3', 'artpic', 'news', 'sports', 'stocks', 'apps', 'none', 'rotate'];
const NP_ROT_WIDGETS = ['art', 'info', 'clock', 'facts', 'weather', 'events', 'week', 'month', 'photo', 'photo2', 'photo3', 'artpic', 'news', 'sports', 'stocks', 'apps'];
// Every layout shape remembers its own slots (display.npLayouts / amLayouts: { shape: { slots, rotate } }), so
// switching shapes in Settings or from the remote brings back what that shape last had.
// corner = one small slot in the bottom-right corner (a clock over a photo, say); still only a position.
// fullcorner = slot 1 fills the whole screen (like single), the corners sit over it.
// Both have all four corners. Slot order keeps older saves where they were: corner = bottom-right, top-left,
// top-right, bottom-left; fullcorner = full screen, then the corners in that order. Empty corners draw nothing.
// crawls = one big slot with a thin strip above and below it, all the same width: slot 1 is the big one, then the top
// and the bottom strip. The strips only take widgets that can crawl (CRAWL_WIDGETS), which always show as a ticker there.
// quad = four equal quarters: top-left, top-right, bottom-left, bottom-right.
// leftsplit / rightsplit = Big Left / Big Right with the smaller side split in two, one above the other: slot 1 is the
// big one, then the two small ones. In portrait the big one is on top / at the bottom and the small ones sit side by side.
// custom = the person's own arrangement, made in Settings: up to 8 slots anywhere on a 12 x 12 grid. Its entry in
// npLayouts / amLayouts also holds where the slots are (at) and, once changed, the upright arrangement (tall); the rules
// are in public/widgets/layout-grid.js, shared with the display and the editor.
// SLOT_MAX = the most slots any shape has (custom); every slots / rotate array is this long.
const LAYOUT_N = { single: 1, dual: 2, bigright: 2, bigleft: 2, hero: 3, triple: 3, corner: 4, fullcorner: 5, crawls: 3, quad: 4, leftsplit: 3, rightsplit: 3, custom: 8 };
// What an Apps slot shows on a screen that can't open apps (display.amAppsAlt / npAppsAlt; '' = the first of these that
// isn't on that screen already). The order is the default order: the ones that always have something to show come first.
// Same lists as APPS_ALT in index.html and config.html.
const AM_APPS_ALT = ['clock', 'facts', 'weather', 'photo', 'artpic', 'month', 'week', 'events', 'news', 'sports', 'stocks'];
const NP_APPS_ALT = ['art', 'info'].concat(AM_APPS_ALT);
const CRAWL_WIDGETS = ['news', 'sports', 'stocks'];
const slotTakes = (shape, i, w) => shape !== 'crawls' || i === 0 || w === 'none' || w === 'rotate' || CRAWL_WIDGETS.includes(w);
const SLOT_MAX = LayoutGrid.MAX;
const slotRange = () => Array.from({ length: SLOT_MAX }, (_, i) => i);
const emptyRot = () => slotRange().map(() => []);
const MY_LAYOUTS_MAX = 20;
const NP_SHAPE_DEF = { single: ['info'], dual: ['art', 'info'], bigright: ['info', 'art'], bigleft: ['art', 'info'], hero: ['facts', 'art', 'info'], triple: ['art', 'info', 'clock'], corner: ['clock'], fullcorner: ['art', 'info'], crawls: ['info', 'news', 'sports'], quad: ['art', 'info', 'clock', 'weather'], leftsplit: ['art', 'info', 'clock'], rightsplit: ['art', 'info', 'clock'] };
const AM_SHAPE_DEF = { single: ['clock'], dual: ['clock', 'facts'], bigright: ['facts', 'clock'], bigleft: ['clock', 'facts'], hero: ['facts', 'clock', 'weather'], triple: ['clock', 'facts', 'weather'], corner: ['clock'], fullcorner: ['photo', 'clock'], crawls: ['clock', 'news', 'sports'], quad: ['clock', 'weather', 'facts', 'photo'], leftsplit: ['clock', 'facts', 'weather'], rightsplit: ['clock', 'facts', 'weather'] };
// Where a shape's big slot is, when it isn't the first: the split shapes (big slot first) start from that widget.
const BIG_AT = { bigright: 1, hero: 1 };
// One shape's slots: known widgets only, each once (in a slot or a rotation), slots past the shape's count empty.
function shapeSlots(shape, sl, rot, widgets, rotW) {
  const n = LAYOUT_N[shape], seen = new Set(), outRot = emptyRot();
  const slots = slotRange().map(function (i) {
    if (i >= n) return 'none';
    let w = Array.isArray(sl) && widgets.includes(sl[i] === 'stats' ? 'facts' : sl[i]) ? (sl[i] === 'stats' ? 'facts' : sl[i]) : 'none';
    if (w === 'rotate') {
      const list = (Array.isArray(rot) && Array.isArray(rot[i]) ? rot[i] : []).map(function (x) { return x === 'stats' ? 'facts' : x; })
        .filter(function (x, j, a) { return rotW.includes(x) && slotTakes(shape, i, x) && !seen.has(x) && a.indexOf(x) === j; });
      list.forEach(function (x) { seen.add(x); });
      outRot[i] = list;
      return list.length ? 'rotate' : 'none';
    }
    if (w === 'none' || seen.has(w) || !slotTakes(shape, i, w)) return 'none';
    seen.add(w); return w;
  });
  return { slots: slots, rotate: outRot };
}
// All shapes: the active one is the profile's current slots; the others are what was saved for them, or (the first
// time) the current picks in order, topped up from that shape's defaults.
function customShape(c, widgets, rotW) {
  const o = LayoutGrid.clean(c, widgets, rotW); if (!o) return null;
  while (o.slots.length < SLOT_MAX) { o.slots.push('none'); o.rotate.push([]); }
  return o;
}
function shapeSet(saved, active, slots, rot, defs, widgets, rotW) {
  const out = {}, cur = [], big = [], small = [];
  slots.slice(0, LAYOUT_N[active] || SLOT_MAX).forEach(function (w, i) {
    if (w === 'none') return;
    const x = { w: w, r: rot[i] || [] };
    cur.push(x); (i === (BIG_AT[active] || 0) ? big : small).push(x);
  });
  Object.keys(LAYOUT_N).forEach(function (L) {
    if (L === 'custom') {
      // Never made up: it is there once the person has arranged one. The entry's own slots go with its places.
      const c = customShape(saved && typeof saved === 'object' ? saved.custom : null, widgets, rotW);
      if (c) out.custom = c;
      else if (active === 'custom') out.custom = customShape(LayoutGrid.fromShape('dual', defs.dual), widgets, rotW);
      return;
    }
    if (L === active) { out[L] = shapeSlots(L, slots, rot, widgets, rotW); return; }
    const sv = saved && typeof saved === 'object' && saved[L];
    if (sv && Array.isArray(sv.slots)) { out[L] = shapeSlots(L, sv.slots, sv.rotate, widgets, rotW); return; }
    // Crawls: only the big slot starts from the current picks, the strips from the shape's own defaults.
    const n = LAYOUT_N[L], from = L === 'leftsplit' || L === 'rightsplit' ? big.concat(small) : cur, pick = from.slice(0, L === 'crawls' ? 1 : n), used = new Set();
    pick.forEach(function (x) { if (x.w === 'rotate') x.r.forEach(function (y) { used.add(y); }); else used.add(x.w); });
    // Lyrics with Song Info gone: Song Info (which can switch to lyrics) is the better seed for a smaller shape.
    defs[L].forEach(function (w) { if (pick.length < n && !used.has(w) && slotTakes(L, pick.length, w) && !(w === 'info' && used.has('lyrics'))) { pick.push({ w: w, r: [] }); used.add(w); } });
    out[L] = shapeSlots(L, pick.map(function (x) { return x.w; }), pick.map(function (x) { return x.r; }), widgets, rotW);
  });
  return out;
}
function npWidgetKey(w) { return w; }
const FACT_STYLES = ['mix', 'big', 'spot', 'sentence', 'caption'];
const FACT_GROUPS = ['tops', 'plays', 'streaks', 'when', 'discover'];
// Now Playing's own copy of the shared widgets' settings (clock, Fact Cards, Weather; Events in .ev). A profile
// without one starts from its Idle Mode settings.
// What the Weather widget can show besides its temperature, condition and high/low (display.wxShow).
const WX_EXTRAS = ['feels', 'humidity', 'wind', 'pressure', 'rain', 'uv', 'sun', 'aqi', 'clouds', 'visibility', 'forecast'];
const FEED_STYLES = ['list', 'one', 'ticker'], FEED_SECS = [8, 12, 20, 30, 60];
const NPW_KEYS = ['clockFace', 'clockFill', 'clockEvent', 'clockEventSound', 'clockEventAnim', 'clockHourCount', 'clockArt', 'clockArtMins', 'tiles', 'overlayColor', 'overlayOpacity', 'showDigital', 'showWeather', 'factStyle', 'factBg', 'factRotateSec', 'factGroups', 'wxStyle', 'wxBg', 'wxShow', 'newsStyle', 'newsBg', 'newsSecs', 'newsImg', 'sportsStyle', 'sportsBg', 'sportsSecs', 'stocksStyle', 'stocksBg', 'stocksSecs', 'appsStyle', 'appsBg'];
function pickNpW(o, ev) {
  const w = {};
  NPW_KEYS.forEach(function (k) { w[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; });
  // Events: '' / missing = the same as the profile's Events settings.
  const e = (ev && typeof ev === 'object') ? ev : {}, out = {};
  if (['both', 'next', 'agenda', 'ticker'].includes(e.style)) out.style = e.style;
  if (['today', '2d', '7d'].includes(e.range)) out.range = e.range;
  if ([3, 4, 5, 6, 8, 10, 12].includes(Number(e.max))) out.max = Number(e.max);
  const bg = still('panel', e.bg);
  if (panelOk(bg)) out.bg = bg;
  ['dots', 'clock24', 'showAllDay'].forEach(function (k) { if (typeof e[k] === 'boolean') out[k] = e[k]; });
  w.ev = out;
  return w;
}
// ---- Screens (display.screens) and the schedule that picks one (display.schedule) ----
// A screen is a saved screen design: a background, a layout shape and a widget per slot, plus the background's own
// options. Now Playing and Idle used to be the only two; now a profile keeps a list (at most SCREEN_MAX), and each
// display's schedule says which one shows. The schedule's music screen (shown while music plays) and default screen
// (shown otherwise) are "linked": their settings live in the old Now Playing (np*) and Idle (am*) keys, which Settings
// edits and the display reads, so those keys always win for them. Every other screen keeps its own copy here.
const SCREEN_MAX = 24, SET_MAX = 8;
// Screen Sets: every screen belongs to a set (screen.set). display.sets = [{ id, name, music, turns }]: music = a set of
// Now Playing screens, otherwise of Idle ones (at most SET_MAX of each, at least one). turns = its screens show in turn,
// each for its own time (screen.secs) or, in a Now Playing set, every set.every minutes, tracks or albums (set.unit,
// counted from when the music started, see countTurn); without it the first one shows and the others wait to be picked on the remote.
// schedule.set / schedule.npSet = the default Idle / Now Playing set (play when no time block names another).
// schedule.default / schedule.music only say which screen's design is kept in the Idle (am*) / Now Playing (np*) keys.
const SCREEN_SECS = [30, 60, 120, 300, 600, 900, 1800, 3600];
const PHOTO_COUNTS = [1, 2, 3, 4, 6, 9, 12], PHOTO_SIZES = ['single', 'large', 'medium', 'small', 'tiny', 'wall'], PHOTO_FRAMES = ['none', 'polaroid', 'glass', 'mat'], PHOTO_ARRS = ['grid', 'mosaic', 'askew', 'strip'], PHOTO_ANIMS = ['fade', 'slide', 'zoom', 'flip', 'drop', 'none'];
// Built-in parts that were removed, and what a saved setting with one gets instead. The backgrounds became the newer one of
// their theme; the plain frames and panels became the ones of the theme that grew from them.
const GONE = {
  background: { window: 'xmas', 'amb-psyche': 'amb-neon', ocean: 'ocean-night', july4: 'july4-lake', valentine: 'valentine-roses' },
  frame: { wood: 'mat', soft: 'softrooms', line: 'eclipse' },
  panel: { soft: 'softrooms', line: 'eclipse' },
};
function still(kind, v) { const m = GONE[kind]; return m && typeof v === 'string' && Object.hasOwn(m, v) ? m[v] : v; }
// A photo frame: '' = automatic, 'theme' = the profile theme's frame, 'none' (Clean = none), or any album art frame in
// the theme registry (the photo wall's own None/Polaroid/Glass/Mat are registry frames too). 'print' = Polaroid.
function photoFrame(v) {
  v = still('frame', v);
  if (v === 'print') return 'polaroid';
  if (v === 'clean') return 'none';
  return v === 'theme' || PHOTO_FRAMES.includes(v) || FRAME_IDS.includes(v) ? v : '';
}
// [screen field, Now Playing key, Idle key]
const SCREEN_FIELDS = [
  ['background', 'npBackground', 'ambientBackground'], ['view', 'npView', 'ambientView'],
  ['layout', 'npLayout', 'amLayout'], ['slots', 'npSlots', 'amSlots'], ['rotate', 'npRotate', 'amRotate'],
  ['rotateSec', 'npRotateSec', 'amRotateSec'], ['layouts', 'npLayouts', 'amLayouts'],
].concat(['TilesArt', 'TilesMins', 'TilesSpeed', 'XmasSnow', 'XmasExtras', 'XmasSanta', 'PatSpeed', 'PatDir', 'AmbSpeed', 'BgPool', 'BgCycleMins', 'BgDim', 'PhotoSet', 'PhotoSecs', 'PhotoMotion', 'PhotoFit', 'PhotoCount', 'PhotoSize', 'PhotoArr', 'PhotoAnim', 'PhotoFrame', 'Photo2', 'Photo3', 'EvCals', 'AppsAlt', 'GalleryArt', 'PolaroidArt', 'ArtSet']
  .map(function (k) { return [k.charAt(0).toLowerCase() + k.slice(1), 'np' + k, 'am' + k]; }));
// Now Playing's own looks: each Now Playing screen keeps a copy (screen.look).
const NP_LOOK_KEYS = ['npStyle', 'npLpBase', 'npCyclePool', 'npCycleSecs', 'npEras', 'npArtFrame', 'npInfoPanel', 'npProgress', 'npLyrics', 'npInfoLyr', 'npInfoLyrCycle', 'npLyrPanel', 'npLyrAlign', 'npLyrFail'];
const copyVal = (v) => (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v;
// A screen's design read out of a (normalized) display's Now Playing or Idle keys.
function screenFields(disp, music) {
  const o = {};
  SCREEN_FIELDS.forEach(function (f) { o[f[0]] = copyVal(disp[music ? f[1] : f[2]]); });
  // The widgets' look (clock face, fact cards, weather): music screens keep it in npW, other screens in the profile's
  // own keys, so each screen carries its own copy.
  if (music) { o.w = copyVal(disp.npW); o.look = {}; NP_LOOK_KEYS.forEach(function (k) { o.look[k] = copyVal(disp[k]); }); }
  else { o.w = {}; NPW_KEYS.forEach(function (k) { o.w[k] = copyVal(disp[k]); }); }
  return o;
}
function screenId(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32); }
function screenName(v, def) { const n = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, 40); return n || def; }
// An unlinked screen: checked the same way the Now Playing / Idle keys are, by running it through normalizeDisplay.
function normScreen(sc, d) {
  const music = !!sc.music, tmp = Object.assign({}, d, { __scr: true });
  SCREEN_FIELDS.forEach(function (f) { if (sc[f[0]] !== undefined) tmp[music ? f[1] : f[2]] = sc[f[0]]; else delete tmp[music ? f[1] : f[2]]; });
  if (music) {
    tmp.npW = (sc.w && typeof sc.w === 'object') ? sc.w : undefined;
    // Saved before screens had their own look: the profile's (already in tmp).
    if (sc.look && typeof sc.look === 'object') NP_LOOK_KEYS.forEach(function (k) { if (sc.look[k] !== undefined) tmp[k] = sc.look[k]; });
  }
  else if (sc.w && typeof sc.w === 'object') NPW_KEYS.forEach(function (k) { if (sc.w[k] !== undefined) tmp[k] = sc.w[k]; });
  return screenFields(normalizeDisplay(tmp), music);
}
// The list and the schedule, after out (the normalized display) has its np*/am* keys. Old profiles get two screens
// made from those keys and today's rule (music shows Now Playing, otherwise Idle), so nothing on screen changes.
// The schedule's time blocks (also used for a display's own schedule, where okId only checks the
// shape of an id because the display's profile can change). Days: 0 = Sunday. A block whose end is before its start
// runs past midnight. A block plays a Screen Set, can keep music from taking over (noMusic)
// and can name the Now Playing set for its time (npSet, '' = the default one). Blocks saved before
// sets existed named screens: setOf maps the first of them to its set.
const SCHED_BLOCKS = 12;
function hhmm(v) { const m = /^(\d{1,2}):(\d{2})$/.exec(String(v || '')); if (!m || +m[1] > 23 || +m[2] > 59) return ''; return String(+m[1]).padStart(2, '0') + ':' + m[2]; }
function normSchedule(sch, okId, setOf, okNp) {
  sch = (sch && typeof sch === 'object') ? sch : {};
  const blocks = (Array.isArray(sch.blocks) ? sch.blocks : []).slice(0, SCHED_BLOCKS).map(function (b) {
    if (!b || typeof b !== 'object') return null;
    const days = Array.isArray(b.days) ? [0, 1, 2, 3, 4, 5, 6].filter((n) => b.days.map(Number).includes(n)) : [];
    const start = hhmm(b.start), end = hhmm(b.end);
    let set = screenId(b.set);
    if (!set && Array.isArray(b.screens) && setOf) set = b.screens.map(screenId).map(setOf).filter(Boolean)[0] || '';
    if (!days.length || !start || !end || start === end || !set || !okId(set)) return null;
    const np = screenId(b.npSet);
    return { days: days, start: start, end: end, set: set, npSet: np && (okNp || okId)(np) ? np : '', noMusic: b.noMusic === true };
  }).filter(Boolean);
  return { blocks: blocks };
}
const TURN_UNITS = ['min', 'track', 'album'];
function npSet(id, name, x) {
  const n = Math.round(Number(x.every));
  return { id: id, name: name, music: true, turns: x.turns === true, every: n >= 1 ? Math.min(60, n) : 5, unit: TURN_UNITS.includes(x.unit) ? x.unit : 'min' };
}
function normScreens(d, out) {
  const raw = Array.isArray(d.screens) ? d.screens.filter((x) => x && typeof x === 'object') : [];
  const list = [], ids = new Set();
  raw.forEach(function (x) {
    if (list.length >= SCREEN_MAX) return;
    let id = screenId(x.id) || screenId(x.name) || 'screen';
    const base = id; let n = 2; while (ids.has(id)) id = base + '-' + (n++);
    ids.add(id);
    list.push({ id: id, name: screenName(x.name, 'Screen'), music: x.music === true, src: x });
  });
  if (!list.some((x) => x.music)) list.unshift({ id: ids.has('now-playing') ? 'now-playing-' + Date.now().toString(36) : 'now-playing', name: 'Now Playing', music: true, src: null });
  if (!list.some((x) => !x.music)) list.push({ id: ids.has('idle') ? 'idle-' + Date.now().toString(36) : 'idle', name: 'Time and Info', music: false, src: null });
  while (list.length > SCREEN_MAX) list.splice(list.findIndex((x, i) => i > 0 && list.filter((y) => y.music === x.music).length > 1), 1);
  const sch = (d.schedule && typeof d.schedule === 'object') ? d.schedule : {};
  const has = (id, music) => list.some((x) => x.id === id && x.music === music);
  // Sets. Profiles from before sets get one, "Everyday", holding their screens with the default screen first.
  const sets = [], sids = new Set();
  (Array.isArray(d.sets) ? d.sets : []).forEach(function (x) {
    if (!x || typeof x !== 'object' || sets.filter((t) => t.music === (x.music === true)).length >= SET_MAX) return;
    let id = screenId(x.id) || screenId(x.name) || 'set'; const base = id; let n = 2; while (sids.has(id)) id = base + '-' + (n++);
    sids.add(id); sets.push(x.music === true ? npSet(id, screenName(x.name, 'Screen Set'), x) : { id: id, name: screenName(x.name, 'Screen Set'), music: false, turns: x.turns !== false });
  });
  const newSetId = (id) => { const base = id; let n = 2; while (sids.has(id)) id = base + '-' + (n++); sids.add(id); return id; };
  if (!sets.some((t) => !t.music)) {
    sets.push({ id: newSetId('everyday'), name: 'Everyday', music: false, turns: true });
    const di = list.findIndex((x) => !x.music && x.id === sch.default), fi = list.findIndex((x) => !x.music);
    if (di > fi && fi >= 0) list.splice(fi, 0, list.splice(di, 1)[0]);
  }
  // The same for Now Playing: the screen that showed with music stays first, so it keeps showing.
  if (!sets.some((t) => t.music)) {
    sets.unshift(npSet(newSetId('now-playing'), 'Everyday', {}));
    const mi = list.findIndex((x) => x.music && x.id === sch.music), fi = list.findIndex((x) => x.music);
    if (mi > fi && fi >= 0) list.splice(fi, 0, list.splice(mi, 1)[0]);
  }
  const setsFor = (music) => sets.filter((t) => t.music === music);
  list.forEach(function (x) {
    const want = x.src && screenId(x.src.set), own = setsFor(x.music);
    x.set = own.some((t) => t.id === want) ? want : own[0].id;
    if (!x.music) x.secs = SCREEN_SECS.includes(Number(x.src && x.src.secs)) ? Number(x.src.secs) : 300;
  });
  // A set with no screens is dropped (Settings always gives a new set a screen).
  for (let i = sets.length - 1; i >= 0; i--) if (setsFor(sets[i].music).length > 1 && !list.some((x) => x.set === sets[i].id)) sets.splice(i, 1);
  const setOf = (id) => { const x = list.find((y) => y.id === id && !y.music); return x ? x.set : ''; };
  const isSet = (music) => (id) => setsFor(music).some((t) => t.id === id);
  const schedule = normSchedule(sch, isSet(false), setOf, isSet(true));
  schedule.music = has(sch.music, true) ? sch.music : list.find((x) => x.music).id;
  schedule.default = has(sch.default, false) ? sch.default : list.find((x) => !x.music).id;
  schedule.set = isSet(false)(sch.set) ? sch.set : (setOf(schedule.default) || setsFor(false)[0].id);
  schedule.npSet = isSet(true)(sch.npSet) ? sch.npSet : list.find((x) => x.id === schedule.music).set;
  out.screens = list.map(function (x) {
    const linked = x.id === schedule.music || x.id === schedule.default;
    const f = linked ? screenFields(out, x.music) : (x.src ? normScreen(x.src, d) : screenFields(out, x.music));
    const o = Object.assign({ id: x.id, name: x.name, music: x.music }, f);
    o.set = x.set; if (!x.music) o.secs = x.secs;
    return o;
  });
  out.sets = sets;
  out.schedule = schedule;
}
// One-time move to "Follow the theme" (profiles saved before display.themeV): when the profile's picks match a whole
// theme (the same test as Settings > Theme's "In use"), that theme becomes the profile's theme and every pick that is one
// of its items becomes 'theme'. Screens are done after normScreens (themeFollowScreens). Returns the theme or null.
function themeFollowFrom(out) {
  const sets = themeSets(), npw = out.npW || {};
  const has = (t, kind, v) => t.items.indexOf(kind + ':' + v) >= 0, ks = (t, kind) => t.items.some((k) => k.indexOf(kind + ':') === 0);
  const t = sets.find((t) => (!ks(t, 'panel') || has(t, 'panel', out.panelStyle)) && (!ks(t, 'face') || has(t, 'face', out.clockFace)) &&
    (!ks(t, 'frame') || has(t, 'frame', out.npArtFrame)) && (!ks(t, 'background') || (has(t, 'background', out.npBackground) && has(t, 'background', out.ambientBackground))));
  if (!t) return null;
  out.theme = t.id; out.themeItems = {};
  if (ks(t, 'face')) out.themeItems.face = out.clockFace;
  if (ks(t, 'frame')) out.themeItems.frame = out.npArtFrame;
  if (ks(t, 'background')) out.themeItems.background = out.ambientBackground;
  if (ks(t, 'panel')) out.themeItems.panel = out.panelStyle;
  if (has(t, 'face', out.clockFace)) out.clockFace = 'theme';
  if (has(t, 'face', npw.clockFace)) npw.clockFace = 'theme';
  if (has(t, 'frame', out.npArtFrame)) out.npArtFrame = 'theme';
  if (has(t, 'background', out.npBackground)) out.npBackground = 'theme';
  if (has(t, 'background', out.ambientBackground)) out.ambientBackground = 'theme';
  if (has(t, 'panel', out.panelStyle)) out.panelStyle = 'theme';
  return t;
}
function themeFollowScreens(out, t) {
  const has = (kind, v) => t.items.indexOf(kind + ':' + v) >= 0;
  (out.screens || []).forEach(function (sc) {
    if (has('background', sc.background)) sc.background = 'theme';
    if (sc.w && has('face', sc.w.clockFace)) sc.w.clockFace = 'theme';
  });
}
function defaultDisplay() {
  const o = defaultDisplayBase(); o.npW = pickNpW(o, null); return o;
}
function defaultDisplayBase() {
  return { myThemes: [], hiddenThemes: [], pauseGraceMs: 20000, perf: 'full', tiles: 9, overlayColor: '#000000', overlayOpacity: 0.5, clockStyle: 'default', clockEvent: '60', clockEventSound: false, clockEventAnim: true, clockHourCount: true, artStyle: 'monogram', npStyle: 'standard', npLpBase: 'classic', npArtFrame: 'clean', npInfoPanel: '', npProgress: 'wave', npLyrics: 'off', clockArt: 'top', clockArtMins: 0, npGalleryArt: 'paintings', amGalleryArt: 'paintings', npTilesArt: 'top', npTilesMins: 0, npTilesSpeed: 'normal', amTilesArt: 'top', amTilesMins: 0, amTilesSpeed: 'normal', npBgDim: 0.5, amBgDim: 0.5, npXmasSnow: 'normal', npXmasExtras: true, amXmasSnow: 'normal', amXmasExtras: true, npXmasSanta: 'off', amXmasSanta: 'off', npPatSpeed: 'normal', npPatDir: 'diag', amPatSpeed: 'normal', amPatDir: 'diag', npAmbSpeed: 'normal', amAmbSpeed: 'normal', clockFace: 'classic', npView: 'both', ambientView: 'both', npBackground: 'album', ambientBackground: 'album', clockFill: '', panelStyle: 'glass', bgColor: '#14243b', npCycleSecs: 60, npCyclePool: NP_CYCLE_STYLES.slice(), npEras: normalizeEras(null), layout: 'auto', statsRotateSec: 12, statsTop: 10, statPages: normalizeStatPages(null), showWeather: true, showDigital: true, amLayout: 'dual', amSlots: ['clock', 'facts', 'weather'], amRotate: [[], [], []], amRotateSec: 30, npLayout: '', npSlots: ['art', 'info', 'none'], npRotate: [[], [], []], npRotateSec: 30, npLyrFail: '', npLyrAlign: 'auto', npLyrPanel: '', npInfoLyr: false, npInfoLyrCycle: 0, factStyle: 'mix', factBg: '', factRotateSec: 12, factGroups: FACT_GROUPS.slice(), wxShow: [], theme: '', themeItems: {}, themeV: 1, soundVol: 100, quietOn: false, quietFrom: '22:00', quietTo: '07:00', quietVol: 0 };
}
// Panels: the surface behind a widget (the clock's round backing, Song Info, Lyrics, Weather, Events, each Fact Card).
// One list for all of them: 'none', 'glass' (Frosted Glass) and the theme panels (registry kind 'panel', e.g. 'holiday'
// = the Christmas Village panel). The profile's theme brings one (display.panelStyle 'theme'); each widget's own setting is
// '' (the theme's panel) or an override. Profiles saved before panels existed (no panelStyle) keep their look: their
// Frosted Glass widgets follow the profile's new Frosted Glass style, anything else stays as an override.
function panelOk(v) { return v === 'none' || PANEL_IDS.includes(v); }
function panelVal(v, legacyDef, legacy) {
  v = still('panel', v);
  if (legacy) { if (v == null) v = legacyDef; if (v === 'frosted' || v === 'glass') return ''; }
  return panelOk(v) ? v : '';
}
// A profile's custom themes (Settings > Theme > Custom Themes): one part of each kind, by registry id.
const MY_THEMES_MAX = 40, PART_ID_RE = /^[a-z0-9][a-z0-9_/-]{0,80}$/;
const PART_DEF = { background: 'album', face: 'classic', frame: 'clean', panel: 'glass' };
function normMyThemes(list) {
  const seen = new Set(), out = [];
  (Array.isArray(list) ? list : []).slice(0, MY_THEMES_MAX).forEach((m) => {
    if (!m || typeof m !== 'object' || !/^mine:[a-z0-9-]{1,60}$/.test(String(m.id)) || seen.has(m.id)) return;
    seen.add(m.id);
    const t = { id: m.id, name: String(m.name || '').trim().slice(0, 40) || 'Custom theme' };
    Object.keys(PART_DEF).forEach((k) => { t[k] = typeof m[k] === 'string' && PART_ID_RE.test(m[k]) ? still(k, m[k]) : PART_DEF[k]; });
    t.style = PACK_TOOLS.ART_STYLES.includes(m.style) ? m.style : 'standard';
    out.push(t);
  });
  return out;
}
// The themes a profile has hidden (the eye on Settings > Theme): theme set ids. A pack that is switched off keeps its place.
function normHiddenThemes(list, mine) {
  return Array.from(new Set((Array.isArray(list) ? list : []).filter((id) => typeof id === 'string' &&
    (/^(bundle|pack):[a-z0-9][a-z0-9_-]{0,59}$/.test(id) || mine.some((m) => m.id === id))))).slice(0, 500);
}
// The Four Panels clock moved from Sunday Funnies to the Christmas Comics theme. A profile that follows Sunday Funnies with
// that clock keeps it: its clocks that say 'theme' name the face instead. Returns a changed copy, or d itself.
function keepPanelsFace(d) {
  if (!d || typeof d !== 'object' || d.theme !== 'bundle:sunday-funnies' || !d.themeItems || d.themeItems.face !== 'panels') return d;
  const fix = (o) => (o && o.clockFace === 'theme' ? Object.assign({}, o, { clockFace: 'panels' }) : o);
  const out = fix(Object.assign({}, d));
  out.themeItems = Object.assign({}, d.themeItems, { face: 'funnies' });
  if (d.npW) out.npW = fix(d.npW);
  if (Array.isArray(d.screens)) out.screens = d.screens.map((sc) => (sc && sc.w ? Object.assign({}, sc, { w: fix(sc.w) }) : sc));
  return out;
}
// Art was first saved as one of the photo sets (PhotoSet 'art-monet'); it is a choice of its own now. What showed photos
// on a screen with such a set shows that art from its new place. Returns a changed copy, or d itself.
const ART_SET = /^art-[A-Za-z0-9_-]{1,40}$/;
function artOwnChoice(d) {
  const moved = ['np', 'am'].filter((k) => d && typeof d === 'object' && ART_SET.test(String(d[k + 'PhotoSet'] || '')));
  if (!moved.length) return d;
  const out = Object.assign({}, d), w = (x) => (x === 'photo' ? 'artpic' : x), list = (l) => (Array.isArray(l) ? l.map(w) : l), rot = (r) => (Array.isArray(r) ? r.map(list) : r);
  moved.forEach((k) => {
    const set = d[k + 'PhotoSet'], bg = k === 'np' ? 'npBackground' : 'ambientBackground', art = (o, key) => { if (o[key] === 'photos') o[key] = 'art'; };
    out[k + 'ArtSet'] = set; out[k + 'PhotoSet'] = 'all'; out[k + 'PolaroidArt'] = 'art';
    art(out, k + 'TilesArt'); art(out, k + 'GalleryArt');
    if (k === 'am') art(out, 'clockArt');
    else if (d.npW && typeof d.npW === 'object') { out.npW = Object.assign({}, d.npW); art(out.npW, 'clockArt'); }
    if (out[bg] === 'photos' || (out[bg] === 'theme' && d.theme === 'bundle:photos')) out[bg] = 'artwall';
    if (Array.isArray(d[k + 'BgPool'])) out[k + 'BgPool'] = d[k + 'BgPool'].map((x) => (x === 'photos' ? 'artwall' : x));
    out[k + 'Slots'] = list(d[k + 'Slots']); out[k + 'Rotate'] = rot(d[k + 'Rotate']); out[k + 'AppsAlt'] = w(d[k + 'AppsAlt']);
    const ls = d[k + 'Layouts'];
    if (ls && typeof ls === 'object') { out[k + 'Layouts'] = {}; Object.keys(ls).forEach((L) => { const x = ls[L]; out[k + 'Layouts'][L] = x && typeof x === 'object' ? Object.assign({}, x, { slots: list(x.slots), rotate: rot(x.rotate) }) : x; }); }
    ['Photo2', 'Photo3'].forEach((p) => { const x = d[k + p]; out[k + p] = Object.assign({}, x && typeof x === 'object' ? x : {}); if (!out[k + p].set) out[k + p].set = set; });
  });
  return out;
}
function normalizeDisplay(d) {
  d = artOwnChoice(keepPanelsFace(d));
  const out = defaultDisplay();
  if (d && typeof d === 'object') {
    const legacyPanels = d.panelStyle == null;
    const ps = still('panel', d.panelStyle);
    out.panelStyle = ps === 'theme' ? 'theme' : !legacyPanels && panelOk(ps) ? ps : 'glass';
    // Follow the theme: background, clock face, album art frame and Panel Style can be 'theme' = whatever the profile's
    // theme (display.theme, a theme set id from themeSets(); themeItems = the item picked where a theme has several of a
    // kind) or the remote's Theme pick gives. Anything picked on its own overrides it.
    out.myThemes = normMyThemes(d.myThemes);
    out.hiddenThemes = normHiddenThemes(d.hiddenThemes, out.myThemes);
    out.theme = /^(bundle|pack):[a-z0-9][a-z0-9_-]{0,59}$/.test(String(d.theme || '')) || out.myThemes.some((m) => m.id === d.theme) ? d.theme : '';
    out.themeItems = {};
    const ti = (d.themeItems && typeof d.themeItems === 'object') ? d.themeItems : {};
    ['background', 'face', 'frame', 'panel'].forEach(function (k) { if (typeof ti[k] === 'string' && PART_ID_RE.test(ti[k])) out.themeItems[k] = still(k, ti[k]); });
    if (PACK_TOOLS.ART_STYLES.includes(ti.style)) out.themeItems.style = ti.style;
    out.themeV = 1;
    const g = parseInt(d.pauseGraceMs, 10);
    out.pauseGraceMs = isFinite(g) ? Math.max(0, g) : 20000;
    out.perf = normPerf(d.perf, d.lite) || 'full';
    const t = parseInt(d.tiles, 10);
    out.tiles = (t === 1 || t === 9 || t === 25) ? t : 9;   // 0 ("no album art") was dropped: Clock Fill > Frosted Glass is that
    out.overlayColor = /^#[0-9a-fA-F]{6}$/.test(d.overlayColor) ? d.overlayColor.toLowerCase() : '#000000';
    const o = parseFloat(d.overlayOpacity);
    out.overlayOpacity = isFinite(o) ? Math.max(0, Math.min(1, o)) : 0.5;
    out.clockStyle = (d.clockStyle === 'rounded') ? 'rounded' : 'default';
    out.artStyle = (d.artStyle === 'vinyl') ? 'vinyl' : 'monogram';
    out.npStyle = d.npStyle === 'theme' || NP_STYLES.indexOf(d.npStyle) >= 0 ? d.npStyle : 'standard';   // 'theme' = what the theme suggests
    out.npLpBase = ['classic', 'glass', 'bronze', 'wood'].includes(d.npLpBase) ? d.npLpBase : 'classic';
    out.npInfoPanel = panelVal(d.npInfoPanel, 'none', legacyPanels);
    out.npProgress = ['wave', 'line', 'dots', 'reflect', 'led', 'pill', 'ruler', 'ring', 'sil'].includes(d.npProgress) ? d.npProgress : 'wave';
    out.npLyrics = d.npLyrics === 'lines' ? 'lines' : 'off';
    const af = still('frame', d.npArtFrame);
    out.npArtFrame = af === 'theme' || FRAME_IDS.includes(af) ? af : 'clean';
    const cs = parseInt(d.npCycleSecs, 10);
    out.npCycleSecs = isFinite(cs) ? Math.max(10, Math.min(3600, cs)) : 60;
    out.npEras = normalizeEras(d.npEras);
    out.clockArt = ['recent', 'library', 'photos', 'art'].includes(d.clockArt) ? d.clockArt : 'top';
    out.npView = (d.npView === 'art' || d.npView === 'details') ? d.npView : 'both';
    // Layers: each view has a presentation (view/style/face) over a background. The old "saver" view became tiles + clock only.
    const wasSaver = d.ambientView === 'saver';
    out.ambientView = (d.ambientView === 'clock' || d.ambientView === 'stats' || d.ambientView === 'none') ? d.ambientView : (wasSaver ? 'clock' : 'both');
    const BGS = ['album', 'color', 'tiles', 'mosaic', 'xmas', 'aurora', 'pat-xmas', 'pat-rock', 'pat-shapes', 'pat-waves', 'pat-plaid'].concat(SCENE_IDS);
    const bgId = (v) => still('background', v);
    const npBg = bgId(d.npBackground), amBgId = bgId(d.ambientBackground);
    out.npBackground = BGS.concat(['random', 'cycle', 'theme']).includes(npBg) ? npBg : 'album';
    // "Album Tiles in a Frame" used to be a screen background; it is really how the clock is filled. Old configs
    // with it (or with no background set) become Blurred Album behind a tiled clock; any other background kept a frosted clock.
    const amBg = ['framed', 'random', 'cycle', 'theme'].concat(BGS).includes(amBgId) ? amBgId : (wasSaver ? 'tiles' : 'framed');
    out.ambientBackground = amBg === 'framed' ? 'album' : amBg;
    // Clock Fill styles the other faces' dials (Frosted Glass for now; more styles later). The album tiles became the
    // Album Covers face: an old Album Tiles fill on the Classic face (the old default) moves to Album Covers.
    const oldTiles = d.clockFill === 'tiles' || (d.clockFill == null && amBg === 'framed');
    out.clockFill = panelVal(d.clockFill === 'tiles' ? 'frosted' : d.clockFill, 'frosted', legacyPanels);
    out.bgColor = /^#[0-9a-fA-F]{6}$/.test(d.bgColor || '') ? d.bgColor.toLowerCase() : '#14243b';
    const face = d.clockFace === 'led' ? 'digital' : d.clockFace;   // the LED clock is gone; saved settings with it get Digital
    out.clockFace = face === 'theme' || FACE_IDS.includes(face) ? face : 'classic';
    if (oldTiles && out.clockFace === 'classic') out.clockFace = 'covers';
    // Clock chimes (analogue faces): frequency '60' (on the hour), '30' (+ half hours) or '15' (+ quarters), with the
    // sound and the animation switched separately. Old configs had 'off', which now means both switched off.
    const evOff = String(d.clockEvent) === 'off';
    out.clockEvent = ['15', '30', '60'].includes(String(d.clockEvent)) ? String(d.clockEvent) : '60';
    out.clockEventSound = !evOff && d.clockEventSound === true;
    out.clockEventAnim = !evOff && d.clockEventAnim !== false;
    out.clockHourCount = d.clockHourCount !== false;
    out.menuClockTest = d.menuClockTest === true;   // the display's menu has a row of clock tests (Remote Control page)
    // Sound (Profile > Sound): volume 0-100 for everything the display plays, and quiet hours (profile time zone)
    // when sounds play at quietVol at most (0 = silent). A display can have its own volume (displays.json vol).
    out.soundVol = clampVol(d.soundVol, 100);
    out.quietOn = d.quietOn === true;
    out.quietFrom = HHMM.test(d.quietFrom || '') ? d.quietFrom : '22:00';
    out.quietTo = HHMM.test(d.quietTo || '') ? d.quietTo : '07:00';
    out.quietVol = clampVol(d.quietVol, 0);
    // clockShape is gone: each face owns its backing shape (round analogue, square covers, rectangle time faces).
    out.clockArtMins = [0, 1, 5, 10, 15, 30, 45, 60].includes(Number(d.clockArtMins)) ? Number(d.clockArtMins) : 0;
    // Sliding tiles: own art source, refresh and speed for each screen (np = Now Playing, am = Clock & Stats).
    ['np', 'am'].forEach(function (k) {
      const art = d[k + 'TilesArt'], mins = Number(d[k + 'TilesMins']), sp = d[k + 'TilesSpeed'];
      out[k + 'TilesArt'] = ['recent', 'library', 'photos', 'art'].includes(art) ? art : 'top';
      // The Gallery theme's background and clocks: its own oil paintings, album covers (from a pool), photos (PhotoSet) or art (ArtSet).
      out[k + 'GalleryArt'] = ['top', 'recent', 'library', 'photos', 'art'].includes(d[k + 'GalleryArt']) ? d[k + 'GalleryArt'] : 'paintings';
      // The Polaroid theme's prints and clocks: the same choices, photos unless told otherwise.
      out[k + 'PolaroidArt'] = ['top', 'recent', 'library', 'art'].includes(d[k + 'PolaroidArt']) ? d[k + 'PolaroidArt'] : 'photos';
      // Which art this screen shows, for everything on it set to Art: 'art-all' (all that is turned on), 'art-finds' or one collection (art.js).
      out[k + 'ArtSet'] = ART_SET.test(String(d[k + 'ArtSet'] || '')) ? d[k + 'ArtSet'] : 'art-all';
      out[k + 'TilesMins'] = [0, 1, 5, 10, 15, 30, 45, 60].includes(mins) ? mins : 0;
      out[k + 'TilesSpeed'] = ['slow', 'normal', 'fast'].includes(sp) ? sp : 'normal';
      // Christmas Village: snowfall amount and the extras (chimney smoke, shooting stars).
      out[k + 'XmasSnow'] = ['off', 'light', 'normal', 'heavy'].includes(d[k + 'XmasSnow']) ? d[k + 'XmasSnow'] : 'normal';
      out[k + 'XmasExtras'] = d[k + 'XmasExtras'] !== false;
      out[k + 'XmasSanta'] = ['off', '15', '30', '60'].includes(String(d[k + 'XmasSanta'])) ? String(d[k + 'XmasSanta']) : 'off';
      // Pattern backgrounds (public/scenes/patterns.js): scroll speed and direction.
      out[k + 'PatSpeed'] = ['still', 'slow', 'normal', 'fast'].includes(d[k + 'PatSpeed']) ? d[k + 'PatSpeed'] : 'normal';
      // Ambient backgrounds (public/scenes/ambient.js): how fast the colours flow.
      out[k + 'AmbSpeed'] = ['slow', 'normal', 'fast'].includes(d[k + 'AmbSpeed']) ? d[k + 'AmbSpeed'] : 'normal';
      out[k + 'PatDir'] = ['diag', 'left', 'right', 'up', 'down'].includes(d[k + 'PatDir']) ? d[k + 'PatDir'] : 'diag';
      // Random / Cycle backgrounds: which backgrounds to pick from, and how often Cycle moves on (minutes).
      const picked = Array.isArray(d[k + 'BgPool']) ? d[k + 'BgPool'].map(bgId) : [], pool = BGS.filter((b) => picked.includes(b));
      out[k + 'BgPool'] = pool.length ? pool : BGS.slice();
      out[k + 'BgCycleMins'] = [1, 5, 10, 15, 30, 60].includes(Number(d[k + 'BgCycleMins'])) ? Number(d[k + 'BgCycleMins']) : 10;
      // Background dimming, 0..1 (0.5 = the original look).
      const bd = Number(d[k + 'BgDim']);
      out[k + 'BgDim'] = isFinite(bd) && d[k + 'BgDim'] !== null && d[k + 'BgDim'] !== '' ? Math.max(0, Math.min(1, bd)) : 0.5;
      // Photos background and Photo widget (photos.js): which photos ('all', 'uploads', 'plex-<library key>'),
      // seconds per photo, slow pan-and-zoom or still, fill the screen or fit the whole photo.
      out[k + 'PhotoSet'] = /^(all|uploads|(plex|folder|apple)-[A-Za-z0-9_-]{1,40})$/.test(String(d[k + 'PhotoSet'] || '')) ? d[k + 'PhotoSet'] : 'all';
      out[k + 'PhotoSecs'] = [10, 20, 30, 60, 120, 300, 600].includes(Number(d[k + 'PhotoSecs'])) ? Number(d[k + 'PhotoSecs']) : 30;
      out[k + 'PhotoMotion'] = d[k + 'PhotoMotion'] === 'still' ? 'still' : 'pan';
      out[k + 'PhotoFit'] = d[k + 'PhotoFit'] === 'fit' ? 'fit' : 'fill';
      // How many photos at once, how they are laid out (grid = Tiles, mosaic, askew = prints tossed on a table,
      // strip = side by side), how a photo changes, and the frame ('' = white print for the widget, none behind).
      out[k + 'PhotoCount'] = PHOTO_COUNTS.includes(Number(d[k + 'PhotoCount'])) ? Number(d[k + 'PhotoCount']) : 1;
      // Photo size (replaces the count): Single, or Large to Wall = photos of that size filling the space.
      const pc = out[k + 'PhotoCount'];
      out[k + 'PhotoSize'] = PHOTO_SIZES.includes(d[k + 'PhotoSize']) ? d[k + 'PhotoSize'] : (pc <= 1 ? 'single' : pc <= 3 ? 'large' : pc <= 6 ? 'medium' : 'small');
      out[k + 'PhotoArr'] = PHOTO_ARRS.includes(d[k + 'PhotoArr']) ? d[k + 'PhotoArr'] : 'grid';
      out[k + 'PhotoAnim'] = PHOTO_ANIMS.includes(d[k + 'PhotoAnim']) ? d[k + 'PhotoAnim'] : (out[k + 'PhotoMotion'] === 'still' ? 'fade' : 'zoom');
      // Frame: '' = automatic (Soft corners for the widget, none behind, Polaroid for Askew); the old white print = Polaroid.
      out[k + 'AppsAlt'] = (k === 'np' ? NP_APPS_ALT : AM_APPS_ALT).includes(d[k + 'AppsAlt']) ? d[k + 'AppsAlt'] : '';
      out[k + 'PhotoFrame'] = photoFrame(d[k + 'PhotoFrame']);
      // Photo 2 / Photo 3 slots: only what differs from this screen's Photos settings.
      ['Photo2', 'Photo3'].forEach(function (pk) {
        const v = (d[k + pk] && typeof d[k + pk] === 'object') ? d[k + pk] : {}, o = {};
        if (/^(all|uploads|(plex|folder|apple|art)-[A-Za-z0-9_-]{1,40})$/.test(String(v.set || ''))) o.set = v.set;
        if ([10, 20, 30, 60, 120, 300, 600].includes(Number(v.secs))) o.secs = Number(v.secs);
        if (PHOTO_SIZES.includes(v.size)) o.size = v.size;
        if (PHOTO_ARRS.includes(v.arr)) o.arr = v.arr;
        if (PHOTO_ANIMS.includes(v.anim)) o.anim = v.anim;
        if (photoFrame(v.frame)) o.frame = photoFrame(v.frame);
        out[k + pk] = o;
      });
      // Events widget on this screen: only these calendars (keys from calendar.js); empty = every calendar.
      out[k + 'EvCals'] = Array.isArray(d[k + 'EvCals']) ? d[k + 'EvCals'].map(String).filter(function (x, i, a) { return /^[0-9a-f]{10}$/.test(x) && a.indexOf(x) === i; }).slice(0, 40) : [];
    });
    // Photo widget's own look: a white print border with a shadow, or the bare photo.
    out.photoFrame = d.photoFrame === 'none' ? 'none' : 'print';
    if (Array.isArray(d.npCyclePool)) {
      const pool = NP_CYCLE_STYLES.filter(function (s) { return d.npCyclePool.indexOf(s) >= 0; });
      out.npCyclePool = pool.length ? pool : NP_CYCLE_STYLES.slice();
    }
    out.layout = (d.layout === 'horizontal' || d.layout === 'vertical') ? d.layout : 'auto';
    out.showWeather = d.showWeather !== false;
    out.showDigital = d.showDigital !== false;
    const rs = parseInt(d.statsRotateSec, 10);
    out.statsRotateSec = isFinite(rs) ? Math.max(0, Math.min(120, rs)) : 12;
    out.statPages = normalizeStatPages(d.statPages);
    out.statsTop = [5, 8, 10].includes(Number(d.statsTop)) ? Number(d.statsTop) : 10;
    // Clock & Stats layout: a shape, and what goes in each of its slots. A slot is only a place on the screen; each
    // thing keeps its own look from its own settings. Older configs only had ambientView, which maps onto these.
    if (AM_LAYOUTS.includes(d.amLayout)) out.amLayout = d.amLayout;
    else out.amLayout = out.ambientView === 'both' ? 'dual' : 'single';
    const slots = Array.isArray(d.amSlots) ? d.amSlots.slice(0, SLOT_MAX) : (out.ambientView === 'stats' ? ['facts'] : out.ambientView === 'none' ? ['none'] : ['clock', 'facts']);
    const defSlots = ['clock', 'facts', 'weather'];
    const rot = Array.isArray(d.amRotate) ? d.amRotate : [];
    // Each widget is on screen once: in one slot, or in one slot's rotation. Earlier slots win.
    const seen = new Set();
    out.amRotate = emptyRot();
    out.amSlots = slotRange().map(function (i) {
      let w = slots[i] === 'stats' ? 'facts' : slots[i];
      if (!AM_WIDGETS.includes(w)) w = defSlots[i] || 'none';
      if (w === 'rotate') {
        const list = (Array.isArray(rot[i]) ? rot[i] : []).map(function (x) { return x === 'stats' ? 'facts' : x; })
          .filter(function (x, j, a) { return ROT_WIDGETS.includes(x) && !seen.has(x) && a.indexOf(x) === j; });
        list.forEach(function (x) { seen.add(x); });
        out.amRotate[i] = list;
        return list.length ? 'rotate' : 'none';
      }
      if (w === 'none') return w;
      if (seen.has(w)) return 'none';
      seen.add(w); return w;
    });
    out.amRotateSec = [10, 20, 30, 60, 120, 300].includes(Number(d.amRotateSec)) ? Number(d.amRotateSec) : 30;
    out.amLayouts = shapeSet(d.amLayouts, out.amLayout, out.amSlots, out.amRotate, AM_SHAPE_DEF, AM_WIDGETS, ROT_WIDGETS);
    out.amSlots = out.amLayouts[out.amLayout].slots.slice(); out.amRotate = out.amLayouts[out.amLayout].rotate.map(function (l) { return l.slice(); });
    out.wxStyle = ['stacked', 'row', 'temp'].includes(d.wxStyle) ? d.wxStyle : 'stacked';
    out.wxBg = panelVal(d.wxBg, 'none', legacyPanels);
    // Weather widget extras (the clock's weather line never shows these), in the fixed order below.
    out.wxShow = Array.isArray(d.wxShow) ? WX_EXTRAS.filter(function (k) { return d.wxShow.includes(k); }) : [];
    // News, Sports and Stocks widgets (feeds.js): style (list | one at a time | ticker), panel, seconds per item.
    ['news', 'sports', 'stocks'].forEach(function (k) {
      out[k + 'Style'] = FEED_STYLES.includes(d[k + 'Style']) ? d[k + 'Style'] : 'list';
      out[k + 'Bg'] = panelVal(d[k + 'Bg']);
      out[k + 'Secs'] = FEED_SECS.includes(Number(d[k + 'Secs'])) ? Number(d[k + 'Secs']) : 12;
    });
    out.newsImg = d.newsImg !== false;
    // Apps widget (public/widgets/apps.js; TV app only): which apps is each display's own setting, only the look is here.
    out.appsStyle = ['tiles', 'list', 'icons'].includes(d.appsStyle) ? d.appsStyle : 'tiles';
    out.appsBg = panelVal(d.appsBg);
    // Now Playing layout. Without one the profile keeps its classic view; its slots start as that view.
    out.npLayout = AM_LAYOUTS.includes(d.npLayout) ? d.npLayout : '';
    const npDef = out.npView === 'art' ? ['art', 'none', 'none'] : out.npView === 'details' ? [out.npLyrics === 'lines' ? 'lyrics' : 'info', 'none', 'none'] : ['art', out.npLyrics === 'lines' ? 'lyrics' : 'info', 'none'];
    const npSl = Array.isArray(d.npSlots) ? d.npSlots.slice(0, SLOT_MAX) : npDef;
    const npRot = Array.isArray(d.npRotate) ? d.npRotate : [];
    const npSeen = new Set();
    out.npRotate = emptyRot();
    out.npSlots = slotRange().map(function (i) {
      let w = NP_WIDGETS.includes(npSl[i]) ? npSl[i] : 'none';
      if (w === 'rotate') {
        const list = (Array.isArray(npRot[i]) ? npRot[i] : [])
          .filter(function (x, j, a) { return NP_ROT_WIDGETS.includes(x) && !npSeen.has(npWidgetKey(x)) && a.indexOf(x) === j; });
        list.forEach(function (x) { npSeen.add(npWidgetKey(x)); });
        out.npRotate[i] = list;
        return list.length ? 'rotate' : 'none';
      }
      if (w === 'none') return w;
      if (npSeen.has(npWidgetKey(w))) return 'none';
      npSeen.add(npWidgetKey(w)); return w;
    });
    // My Layouts: custom layouts kept by name, to start from on any screen.
    const myl = new Set();
    out.myLayouts = (Array.isArray(d.myLayouts) ? d.myLayouts : []).slice(0, MY_LAYOUTS_MAX).map(function (x) {
      const c = x && typeof x === 'object' ? LayoutGrid.clean(x, NP_WIDGETS, NP_ROT_WIDGETS) : null, name = c ? screenName(x.name, '') : '';
      if (!name || myl.has(name)) return null;
      myl.add(name); return Object.assign({ name: name }, c);
    }).filter(Boolean);
    out.npRotateSec = [10, 20, 30, 60, 120, 300].includes(Number(d.npRotateSec)) ? Number(d.npRotateSec) : 30;
    out.npLayouts = shapeSet(d.npLayouts, out.npLayout, out.npSlots, out.npRotate, NP_SHAPE_DEF, NP_WIDGETS, NP_ROT_WIDGETS);
    if (out.npLayout) { out.npSlots = out.npLayouts[out.npLayout].slots.slice(); out.npRotate = out.npLayouts[out.npLayout].rotate.map(function (l) { return l.slice(); }); }
    // What a Lyrics slot shows when a track has no lyrics ('' = Song Info if it has no slot of its own, else nothing).
    out.npLyrPanel = panelVal(d.npLyrPanel, 'none', legacyPanels);
    // Song Info switches to lyrics when a track has them (layouts without a Lyrics slot). Profiles from before it
    // existed get it on when they had lyrics on (classic Lyrics On, or Lyrics saved in a slot).
    // ...and, if set, takes turns between Song Info and the lyrics every so many seconds (0 = lyrics the whole song).
    out.npInfoLyrCycle = [15, 30, 60, 120].includes(Number(d.npInfoLyrCycle)) ? Number(d.npInfoLyrCycle) : 0;
    out.npInfoLyr = typeof d.npInfoLyr === 'boolean' ? d.npInfoLyr : (d.npLyrics === 'lines' || (Array.isArray(d.npSlots) && d.npSlots.indexOf('lyrics') >= 0));
    out.npLyrAlign = ['left', 'center'].includes(d.npLyrAlign) ? d.npLyrAlign : 'auto';
    out.npLyrFail = ['info', 'facts', 'clock', 'weather', 'events', 'none'].includes(d.npLyrFail) ? d.npLyrFail : '';
    out.factStyle = FACT_STYLES.includes(d.factStyle) ? d.factStyle : 'mix';
    out.factBg = panelVal(d.factBg, 'glass', legacyPanels);
    out.factRotateSec = [8, 12, 20, 30, 60].includes(Number(d.factRotateSec)) ? Number(d.factRotateSec) : 12;
    out.factGroups = Array.isArray(d.factGroups) ? FACT_GROUPS.filter(function (g) { return d.factGroups.indexOf(g) >= 0; }) : FACT_GROUPS.slice();
    // Now Playing's copy: its own values where set, the Idle Mode ones otherwise (validated the same way).
    if (!d.__npw) {
      const nw = (d.npW && typeof d.npW === 'object') ? d.npW : {};
      const src = Object.assign({}, d, nw, { __npw: true }); delete src.npW;
      out.npW = pickNpW(normalizeDisplay(src), nw.ev);
    }
    const migrate = !d.__scr && !d.__npw && d.themeV !== 1 && themeFollowFrom(out);
    if (!d.__scr && !d.__npw) normScreens(d, out);
    if (migrate) themeFollowScreens(out, migrate);
    // The panel comes from the theme, like everything else: display.panelStyle is always 'theme' (it was once a pick of its
    // own). A profile with no theme keeps the panel it had.
    if (out.panelStyle !== 'theme') { if (!out.theme) out.themeItems.panel = out.panelStyle; out.panelStyle = 'theme'; }
  }
  if (!out.screens && !(d && (d.__scr || d.__npw))) normScreens({}, out);
  return out;
}
let config = { users: [], defaultUserId: null, display: defaultDisplay() };

function configPath() { return DATA_DIR ? path.join(DATA_DIR, 'config.json') : ''; }
function slug(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'user';
}
function uniqueId(base, taken) {
  let id = slug(base), n = 2;
  while (taken.has(id)) { id = slug(base) + '-' + n; n++; }
  taken.add(id);
  return id;
}

// Where a profile's Now Playing can come from (Settings > Sources). users[].sourcesOff lists the ones switched off:
// their connection stays set up, but they are not read and never shown.
const SOURCES = ['plex', 'spotify', 'listenbrainz', 'audiobookshelf', 'speakers'];
function normalizeSourcesOff(list) { return Array.isArray(list) ? SOURCES.filter((x) => list.includes(x)) : []; }
function sourceOn(u, src) { return !(u && u.sourcesOff && u.sourcesOff.includes(src)); }
// The source a player id belongs to (Plex ids have no prefix).
function sourceOfPlayer(id) {
  const m = /^(spotify|lb|abs|cast|sonos):/.exec(String(id || ''));
  return !m ? 'plex' : { spotify: 'spotify', lb: 'listenbrainz', abs: 'audiobookshelf', cast: 'speakers', sonos: 'speakers' }[m[1]];
}
// The player a display is pinned to ('' = none). A pin to a player that is unticked or whose source is off doesn't count,
// so the display follows whatever else is playing instead of staying empty.
function pinnedPlayer(u, want) {
  want = String(want || '');
  if (!want || want === ANY_PLAYER || !sourceOn(u, sourceOfPlayer(want))) return '';
  const row = ((u && u.players) || []).find((p) => p.id === want);
  return row && !row.follow ? '' : want;
}

// Players (apps/devices) a person plays from. Discovered automatically from their sessions; the person ticks which to
// show and orders them by priority. An unticked player is never shown. The '*' row ("Any other player") stands for
// players not in the list yet: while it is ticked, a new one joins the list ticked, just above it; otherwise unticked.
const ANY_PLAYER = '*', MAX_PLAYERS = 100;
function normalizePlayers(list, legacyName) {
  const seen = new Set();
  const out = (Array.isArray(list) ? list : []).filter((p) => p && typeof p.id === 'string' && p.id && !seen.has(p.id) && seen.add(p.id)).map((p) => ({
    id: String(p.id).slice(0, 120), name: p.id === ANY_PLAYER ? 'Any other player' : String(p.name || 'Player').slice(0, 80), product: p.id === ANY_PLAYER ? '' : String(p.product || '').slice(0, 60),
    platform: p.id === ANY_PLAYER ? '' : String(p.platform || '').slice(0, 60), follow: !!p.follow, lastSeen: Number(p.lastSeen) || 0,
    label: p.id === ANY_PLAYER ? '' : String(p.label || '').replace(/[\x00-\x1f]/g, '').trim().slice(0, 60), // the person's own name for it ('' = the device's)
  }));
  // A very long list drops the players not seen for longest, never the "Any other player" row.
  const real = out.filter((p) => p.id !== ANY_PLAYER);
  if (real.length > MAX_PLAYERS) {
    const drop = new Set(real.sort((a, b) => a.lastSeen - b.lastSeen).slice(0, real.length - MAX_PLAYERS));
    for (let i = out.length - 1; i >= 0; i--) if (drop.has(out[i])) out.splice(i, 1);
  }
  // A new profile (or a very old config) has no "Any other player" row: add it at the bottom, ticked unless players are
  // already picked, by tick or by the old player-name filter.
  if (!seen.has(ANY_PLAYER)) out.push({ id: ANY_PLAYER, name: 'Any other player', product: '', platform: '', follow: !out.some((p) => p.follow) && !legacyName, lastSeen: 0 });
  return out;
}
// A settings save: keep the server's discovered details, take the follow ticks and order from the edit,
// and keep any player discovered while the page was open.
function mergePlayers(serverList, clientList) {
  const known = new Map((serverList || []).map((p) => [p.id, p]));
  const out = [];
  for (const c of (Array.isArray(clientList) ? clientList : [])) {
    const k = c && known.get(c.id); if (!k) continue;
    out.push(Object.assign({}, k, { follow: !!c.follow, label: c.label })); known.delete(c.id);
  }
  for (const k of known.values()) out.push(k);
  return normalizePlayers(out);
}
// Does the old player-name filter still decide what a profile shows? It does until a player is ticked.
function legacyFilter(u) { return !!u.playerName && !u.players.some((p) => p.follow && p.id !== ANY_PLAYER); }
function matchesLegacy(p, u) { return (p.name + ' ' + p.product).toLowerCase().includes(u.playerName.toLowerCase()); }
// Unticked players used to show through a ticked "Any other player" row, and a list with nothing ticked showed everything.
// Now unticked means never shown, so, once, every player a profile was showing that way is ticked, at the place in the order it had.
// Without this, profiles that never touched the list (players joined it unticked) would stop showing music.
function migratePlayerTicks() {
  const f = DATA_DIR ? path.join(DATA_DIR, 'player-ticks.v1') : '';
  if (!f || fs.existsSync(f)) return;
  let n = 0;
  for (const u of config.users) {
    const any = u.players.find((p) => p.id === ANY_PLAYER);
    const noneTicked = !u.players.some((p) => p.follow);
    if (legacyFilter(u)) { for (const p of u.players) if (p !== any && matchesLegacy(p, u)) { p.follow = true; n++; } continue; }
    if (noneTicked) any.follow = true;
    if (!any.follow) continue; // only the ticked players were showing: nothing changes
    const shown = u.players.filter((p) => !p.follow);
    for (const p of shown) { p.follow = true; n++; }
    u.players = u.players.filter((p) => !shown.includes(p));
    u.players.splice(u.players.indexOf(any), 0, ...shown);
  }
  saveConfig();
  console.log(`[nowplaying] players: ${n} ticked, to keep showing what was showing`);
  try { fs.writeFileSync(f, new Date().toISOString() + '\n'); } catch (e) { /* runs again next start */ }
}
// Displays paired for remote control. Only a hash of each display's secret token is stored.
function normalizeDevices(list) {
  return (Array.isArray(list) ? list : []).filter((d) => d && typeof d.hash === 'string' && /^[a-f0-9]{64}$/.test(d.hash)).slice(0, 50).map((d) => ({
    id: String(d.id || d.hash.slice(0, 10)), hash: d.hash, name: String(d.name || 'Display').slice(0, 60),
    addedAt: Number(d.addedAt) || Date.now(), lastUsed: Number(d.lastUsed) || 0,
  }));
}
function normalizeConfig(raw) {
  const out = { users: [], defaultUserId: null, display: defaultDisplay(), lyrics: normalizeLyrics(raw && raw.lyrics) };
  const taken = new Set();
  const users = Array.isArray(raw && raw.users) ? raw.users : [];
  for (const u of users) {
    if (!u || typeof u !== 'object') continue;
    const id = u.id && !taken.has(u.id) ? (taken.add(u.id), u.id)
      : uniqueId(u.id || validLogin(u.login) || u.label || 'user', taken); // never from a music service's username
    const w = (u.weather && typeof u.weather === 'object') ? u.weather : {};
    out.users.push({
      id,
      label: String(u.label || u.plexUsername || id),
      // Sign-in name for this app only (Settings > Profile > Account). Not tied to Plex, Spotify or ListenBrainz.
      // Older configs had none: the profile id was the sign-in name, so it starts as the id. Fixed up below.
      login: validLogin(u.login) || id.toLowerCase(),
      plexUsername: String(u.plexUsername || '').trim(),
      listenbrainz: validLbName(u.listenbrainz), // public ListenBrainz username this profile follows ('' = none)
      playerName: String(u.playerName || '').trim(), // legacy text filter; only used until a player is ticked to follow
      players: normalizePlayers(u.players, u.playerName),
      sourcesOff: normalizeSourcesOff(u.sourcesOff),
      accountId: (u.accountId != null && /^\d+$/.test(String(u.accountId).trim())) ? String(u.accountId).trim() : null, // Plex account ids are numbers; drop anything else (e.g. a browser-autofilled username)
      passHash: typeof u.passHash === 'string' ? u.passHash : '',
      devices: normalizeDevices(u.devices),
      weather: {
        enabled: !!w.enabled,
        lat: (typeof w.lat === 'number' && isFinite(w.lat)) ? w.lat : null,
        lon: (typeof w.lon === 'number' && isFinite(w.lon)) ? w.lon : null,
        label: String(w.label || ''),
        unit: w.unit === 'celsius' ? 'celsius' : 'fahrenheit',
      },
      // Profile time zone (Settings > General): '' = automatic (the weather location's zone, else the device's own).
      // The clock shows it, and a Pi showing this profile sets its system clock to it.
      tz: validTz(u.tz) ? u.tz : '',
      // Per-profile display settings. Migrate old global display onto users that lack their own.
      display: normalizeDisplay(u.display || (raw && raw.display)),
    });
  }
  // Sign-in names must be unique and never the admin's. A clash (only possible from a hand-edited file; Settings refuses
  // one) falls back to the profile id, which is unique.
  const logins = new Set([ADMIN_USER]);
  for (const x of out.users) {
    if (logins.has(x.login)) x.login = x.id.toLowerCase();
    let n = 2; const base = x.login;
    while (logins.has(x.login)) x.login = base + '-' + (n++);
    logins.add(x.login);
  }
  // Keep a global display block as the template for brand-new profiles.
  out.display = normalizeDisplay(raw && raw.display);
  const def = raw && raw.defaultUserId;
  out.defaultUserId = out.users.some((x) => x.id === def) ? def : (out.users[0] ? out.users[0].id : null);
  return out;
}

function seedConfigFromEnv() {
  const username = (process.env.PLEX_USERNAME || '').trim();
  const user = {
    id: username ? slug(username) : 'default',
    label: username || 'Now Playing',
    plexUsername: username,
    playerName: (process.env.PLAYER_NAME || '').trim(),
    accountId: process.env.PLEX_ACCOUNT_ID || null,
    weather: { enabled: false, lat: null, lon: null, label: '', unit: 'fahrenheit' },
  };
  return normalizeConfig({ users: [user], defaultUserId: user.id, display: defaultDisplay() });
}

function loadConfig() {
  const p = configPath();
  if (p) {
    try {
      const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
      config = normalizeConfig(raw);
      console.log(`[nowplaying] loaded config from ${p} (${config.users.length} user(s))`);
      rebuildRuntime();
      return;
    } catch (e) { /* no config yet */ }
  }
  config = seedConfigFromEnv();
  console.log(`[nowplaying] seeded config from env (user "${config.users[0] && config.users[0].plexUsername || '(any)'}")`);
  rebuildRuntime();
  saveConfig(); // persist the seed so the config page has something to edit
}

function saveConfig() {
  const p = configPath();
  if (!p) return;
  try { fs.writeFileSync(p, JSON.stringify(config, null, 2)); }
  catch (e) { console.warn('[nowplaying] could not save config:', e.message || e); }
}

// ---- Per-user runtime state ------------------------------------------------
const runtime = new Map(); // userId -> { latest, lastTrack, accountId, stats, weather, weatherAt }

function rebuildRuntime() {
  const keep = new Set();
  for (const u of config.users) {
    keep.add(u.id);
    if (!runtime.has(u.id)) {
      runtime.set(u.id, {
        latest: { state: 'starting', updatedAt: Date.now() },
        lastTrack: null,
        accountId: u.accountId || null,
        stats: { ready: false, updatedAt: 0 },
        weather: { enabled: !!(u.weather && u.weather.enabled) },
        weatherAt: 0,
      });
    } else {
      // keep live data, refresh the account id hint from config
      const r = runtime.get(u.id);
      if (u.accountId) r.accountId = u.accountId;
      r.weather.enabled = !!(u.weather && u.weather.enabled);
    }
  }
  for (const id of Array.from(runtime.keys())) if (!keep.has(id)) runtime.delete(id);
}

function cfgUser(id) { return config.users.find((u) => u.id === id) || null; }
function pickUserId(reqId) {
  if (reqId && runtime.has(reqId)) return reqId;
  if (config.defaultUserId && runtime.has(config.defaultUserId)) return config.defaultUserId;
  return config.users[0] ? config.users[0].id : null;
}

// ---- Stats cache (DATA_DIR/stats.json, keyed by user) ----------------------
function statsCachePath() { return DATA_DIR ? path.join(DATA_DIR, 'stats.json') : ''; }
function loadStatsCache() {
  const p = statsCachePath(); if (!p) return;
  try {
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (obj && obj.users && typeof obj.users === 'object') {
      for (const [id, s] of Object.entries(obj.users)) {
        if (runtime.has(id) && s && s.ready) runtime.get(id).stats = s;
      }
      console.log('[nowplaying] loaded cached stats from', p);
    } else if (obj && obj.ready && obj.topArtists) {
      // legacy single-user cache -> assign to the default user
      const id = config.defaultUserId;
      if (id && runtime.has(id)) { runtime.get(id).stats = obj; console.log('[nowplaying] migrated legacy stats cache ->', id); }
    }
  } catch (e) { /* no cache yet */ }
}
function saveStatsCache() {
  const p = statsCachePath(); if (!p) return;
  const users = {};
  for (const [id, r] of runtime) if (r.stats && r.stats.ready) users[id] = r.stats;
  try { fs.writeFileSync(p, JSON.stringify({ version: 2, users })); } catch (e) { /* ignore */ }
}

// ---- Plex helpers ----------------------------------------------------------
// Which Plex server a profile reads: its own (signed in under Sources > Plex) or else the shared one from
// PLEX_BASE_URL / PLEX_TOKEN. A context: { key ('' = shared, 'u:<profile>' = own), url, token, own, pid, names, accountId }.
const SHARED_PLEX = HAS_PLEX ? { key: '', url: PLEX_BASE_URL, token: PLEX_TOKEN, own: false, pid: '' } : null;
function plexCtx(uid) {
  const c = uid && plexAcct.conn(uid);
  if (c) return { key: 'u:' + uid, url: c.server.url, token: c.server.token, own: true, pid: uid, names: [c.username, c.title].filter(Boolean).map((x) => x.toLowerCase()), accountId: c.accountId || '' };
  return SHARED_PLEX;
}
function plexCtxByKey(key) { if (!key) return SHARED_PLEX; const m = /^u:(.+)$/.exec(key); const c = m && plexCtx(m[1]); return c && c.own ? c : null; }
// Art from a profile's own server is served as /art?path=px/<profile>/library/..., so /art knows which server to ask.
function pxThumb(ctx, th) { return th && ctx && ctx.own && /^\/(library|photo)\//.test(th) ? 'px/' + ctx.pid + th : th; }
async function plexFetch(plexPath, ctx) {
  if (arguments.length < 2) ctx = SHARED_PLEX;
  if (!ctx) throw new Error('Plex is not set up');
  const sep = plexPath.includes('?') ? '&' : '?';
  const url = `${ctx.url}${plexPath}${sep}X-Plex-Token=${encodeURIComponent(ctx.token)}`;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
  let res;
  try { res = await fetch(url, { headers: { Accept: 'application/json' }, signal: ctl.signal }); }
  catch (e) { throw new Error(e.name === 'AbortError' ? 'Plex did not answer' : 'Could not reach Plex (' + ((e.cause && (e.cause.code || e.cause.message)) || e.message || e) + ')'); }
  finally { clearTimeout(t); }
  if (!res.ok) throw new Error(`Plex responded ${res.status}`);
  return res;
}

// Which of this person's sessions to show. Records every player seen, then keeps the ticked ones: an unticked player is
// never shown. Playing beats paused, then the higher row in the person's list wins.
function pickSession(items, u, r) {
  const now = Date.now(), active = {}; let changed = false;
  const pid = (x) => (x.Player || {}).machineIdentifier;
  const rowOf = (x) => u.players.find((p) => p.id === pid(x) && p.id !== ANY_PLAYER);
  u.players = normalizePlayers(u.players, u.playerName);
  const anyOn = () => u.players.some((p) => p.id === ANY_PLAYER && p.follow);
  const record = (x) => {
    const pl = x.Player || {}, id = pid(x); if (!id || id === ANY_PLAYER) return;
    active[id] = (pl.state || 'playing');
    let p = rowOf(x);
    if (!p) {
      p = { id, name: pl.title || pl.product || 'Player', product: pl.product || '', platform: pl.platform || '', follow: false, lastSeen: now };
      // Ticked if "Any other player" is, or, while the old player-name filter still applies, if its name matches.
      p.follow = legacyFilter(u) ? matchesLegacy(p, u) : anyOn();
      // It takes the place of the "Any other player" row in the order: just above it.
      const ai = u.players.findIndex((q) => q.id === ANY_PLAYER);
      if (ai >= 0) u.players.splice(ai, 0, p); else u.players.push(p);
      changed = true;
    } else {
      if (pl.title && p.name !== pl.title) { p.name = pl.title; changed = true; }
      p.lastSeen = now;
    }
  };
  // A session without a player id can't have a row, so "Any other player" decides.
  const shown = (x) => { const p = rowOf(x); return p ? p.follow : anyOn() && !legacyFilter(u); };
  const own = items.filter((x) => !x._spotify && !x._lb && !x._abs && !x._spk && sessionMatchesUser(x, u)).concat(spotifyItemsFor(u), lbItemsFor(u), abs.itemsFor(u));
  own.forEach(record);
  // A speaker playing what another source already shows (Spotify or Plexamp cast to a Nest, say) would be the same song
  // twice. If that other player is unticked it isn't showing, so the speaker counts.
  const same = (x) => (String(x.title || '') + '\n' + String(x.grandparentTitle || '')).toLowerCase();
  const known = new Set(own.filter(shown).map(same));
  const spk = speakerItemsFor(u).filter((x) => !known.has(same(x)));
  spk.forEach(record);
  const mine = own.concat(spk);
  if (r) { r.activePlayers = active; r.mine = mine; }
  if (changed) { u.players = normalizePlayers(u.players, u.playerName); saveConfig(); }
  const order = (x) => { const p = rowOf(x) || u.players.find((q) => q.id === ANY_PLAYER); return u.players.indexOf(p); };
  const live = (x) => { const s = (x.Player || {}).state; return (s === 'playing' || s === 'buffering') ? 0 : 1; };
  const cands = mine.filter(shown).sort((a, b) => (live(a) - live(b)) || (order(a) - order(b)));
  return cands[0] || null;
}
// Is this the person's own playback? (Which player it is on doesn't matter here: see pickSession.)
function sessionMatchesUser(m, u) {
  if (m.type !== 'track') return false;
  const user = ((m.User && m.User.title) || '').toLowerCase();
  if (m._px) { // the profile's own server: only its own Plex account's plays (family members on the same server are someone else)
    const ctx = plexCtxByKey(m._px); if (!ctx || ctx.pid !== u.id) return false;
    return ctx.names.includes(user) || !!(ctx.accountId && m.User && m.User.id != null && String(m.User.id) === ctx.accountId);
  }
  const wantUser = (u.plexUsername || '').toLowerCase();
  const idOk = !!(u.accountId && m.User && m.User.id != null && String(m.User.id) === String(u.accountId));
  // No Plex username: only the account id set by hand counts, or, on a server with just one profile, every Plex
  // session (profiles are private, so a profile with no username must never pick up someone else's playback).
  return wantUser ? (user === wantUser || idOk) : u.accountId ? idOk : config.users.length === 1;
}

function trackFromSession(m) {
  const media = (m.Media && m.Media[0]) || {};
  return {
    state: (m.Player && m.Player.state) || 'playing',
    source: m._spotify ? 'spotify' : m._lb ? 'listenbrainz' : m._abs ? 'audiobookshelf' : m._spk ? m._spkKind : 'plex', // cast / sonos: a speaker heard by a TV app
    book: m._absBook || undefined, // Audiobookshelf: { kind book|podcast, narrator, pct, left (s), chapter, chapters }
    title: m.title || '',
    artist: m.grandparentTitle || '',
    album: m.parentTitle || '',
    year: m.parentYear || m.year || null,
    duration: m.duration || 0,
    viewOffset: m.viewOffset || 0,
    ratingKey: m.ratingKey ? String(m.ratingKey) : '',
    thumb: m.thumb || m.parentThumb || m.grandparentThumb || '',
    player: (m.Player && (m.Player.title || m.Player.product)) || '',
    user: (m.User && m.User.title) || '',
    format: (media.container || media.audioCodec || '').toUpperCase(),
    bitrate: media.bitrate || null,
    rating: typeof m.userRating === 'number' ? m.userRating : null,
    playCount: m.viewCount || 0,
    lastViewedAt: m.lastViewedAt || null,
    px: m._px || undefined, // which Plex server (a profile's own); lyrics and ratings are looked up there
    updatedAt: Date.now(),
  };
}

// Plex's session list often leaves out the star rating. Look it up on the track itself
// (cached for a minute). Note: Plex ratings belong to an account, and the token we use
// can only see its own account's ratings.
const ratingCache = new Map();
async function lookupUserRating(ratingKey, ctx) {
  const key = (ctx ? ctx.key : '') + '|' + String(ratingKey);
  const hit = ratingCache.get(key);
  if (hit && Date.now() - hit.ts < 60000) return hit.v;
  let v = null;
  try {
    const res = await plexFetch('/library/metadata/' + encodeURIComponent(String(ratingKey)), ctx);
    const data = await res.json();
    const md = ((data.MediaContainer || {}).Metadata || [])[0] || {};
    if (typeof md.userRating === 'number') v = md.userRating;
  } catch (e) { /* leave unrated */ }
  if (ratingCache.size > 500) ratingCache.clear();
  ratingCache.set(key, { v, ts: Date.now() });
  return v;
}

// ---- Now playing poll (one request, split across users) --------------------
// Each Plex server in use is asked once: the shared one, plus every profile's own.
async function plexSessions(ctx) {
  const res = await plexFetch('/status/sessions', ctx);
  const data = await res.json();
  const items = (data && data.MediaContainer && data.MediaContainer.Metadata) || [];
  if (ctx.own) for (const m of items) { m._px = ctx.key; for (const k of ['thumb', 'parentThumb', 'grandparentThumb']) if (m[k]) m[k] = pxThumb(ctx, m[k]); }
  return items;
}
let pollBusy = false;
async function poll() {
  if (pollBusy) return; pollBusy = true;
  try { await pollOnce(); } finally { pollBusy = false; }
}
async function pollOnce() {
  const groups = new Map(); // context key -> { ctx, items, err }
  for (const u of config.users) { const c = sourceOn(u, 'plex') ? plexCtx(u.id) : null; if (c && !groups.has(c.key)) groups.set(c.key, { ctx: c, items: null, err: null }); }
  await Promise.all([...groups.values()].map(async (g) => {
    try { g.items = await plexSessions(g.ctx); if (g.ctx.own) plexAcct.report(g.ctx.pid, null); }
    catch (e) {
      g.err = e;
      if (g.ctx.own) { plexAcct.report(g.ctx.pid, e); if (/40[13]/.test(String(e.message))) g.err = new Error('This Plex server only shows what\u2019s playing to its owner (Sources > Plex)'); }
      console.error('[nowplaying] poll error' + (g.ctx.own ? ' (' + g.ctx.pid + '\'s Plex)' : '') + ':', e.message || e);
    }
  }));

  for (const u of config.users) {
    const r = runtime.get(u.id);
    if (!r) continue;
    const ctx = sourceOn(u, 'plex') ? plexCtx(u.id) : null, g = ctx ? groups.get(ctx.key) : null;
    const items = g ? g.items : [], err = g ? g.err : null;
    if (err && !spotifyItemsFor(u).length && !lbItemsFor(u).length && !abs.itemsFor(u).length && !speakerItemsFor(u).length) { r.latest = { state: 'error', message: String(err.message || err), last: r.lastTrack, updatedAt: Date.now() }; r.byPlayer = {}; continue; }
    const m = pickSession(items || [], u, r);
    if (m) {
      if (m._px) { if (m.User && m.User.id != null && ctx && !ctx.accountId) { plexAcct.setAccountId(u.id, m.User.id); refreshStatsFor(u.id).catch(() => {}); } }
      else if (!r.accountId && m.User && m.User.id) {
        r.accountId = m.User.id;
        if (!u.accountId) { u.accountId = m.User.id; saveConfig(); }
        refreshStatsFor(u.id).catch(() => {});
      }
      const { track, player } = await buildTrack(m, r, '');
      r.player = player;
      r.lastTrack = { title: track.title, artist: track.artist, album: track.album, thumb: track.thumb };
      r.latest = track;
    } else {
      r.latest = { state: 'idle', last: r.lastTrack, updatedAt: Date.now() };
      r.player = null;
    }
    // Every player of this person, for displays pinned to one player from the remote.
    const by = {};
    for (const x of (r.mine || [])) {
      const id = (x.Player || {}).machineIdentifier; if (!id || by[id]) continue;
      by[id] = (x === m) ? { track: r.latest, player: r.player } : await buildTrack(x, r, id);
    }
    r.byPlayer = by;
    r.lastBy = r.lastBy || {};
    for (const id of Object.keys(by)) { const t = by[id].track; r.lastBy[id] = { title: t.title, artist: t.artist, album: t.album, thumb: t.thumb }; }
  }
}

// How far into a listening session a player is, so Now Playing screens can take turns every few minutes, tracks or albums
// (display.sets) and every display agrees. A session starts over after five minutes without music, so it always opens on
// a set's first screen. tracks / albums = how many times the track / album changed since it started.
const TURN_RESET_MS = 5 * 60000;
function countTurn(r, id, track) {
  r.turns = r.turns || {};
  const now = Date.now(), tk = track.title + '|' + track.artist + '|' + track.album, ak = track.album || tk;
  let t = r.turns[id];
  if (!t || now - t.heard > TURN_RESET_MS) t = r.turns[id] = { start: now, heard: now, tk: tk, ak: ak, tracks: 0, albums: 0 };
  if (t.tk !== tk) { t.tk = tk; t.tracks++; }
  if (t.ak !== ak) { t.ak = ak; t.albums++; }
  if (track.state !== 'paused') t.heard = now;
  return { start: t.start, tracks: t.tracks, albums: t.albums };
}
// One session as a display track, plus the player details for remote control.
async function buildTrack(m, r, slot) {
  const track = trackFromSession(m);
  if (track.rating == null && m.ratingKey && !m._spotify && !m._lb && !m._abs && !m._spk) { const c = plexCtxByKey(m._px || ''); if (c) track.rating = await lookupUserRating(m.ratingKey, c); }
  // Plex only refreshes viewOffset every ~10s. Between reports, advance it ourselves so
  // clients see a steady position instead of a stale one that jumps back on each poll.
  r.posBy = r.posBy || {};
  const pkey = track.title + '|' + track.artist + '|' + track.album, nowMs = Date.now();
  let pos = r.posBy[slot];
  if (!pos || pos.key !== pkey || pos.reported !== track.viewOffset || pos.state !== track.state) {
    pos = r.posBy[slot] = { key: pkey, reported: track.viewOffset, state: track.state, seenAt: nowMs };
  }
  if (track.state === 'playing') {
    const adv = Math.min(nowMs - pos.seenAt, 30000);
    track.viewOffset = Math.min(track.duration || Infinity, pos.reported + adv);
  }
  track.turn = countTurn(r, (m.Player || {}).machineIdentifier || slot, track);
  const ls = m._abs ? '' : lyricsStatus(track); if (ls) track.lyrics = ls; // no lyrics for books
  const pl = m.Player || {};
  if (m._abs) { track.canControl = false; return { track, player: { id: pl.machineIdentifier || '', audiobookshelf: true } }; } // read-only source
  if (m._spk) { track.canControl = false; return { track, player: { id: pl.machineIdentifier || '', speaker: m._spkKind } }; } // read-only for now
  if (m._lb) { track.canControl = false; return { track, player: { id: pl.machineIdentifier || '', listenbrainz: true } }; } // read-only source
  if (m._spotify) {
    const player = { id: pl.machineIdentifier || '', spotifyUser: m._spotifyAcct || m._spotify, deviceId: pl.deviceId || '', restricted: !!pl.restricted };
    track.canControl = !player.restricted;
    return { track, player };
  }
  const player = { id: pl.machineIdentifier || '', address: pl.address || '', port: pl.port || null, caps: pl.protocolCapabilities || '', local: pl.local !== false, px: m._px || '' };
  track.canControl = !!player.id && (!player.caps || /playback/.test(player.caps));
  return { track, player };
}

// ---- Playback control ------------------------------------------------------
// Plex's companion "remote control" commands. We first ask the Plex server to relay the command to the player
// (it does this for players signed in to the same account), then fall back to calling the player directly on the LAN.
const CONTROL_CMDS = ['play', 'pause', 'skipNext', 'skipPrevious'];
let controlSeq = 0;
const CONTROL_CLIENT_ID = 'coffee-pub-nowplaying';
async function sendPlayerCommand(player, cmd) {
  const ctx = plexCtxByKey(player.px || '');
  if (!ctx) return { ok: false, error: 'Plex is not connected' };
  const qs = `type=music&commandID=${++controlSeq}`;
  const headers = { Accept: 'application/json', 'X-Plex-Token': ctx.token, 'X-Plex-Client-Identifier': CONTROL_CLIENT_ID, 'X-Plex-Target-Client-Identifier': player.id, 'X-Plex-Product': 'Coffee Pub Mantel', 'X-Plex-Device-Name': 'Mantel display' };
  const tries = [`${ctx.url}/player/playback/${cmd}?${qs}`];
  if (player.address && player.local) {
    for (const port of [...new Set([player.port, 32500].filter(Boolean))]) tries.push(`http://${player.address.includes(':') ? '[' + player.address + ']' : player.address}:${port}/player/playback/${cmd}?${qs}`);
  }
  let last = '';
  for (const url of tries) {
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
      const res = await fetch(url, { headers, signal: ctl.signal }); clearTimeout(t);
      if (res.ok) return { ok: true };
      last = `player answered ${res.status}`;
    } catch (e) { last = e.name === 'AbortError' ? 'player did not answer' : String(e.message || e); }
  }
  return { ok: false, error: last || 'player did not answer' };
}

// ---- Spotify ---------------------------------------------------------------
// A profile can also follow Spotify. The admin pastes the Spotify app's Client ID and secret (Settings > Spotify, or
// SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET), then each person connects their own Spotify account. Keys and refresh
// tokens live only in DATA_DIR/spotify.json, never in config.json or anything a browser can read.
// Each connected profile's playback is polled from /me/player and fed into pickSession as an extra "player" with id
// spotify:<device>, so it sits in the profile's player list next to the Plex players (ticks, order, playing beats paused).
// Spotify's 2026 rules: the app owner needs Premium, at most 5 Spotify accounts per app; play/pause/skip need Premium.
const SPOTIFY_ACCOUNTS = process.env.SPOTIFY_ACCOUNTS_URL || 'https://accounts.spotify.com';
const SPOTIFY_API = process.env.SPOTIFY_API_URL || 'https://api.spotify.com/v1';
const SPOTIFY_SCOPES = 'user-read-currently-playing user-read-playback-state user-modify-playback-state';
const SPOTIFY_PREFIX = 'spotify:';
// One Client ID shares one rate limit across every connected account, so keep reads light: the display interpolates
// progress between reads anyway. The currently-playing fallback (Alexa) runs at most once a minute while idle.
const SPOTIFY_POLL_MS = Math.max(POLL_MS, 5000), SPOTIFY_IDLE_MS = 20000, SPOTIFY_FALLBACK_MS = 60000;
let spotifyStore = { clientId: '', clientSecret: '', users: {} };
const spotifyLive = new Map(); // userId -> { token, tokenExp, state, at, nextAt, busy, error }
const spotifyAuthReqs = new Map(); // state -> { user, by, at, redirect }
let spotifyBackoffUntil = 0, spotifyBackoffStep = 0, spotifyBackoffInfo = null; // 429: Spotify's Retry-After, honored in full
function spotifyPath() { return DATA_DIR ? path.join(DATA_DIR, 'spotify.json') : ''; }
function loadSpotify() {
  const p = spotifyPath(); if (!p) return;
  try {
    const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
    spotifyStore = { clientId: String(raw.clientId || ''), clientSecret: String(raw.clientSecret || ''), users: (raw.users && typeof raw.users === 'object') ? raw.users : {} };
  } catch (e) { /* not set up yet */ }
}
function saveSpotify() {
  const p = spotifyPath(); if (!p) return;
  try { fs.writeFileSync(p, JSON.stringify(spotifyStore, null, 2), { mode: 0o600 }); }
  catch (e) { console.warn('[nowplaying] could not save spotify.json:', e.message || e); }
}
function spotifyApp() {
  const envId = (process.env.SPOTIFY_CLIENT_ID || '').trim(), envSecret = (process.env.SPOTIFY_CLIENT_SECRET || '').trim();
  return { clientId: envId || spotifyStore.clientId, clientSecret: envSecret || spotifyStore.clientSecret, fromEnv: !!(envId && envSecret) };
}
function spotifyReady() { const a = spotifyApp(); return !!(a.clientId && a.clientSecret); }
function spotifyRedirect(req) {
  if (process.env.SPOTIFY_REDIRECT_URI) return process.env.SPOTIFY_REDIRECT_URI;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  return (isHttps(req) ? 'https' : 'http') + '://' + host + '/spotify/callback';
}
// spotifyStore.users is keyed by account: a profile's first account uses the profile id as its key; more accounts
// (family plan: the Echo may be signed in as someone else) use "<profile>~<random>" and carry profile: <profile id>.
// Plain words for Settings while Spotify's rate limit pause runs, else ''.
function spotifyWaitText() {
  if (Date.now() >= spotifyBackoffUntil) return '';
  const mins = Math.ceil((spotifyBackoffUntil - Date.now()) / 60000);
  return 'Spotify asked us to slow down, so Spotify is paused for ' + (mins <= 1 ? 'about a minute' : mins < 120 ? mins + ' minutes' : Math.round(mins / 60) + ' hours') + ', then picks up again by itself.';
}
function spotifyConn(key) { return spotifyStore.users[key] || null; }
function spotifyProfileOf(key) { const c = spotifyStore.users[key]; return (c && c.profile) || key; }
function spotifyKeys(userId) { return Object.keys(spotifyStore.users).filter((k) => spotifyProfileOf(k) === userId); }
function spotifyAccounts(userId) { return spotifyKeys(userId).filter((k) => spotifyStore.users[k].refreshToken); }
// What Settings shows for one profile (no tokens).
function spotifyInfo(userId) {
  const accounts = spotifyKeys(userId).map((k) => {
    const c = spotifyConn(k), l = spotifyLive.get(k) || {};
    return { key: k, connected: !!c.refreshToken, name: c.name || '', error: l.error || (!c.refreshToken ? 'Spotify sign-in expired or was revoked. Connect again.' : '') };
  });
  const wait = spotifyWaitText(); if (wait) for (const a of accounts) if (a.connected) a.error = wait;
  const on = accounts.filter((a) => a.connected);
  return { connected: on.length > 0, name: on.map((a) => a.name).filter(Boolean).join(', '), error: accounts.map((a) => a.error).filter(Boolean).join(' '), accounts };
}
async function spotifyTokenCall(params) {
  const a = spotifyApp();
  const res = await fetch(SPOTIFY_ACCOUNTS + '/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + Buffer.from(a.clientId + ':' + a.clientSecret).toString('base64') },
    body: new URLSearchParams(params).toString(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error_description || data.error || ('Spotify answered ' + res.status)); e.code = data.error || ''; throw e; }
  return data;
}
async function spotifyToken(userId) {
  const c = spotifyConn(userId); if (!c || !c.refreshToken) throw new Error('not connected');
  const l = spotifyLive.get(userId) || {}; spotifyLive.set(userId, l);
  if (l.token && l.tokenExp > Date.now() + 60000) return l.token;
  try {
    const d = await spotifyTokenCall({ grant_type: 'refresh_token', refresh_token: c.refreshToken });
    l.token = d.access_token; l.tokenExp = Date.now() + (Number(d.expires_in) || 3600) * 1000;
    if (d.refresh_token && d.refresh_token !== c.refreshToken) { c.refreshToken = d.refresh_token; saveSpotify(); } // Spotify may hand out a new one
    return l.token;
  } catch (e) {
    if (e.code === 'invalid_grant') { l.error = 'Spotify sign-in expired or was revoked. Connect again.'; l.state = null; c.refreshToken = ''; saveSpotify(); }
    throw e;
  }
}
async function spotifyApi(userId, method, apiPath, query) {
  // While Spotify has asked us to wait, read calls are not sent at all (sending them only stretches the wait).
  // Play/pause/skip still go through: they are rare and someone pressed a button.
  if (Date.now() < spotifyBackoffUntil && method === 'GET') return new Response(null, { status: 429, headers: { 'x-np-local': '1' } });
  const tok = await spotifyToken(userId);
  const url = SPOTIFY_API + apiPath + (query ? '?' + new URLSearchParams(query).toString() : '');
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
  try {
    const res = await fetch(url, { method, headers: { Authorization: 'Bearer ' + tok, Accept: 'application/json' }, signal: ctl.signal });
    if (res.status === 429) {
      const ra = Number(res.headers.get('retry-after'));
      spotifyBackoffStep = Math.min(spotifyBackoffStep + 1, 6);
      const secs = ra > 0 ? Math.min(ra, 86400) : Math.min(600, 30 * 2 ** (spotifyBackoffStep - 1)); // no header: 30 s doubling to 10 min
      spotifyBackoffUntil = Date.now() + secs * 1000;
      const reason = await res.clone().json().then((j) => String((j && j.error && (j.error.reason || j.error.message)) || ''), () => '');
      spotifyBackoffInfo = { until: spotifyBackoffUntil, retryAfter: ra > 0 ? ra : null, reason, at: Date.now() };
      console.warn(`[nowplaying] Spotify rate limit (429${reason ? ' ' + reason : ''}): pausing Spotify reads for ${secs}s`);
    } else if (res.ok) spotifyBackoffStep = 0;
    if (res.status === 401) { const l = spotifyLive.get(userId); if (l) l.token = ''; }
    return res;
  } finally { clearTimeout(t); }
}
// One profile's Spotify playback -> a Plex-session-shaped item, or null when nothing is playing.
function spotifyItem(key, st) {
  const it = st && st.item;
  if (!it || st.currently_playing_type !== 'track' || it.type !== 'track') return null;
  const dev = st.device || {}, al = it.album || {};
  const imgs = (al.images || []).slice().sort((a, b) => (b.width || 0) - (a.width || 0));
  const devKey = dev.id || slug(dev.name || 'spotify');
  const yr = parseInt(String(al.release_date || '').slice(0, 4), 10);
  return {
    type: 'track', _spotify: spotifyProfileOf(key), _spotifyAcct: key,
    title: it.name || '', grandparentTitle: (it.artists || []).map((a) => a.name).filter(Boolean).join(', '), parentTitle: al.name || '',
    parentYear: isFinite(yr) ? yr : null, duration: it.duration_ms || 0, viewOffset: st.progress_ms || 0,
    thumb: imgs.length ? imgs[0].url : '',
    Player: { machineIdentifier: SPOTIFY_PREFIX + devKey, title: (dev.name || 'Spotify'), product: 'Spotify', platform: dev.type || '', state: st.is_playing ? 'playing' : 'paused', deviceId: dev.id || '', restricted: !!dev.is_restricted },
    User: { title: (spotifyConn(key) || {}).name || '' },
    Media: [{ container: 'Spotify' }],
  };
}
async function pollSpotifyFor(userId) {
  const l = spotifyLive.get(userId) || {}; spotifyLive.set(userId, l);
  const now = Date.now();
  if (l.busy && now - (l.busyAt || 0) > 30000) l.busy = false; // a stalled request never blocks this account for good
  if (l.busy || now < (l.nextAt || 0) || now < spotifyBackoffUntil) return;
  l.busy = true; l.busyAt = now;
  try {
    const res = await spotifyApi(userId, 'GET', '/me/player', { additional_types: 'track' });
    // The fallback costs a second call, so while it keeps finding nothing it runs at most once a minute.
    const tryFb = () => l.fbHit || now - (l.fbAt || 0) >= SPOTIFY_FALLBACK_MS;
    const fb = async (base) => { l.fbAt = now; const st = await spotifyCurrentFallback(userId, base); l.fbHit = !!st; return st; };
    if (res.status === 204) { l.state = tryFb() ? await fb() : null; l.error = ''; }
    else if (res.ok) { l.state = await res.json(); l.error = ''; l.fbHit = false; if ((!l.state || !l.state.item) && tryFb()) l.state = (await fb(l.state)) || l.state; }
    else if (res.status === 429) { /* backoff set in spotifyApi; keep the last state */ }
    else if (res.status === 403) { l.state = null; l.error = 'Spotify refused (403). Check this account is added under User Management in the Spotify app, and that the app owner has Premium.'; }
    else { l.error = 'Spotify answered ' + res.status; }
    l.at = Date.now();
    spotifyFillName(userId, l).catch(() => {});
    const live = l.state && l.state.is_playing;
    l.nextAt = Date.now() + (live ? SPOTIFY_POLL_MS : SPOTIFY_IDLE_MS);
  } catch (e) {
    if (!l.error) l.error = String(e.message || e);
    l.nextAt = Date.now() + SPOTIFY_IDLE_MS;
  } finally { l.busy = false; }
}
// The account's name comes from /me when it connects; if that failed (e.g. not yet under User Management), try again
// at most hourly so Settings shows a real name instead of "Spotify account".
async function spotifyFillName(key, l) {
  const c = spotifyConn(key); if (!c || c.name || Date.now() - (l.meAt || 0) < 3600000) return;
  l.meAt = Date.now();
  const me = await spotifyApi(key, 'GET', '/me'); if (!me.ok) return;
  const j = await me.json().catch(() => ({}));
  if (j.display_name || j.id) { c.name = String(j.display_name || j.id).slice(0, 80); c.spotifyId = String(j.id || '').slice(0, 80); saveSpotify(); }
}
// Some speakers (Alexa / Echo playing Spotify by voice, some Connect speakers) leave /me/player empty (204, or no item)
// while /me/player/currently-playing still knows the track. Use that, keeping the device from /me/player when there is one.
async function spotifyCurrentFallback(userId, base) {
  try {
    const r = await spotifyApi(userId, 'GET', '/me/player/currently-playing', { additional_types: 'track' });
    if (r.status !== 200) return null;
    const cp = await r.json().catch(() => null);
    if (!cp || !cp.item) return null;
    return Object.assign({}, cp, { device: (base && base.device) || cp.device || { id: '', name: 'Spotify', type: '' } });
  } catch (e) { return null; }
}
// Settings' Test button for one Spotify account: can it read playback? Plain words for the setup guide.
async function spotifyTestOne(key) {
  try {
    const r = await spotifyApi(key, 'GET', '/me/player', { additional_types: 'track' });
    if (r.status === 204) return { ok: true, message: 'Working. Nothing is playing on Spotify right now; start a song and it shows up.' };
    if (r.ok) {
      const st = await r.json().catch(() => ({})), it = st.item || {};
      return { ok: true, message: it.name ? 'Working. Spotify is ' + (st.is_playing ? 'playing' : 'paused on') + ' "' + it.name + '"' + (st.device && st.device.name ? ' on ' + st.device.name : '') + '.' : 'Working.' };
    }
    if (r.status === 403) return { ok: false, message: 'Spotify refused this account. Add its name and Spotify email under User Management in the Spotify app (step 4), and check the app owner still has Premium.' };
    if (r.status === 429) return { ok: false, message: spotifyWaitText() || 'Spotify says to slow down. Try again in a minute.' };
    return { ok: false, message: 'Spotify answered ' + r.status + '.' };
  } catch (e) {
    return { ok: false, message: e.code === 'invalid_grant' ? 'The Spotify sign-in expired or was revoked. Press Connect Spotify again.' : 'Could not reach Spotify: ' + (e.message || e) };
  }
}
function pollSpotify() {
  if (!spotifyReady()) return;
  for (const u of config.users) if (sourceOn(u, 'spotify')) for (const k of spotifyAccounts(u.id)) pollSpotifyFor(k).catch(() => {});
}
function spotifyItemsFor(u) {
  if (!sourceOn(u, 'spotify')) return [];
  const out = [];
  for (const k of spotifyAccounts(u.id)) {
    const l = spotifyLive.get(k); if (!l || !l.state || Date.now() - (l.at || 0) > 120000) continue;
    const it = spotifyItem(k, l.state); if (it) out.push(it);
  }
  return out;
}
const SPOTIFY_CMDS = { play: ['PUT', '/me/player/play'], pause: ['PUT', '/me/player/pause'], skipNext: ['POST', '/me/player/next'], skipPrevious: ['POST', '/me/player/previous'] };
async function sendSpotifyCommand(player, cmd) {
  const c = SPOTIFY_CMDS[cmd]; if (!c) return { ok: false, error: 'Unknown command' };
  if (player.restricted) return { ok: false, error: 'This Spotify device does not accept remote control' };
  try {
    const res = await spotifyApi(player.spotifyUser, c[0], c[1], player.deviceId ? { device_id: player.deviceId } : null);
    if (res.ok) { const l = spotifyLive.get(player.spotifyUser); if (l) l.nextAt = Date.now() + 700; return { ok: true }; } // re-read soon so the screen catches up
    if (res.status === 403) return { ok: false, error: 'Spotify refused: play, pause and skip need Spotify Premium' };
    if (res.status === 404) return { ok: false, error: 'Spotify has no active device' };
    return { ok: false, error: 'Spotify answered ' + res.status };
  } catch (e) { return { ok: false, error: String(e.message || e) }; }
}
// Album art comes from Spotify's image host. /art proxies it like Plex art (same-origin, so the glow sampling works).
function spotifyArtUrl(p) {
  try { const x = new URL(p); return (x.protocol === 'https:' && x.hostname === 'i.scdn.co' && /^\/image\/[A-Za-z0-9]+$/.test(x.pathname) && !x.search) ? x.href : ''; }
  catch (e) { return ''; }
}

// ---- ListenBrainz ------------------------------------------------------------
// A profile can follow a public ListenBrainz username. ListenBrainz is free and open; people feed it from Spotify
// (linked on listenbrainz.org), or from Apple Music, YouTube Music and others through a scrobbler app. We read
// GET /1/user/<name>/playing-now (no key, no sign-in) and feed it into pickSession as one more player, id lb:<name>.
// It only says what is playing: no position (we count from when we first saw the track), no pause, no control.
// Album art: Spotify's public oEmbed when the listen came from Spotify, else the Cover Art Archive (by the listen's
// MusicBrainz release id, or a MusicBrainz search on artist + album).
const LB_API = (process.env.LISTENBRAINZ_API_URL || 'https://api.listenbrainz.org').replace(/\/+$/, '');
const MB_API = (process.env.MUSICBRAINZ_API_URL || 'https://musicbrainz.org/ws/2').replace(/\/+$/, '');
const CAA_URL = (process.env.COVERART_URL || 'https://coverartarchive.org').replace(/\/+$/, '');
const SPOTIFY_OEMBED = process.env.SPOTIFY_OEMBED_URL || 'https://open.spotify.com/oembed';
const APP_UA = 'CoffeePubNowPlaying/' + BUILD_ID + ' ( https://github.com/Coffee-Pub-Studio/coffee-pub-nowplaying )'; // MetaBrainz asks for a contact URL
// Audiobookshelf (books and podcasts): see audiobookshelf.js. Read-only, like ListenBrainz.
// A profile's own Plex sign-in and server (plexauth.js). On a change: read that profile's music and stats again.
const plexAcct = createPlexAuth({ DATA_DIR, APP_UA, cfgUser: (id) => cfgUser(id), getSession, json, readJson, audit, clientIp,
  changed: (id) => { const r = runtime.get(id); if (r) r.accountId = (cfgUser(id) || {}).accountId || null; setTimeout(() => { poll().catch(() => {}); refreshStatsFor(id).catch(() => {}); }, 200); } });
const abs = createAbs({ on: (u) => sourceOn(u, 'audiobookshelf'), DATA_DIR, APP_UA, users: () => config.users, cfgUser: (id) => cfgUser(id), getSession, json, readJson, audit, clientIp });
// Cast devices and Sonos speakers, heard by the Android TV app on each home's network (see speakers.js). Read-only.
const speakers = createSpeakers({ get displays() { return displays; }, deviceToken, sha256, json, readBody, audit, clientIp });
function speakerItemsFor(u) { return sourceOn(u, 'speakers') ? speakers.itemsFor(u) : []; }
const LB_PREFIX = 'lb:';
const LB_POLL_MS = 8000, LB_IDLE_MS = 20000;
const lbLive = new Map(); // userId -> { name, listen, at, nextAt, busy, error, first: { key, at } }
let lbBackoffUntil = 0;
// App sign-in name: lower case letters, digits and . _ - @ (an email works), 1-64 characters. '' = invalid.
function validLogin(n) { n = String(n || '').trim().toLowerCase(); return /^[a-z0-9][a-z0-9._@-]{0,63}$/.test(n) ? n : ''; }
function validLbName(n) { n = String(n || '').trim(); return (n.length <= 64 && !/[\/\\?#%\x00-\x1f]/.test(n)) ? n : ''; }
async function extFetch(url, opts) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
  try { return await fetch(url, Object.assign({ headers: { 'User-Agent': APP_UA, Accept: 'application/json' }, signal: ctl.signal }, opts || {})); }
  finally { clearTimeout(t); }
}
async function lbPlayingNow(name) {
  const res = await extFetch(LB_API + '/1/user/' + encodeURIComponent(name) + '/playing-now');
  // ListenBrainz rate limits per address and says how much is left; stop early rather than hit 429.
  const left = Number(res.headers.get('x-ratelimit-remaining')), resetIn = Number(res.headers.get('x-ratelimit-reset-in'));
  if (res.status === 429 || (isFinite(left) && left <= 1)) lbBackoffUntil = Date.now() + Math.min(120, Math.max(2, isFinite(resetIn) ? resetIn : 10)) * 1000;
  if (res.status === 404) return { exists: false, listen: null };
  if (!res.ok) { const e = new Error('ListenBrainz answered ' + res.status); e.status = res.status; throw e; }
  const j = await res.json().catch(() => ({}));
  const ls = (j && j.payload && j.payload.listens) || [];
  return { exists: true, listen: (ls[0] && ls[0].track_metadata && ls[0].track_metadata.track_name) ? ls[0] : null };
}
async function pollLbFor(u) {
  const name = validLbName(u.listenbrainz); if (!name) return;
  const l = lbLive.get(u.id) || {}; lbLive.set(u.id, l);
  if (l.name !== name) { l.name = name; l.listen = null; l.at = 0; l.nextAt = 0; l.error = ''; l.first = null; }
  const now = Date.now();
  if (l.busy || now < (l.nextAt || 0) || now < lbBackoffUntil) return;
  l.busy = true;
  try {
    const r = await lbPlayingNow(name);
    l.listen = r.listen; l.at = Date.now();
    l.error = r.exists ? '' : 'ListenBrainz has no user called "' + name + '".';
    l.nextAt = Date.now() + (l.listen ? LB_POLL_MS : LB_IDLE_MS);
  } catch (e) {
    if (e.status !== 429) l.error = String(e.message || e);
    l.nextAt = Date.now() + LB_IDLE_MS;
  } finally { l.busy = false; }
}
function pollLb() { for (const u of config.users) if (u.listenbrainz && sourceOn(u, 'listenbrainz')) pollLbFor(u).catch(() => {}); }
const LB_SERVICES = { 'spotify.com': 'Spotify', 'music.apple.com': 'Apple Music', 'music.youtube.com': 'YouTube Music', 'youtube.com': 'YouTube', 'bandcamp.com': 'Bandcamp', 'deezer.com': 'Deezer', 'tidal.com': 'Tidal', 'soundcloud.com': 'SoundCloud', 'archive.org': 'Internet Archive' };
function lbService(ai) {
  const svc = String(ai.music_service || '').toLowerCase().replace(/^www\./, '');
  return String(ai.music_service_name || LB_SERVICES[svc] || ai.media_player || ai.submission_client || '').slice(0, 40);
}
// One profile's ListenBrainz playing-now -> a Plex-session-shaped item (or nothing).
function lbItemsFor(u) {
  if (!u.listenbrainz || !sourceOn(u, 'listenbrainz')) return [];
  const l = lbLive.get(u.id); if (!l || !l.listen || Date.now() - (l.at || 0) > 120000) return [];
  const md = l.listen.track_metadata, ai = md.additional_info || {};
  const key = [md.artist_name, md.track_name, md.release_name].join('|');
  if (!l.first || l.first.key !== key) l.first = { key, at: l.at || Date.now() };
  const dur = Number(ai.duration_ms) > 0 ? Number(ai.duration_ms) : (Number(ai.duration) > 0 ? Number(ai.duration) * 1000 : 0);
  const svc = lbService(ai);
  return [{
    type: 'track', _lb: u.id,
    title: String(md.track_name || ''), grandparentTitle: String(md.artist_name || ''), parentTitle: String(md.release_name || ''),
    duration: dur, viewOffset: dur ? Math.min(dur, Date.now() - l.first.at) : 0,
    thumb: lbArt(md),
    Player: { machineIdentifier: LB_PREFIX + l.name.toLowerCase(), title: 'ListenBrainz', product: 'ListenBrainz', platform: svc, state: 'playing' },
    User: { title: l.name },
    Media: [{ container: svc || 'ListenBrainz' }],
  }];
}
function lbInfo(u) {
  const l = lbLive.get(u.id) || {}, md = l.listen && l.listen.track_metadata;
  return { name: u.listenbrainz || '', error: (u.listenbrainz && l.name === validLbName(u.listenbrainz) && l.error) || '', checkedAt: l.at || 0,
    playing: md ? { title: md.track_name || '', artist: md.artist_name || '', service: lbService(md.additional_info || {}) } : null };
}

// Album art for a ListenBrainz listen, looked up once per album and kept in memory (misses retried after an hour).
const lbArtCache = new Map(), lbArtBusy = new Set();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
function lbArt(md) {
  const k = (String(md.artist_name || '') + '|' + String(md.release_name || md.track_name || '')).toLowerCase();
  const hit = lbArtCache.get(k);
  if (hit && (hit.url || Date.now() - hit.at < 3600000)) return hit.url;
  if (!lbArtBusy.has(k)) {
    lbArtBusy.add(k);
    findLbArt(md).catch(() => '').then((url) => {
      if (lbArtCache.size > 1000) lbArtCache.clear();
      lbArtCache.set(k, { url: url || '', at: Date.now() });
    }).finally(() => lbArtBusy.delete(k));
  }
  return hit ? hit.url : '';
}
async function caaHas(url) {
  try { const r = await extFetch(url, { method: 'HEAD', redirect: 'manual', headers: { 'User-Agent': APP_UA, Accept: 'image/*' } }); return r.status === 200 || (r.status >= 301 && r.status <= 308); }
  catch (e) { return false; }
}
let mbNextAt = 0; // MusicBrainz allows one request a second
async function mbReleaseGroup(artist, album) {
  const q = (s) => '"' + String(s).replace(/["\\]/g, ' ').trim() + '"';
  const wait = mbNextAt - Date.now(); mbNextAt = Math.max(Date.now(), mbNextAt) + 1100;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  const res = await extFetch(MB_API + '/release-group/?fmt=json&limit=3&query=' + encodeURIComponent('releasegroup:' + q(album) + ' AND artist:' + q(artist)));
  if (!res.ok) return '';
  const j = await res.json().catch(() => ({}));
  const g = ((j && j['release-groups']) || []).find((x) => (x.score || 0) >= 90 && UUID_RE.test(x.id || ''));
  return g ? g.id : '';
}
async function findLbArt(md) {
  const ai = md.additional_info || {}, mm = md.mbid_mapping || {};
  const sp = /album\/([A-Za-z0-9]{22})/.exec(String(ai.spotify_album_id || ''));
  if (sp) {
    try {
      const r = await extFetch(SPOTIFY_OEMBED + '?url=' + encodeURIComponent('https://open.spotify.com/album/' + sp[1]));
      const j = r.ok ? await r.json() : {};
      const m = /\/image\/([0-9a-f]{40})$/.exec(String(j.thumbnail_url || ''));
      if (m) return 'https://i.scdn.co/image/' + m[1].replace(/^ab67616d00001e02/, 'ab67616d0000b273'); // 300 px -> 640 px album cover
    } catch (e) { /* try the Cover Art Archive */ }
  }
  const rel = [mm.caa_release_mbid, mm.release_mbid, ai.release_mbid].find((x) => UUID_RE.test(String(x || '')));
  if (rel) { const url = CAA_URL + '/release/' + rel + '/front-500'; if (await caaHas(url)) return url; }
  if (md.release_name && md.artist_name) {
    const rg = await mbReleaseGroup(md.artist_name, md.release_name);
    if (rg) { const url = CAA_URL + '/release-group/' + rg + '/front-500'; if (await caaHas(url)) return url; }
  }
  return '';
}
function caaArtUrl(p) {
  const pre = CAA_URL + '/';
  if (!String(p).startsWith(pre)) return '';
  return /^(release|release-group)\/[0-9a-f-]{36}\/front-(250|500|1200)$/.test(String(p).slice(pre.length)) ? p : '';
}

// ---- Display pairing ---------------------------------------------------------
// Each display makes its own random token and keeps it. Asking for access gives a 4-digit code shown on the
// display; the person approves that code in Settings and the token's hash joins the profile's paired displays.
const pairReqs = new Map(); // code -> { code, user, hash, ip, name, at }; kept in memory for 10 minutes
setInterval(() => { const cut = Date.now() - 10 * 60000; for (const [k, v] of pairReqs) if (v.at < cut) pairReqs.delete(k); }, 30000).unref();
function sha256(s) { return crypto.createHash('sha256').update(String(s)).digest('hex'); }
function deviceToken(req) { const t = String(req.headers['x-device-token'] || ''); return /^[A-Za-z0-9_-]{32,128}$/.test(t) ? t : ''; }
function pairedDevice(cu, req) {
  const t = deviceToken(req); if (!t || !cu || !cu.devices) return null;
  const h = sha256(t); return cu.devices.find((d) => safeEq(d.hash, h)) || null;
}
function deviceName(given, req) {
  const n = String(given || '').replace(/[^\w .,'()&-]/g, '').trim().slice(0, 40);
  if (n) return n;
  const ua = String(req.headers['user-agent'] || '');
  if (/SHIELD/i.test(ua)) return 'NVIDIA Shield';
  if (/AFT|Fire/i.test(ua)) return 'Fire tablet / TV';
  if (/iPad/i.test(ua) || (/Macintosh/.test(ua) && /Mobile/.test(ua))) return 'iPad';
  if (/Android/i.test(ua)) return 'Android device';
  if (/iPhone/i.test(ua)) return 'iPhone';
  return 'Browser';
}

// ---- Lyrics (Settings > Lyrics, admin) ------------------------------------------
// Nothing is bundled: lyrics are fetched while a track plays, from the provider the admin picks (off by default),
// parsed here into timed lines, and cached only on this server (DATA_DIR/lyrics, or memory only). Displays get them
// from /api/lyrics, which needs a sign-in, a paired display or a display set up in Settings > Displays.
const LYRIC_PROVIDERS = ['off', 'plex', 'lrclib', 'plex-lrclib'];
const LYRICS_UA = 'CoffeePubNowPlaying (https://github.com/Coffee-Pub-Studio/coffee-pub-nowplaying)';
const LYRICS_MISS_MS = 7 * 86400000; // a song with no lyrics is looked up again after a week
const LYRICS_ERR_MS = 10 * 60000;    // a failed lookup (timeout, service down) is retried after 10 minutes
const lyricsMem = new Map();         // key -> { status, lines, source, at }
const lyricsBusy = new Set();
function normalizeLyrics(l) {
  l = (l && typeof l === 'object') ? l : {};
  return { provider: LYRIC_PROVIDERS.includes(l.provider) ? l.provider : 'off', keep: l.keep === 'memory' ? 'memory' : 'disk' };
}
function lyricsCfg() { return config.lyrics || normalizeLyrics(null); }
function lyricsKey(t) {
  return sha256([lyricsCfg().provider, t.ratingKey ? (t.px || '') + t.ratingKey : '', t.artist, t.title, t.album, Math.round((t.duration || 0) / 1000)].join('|')).slice(0, 32);
}
function lyricsDir() { return DATA_DIR ? path.join(DATA_DIR, 'lyrics') : ''; }
function lyricsFresh(e) {
  if (!e) return false;
  if (e.status === 'error') return Date.now() - e.at < LYRICS_ERR_MS;
  if (e.status === 'none') return Date.now() - e.at < LYRICS_MISS_MS;
  return true;
}
function lyricsCached(key) {
  let e = lyricsMem.get(key);
  if (!e && lyricsCfg().keep === 'disk' && lyricsDir()) {
    try { e = JSON.parse(fs.readFileSync(path.join(lyricsDir(), key + '.json'), 'utf8')); lyricsMem.set(key, e); } catch (err) { e = null; }
  }
  return lyricsFresh(e) ? e : null;
}
function lyricsStore(key, e) {
  if (lyricsMem.size >= 300) lyricsMem.delete(lyricsMem.keys().next().value);
  lyricsMem.set(key, e);
  if (e.status === 'error' || lyricsCfg().keep !== 'disk' || !lyricsDir()) return;
  try { fs.mkdirSync(lyricsDir(), { recursive: true }); fs.writeFileSync(path.join(lyricsDir(), key + '.json'), JSON.stringify(e)); }
  catch (err) { console.warn('[nowplaying] could not cache lyrics:', err.message || err); }
}
// The track's lyrics status for the now-playing payload ('' when lyrics are off). Starts a lookup when needed.
function lyricsStatus(t) {
  if (lyricsCfg().provider === 'off' || !t || !t.title) return '';
  const key = lyricsKey(t), e = lyricsCached(key);
  if (e) return e.status === 'error' ? 'none' : e.status;
  if (!lyricsBusy.has(key)) {
    lyricsBusy.add(key);
    findLyrics(t).then((r) => lyricsStore(key, Object.assign({ at: Date.now() }, r)))
      .catch((err) => { console.warn('[nowplaying] lyrics lookup failed:', err.message || err); lyricsStore(key, { status: 'error', lines: [], source: '', at: Date.now() }); })
      .finally(() => lyricsBusy.delete(key));
  }
  return 'pending';
}
// LRC text -> [{ t: ms, text }], sorted. Handles several stamps on one line ([00:12.00][01:30.00]), [offset:+/-ms],
// metadata tags, and enhanced-LRC word stamps (<mm:ss.xx>), which are dropped for now (line highlighting only).
function parseLrc(txt) {
  const out = []; let offset = 0;
  const om = /\[offset:\s*([+-]?\d+)\s*\]/i.exec(txt); if (om) offset = parseInt(om[1], 10) || 0;
  for (const raw of String(txt).split(/\r?\n/)) {
    const stamps = []; let rest = raw, m;
    const re = /^\s*\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/;
    while ((m = re.exec(rest))) { stamps.push(parseInt(m[1], 10) * 60000 + Math.round(parseFloat(m[2].replace(':', '.')) * 1000)); rest = rest.slice(m[0].length); }
    if (!stamps.length) continue;
    const text = rest.replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '').replace(/\s+/g, ' ').trim();
    for (const s of stamps) out.push({ t: Math.max(0, s - offset), text });
  }
  out.sort((a, b) => a.t - b.t);
  return out;
}
const fold = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();
// "Song (2011 Remaster)", "Song - Live at X", "Song (feat. Y)" -> "Song".
function cleanTitle(s) {
  return String(s || '')
    .replace(/\s*[([][^)\]]*(remaster|live|mono|stereo|version|edit|mix|deluxe|bonus|explicit|feat|ft\.|with )[^)\]]*[)\]]/gi, '')
    .replace(/\s+-\s+[^-]*(remaster|live|version|edit|mix|mono|stereo)[^-]*$/i, '')
    .replace(/\s+(feat\.?|ft\.?)\s.*$/i, '').trim();
}
async function lyricsHttp(url, headers) {
  const res = await fetch(url, { headers: Object.assign({ 'User-Agent': LYRICS_UA }, headers || {}), signal: AbortSignal.timeout(5000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('lyrics service responded ' + res.status);
  return res.json();
}
function fromLrclib(rec) {
  if (!rec) return null;
  if (rec.instrumental) return { status: 'instrumental', lines: [], source: 'LRCLIB' };
  if (rec.syncedLyrics) { const lines = parseLrc(rec.syncedLyrics); if (lines.some((x) => x.text)) return { status: 'synced', lines, source: 'LRCLIB' }; }
  if (rec.plainLyrics) return { status: 'plain', lines: [], source: 'LRCLIB' }; // not shown (yet), so not kept
  return null;
}
async function lrclibLookup(t) {
  const base = 'https://lrclib.net/api/', dur = Math.round((t.duration || 0) / 1000);
  const q = (o) => Object.keys(o).filter((k) => o[k]).map((k) => k + '=' + encodeURIComponent(o[k])).join('&');
  const exact = await lyricsHttp(base + 'get?' + q({ track_name: t.title, artist_name: t.artist, album_name: t.album, duration: dur || '' }));
  const hit = fromLrclib(exact); if (hit && hit.status !== 'plain') return hit;
  const list = await lyricsHttp(base + 'search?' + q({ track_name: cleanTitle(t.title), artist_name: t.artist })) || [];
  const fa = fold(t.artist), ft = fold(cleanTitle(t.title));
  const ok = (Array.isArray(list) ? list : []).filter((r) => {
    const ra = fold(r.artistName), rt = fold(cleanTitle(r.trackName));
    return (!fa || ra === fa || ra.includes(fa) || fa.includes(ra)) && (rt === ft || rt.includes(ft)) && (!dur || !r.duration || Math.abs(r.duration - dur) <= 3);
  }).sort((a, b) => (!!b.syncedLyrics - !!a.syncedLyrics) || (!!b.hasWordSync - !!a.hasWordSync) || (Math.abs((a.duration || 0) - dur) - Math.abs((b.duration || 0) - dur)));
  for (const r of ok) { const x = fromLrclib(r); if (x && x.status !== 'plain') return x; }
  return hit || (ok[0] && fromLrclib(ok[0])) || null;
}
// Plex Pass lyrics: a lyrics stream (streamType 4) on the track's media part. Unverified shape, so read it defensively:
// raw LRC text, or Plex's JSON (Lyrics -> Line[startOffset] -> Span[text]).
async function plexLyricsLookup(t) {
  if (!t.ratingKey || t.source !== 'plex') return null;
  const ctx = plexCtxByKey(t.px || ''); if (!ctx) return null;
  const data = await (await plexFetch('/library/metadata/' + encodeURIComponent(t.ratingKey), ctx)).json();
  const md = ((data.MediaContainer || {}).Metadata || [])[0] || {};
  const streams = [];
  for (const me of md.Media || []) for (const pa of me.Part || []) for (const s of pa.Stream || []) if (Number(s.streamType) === 4 && s.key) streams.push(s);
  streams.sort((a, b) => (/lrc/i.test(b.format || b.codec || '') - /lrc/i.test(a.format || a.codec || '')));
  for (const s of streams) {
    const res = await plexFetch(s.key, ctx);
    const body = await res.text();
    let lines = [];
    if (/^\s*\{/.test(body)) {
      try {
        const j = JSON.parse(body), mc = j.MediaContainer || j;
        for (const ly of [].concat(mc.Lyrics || [])) for (const ln of [].concat(ly.Line || [])) {
          if (ln.startOffset == null) continue;
          lines.push({ t: Number(ln.startOffset) || 0, text: [].concat(ln.Span || []).map((sp) => sp.text || '').join('').trim() });
        }
      } catch (e) { lines = []; }
    } else lines = parseLrc(body);
    if (lines.some((x) => x.text)) return { status: 'synced', lines: lines.sort((a, b) => a.t - b.t), source: 'Plex' };
  }
  return null;
}
async function findLyrics(t) {
  const p = lyricsCfg().provider;
  let r = null;
  if (p === 'plex' || p === 'plex-lrclib') { try { r = await plexLyricsLookup(t); } catch (e) { if (p === 'plex') throw e; } }
  if (!r && (p === 'lrclib' || p === 'plex-lrclib')) r = await lrclibLookup(t);
  return r || { status: 'none', lines: [], source: '' };
}
function lyricsAllowed(req, cu) { return viewableIds(req).includes(cu.id); }

// ---- Who may see a profile on a display -----------------------------------------
// Profiles are private from each other. The admin sees every profile; a profile signed in sees only itself; a display
// (by its device token) sees the profile Settings > Displays gave it and any profile it is paired with for remote
// control. Anyone else gets { state: 'locked' } and a "not set up" screen.
function viewableIds(req) {
  const s = getSession(req);
  if (s && s.role === 'admin') return config.users.map((x) => x.id);
  const ok = new Set();
  if (s && s.role === 'user') ok.add(s.user);
  const tok = deviceToken(req);
  if (tok) {
    const h = sha256(tok), d = displays.get(h.slice(0, 12));
    if (d && d.assigned) ok.add(d.assigned);
    for (const cu of config.users) if ((cu.devices || []).some((x) => safeEq(x.hash, h))) ok.add(cu.id);
  }
  return config.users.map((x) => x.id).filter((id) => ok.has(id) && runtime.has(id));
}
// The profile a display request shows: the one it asked for if allowed, else the default if allowed, else its first.
function pickViewId(req, reqId) {
  const ids = viewableIds(req);
  if (reqId && ids.includes(reqId)) return reqId;
  if (config.defaultUserId && ids.includes(config.defaultUserId)) return config.defaultUserId;
  return ids[0] || null;
}

// ---- Displays (DATA_DIR/displays.json) -----------------------------------------
// Every display that polls with its device token shows up in Settings > Displays (admin), even if it was never
// paired, so a keyboard-less frame (a Raspberry Pi) can be found there, named and given a profile. An assignment is
// applied by the display once (it carries a revision); a profile picked later on the display's own remote still sticks.
const displays = new Map(); // id -> { id, hash, name, autoName, ip, screen, user, assigned, assignRev, firstSeen, lastSeen }
const identifyUntil = new Map(); // id -> ms; "Identify" in Settings shows the display's name on its screen
let displaysDirty = false, displaysSavedAt = 0;
function displaysPath() { return DATA_DIR ? path.join(DATA_DIR, 'displays.json') : ''; }
function loadDisplays() {
  const p = displaysPath(); if (!p) return;
  try {
    const list = JSON.parse(fs.readFileSync(p, 'utf8'));
    for (const d of (Array.isArray(list) ? list : [])) {
      if (!d || typeof d.hash !== 'string' || !/^[a-f0-9]{64}$/.test(d.hash)) continue;
      const id = d.hash.slice(0, 12);
      displays.set(id, { id, hash: d.hash, name: String(d.name || '').slice(0, 40), autoName: String(d.autoName || 'Browser').slice(0, 40),
        ip: String(d.ip || ''), screen: String(d.screen || ''), user: String(d.user || ''),
        assigned: d.assigned == null ? null : String(d.assigned), assignRev: String(d.assignRev || ''),
        serial: String(d.serial || ''), tz: validTz(d.tz) ? d.tz : '', perf: normPerf(d.perf, d.lite), res: PI_RES.includes(d.res) ? d.res : '', layout: DISP_LAYOUTS.includes(d.layout) ? d.layout : '', lyrOff: clampLyrOff(d.lyrOff), vol: dispVol(d.vol), sched: dispSched(d.sched), tvApps: cleanTvApps(d.tvApps), tvAppsRev: appsRev(d.tvAppsRev), apps: cleanAppIds(d.apps), firstSeen: Number(d.firstSeen) || Date.now(), lastSeen: Number(d.lastSeen) || 0 });
    }
  } catch (e) { /* none yet */ }
}
// Lyrics timing per display, in ms (+ = lyrics later, to match a speaker that plays behind the reported position).
// A display's own schedule (Settings > Displays), or null to follow its profile's. Screen ids are the profile's.
function dispSched(v) {
  if (!v || typeof v !== 'object') return null;
  const o = normSchedule(v, (id) => !!id);
  o.set = screenId(v.set); o.npSet = screenId(v.npSet);
  o.music = screenId(v.music);   // one Now Playing screen, from before Now Playing had sets; npSet wins
  return o;
}
// ---- Apps on a TV (the Android TV app only) ----
// tvApps = what is installed on that TV, [{id, name}], as its page reports it (POST /api/display/apps); null = it never
// did (not the TV app, or one too old to). tvAppsRev = the page's own mark for that list, sent back on each poll so it
// reports again whenever the two differ. apps = the ids picked for the display's Apps row, in order. They belong to the
// TV, not to the profile, so they stay when the display moves to another profile.
const APP_ID = /^[A-Za-z]\w*(\.\w+)+$/, APPS_SHOWN_MAX = 12;
function cleanTvApps(v) {
  if (!Array.isArray(v)) return null;
  const seen = new Set(), out = [];
  for (const a of v.slice(0, 300)) {
    const id = String((a && a.id) || ''); if (id.length > 150 || !APP_ID.test(id) || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, name: String(a.name || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 60) || id });
  }
  return out;
}
function cleanAppIds(v) { return [...new Set((Array.isArray(v) ? v : []).map(String).filter((x) => x.length <= 150 && APP_ID.test(x)))].slice(0, APPS_SHOWN_MAX); }
function appsRev(v) { return String(v || '').replace(/[^\w-]/g, '').slice(0, 24); }
// What each display says it is showing (X-Display-Showing: "<screen id>|<why>"), for Settings > Displays.
const showingNow = new Map();
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
function clampVol(v, def) { const n = Math.round(Number(v)); return v === '' || v == null || !isFinite(n) ? def : Math.max(0, Math.min(100, n)); }
// A display's own volume: null = the profile's Sound volume.
function dispVol(v) { return v === '' || v == null || !isFinite(Number(v)) ? null : clampVol(v, 100); }
function clampLyrOff(v) { const n = Math.round(Number(v) / 50) * 50; return isFinite(n) ? Math.max(-5000, Math.min(5000, n)) : 0; }
function saveDisplays() {
  const p = displaysPath(); displaysDirty = false; displaysSavedAt = Date.now(); if (!p) return;
  try { fs.writeFileSync(p, JSON.stringify([...displays.values()], null, 2)); }
  catch (e) { console.warn('[nowplaying] could not save displays:', e.message || e); }
}
// Important changes save within a few seconds; last-seen times alone at most every 10 minutes.
setInterval(() => { if (displaysDirty || (displays.size && Date.now() - displaysSavedAt > 600000)) saveDisplays(); }, 5000).unref();
function autoDisplayName(req) {
  const ua = String(req.headers['user-agent'] || '');
  if (/NowPlayingTV|; wv\)/.test(ua) && /Android/.test(ua)) return 'TV app';
  if (/Linux/.test(ua) && !/Android/.test(ua)) return 'Linux / Raspberry Pi';
  if (/Windows/.test(ua)) return 'Windows browser';
  if (/Macintosh/.test(ua) && !/Mobile/.test(ua)) return 'Mac browser';
  return deviceName('', req);
}
// A browser tab that opens Now Playing for a moment isn't a display. A new token joins the Displays list right away
// only if it's clearly a screen: the Android TV app, a Pi frame (?pi=serial), a home-screen/full-screen app, or a
// display paired for remote control. Any other browser joins once it has shown the page, visible, for DISPLAY_PROVE_MS
// without a long gap. Until then it's tracked here in memory only.
const DISPLAY_PROVE_MS = 10 * 60000, DISPLAY_GAP_MS = 2 * 60000;
const candidates = new Map(); // id -> { since, last }
setInterval(() => { const cut = Date.now() - DISPLAY_GAP_MS; for (const [k, v] of candidates) if (v.last < cut) candidates.delete(k); }, 60000).unref();
function pairedAnywhere(hash) { return config.users.some((u) => (u.devices || []).some((x) => safeEq(x.hash, hash))); }
function clearlyDisplay(req, hash, serial) {
  const ua = String(req.headers['user-agent'] || '');
  if (serial) return true;
  if (/NowPlayingTV/.test(ua) || (/Android/.test(ua) && /; wv\)/.test(ua))) return true;
  if (/^(standalone|fullscreen|kiosk)$/.test(String(req.headers['x-display-mode'] || ''))) return true;
  return pairedAnywhere(hash);
}
// A display that was only ever a passing tab: nothing set on it, no Pi, not paired, seen for under DISPLAY_PROVE_MS.
// Unset displays also go after 30 days unseen.
function strayDisplay(d, now) {
  if (d.name || d.assigned != null || d.serial || d.perf || d.res || d.layout || d.lyrOff || d.vol != null || (d.apps && d.apps.length) || pairedAnywhere(d.hash)) return false;
  return (d.lastSeen - d.firstSeen) < DISPLAY_PROVE_MS || now - d.lastSeen > 30 * 86400000;
}
function pruneDisplays() {
  const now = Date.now(); let n = 0;
  for (const d of [...displays.values()]) if (strayDisplay(d, now) && now - d.lastSeen > DISPLAY_GAP_MS) { displays.delete(d.id); n++; }
  if (n) { displaysDirty = true; console.log(`[nowplaying] forgot ${n} display(s) that were only passing browser tabs`); }
}
setInterval(pruneDisplays, 3600000).unref();
// Called on each /api/nowplaying poll. Returns what the display needs to know about itself, or null.
function seeDisplay(req, userId) {
  const tok = deviceToken(req); if (!tok) return null;
  const hash = sha256(tok), id = hash.slice(0, 12), now = Date.now(), ip = clientIp(req);
  const screen = String(req.headers['x-display-screen'] || '').replace(/[^\dx]/g, '').slice(0, 11);
  const serial = String(req.headers['x-display-serial'] || '').toLowerCase().replace(/[^0-9a-f]/g, '').slice(0, 20);
  let d = displays.get(id);
  if (!d && !clearlyDisplay(req, hash, serial)) {
    const visible = req.headers['x-display-visible'] !== '0';
    let c = candidates.get(id);
    if (!c || now - c.last > DISPLAY_GAP_MS) { c = { since: now, last: now }; candidates.set(id, c); }
    if (!visible) { c.since = now; c.last = now; return null; } // a background tab doesn't count
    c.last = now;
    if (now - c.since < DISPLAY_PROVE_MS) return null;
    candidates.delete(id);
  }
  if (!d) {
    if (displays.size >= 200) { // forget the longest-unseen display that has no name or profile set
      const old = [...displays.values()].filter((x) => !x.name && x.assigned == null).sort((a, b) => a.lastSeen - b.lastSeen)[0];
      if (!old) return null; displays.delete(old.id);
    }
    d = { id, hash, name: '', autoName: autoDisplayName(req), ip, screen, user: userId || '', assigned: null, assignRev: '', firstSeen: now, lastSeen: now };
    displays.set(id, d); displaysDirty = true;
    audit(`new display ${id} (${d.autoName}) ip=${ip}`);
  }
  if (d.user !== (userId || '') || d.ip !== ip || (screen && d.screen !== screen) || (serial && d.serial !== serial)) { d.user = userId || ''; d.ip = ip; if (screen) d.screen = screen; if (serial) d.serial = serial; displaysDirty = true; }
  d.lastSeen = now;
  // Opening your own profile link while signed in claims a display that has no profile yet (My Displays).
  if (d.assigned == null && userId) {
    const s = getSession(req);
    if (s && s.role === 'user' && s.user === userId) { claimDisplay(d, userId); audit(`display ${id} claimed by ${userId} (own link) ip=${ip}`); }
  }
  const out = { id, name: d.name || d.autoName };
  if (d.assignRev) out.assign = { user: d.assigned || '', rev: d.assignRev };
  out.perf = d.perf || 'full';
  out.layout = d.layout || 'auto';
  out.lyrOff = d.lyrOff || 0;
  out.vol = d.vol == null ? null : d.vol;
  out.sched = d.sched || null;
  if (d.tvApps || autoDisplayName(req) === 'TV app') { out.apps = d.apps || []; out.appsRev = d.tvAppsRev || ''; }
  const shw = String(req.headers['x-display-showing'] || '').slice(0, 120);
  if (shw) showingNow.set(id, shw);
  if ((identifyUntil.get(id) || 0) > now) out.identify = true;
  return out;
}
// Give a display to a profile (My Displays). Its own schedule belonged to the old profile's screens, so it goes, and so
// does any set-up code it was showing.
function claimDisplay(d, uid) {
  if (d.assigned !== uid) d.sched = null;
  d.assigned = uid; d.assignRev = crypto.randomBytes(4).toString('hex'); displaysDirty = true;
  const code = claimByHash.get(d.hash); if (code) { claimCodes.delete(code); claimByHash.delete(d.hash); }
}
// ---- Claim codes: setting up a display without the admin ------------------------
// A screen that has no profile (the "not set up" page) shows a short code. Typing it into Settings > My Displays
// links that screen to your profile. Codes live in memory and lapse 15 minutes after the screen stops asking.
const CLAIM_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', CLAIM_TTL = 15 * 60000;
const claimCodes = new Map(); // code -> { code, hash, autoName, ip, screen, serial, at }
const claimByHash = new Map(); // token hash -> code
const claimFails = new Map(); // session user -> { n, since }
setInterval(() => { const cut = Date.now() - CLAIM_TTL; for (const [k, v] of claimCodes) if (v.at < cut) { claimCodes.delete(k); claimByHash.delete(v.hash); } }, 60000).unref();
function claimCodeFor(req) {
  const tok = deviceToken(req); if (!tok) return '';
  const hash = sha256(tok); let code = claimByHash.get(hash), c = code && claimCodes.get(code);
  if (!c) {
    if (claimCodes.size >= 2000) return '';
    do { code = ''; for (let i = 0; i < 6; i++) code += CLAIM_ABC[crypto.randomInt(CLAIM_ABC.length)]; } while (claimCodes.has(code));
    c = { code, hash, at: 0 }; claimCodes.set(code, c); claimByHash.set(hash, code);
  }
  c.at = Date.now(); c.autoName = autoDisplayName(req); c.ip = clientIp(req);
  c.screen = String(req.headers['x-display-screen'] || '').replace(/[^\dx]/g, '').slice(0, 11);
  c.serial = String(req.headers['x-display-serial'] || '').toLowerCase().replace(/[^0-9a-f]/g, '').slice(0, 20);
  return code;
}
function claimCodeUse(raw, uid) {
  const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const c = claimCodes.get(code);
  if (!c) return null;
  claimCodes.delete(code); claimByHash.delete(c.hash);
  const id = c.hash.slice(0, 12), now = Date.now();
  let d = displays.get(id);
  if (!d) {
    d = { id, hash: c.hash, name: '', autoName: c.autoName || 'Browser', ip: c.ip || '', screen: c.screen || '', user: '', assigned: null, assignRev: '', serial: c.serial || '', perf: null, res: '', layout: '', lyrOff: 0, vol: null, sched: null, firstSeen: now, lastSeen: c.at || now };
    displays.set(id, d);
  }
  claimDisplay(d, uid);
  return d;
}
// Orientation and Performance used to be profile settings; they belong to each display now. Each known display
// takes its profile's values once (only if they differ from the defaults).
function migrateDisplayLook() {
  const f = DATA_DIR ? path.join(DATA_DIR, 'display-look.v1') : '';
  if (!f || fs.existsSync(f)) return;
  let n = 0;
  for (const d of displays.values()) {
    const u = cfgUser(d.assigned || d.user), pd = (u && u.display) || {};
    if (!d.layout && DISP_LAYOUTS.includes(pd.layout) && pd.layout !== 'auto') { d.layout = pd.layout; n++; }
    const pp = normPerf(pd.perf, pd.lite);
    if (!d.perf && pp && pp !== 'full') { d.perf = pp; n++; }
  }
  if (n) { displaysDirty = true; saveDisplays(); console.log(`[nowplaying] ${n} display setting(s) moved from profiles onto displays`); }
  try { fs.writeFileSync(f, new Date().toISOString() + '\n'); } catch (e) { /* runs again next start */ }
}
// ---- Pi agents (DATA_DIR/agents.json) --------------------------------------------
// A small script on a Raspberry Pi frame (kiosk/np-agent.sh) checks in every 15 s with its board serial, a random
// token it made at install, and a short status. It's matched to its display by the serial (the kiosk URL carries
// ?pi={serial}). Settings can queue one command for it: reboot, shutdown, reload (restart the browser) or wifi-setup (forget
// Wi-Fi and open the NowPlaying-Setup hotspot). The first token seen for a serial is kept; Forget clears it.
const AGENT_CMDS = ['reboot', 'shutdown', 'reload', 'wifi-setup'];
// The helper scripts this server hands out. A Pi whose installed set differs downloads them (/kiosk/<file>) and restarts.
const KIOSK_DIR = path.join(__dirname, 'kiosk'), AGENT_FILES = ['np-agent.sh', 'np-ctl.sh', 'np-local.php'];
let AGENT_HASH = '';
try { AGENT_HASH = sha256(AGENT_FILES.map((f) => fs.readFileSync(path.join(KIOSK_DIR, f), 'utf8')).join('\n')).slice(0, 16); } catch (e) { /* no kiosk dir */ }
function validTz(z) { if (typeof z !== 'string' || !/^[A-Za-z][\w+-]*(\/[\w+-]+){0,2}$/.test(z)) return false; try { new Intl.DateTimeFormat('en', { timeZone: z }); return true; } catch (e) { return false; } }
// Time zone a Pi should use: the shown profile's time zone (Settings > General), else the time zone of the profile's
// weather location.
function displayTz(d) { const u = d.user && cfgUser(d.user); if (u && u.tz) return u.tz; const r = d.user && runtime.get(d.user); return (r && r.weather && r.weather.tz) || ''; }
// Time zones used to be set per display. Move each onto its profile (if the profile has none yet) and drop it.
// Profiles became private from each other (a display only shows a profile it was given). So screens already in use
// keep working, each known display that has no profile set yet is given the one it was showing, once. The marker
// file stops it running again, so a display later cleared in Settings stays cleared.
function migrateDisplayAccess() {
  const f = DATA_DIR ? path.join(DATA_DIR, 'display-access.v1') : '';
  if (!f || fs.existsSync(f)) return;
  let n = 0;
  for (const d of displays.values()) if (!d.assigned && d.user && cfgUser(d.user)) { d.assigned = d.user; n++; }
  if (n) { displaysDirty = true; saveDisplays(); console.log(`[nowplaying] privacy: ${n} existing display(s) given the profile they were showing`); }
  try { fs.writeFileSync(f, new Date().toISOString() + '\n'); } catch (e) { /* runs again next start */ }
}
function migrateDisplayTz() {
  let cfg = false;
  for (const d of displays.values()) {
    if (!d.tz) continue;
    const u = d.user && cfgUser(d.user);
    if (u && !u.tz) { u.tz = d.tz; cfg = true; console.log(`[nowplaying] time zone ${d.tz} moved from display ${d.id} to profile ${u.id}`); }
    d.tz = ''; displaysDirty = true;
  }
  if (cfg) saveConfig();
}
const agents = new Map(); // serial -> { serial, hash, status, lastSeen, pending, pendingAt, lastCmd, lastCmdAt }
let agentsDirty = false;
function agentsPath() { return DATA_DIR ? path.join(DATA_DIR, 'agents.json') : ''; }
function loadAgents() {
  const p = agentsPath(); if (!p) return;
  try {
    for (const a of JSON.parse(fs.readFileSync(p, 'utf8')) || []) {
      if (!a || !/^[0-9a-f]{6,20}$/.test(a.serial || '') || !/^[a-f0-9]{64}$/.test(a.hash || '')) continue;
      agents.set(a.serial, { serial: a.serial, hash: a.hash, status: a.status || {}, lastSeen: Number(a.lastSeen) || 0, pending: null, pendingAt: 0, lastCmd: String(a.lastCmd || ''), lastCmdAt: Number(a.lastCmdAt) || 0 });
    }
  } catch (e) { /* none yet */ }
}
setInterval(() => {
  if (!agentsDirty) return; agentsDirty = false; const p = agentsPath(); if (!p) return;
  try { fs.writeFileSync(p, JSON.stringify([...agents.values()].map((a) => ({ serial: a.serial, hash: a.hash, status: a.status, lastSeen: a.lastSeen, lastCmd: a.lastCmd, lastCmdAt: a.lastCmdAt })), null, 2)); }
  catch (e) { console.warn('[nowplaying] could not save agents:', e.message || e); }
}, 5000).unref();
function cleanStatus(st) {
  const o = {}, str = (v, n) => String(v == null ? '' : v).replace(/[^\w .,:/()%+@#-]/g, '').slice(0, n);
  if (!st || typeof st !== 'object') return o;
  for (const k of ['ssid', 'ip', 'mode', 'model', 'os', 'tz', 'agent', 'res']) if (st[k] != null) o[k] = str(st[k], 64);
  if (st.url != null) o.url = String(st.url).replace(/[^\w .,:/?&=%+#{}~-]/g, '').slice(0, 200);
  if (/^[A-Za-z0-9]{6,16}$/.test(st.localCode || '')) o.localCode = st.localCode;
  for (const k of ['uptime', 'temp', 'signal']) { const n = parseFloat(st[k]); if (isFinite(n)) o[k] = Math.round(n * 10) / 10; }
  if (st.throttled != null) o.throttled = str(st.throttled, 12);
  return o;
}

// Every display (admin), or only the ones given to one profile (My Displays: no IP, no other profiles' names).
function displayList(onlyUser) {
  const label = (uid) => { const cu = cfgUser(uid); return cu ? cu.label : ''; };
  const all = onlyUser == null;
  return [...displays.values()].filter((d) => all || d.assigned === onlyUser).sort((a, b) => b.lastSeen - a.lastSeen).map((d) => ({
    id: d.id, name: d.name, autoName: d.autoName, ip: all ? d.ip : '', screen: d.screen, user: all || d.user === onlyUser ? d.user : '', userLabel: all || d.user === onlyUser ? label(d.user) : '',
    assigned: d.assigned, firstSeen: d.firstSeen, lastSeen: d.lastSeen, perf: d.perf || 'full', layout: d.layout || 'auto', res: d.res || '', lyrOff: d.lyrOff || 0, vol: d.vol == null ? null : d.vol, sched: d.sched || null, tvApps: d.tvApps || null, apps: d.apps || [], showing: showingNow.get(d.id) || '', tz: d.tz || '', effTz: displayTz(d), autoTz: ((runtime.get(d.user) || {}).weather || {}).tz || '',
    pi: d.serial && agents.has(d.serial) ? (({ status, lastSeen, pending, lastCmd, lastCmdAt }) => ({ status, lastSeen, pending, lastCmd, lastCmdAt }))(agents.get(d.serial)) : null,
  }));
}

// ---- Resolve account ids for stats -----------------------------------------
async function resolveAccounts() {
  if (!HAS_PLEX) return;
  const need = config.users.filter((u) => u.plexUsername && !plexAcct.conn(u.id) && !(runtime.get(u.id) || {}).accountId);
  if (!need.length) return;
  try {
    const res = await plexFetch('/accounts');
    const data = await res.json();
    const accounts = (data.MediaContainer && (data.MediaContainer.Account || data.MediaContainer.Directory)) || [];
    const names = (a) => [a.name, a.title, a.username, a.friendlyName, a.email].filter(Boolean).map((s) => String(s).toLowerCase().trim());
    for (const u of need) {
      const want = u.plexUsername.toLowerCase().trim();
      const match = accounts.find((a) => names(a).includes(want))
        || accounts.find((a) => names(a).some((n) => n.split('@')[0] === want.split('@')[0]));
      if (!match) console.warn(`[nowplaying] no Plex account matched "${u.plexUsername}". Accounts seen: ` + accounts.map((a) => `${a.id}:${a.name || a.title || ''}`).join(', '));
      if (match) {
        const r = runtime.get(u.id); if (r) r.accountId = match.id;
        u.accountId = match.id;
        console.log(`[nowplaying] resolved "${u.plexUsername}" -> account ${match.id}`);
      }
    }
    saveConfig();
  } catch (e) {
    console.warn('[nowplaying] /accounts lookup failed:', e.message || e);
  }
}

// A profile's own server: its Plex account's id on that server (the owner is usually 1), for history.
async function resolveOwnAccount(ctx) {
  const data = await (await plexFetch('/accounts', ctx)).json();
  const accounts = (data.MediaContainer && (data.MediaContainer.Account || data.MediaContainer.Directory)) || [];
  const hit = accounts.find((a) => [a.name, a.title, a.username].filter(Boolean).some((n) => ctx.names.includes(String(n).toLowerCase().trim())));
  if (hit && hit.id != null) { plexAcct.setAccountId(ctx.pid, hit.id); ctx.accountId = String(hit.id); }
  return ctx.accountId;
}

// ---- Stats from play history -----------------------------------------------
// Plex history rows often lack `duration`; look it up per track (cached) in batches.
const durCache = new Map();
async function fillDurations(keyCounts, ctx) {
  const pre = ctx.key + '|';
  const missing = [...keyCounts.entries()].filter(([k]) => !durCache.has(pre + k)).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  for (let b = 0; b < 8 && b * 100 < missing.length; b++) {
    const batch = missing.slice(b * 100, b * 100 + 100);
    try {
      const res = await plexFetch('/library/metadata/' + batch.join(','), ctx);
      const data = await res.json();
      for (const m of ((data.MediaContainer || {}).Metadata || [])) if (m.duration) durCache.set(pre + String(m.ratingKey), m.duration);
      for (const k of batch) if (!durCache.has(pre + k)) durCache.set(pre + k, 0); // gone from library; don't ask again
    } catch (e) { console.warn('[nowplaying] duration lookup failed:', e.message || e); break; }
  }
}
function topFromMap(map, n) { return Object.values(map).sort((a, b) => b.count - a.count).slice(0, n); }

// A handful of random album covers from the music library (for the "random from library" clock art).
async function randomLibraryThumbs(ctx) {
  try {
    const secRes = await plexFetch('/library/sections', ctx);
    const secs = (((await secRes.json()).MediaContainer || {}).Directory || []).filter((s) => s.type === 'artist');
    const out = [];
    for (const s of secs.slice(0, 3)) {
      const base = `/library/sections/${encodeURIComponent(s.key)}/albums`;
      const head = await (await plexFetch(`${base}?X-Plex-Container-Start=0&X-Plex-Container-Size=0`, ctx)).json();
      const total = (head.MediaContainer || {}).totalSize || 0;
      for (let i = 0; i < 3 && total > 0; i++) {
        const start = Math.floor(Math.random() * Math.max(1, total - 20));
        const page = await (await plexFetch(`${base}?X-Plex-Container-Start=${start}&X-Plex-Container-Size=20`, ctx)).json();
        for (const a of ((page.MediaContainer || {}).Metadata || [])) if (a.thumb) out.push(pxThumb(ctx, a.thumb));
      }
    }
    return out;
  } catch (e) { return []; }
}

// ---- Fact Cards: the same play history counted by week, month and year ------------------------------------
// Days are counted in the profile's own time zone (Person > time zone, else its weather location's), as whole
// local days since 1970 ("day numbers"), so the display can name them without knowing the zone.
function statsTz(u, r) { return (u && u.tz) || (r && r.weather && r.weather.tz) || ''; }
function tzOffsetMin(tz) {
  if (!tz) return -new Date().getTimezoneOffset();
  try {
    const now = new Date(), parts = {};
    for (const x of new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now)) parts[x.type] = +x.value;
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute);
    return Math.round((asUtc - now.getTime()) / 60000);
  } catch (e) { return -new Date().getTimezoneOffset(); }
}
function buildFacts(rows, maps, offMin, complete) {
  const DAY = 86400, off = offMin * 60;
  const dayOf = (t) => Math.floor((t + off) / DAY);
  const nowS = Date.now() / 1000, today = dayOf(nowS);
  const loc = new Date((nowS + off) * 1000), Y = loc.getUTCFullYear(), M = loc.getUTCMonth();
  const yearStart = Date.UTC(Y, 0, 1) / 864e5, lastYearStart = Date.UTC(Y - 1, 0, 1) / 864e5, monthStart = Date.UTC(Y, M, 1) / 864e5;
  const oldest = rows.length ? dayOf(rows[rows.length - 1][0]) : today;
  const covers = (d) => complete || oldest < d;            // does the history read reach back past day d?
  const months = new Array(12).fill(0);
  let yearPlays = 0, lastYear = 0, lastYearToDate = 0, week = 0, prevWeek = 0;
  const weekAlbums = new Map(), monthArtists = new Map(), trackDay = new Map(), days = new Set(), firstDay = new Map();
  const dayOfYear = today - yearStart;
  for (const [t, aKey, alKey, tKey] of rows) {
    const d = dayOf(t);
    days.add(d); firstDay.set(aKey, d);                     // rows run newest first, so the last write is the first play
    if (d >= yearStart) { yearPlays++; months[new Date(d * 864e5).getUTCMonth()]++; }
    else if (d >= lastYearStart) { lastYear++; if (d - lastYearStart <= dayOfYear) lastYearToDate++; }
    if (d > today - 7) { week++; weekAlbums.set(alKey, (weekAlbums.get(alKey) || 0) + 1); const k = tKey + '|' + d; trackDay.set(k, (trackDay.get(k) || 0) + 1); }
    else if (d > today - 14) prevWeek++;
    if (d >= monthStart) monthArtists.set(aKey, (monthArtists.get(aKey) || 0) + 1);
  }
  const best = (m) => { let k = null, n = 0; for (const [kk, v] of m) if (v > n) { k = kk; n = v; } return [k, n]; };
  const f = { tzOffsetMin: offMin, today, year: Y, month: M };
  if (covers(yearStart)) f.thisYear = { plays: yearPlays, months, lastYear: covers(lastYearStart) ? lastYear : null, lastYearToDate: covers(lastYearStart) ? lastYearToDate : null };
  if (covers(today - 13)) f.week = { plays: week, prev: prevWeek };
  const [alk, aln] = best(weekAlbums);
  if (alk != null && aln >= 3) { const a = maps.albums[alk] || {}; f.topAlbumWeek = { album: a.album || '', artist: a.artist || '', thumb: a.thumb || '', count: aln }; }
  const [ark, arn] = best(monthArtists);
  if (ark != null && arn >= 5) { const a = maps.artists[ark] || {}; f.topArtistMonth = { name: a.name || '', thumb: a.thumb || '', count: arn }; }
  const [tdk, tdn] = best(trackDay);
  if (tdk != null && tdn >= 4) { const i = tdk.lastIndexOf('|'), tr = maps.tracks[tdk.slice(0, i)] || {}; f.repeat = { title: tr.title || '', artist: tr.artist || '', thumb: tr.thumb || '', count: tdn, day: +tdk.slice(i + 1) }; }
  let sd = days.has(today) ? today : today - 1, streak = 0;
  while (days.has(sd)) { streak++; sd--; }
  if (streak >= 3) f.streak = { days: streak, since: sd + 1, recent: Array.from({ length: 14 }, (_, i) => days.has(today - 13 + i) ? 1 : 0) };
  if (covers(monthStart - 180)) {
    let n = 0, top = null, topN = 0;
    for (const [k, d] of firstDay) if (d >= monthStart) { n++; const c = monthArtists.get(k) || 0; if (c > topN) { topN = c; top = k; } }
    if (n > 0) f.newArtists = { count: n, top: top != null ? ((maps.artists[top] || {}).name || '') : '' };
  }
  return f;
}

async function refreshStatsFor(userId) {
  const u = cfgUser(userId); const r = runtime.get(userId);
  if (!u || !r) return;
  const ctx = plexCtx(userId);
  if (!ctx) { r.stats = { ready: false, reason: 'no-plex', message: 'Listening stats come from Plex history, and Plex is not set up.', updatedAt: Date.now() }; return; }
  // Stats from a different server than last time (a profile switched to its own Plex, or back) start over.
  if (r.stats && r.stats.ready && (r.stats.px || '') !== ctx.key) r.stats = { ready: false, updatedAt: Date.now() };
  let acct = '';
  if (ctx.own) {
    acct = ctx.accountId;
    if (!acct) { try { acct = await resolveOwnAccount(ctx); } catch (e) { /* below */ } }
    if (!acct) { r.stats = { ready: false, reason: 'no-account', message: 'Your Plex account wasn\u2019t found on your Plex server yet. Play something and it will be.', updatedAt: Date.now() }; return; }
  } else {
    if (!r.accountId) { await resolveAccounts(); }
    acct = r.accountId;
  }
  if (!acct) { if (!r.stats.ready) r.stats = { ready: false, reason: 'no-account', message: 'No Plex account matched "' + (u.plexUsername || '') + '" yet. Check the username, or enter the account ID in /config.', updatedAt: Date.now() }; return; }

  try {
    const artists = {}, tracks = {}, albums = {};
    const heat = new Array(168).fill(0), daily = new Array(30).fill(0), todayIdx = Math.floor(Date.now() / 86400000);
    let totalPlays = 0, sumDur = 0, fetched = 0;
    const keyCounts = new Map();
    const recentAlbums = new Map();   // newest first, one entry per album
    const rows = [];                  // [viewedAt, artistKey, albumKey, trackKey] for the Fact Cards (newest first)
    for (let page = 0; page < HISTORY_MAX_PAGES; page++) {
      const start = page * HISTORY_PAGE;
      const res = await plexFetch(
        `/status/sessions/history/all?accountID=${encodeURIComponent(acct)}` +
        `&sort=viewedAt:desc&X-Plex-Container-Start=${start}&X-Plex-Container-Size=${HISTORY_PAGE}`, ctx
      );
      const data = await res.json();
      const mc = (data && data.MediaContainer) || {};
      const list = (mc.Metadata || []).filter((e) => e.type === 'track');
      if (page === 0) totalPlays = mc.totalSize || list.length;
      for (const e of list) {
        fetched++;
        if (ctx.own) for (const k of ['thumb', 'parentThumb', 'grandparentThumb']) if (e[k]) e[k] = pxThumb(ctx, e[k]);
        if (e.viewedAt) {
          const dt = new Date(e.viewedAt * 1000);
          heat[dt.getUTCDay() * 24 + dt.getUTCHours()]++;           // UTC; the client shifts to local time
          const k = todayIdx - Math.floor(e.viewedAt / 86400);
          if (k >= 0 && k < 30) daily[29 - k]++;
        }
        if (e.duration) sumDur += e.duration;
        else if (e.ratingKey) keyCounts.set(String(e.ratingKey), (keyCounts.get(String(e.ratingKey)) || 0) + 1);
        const artist = e.grandparentTitle || 'Unknown';
        const aKey = e.grandparentRatingKey || artist;
        const ar = artists[aKey] || (artists[aKey] = { name: artist, thumb: '', count: 0 });
        ar.count++;
        if (!ar.thumb && e.grandparentThumb) ar.thumb = e.grandparentThumb;
        const tKey = e.ratingKey || (artist + '|' + (e.title || ''));
        const tr = tracks[tKey] || (tracks[tKey] = { title: e.title || '', artist, thumb: '', count: 0 });
        tr.count++;
        if (!tr.thumb && (e.parentThumb || e.thumb)) tr.thumb = e.parentThumb || e.thumb;
        const album = e.parentTitle || '';
        const alKey = e.parentRatingKey || (artist + '|' + album);
        const al = albums[alKey] || (albums[alKey] = { album, artist, thumb: e.parentThumb || e.grandparentThumb || '', count: 0 });
        al.count++;
        if (recentAlbums.size < 60 && !recentAlbums.has(alKey)) { const th = e.parentThumb || e.thumb || e.grandparentThumb; if (th) recentAlbums.set(alKey, th); }
        if (!al.thumb && (e.parentThumb || e.thumb)) al.thumb = e.parentThumb || e.thumb;
        if (e.viewedAt) rows.push([e.viewedAt, aKey, alKey, tKey]);
      }
      const total = mc.totalSize || list.length;
      if (start + HISTORY_PAGE >= total || list.length === 0) break;
    }
    let knownN = fetched - [...keyCounts.values()].reduce((a, b) => a + b, 0);
    if (keyCounts.size) {
      await fillDurations(keyCounts, ctx);
      for (const [k, n] of keyCounts) { const d = durCache.get(ctx.key + '|' + k); if (d) { sumDur += d * n; knownN += n; } }
    }
    const avgDur = knownN > 0 ? sumDur / knownN : (fetched > 0 ? 230000 : 0);
    const estMs = avgDur * totalPlays;
    const top10 = topFromMap(artists, 10).reduce((a, x) => a + x.count, 0);
    const top10Share = fetched > 0 ? top10 / fetched : 0;
    const hours = estMs > 0 ? Math.round(estMs / 3600000) : null;
    const libraryThumbs = await randomLibraryThumbs(ctx);
    if (plexCtx(userId) !== ctx && (plexCtx(userId) || {}).key !== ctx.key) return; // switched servers while reading
    r.stats = {
      ready: true, timeframe: 'all-time', px: ctx.key,
      topArtists: topFromMap(artists, TOP_N),
      topTracks: topFromMap(tracks, TOP_N),
      topAlbums: topFromMap(albums, TOP_N),
      mosaic: topFromMap(albums, 25).map((a) => a.thumb).filter(Boolean).slice(0, 25),
      mosaicPools: {
        top: topFromMap(albums, 60).map((a) => a.thumb).filter(Boolean),
        recent: [...recentAlbums.values()],
        library: libraryThumbs,
      },
      totals: { plays: totalPlays, hours, artists: Object.keys(artists).length, top10Share },
      activity: { heat, daily, dailyEnd: todayIdx },
      facts: buildFacts(rows, { artists, albums, tracks }, tzOffsetMin(statsTz(u, r)), fetched >= totalPlays),
      updatedAt: Date.now(),
    };
    saveStatsCache();
    console.log(`[nowplaying] stats refreshed for ${userId}: ${totalPlays} plays`);
  } catch (e) {
    console.error(`[nowplaying] stats error for ${userId}:`, e.message || e);
    if (!r.stats.ready) r.stats = { ready: false, reason: 'error', message: String(e.message || e), updatedAt: Date.now() };
  }
}
function refreshAllStats() { for (const u of config.users) refreshStatsFor(u.id).catch(() => {}); }

// ---- Weather (Open-Meteo, no API key) --------------------------------------
const WMO = {
  0: ['Clear', '☀️'], 1: ['Mainly clear', '🌤️'], 2: ['Partly cloudy', '⛅'],
  3: ['Overcast', '☁️'], 45: ['Fog', '🌫️'], 48: ['Rime fog', '🌫️'],
  51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Heavy drizzle', '🌦️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Freezing drizzle', '🌧️'],
  61: ['Light rain', '🌧️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Freezing rain', '🌧️'],
  71: ['Light snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Heavy snow', '🌨️'],
  77: ['Snow grains', '🌨️'], 80: ['Rain showers', '🌦️'], 81: ['Rain showers', '🌦️'],
  82: ['Heavy showers', '⛈️'], 85: ['Snow showers', '🌨️'], 86: ['Snow showers', '🌨️'],
  95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm', '⛈️'], 99: ['Thunderstorm', '⛈️'],
};
function describeCode(c) { return WMO[c] || ['', '🌡️']; }

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
function compass(deg) { return typeof deg === 'number' ? COMPASS[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16] : ''; }
function aqiLabel(v) { return v == null ? '' : v <= 50 ? 'Good' : v <= 100 ? 'Moderate' : v <= 150 ? 'Unhealthy for some' : v <= 200 ? 'Unhealthy' : v <= 300 ? 'Very unhealthy' : 'Hazardous'; }
function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
function rnd(v, dp) { if (num(v) == null) return null; const m = Math.pow(10, dp || 0); return Math.round(v * m) / m; }

async function refreshWeatherFor(userId, force) {
  const u = cfgUser(userId); const r = runtime.get(userId);
  if (!u || !r) return;
  const w = u.weather || {};
  if (!w.enabled || typeof w.lat !== 'number' || typeof w.lon !== 'number') { r.weather = { enabled: false }; return; }
  if (!force && Date.now() - (r.weatherAt || 0) < WEATHER_REFRESH_MS && r.weather && r.weather.enabled) return;
  try {
    const unit = w.unit === 'celsius' ? 'celsius' : 'fahrenheit', us = unit === 'fahrenheit';
    const loc = `latitude=${encodeURIComponent(w.lat)}&longitude=${encodeURIComponent(w.lon)}`;
    const url = `https://api.open-meteo.com/v1/forecast?${loc}` +
      '&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,cloud_cover,visibility' +
      '&hourly=pressure_msl&past_hours=3&forecast_hours=1' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset&forecast_days=6' +
      `&temperature_unit=${unit}&wind_speed_unit=${us ? 'mph' : 'kmh'}&timezone=auto`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('weather ' + res.status);
    const d = await res.json();
    const cur = d.current || {};
    const daily = d.daily || {};
    const day = function (k, i) { return Array.isArray(daily[k]) ? num(daily[k][i]) : null; };
    const [text, icon] = describeCode(cur.weather_code);
    // Barometer: sea-level pressure (inHg in Fahrenheit profiles, hPa otherwise) and its 3-hour trend.
    const hp = (d.hourly && Array.isArray(d.hourly.pressure_msl)) ? d.hourly.pressure_msl.filter(function (v) { return num(v) != null; }) : [];
    const pNow = num(cur.pressure_msl);
    let trend = '';
    if (pNow != null && hp.length >= 2) { const dp = pNow - hp[0]; trend = dp >= 1 ? 'rising' : dp <= -1 ? 'falling' : 'steady'; }
    const forecast = [];
    for (let i = 1; i < 6; i++) {
      if (!Array.isArray(daily.time) || !daily.time[i]) break;
      const fc = describeCode(day('weather_code', i));
      forecast.push({ date: String(daily.time[i]), icon: fc[1], text: fc[0], hi: rnd(day('temperature_2m_max', i)), lo: rnd(day('temperature_2m_min', i)), rain: day('precipitation_probability_max', i) });
    }
    const hhmm = function (k) { const v = Array.isArray(daily[k]) ? daily[k][0] : null; const m = typeof v === 'string' && /T(\d\d:\d\d)/.exec(v); return m ? m[1] : null; };
    const vis = num(cur.visibility);
    // Air quality (US AQI) from Open-Meteo's air-quality service; the rest stands without it.
    let aqi = null;
    try {
      const ar = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${loc}&current=us_aqi&timezone=auto`, { headers: { Accept: 'application/json' } });
      if (ar.ok) { const a = await ar.json(); const v = num(a.current && a.current.us_aqi); if (v != null) aqi = { value: Math.round(v), label: aqiLabel(v) }; }
    } catch (e) { /* no AQI this time */ }
    r.weather = {
      enabled: true,
      label: w.label || '',
      unit: us ? 'F' : 'C',
      temp: Math.round(cur.temperature_2m),
      feels: cur.apparent_temperature != null ? Math.round(cur.apparent_temperature) : null,
      code: cur.weather_code, text, icon,
      hi: daily.temperature_2m_max ? Math.round(daily.temperature_2m_max[0]) : null,
      lo: daily.temperature_2m_min ? Math.round(daily.temperature_2m_min[0]) : null,
      humidity: rnd(cur.relative_humidity_2m),
      wind: { speed: rnd(cur.wind_speed_10m), gust: rnd(cur.wind_gusts_10m), dir: compass(num(cur.wind_direction_10m)), unit: us ? 'mph' : 'km/h' },
      pressure: pNow == null ? null : { value: us ? rnd(pNow * 0.02953, 2) : Math.round(pNow), unit: us ? 'inHg' : 'hPa', trend },
      rain: day('precipitation_probability_max', 0),
      uv: rnd(cur.uv_index, 1), uvMax: rnd(day('uv_index_max', 0), 1),
      sunrise: hhmm('sunrise'), sunset: hhmm('sunset'),
      clouds: rnd(cur.cloud_cover),
      visibility: vis == null ? null : { value: us ? rnd(vis / 1609.344, 1) : rnd(vis / 1000, 1), unit: us ? 'mi' : 'km' },
      aqi,
      forecast,
      tz: typeof d.timezone === 'string' ? d.timezone : '',
      updatedAt: Date.now(),
    };
    r.weatherAt = Date.now();
  } catch (e) {
    // keep any previous reading; only report error if we never had one
    if (!r.weather || !r.weather.enabled || r.weather.temp == null) r.weather = { enabled: true, error: String(e.message || e) };
  }
}
function refreshAllWeather(force) { for (const u of config.users) refreshWeatherFor(u.id, force).catch(() => {}); }

// ---- HTTP helpers ----------------------------------------------------------
async function serveArt(res, u) {
  const p = u.searchParams.get('path') || '';
  if (p.startsWith('spk/')) { // a speaker's picture, sent up by the TV app that hears it
    const a = speakers.cover(p); if (!a) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': a.type, 'Cache-Control': 'public, max-age=86400' });
    return res.end(a.buf);
  }
  if (p.startsWith('abs/')) { // Audiobookshelf cover, read with that profile's own key
    try {
      const up = await abs.cover(p, parseInt(u.searchParams.get('w'), 10)); const ct = (up && up.headers.get('content-type')) || '';
      if (!up || !up.ok || !/^image\//i.test(ct)) { console.warn('[nowplaying] audiobookshelf cover ' + p + ': ' + (up ? up.status + ' ' + ct : 'not connected')); res.writeHead(404); return res.end('not an image'); }
      const buf = Buffer.from(await up.arrayBuffer());
      res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'public, max-age=86400' });
      return res.end(buf);
    } catch (e) { res.writeHead(502); return res.end('art error'); }
  }
  const sp = spotifyArtUrl(p) || caaArtUrl(p);
  if (sp) {
    try {
      const up = await extFetch(sp, { headers: { 'User-Agent': APP_UA, Accept: 'image/*' } }); const ct = up.headers.get('content-type') || '';
      if (!up.ok || !/^image\//i.test(ct)) { res.writeHead(404); return res.end('not an image'); }
      const buf = Buffer.from(await up.arrayBuffer());
      res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'public, max-age=86400' });
      return res.end(buf);
    } catch (e) { res.writeHead(502); return res.end('art error'); }
  }
  let ctx = SHARED_PLEX, pp = p;
  const pm = /^px\/([^/]{1,64})(\/.*)$/.exec(p);   // art from a profile's own Plex server
  if (pm) { ctx = plexCtx(pm[1]); pp = pm[2]; if (!ctx || !ctx.own) { res.writeHead(404); return res.end('not connected'); } }
  if (!/^\/(library|photo)\//.test(pp) || pp.includes('..') || pp.includes('\\')) { res.writeHead(400); return res.end('bad path'); }
  if (!ctx) { res.writeHead(404); return res.end('no plex'); }
  // ?w= asks for a scaled copy (Plex's photo transcoder), so displays don't decode full-size art they show small.
  // Falls back to the original if the transcoder isn't available.
  const w = parseInt(u.searchParams.get('w'), 10);
  try {
    let upstream = null;
    if (w >= 64 && w <= 2000) {
      try {
        const t = await plexFetch(`/photo/:/transcode?width=${w}&height=${w}&minSize=1&upscale=0&url=${encodeURIComponent(pp)}`, ctx);
        if (t.ok && /^image\//i.test(t.headers.get('content-type') || '')) upstream = t;
      } catch (e) { /* use the original */ }
    }
    if (!upstream) upstream = await plexFetch(pp, ctx);
    const ct = upstream.headers.get('content-type') || 'image/jpeg';
    if (!/^image\//i.test(ct)) { res.writeHead(404); return res.end('not an image'); }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'public, max-age=86400' });
    res.end(buf);
  } catch (e) { res.writeHead(502); res.end('art error'); }
}
function json(res, obj, code) {
  res.writeHead(code || 200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function servePage(res, file) {
  try {
    const html = fs.readFileSync(file, 'utf8').replace(/__BUILD__/g, BUILD_ID);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(html);
  } catch (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found'); }
}
// What the display page needs and nothing more: no Plex usernames, account ids or home location.
// Only the profiles this display may show (see viewableIds).
function displayConfig(ids) {
  return {
    users: config.users.filter((u) => ids.includes(u.id)).map((u) => ({ id: u.id, label: u.label, tz: u.tz || '', display: u.display || defaultDisplay(),
      players: (u.players || []).filter((x) => x.follow && x.id !== ANY_PLAYER).map((x) => ({ id: x.id, name: x.label || x.name })) })),
    defaultUserId: ids.includes(config.defaultUserId) ? config.defaultUserId : (ids[0] || null),
    display: config.display,
    locked: !ids.length,
    lyrics: { on: lyricsCfg().provider !== 'off' },
  };
}
function publicConfig(sess) {
  const only = sess && sess.role === 'user' ? sess.user : null;
  return {
    role: sess ? sess.role : null,
    me: sess ? sess.user : null,
    meLogin: sess ? ((sess.role === 'user' && (cfgUser(sess.user) || {}).login) || sess.user) : null,
    users: config.users.filter((u) => !only || u.id === only).map((u) => ({
      id: u.id, login: u.login, hasPassword: !!u.passHash, label: u.label, plexUsername: u.plexUsername, playerName: u.playerName,
      players: (u.players || []).map((p, _i, all) => {
        const rt = runtime.get(u.id) || {}, onId = (rt.player || {}).id || '';
        const showing = p.id === ANY_PLAYER ? !!onId && !all.some((q) => q.id === onId) : onId === p.id;
        return Object.assign({}, p, { active: !!(rt.activePlayers || {})[p.id], showing });
      }),
      hasAccount: !!u.accountId, accountId: u.accountId || '',
      weather: { enabled: !!(u.weather && u.weather.enabled), lat: u.weather && u.weather.lat, lon: u.weather && u.weather.lon, label: (u.weather && u.weather.label) || '', unit: (u.weather && u.weather.unit) || 'fahrenheit' },
      tz: u.tz || '', autoTz: ((runtime.get(u.id) || {}).weather || {}).tz || '',
      display: u.display || defaultDisplay(),
      sourcesOff: u.sourcesOff || [],
      spotify: spotifyInfo(u.id),
      listenbrainz: lbInfo(u),
      audiobookshelf: abs.info(u),
      speakers: speakers.info(u),
      plex: Object.assign(plexAcct.info(u), { shared: HAS_PLEX }),
    })),
    defaultUserId: config.defaultUserId,
    display: config.display,
    lyrics: lyricsCfg(),
    spotify: Object.assign({ ready: spotifyReady(), redirectUri: process.env.SPOTIFY_REDIRECT_URI || '' },
      sess && sess.role === 'admin' ? { clientId: spotifyApp().clientId, hasSecret: !!spotifyApp().clientSecret, fromEnv: spotifyApp().fromEnv } : {}),
    canPersist: !!configPath(),
  };
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let data = '', size = 0;
    req.on('data', (c) => { size += c.length; if (size > (limit || 262144)) { reject(new Error('too large')); req.destroy(); } else data += c; });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function geocode(res, u) {
  const q = (u.searchParams.get('q') || '').trim();
  if (!q) return json(res, { results: [] });
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`;
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    const d = await r.json();
    const results = (d.results || []).map((x) => ({
      name: x.name, admin1: x.admin1 || '', country: x.country_code || x.country || '',
      lat: x.latitude, lon: x.longitude,
      label: [x.name, x.admin1, x.country_code].filter(Boolean).join(', '),
    }));
    json(res, { results });
  } catch (e) { json(res, { results: [], error: String(e.message || e) }); }
}


// ---- Sign-in ---------------------------------------------------------------
// The display (/, /api/nowplaying|stats|weather, /art) is open. Settings and diagnostics need a sign-in:
//   * "admin" signs in with ADMIN_PASSWORD (env) and can edit every profile;
//   * each profile signs in with its id + a password the admin sets, and can edit only its own profile.
// Sessions are signed, HttpOnly cookies. Passwords are stored as scrypt hashes in config.json.
const COOKIE = 'np_session';
const SESSION_MS = 30 * 24 * 3600 * 1000;
const ADMIN_USER = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase() || 'admin';
let ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
let adminGenerated = false;
if (!ADMIN_PASSWORD) { ADMIN_PASSWORD = crypto.randomBytes(9).toString('base64url'); adminGenerated = true; }
let SESSION_KEY = null;
function loadSessionKey() {
  const f = DATA_DIR ? path.join(DATA_DIR, 'session.key') : '';
  try { if (f) { const k = fs.readFileSync(f, 'utf8').trim(); if (k.length >= 32) return (SESSION_KEY = k); } } catch (e) { /* create */ }
  SESSION_KEY = crypto.randomBytes(32).toString('hex');
  try { if (f) fs.writeFileSync(f, SESSION_KEY, { mode: 0o600 }); } catch (e) { /* in-memory only */ }
  return SESSION_KEY;
}
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return 'scrypt$' + salt.toString('hex') + '$' + crypto.scryptSync(String(pw), salt, 32).toString('hex');
}
function verifyPassword(pw, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  try {
    const want = Buffer.from(parts[2], 'hex');
    const got = crypto.scryptSync(String(pw), Buffer.from(parts[1], 'hex'), want.length);
    return crypto.timingSafeEqual(got, want);
  } catch (e) { return false; }
}
function safeEq(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
function sign(s) { return crypto.createHmac('sha256', SESSION_KEY).update(s).digest('base64url'); }
// Tag that changes when a password changes, so old sessions stop working.
function credTag(user) {
  if (user === ADMIN_USER) return sign('admin:' + ADMIN_PASSWORD).slice(0, 8);
  const cu = cfgUser(user);
  return cu && cu.passHash ? sign('u:' + cu.passHash).slice(0, 8) : '';
}
function makeSession(user, role) {
  const body = Buffer.from(JSON.stringify({ u: user, r: role, v: credTag(user), exp: Date.now() + SESSION_MS })).toString('base64url');
  return body + '.' + sign(body);
}
function parseCookies(req) {
  const out = {};
  String(req.headers.cookie || '').split(';').forEach((c) => { const i = c.indexOf('='); if (i > 0) out[c.slice(0, i).trim()] = c.slice(i + 1).trim(); });
  return out;
}
function getSession(req) {
  const tok = parseCookies(req)[COOKIE];
  if (!tok) return null;
  const i = tok.lastIndexOf('.');
  if (i < 1) return null;
  const body = tok.slice(0, i), mac = tok.slice(i + 1);
  if (!safeEq(sign(body), mac)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!s || !(s.exp > Date.now())) return null;
    if (s.r === 'admin') { if (s.u !== ADMIN_USER || s.v !== credTag(ADMIN_USER)) return null; return { user: ADMIN_USER, role: 'admin' }; }
    if (s.r === 'user' && cfgUser(s.u) && s.v && s.v === credTag(s.u)) return { user: s.u, role: 'user' };
  } catch (e) { /* bad token */ }
  return null;
}
function isHttps(req) { return !!req.socket.encrypted || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'; }
function setSessionCookie(req, res, token, maxAgeSec) {
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${isHttps(req) ? '; Secure' : ''}`);
}
function clientIp(req) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  return xf.length ? xf[xf.length - 1] : (req.socket.remoteAddress || '?'); // last hop = the one our proxy added
}
function audit(msg) { console.log(`[nowplaying] ${new Date().toISOString()} ${msg}`); }
// Brute-force guard: 6 bad attempts from one address locks it out for 15 minutes.
const loginFails = new Map();
function lockedOut(ip) { const f = loginFails.get(ip); return !!(f && f.until > Date.now()); }
function noteFail(ip) {
  const f = loginFails.get(ip) || { n: 0, until: 0 };
  if (f.until && f.until <= Date.now()) { f.n = 0; f.until = 0; }
  f.n++; if (f.n >= 6) { f.until = Date.now() + 15 * 60000; f.n = 0; }
  loginFails.set(ip, f);
}
setInterval(() => { const now = Date.now(); for (const [k, f] of loginFails) if (f.until && f.until < now) loginFails.delete(k); if (loginFails.size > 5000) loginFails.clear(); }, 600000).unref();
// State-changing requests must be JSON from our own origin (blocks cross-site form posts).
function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true;
  try { return new URL(o).host === String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim(); } catch (e) { return false; }
}
// A request body as bytes (theme pack uploads).
function readRaw(req, limit) {
  return new Promise((resolve, reject) => {
    const parts = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else parts.push(c); });
    req.on('end', () => resolve(Buffer.concat(parts)));
    req.on('error', reject);
  });
}
// A theme pack for Settings > Themes, with the profiles that use something from it.
// Profiles whose display settings pick a theme item (Now Playing and Idle Mode, incl. Now Playing's own clock copy).
function themeUsers(kind, id) {
  const keys = { face: ['clockFace'], frame: ['npArtFrame', 'npPhotoFrame', 'amPhotoFrame'], background: ['npBackground', 'ambientBackground'], panel: ['panelStyle', 'clockFill', 'npInfoPanel', 'npLyrPanel', 'wxBg', 'factBg', 'newsBg', 'sportsBg', 'stocksBg', 'appsBg'] }[kind] || [];
  return config.users.filter((u) => { const d = u.display || {};
    const it = (d.themeItems || {})[kind] === id;
    const looks = [d, d.npW].concat((d.screens || []).map((sc) => sc.look)).filter(Boolean);
    return keys.some((k) => looks.some((o) => o[k] === id || (it && o[k] === 'theme'))); }).map((u) => u.label);
}
function builtinView() {
  const off = readPackState().builtinOff;
  return BUILTIN_THEMES.map((x) => { const k = themeKey(x), locked = THEME_LOCKED.includes(k), on = locked || !off.includes(k);
    return { kind: x.kind, id: x.id, label: x.label, group: x.group || '', bundle: x.bundle || '', chimes: !!x.chimes, on, locked, usedBy: on ? [] : themeUsers(x.kind, x.id) }; });
}
function packView(pk) {
  const pre = '"' + pk.id + '/';
  return { id: pk.id, name: pk.name, author: pk.author, version: pk.version, license: pk.license, description: pk.description, artStyle: pk.artStyle,
    enabled: pk.enabled, error: pk.error, items: pk.items.map((it) => ({ kind: it.kind, id: it.id, label: it.label, chimes: !!it.chimes })),
    usedBy: config.users.filter((u) => JSON.stringify(u.display || {}).includes(pre)).map((u) => u.label) };
}
async function readJson(req, res) {
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) { json(res, { ok: false, error: 'JSON required' }, 415); return null; }
  if (!sameOrigin(req)) { json(res, { ok: false, error: 'bad origin' }, 403); return null; }
  try { return JSON.parse((await readBody(req, 262144)) || '{}'); }
  catch (e) { json(res, { ok: false, error: 'bad request' }, 400); return null; }
}
function redirect(res, to) { res.writeHead(302, { Location: to, 'Cache-Control': 'no-store' }); res.end(); }
function safeNext(n) { return (typeof n === 'string' && /^\/[^\/\\]/.test(n)) ? n : '/config'; }

// Merge an edited config in, honouring what this session may change.
function applyConfigEdit(sess, incoming) {
  const byId = new Map(config.users.map((u) => [u.id, u]));
  if (sess.role === 'admin') {
    const users = Array.isArray(incoming.users) ? incoming.users : [];
    for (const u of users) if (u && u.id && byId.has(u.id)) { u.passHash = byId.get(u.id).passHash; u.devices = byId.get(u.id).devices; u.players = mergePlayers(byId.get(u.id).players, u.players); u.sourcesOff = byId.get(u.id).sourcesOff; } // never accept hashes or paired displays from the client; source switches save on their own (/api/sources)
    for (const u of users) if (u && !u.id) { u.passHash = ''; u.devices = []; u.players = []; }
    const seen = new Set([ADMIN_USER]);
    for (const u of users) {
      if (!u || u.login == null || u.login === '') continue;
      const l = validLogin(u.login);
      if (!l) throw new Error('Sign-in name "' + String(u.login).slice(0, 40) + '" can only use letters, digits and . _ - @');
      if (seen.has(l)) throw new Error('Sign-in name "' + l + '" is already used' + (l === ADMIN_USER ? ' by the admin' : ' by another profile') + '.');
      seen.add(l);
    }
    return normalizeConfig(incoming);
  }
  // A person: only their own label, player filter, weather and display.
  const mine = byId.get(sess.user), inc = (Array.isArray(incoming.users) ? incoming.users : []).find((u) => u && u.id === sess.user);
  if (!mine || !inc) throw new Error('nothing to save');
  const next = JSON.parse(JSON.stringify(config));
  const nu = next.users.find((u) => u.id === sess.user);
  nu.label = inc.label; nu.listenbrainz = inc.listenbrainz; nu.playerName = inc.playerName; nu.weather = inc.weather; nu.tz = inc.tz; nu.display = inc.display; nu.players = mergePlayers(nu.players, inc.players);
  return normalizeConfig(next);
}

// ---- Calendar (Idle Mode Events widget): Google Calendar / iCal, see calendar.js ----
function profileTz(id) {
  const cu = cfgUser(id); if (cu && cu.tz) return cu.tz;
  const r = runtime.get(id); const w = r && r.weather && r.weather.tz;
  return w || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}
const calendar = createCalendar({
  DATA_DIR, cfgUser, users: () => config.users, defaultUserId: () => config.defaultUserId, getSession, pairedDevice, deviceToken, sha256, displays,
  json, readJson, redirect, isHttps, audit, clientIp, profileTz,
});
setInterval(calendar.tick, 30000).unref();
// ---- Photos (Photos background, Photo widget): Plex photo libraries + uploads, see photos.js ----
const photos = createPhotos({ DATA_DIR, cfgUser, getSession, pickViewId, json, readJson, sameOrigin, plexFetch: (p2, uid) => plexFetch(p2, plexCtx(uid)), hasPlex: (uid) => !!plexCtx(uid), plexKey: (uid) => (plexCtx(uid) || {}).key || '', users: () => config.users, googleReady: () => calendar.googleReady() });
calendar.setPhotoHook((id, token, expiresIn) => photos.startPick(id, token, expiresIn));
// ---- News, Sports and Stocks widgets: RSS feeds, ESPN scoreboards, Finnhub quotes, see feeds.js ----
const feeds = createFeeds({ DATA_DIR, cfgUser, getSession, pickViewId, json, readJson, audit, profileTz });

const server = http.createServer(async (req, res) => {
  let u;
  try { u = new URL(req.url, 'http://localhost'); } catch { res.writeHead(400); return res.end('bad request'); }
  const p = u.pathname;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'same-origin');
  if ((p.startsWith('/api/calendar') || p.startsWith('/calendar/')) && await calendar.handle(req, res, u, p)) return;
  if ((p.startsWith('/api/photos') || p === '/api/photo' || p.startsWith('/api/art/')) && await photos.handle(req, res, u, p)) return;
  if ((p === '/api/news' || p === '/api/sports' || p === '/api/stocks' || p.startsWith('/api/feeds/')) && await feeds.handle(req, res, u, p)) return;
  if (p.startsWith('/api/abs/') && await abs.handle(req, res, u, p)) return;
  if (p.startsWith('/api/speakers/') && await speakers.handle(req, res, u, p)) return;
  if (p.startsWith('/api/plex/') && await plexAcct.handle(req, res, u, p)) return;

  // ---- sign-in endpoints
  if (p === '/login') {
    if (getSession(req)) return redirect(res, safeNext(u.searchParams.get('next')));
    return servePage(res, path.join(PUBLIC_DIR, 'login.html'));
  }
  if (p === '/api/login' && req.method === 'POST') {
    const ip = clientIp(req);
    if (lockedOut(ip)) { audit(`login blocked (locked out) ip=${ip}`); return json(res, { ok: false, error: 'Too many attempts. Try again in 15 minutes.' }, 429); }
    const b = await readJson(req, res); if (!b) return;
    const name = String(b.username || '').trim().toLowerCase(), pw = String(b.password || '');
    let role = null, who = null;
    if (name === ADMIN_USER) { if (safeEq(pw, ADMIN_PASSWORD)) { role = 'admin'; who = ADMIN_USER; } }
    else { const cu = config.users.find((x) => x.login === name); if (cu && cu.passHash && verifyPassword(pw, cu.passHash)) { role = 'user'; who = cu.id; } }
    if (!role) {
      noteFail(ip); audit(`login FAILED user="${name.slice(0, 40)}" ip=${ip}`);
      await new Promise((ok) => setTimeout(ok, 700));
      return json(res, { ok: false, error: 'Wrong username or password.' }, 401);
    }
    loginFails.delete(ip);
    setSessionCookie(req, res, makeSession(who, role), SESSION_MS / 1000);
    audit(`login ok user=${who} role=${role} ip=${ip}`);
    return json(res, { ok: true, role, user: who, next: safeNext(b.next) });
  }
  if (p === '/api/logout' && req.method === 'POST') {
    const s = getSession(req); if (s) audit(`logout user=${s.user} ip=${clientIp(req)}`);
    setSessionCookie(req, res, '', 0);
    return json(res, { ok: true });
  }
  if (p === '/api/me') {
    const s = getSession(req); if (!s) return json(res, { ok: false }, 401);
    const cu = s.role === 'user' ? cfgUser(s.user) : null;
    return json(res, { ok: true, user: s.user, login: cu ? cu.login : s.user, role: s.role, label: cu ? cu.label : 'Admin' });
  }
  if (p === '/api/password' && req.method === 'POST') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const b = await readJson(req, res); if (!b) return;
    const target = s.role === 'admin' ? String(b.username || '') : s.user;
    const cu = cfgUser(target);
    if (!cu) return json(res, { ok: false, error: target.toLowerCase() === ADMIN_USER ? 'The admin password is set with the ADMIN_PASSWORD environment variable.' : 'Unknown person (save the profile first).' }, 400);
    const np = String(b.password || '');
    if (np.length < 8) return json(res, { ok: false, error: 'Use at least 8 characters.' }, 400);
    if (s.role !== 'admin' && !verifyPassword(String(b.current || ''), cu.passHash)) { audit(`password change refused user=${s.user} ip=${clientIp(req)}`); return json(res, { ok: false, error: 'Current password is wrong.' }, 403); }
    cu.passHash = hashPassword(np); saveConfig();
    audit(`password set for ${cu.id} by ${s.user} ip=${clientIp(req)}`);
    if (s.role === 'user') setSessionCookie(req, res, makeSession(cu.id, 'user'), SESSION_MS / 1000); // keep this browser signed in
    return json(res, { ok: true });
  }
  if (p === '/api/admin/config') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    if (req.method === 'POST') {
      const incoming = await readJson(req, res); if (!incoming) return;
      try {
        config = applyConfigEdit(s, incoming);
        if (Object.keys(spotifyStore.users).some((k) => !cfgUser(spotifyProfileOf(k)))) { for (const k of Object.keys(spotifyStore.users)) if (!cfgUser(spotifyProfileOf(k))) { delete spotifyStore.users[k]; spotifyLive.delete(k); } saveSpotify(); }
        CONFIG_REV = Date.now().toString(36);
        rebuildRuntime();
        saveConfig();
        audit(`settings saved by ${s.user} ip=${clientIp(req)}`);
        resolveAccounts().then(refreshAllStats).catch(() => {});
        refreshAllWeather(true);
        return json(res, { ok: true, config: publicConfig(s) });
      } catch (e) { return json(res, { ok: false, error: String(e.message || e) }, 400); }
    }
    return json(res, publicConfig(s));
  }

  // Hide or show one theme for a profile (the eye on Settings > Theme). Saved on its own, without a new CONFIG_REV: nothing
  // on screen changes, so open displays don't reload. The remote asks for the list again when it opens.
  if (p === '/api/themes/hide' && req.method === 'POST') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const b = await readJson(req, res); if (!b) return;
    const cu = cfgUser(s.role === 'admin' ? String(b.user || '') : s.user);
    if (!cu) return json(res, { ok: false, error: 'Unknown profile (save it first).' }, 400);
    const id = String(b.theme || ''), d = cu.display || (cu.display = defaultDisplay());
    if (!themeSets().some((t) => t.id === id) && !(d.myThemes || []).some((m) => m.id === id)) return json(res, { ok: false, error: 'That theme is gone. Reload the page.' }, 404);
    d.hiddenThemes = normHiddenThemes((d.hiddenThemes || []).filter((x) => x !== id).concat(b.hidden ? id : []), d.myThemes || []);
    saveConfig();
    return json(res, { ok: true, hiddenThemes: d.hiddenThemes });
  }

  // ---- Spotify: app keys (admin), connect / disconnect a profile's Spotify account
  if (p === '/api/spotify/app' && req.method === 'POST') {
    const s = getSession(req); if (!s || s.role !== 'admin') return json(res, { ok: false, error: 'Admin sign-in required' }, 401);
    const b = await readJson(req, res); if (!b) return;
    if (spotifyApp().fromEnv) return json(res, { ok: false, error: 'The Spotify keys are set with SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET on the server.' }, 400);
    const id = String(b.clientId || '').trim(), sec = String(b.clientSecret || '').trim();
    if (id && !/^[A-Za-z0-9]{16,64}$/.test(id)) return json(res, { ok: false, error: 'That does not look like a Spotify Client ID.' }, 400);
    if (sec && !/^[A-Za-z0-9]{16,64}$/.test(sec)) return json(res, { ok: false, error: 'That does not look like a Spotify Client secret.' }, 400);
    const changed = id !== spotifyStore.clientId;
    spotifyStore.clientId = id;
    if (sec) spotifyStore.clientSecret = sec;
    if (!id) spotifyStore.clientSecret = '';
    if (changed) { for (const k of Object.keys(spotifyStore.users)) spotifyStore.users[k].refreshToken = ''; spotifyLive.clear(); } // tokens belong to the old app
    saveSpotify(); audit(`spotify app keys ${id ? 'saved' : 'cleared'} by ${s.user} ip=${clientIp(req)}`);
    return json(res, { ok: true, config: publicConfig(s) });
  }
  if (p === '/spotify/connect') {
    const s = getSession(req); if (!s) return redirect(res, '/login?next=/config');
    const cu = cfgUser(String(u.searchParams.get('user') || ''));
    if (!cu || (s.role !== 'admin' && s.user !== cu.id)) { res.writeHead(403); return res.end('not allowed'); }
    if (!spotifyReady()) return redirect(res, '/config?spotify=nokeys#src-spotify');
    const state = crypto.randomBytes(18).toString('base64url'), redir = spotifyRedirect(req);
    for (const [k, v] of spotifyAuthReqs) if (Date.now() - v.at > 600000) spotifyAuthReqs.delete(k);
    // ?add=1 connects one more account to this profile (family plan); ?account=<key> reconnects that one; else the first.
    const acct = String(u.searchParams.get('account') || ''), add = u.searchParams.get('add') === '1';
    const key = acct && spotifyProfileOf(acct) === cu.id && spotifyConn(acct) ? acct : add ? cu.id + '~' + crypto.randomBytes(4).toString('hex') : cu.id;
    spotifyAuthReqs.set(state, { user: cu.id, key, by: s.user, at: Date.now(), redirect: redir });
    const q = new URLSearchParams({ response_type: 'code', client_id: spotifyApp().clientId, scope: SPOTIFY_SCOPES, redirect_uri: redir, state, show_dialog: 'true' });
    return redirect(res, SPOTIFY_ACCOUNTS + '/authorize?' + q.toString());
  }
  if (p === '/spotify/callback') {
    const s = getSession(req), st = String(u.searchParams.get('state') || ''), ar = spotifyAuthReqs.get(st);
    spotifyAuthReqs.delete(st);
    if (!s || !ar || ar.by !== s.user || Date.now() - ar.at > 600000) return redirect(res, '/config?spotify=expired#src-spotify');
    if (u.searchParams.get('error') || !u.searchParams.get('code')) return redirect(res, '/config?spotify=denied#src-spotify');
    try {
      const d = await spotifyTokenCall({ grant_type: 'authorization_code', code: String(u.searchParams.get('code')), redirect_uri: ar.redirect });
      if (!d.refresh_token) throw new Error('Spotify sent no refresh token');
      const key = ar.key || ar.user;
      spotifyStore.users[key] = Object.assign({ refreshToken: d.refresh_token, name: '', connectedAt: Date.now() }, key !== ar.user ? { profile: ar.user } : {});
      spotifyLive.set(key, { token: d.access_token, tokenExp: Date.now() + (Number(d.expires_in) || 3600) * 1000 });
      try {
        const me = await spotifyApi(key, 'GET', '/me');
        if (me.ok) {
          const j = await me.json(), c = spotifyStore.users[key];
          c.name = String(j.display_name || j.id || '').slice(0, 80); c.spotifyId = String(j.id || '').slice(0, 80);
          // The same Spotify account connected twice to one profile: keep only the new connection.
          if (c.spotifyId) for (const k of spotifyKeys(ar.user)) if (k !== key && spotifyStore.users[k].spotifyId === c.spotifyId) { delete spotifyStore.users[k]; spotifyLive.delete(k); }
        }
      } catch (e) { /* name is optional */ }
      saveSpotify(); audit(`spotify connected for ${ar.user} (${key}) by ${s.user} ip=${clientIp(req)}`);
      return redirect(res, '/config?spotify=ok#src-spotify');
    } catch (e) {
      console.warn('[nowplaying] spotify connect failed:', e.message || e);
      return redirect(res, '/config?spotify=failed#src-spotify');
    }
  }
  if (p === '/api/spotify/disconnect' && req.method === 'POST') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const b = await readJson(req, res); if (!b) return;
    const cu = cfgUser(String(b.user || ''));
    if (!cu || (s.role !== 'admin' && s.user !== cu.id)) return json(res, { ok: false, error: 'Not allowed' }, 403);
    // account: <key> removes that one account; without it, every Spotify account of this profile.
    const acct = String(b.account || '');
    if (acct && spotifyProfileOf(acct) !== cu.id) return json(res, { ok: false, error: 'Not allowed' }, 403);
    for (const k of acct ? [acct] : spotifyKeys(cu.id)) { delete spotifyStore.users[k]; spotifyLive.delete(k); }
    saveSpotify();
    audit(`spotify disconnected for ${cu.id} by ${s.user} ip=${clientIp(req)}`);
    return json(res, { ok: true, config: publicConfig(s) });
  }

  // Settings' "Test" buttons. No user: are the app keys right (a client-credentials token)? With a user: can this
  // person's connected account read playback? Answers in plain words for the setup guide.
  // Admin diagnostic: what Spotify reports for one profile right now (no tokens), for players that don't show up.
  if (p === '/api/spotify/debug') {
    const s = getSession(req); if (!s || s.role !== 'admin') return json(res, { error: 'Admin sign-in required' }, 401);
    const cu = cfgUser(String(u.searchParams.get('user') || '')); if (!cu) return json(res, { error: 'Unknown profile' }, 404);
    const keys = spotifyAccounts(cu.id); if (!keys.length) return json(res, { error: 'This profile has no Spotify connected' });
    const sum = (st) => st ? { is_playing: st.is_playing, currently_playing_type: st.currently_playing_type, private_session: st.device ? st.device.is_private_session : undefined,
      device: st.device ? { id: st.device.id ? 'set' : null, name: st.device.name, type: st.device.type, is_active: st.device.is_active, is_restricted: st.device.is_restricted } : null,
      track: st.item ? { name: st.item.name, type: st.item.type, artists: (st.item.artists || []).map((a) => a.name) } : null, progress_ms: st.progress_ms } : null;
    const call = async (key, path) => { try { const r = await spotifyApi(key, 'GET', path, { additional_types: 'track' }); return { status: r.status, body: r.status === 200 ? await r.json().catch(() => null) : null }; } catch (e) { return { error: String(e.message || e) }; } };
    const accounts = [];
    for (const k of keys) {
      const pl = await call(k, '/me/player'), cp = await call(k, '/me/player/currently-playing'), dv = await call(k, '/me/player/devices');
      const l = spotifyLive.get(k) || {};
      accounts.push({
        spotifyAccount: spotifyConn(k).name || '',
        player: { status: pl.status, error: pl.error, state: sum(pl.body) },
        currentlyPlaying: { status: cp.status, error: cp.error, state: sum(cp.body) },
        devices: { status: dv.status, list: ((dv.body || {}).devices || []).map((d) => ({ name: d.name, type: d.type, is_active: d.is_active, is_restricted: d.is_restricted, is_private_session: d.is_private_session })) },
        lastPoll: l.at ? new Date(l.at).toISOString() : null, error: l.error || '',
      });
    }
    const shown = spotifyItemsFor(cu);
    return json(res, {
      profile: cu.id, accounts,
      rateLimit: spotifyBackoffInfo ? Object.assign({}, spotifyBackoffInfo, { until: new Date(spotifyBackoffInfo.until).toISOString(), at: new Date(spotifyBackoffInfo.at).toISOString(), active: Date.now() < spotifyBackoffInfo.until }) : null,
      server: { showing: shown.map((x) => ({ title: x.title, player: x.Player.title, id: x.Player.machineIdentifier, account: (spotifyConn(x._spotifyAcct) || {}).name || '',
        playerRow: (cu.players || []).find((p) => p.id === x.Player.machineIdentifier) || 'not in list yet' })) },
    });
  }
  if (p === '/api/spotify/test' && req.method === 'POST') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const b = await readJson(req, res); if (!b) return;
    if (!spotifyReady()) return json(res, { ok: false, message: 'No Spotify keys saved yet. Do step 3 first.' });
    if (!b.user) {
      if (s.role !== 'admin') return json(res, { ok: false, error: 'Admin sign-in required' }, 401);
      try { await spotifyTokenCall({ grant_type: 'client_credentials' }); return json(res, { ok: true, message: 'Spotify accepted the Client ID and secret.' }); }
      catch (e) {
        const msg = e.code === 'invalid_client' ? 'Spotify does not recognise this Client ID and secret. Copy both again from the app\'s Settings page (View client secret), and paste them in step 3.'
          : 'Could not check the keys: ' + (e.message || e);
        return json(res, { ok: false, message: msg });
      }
    }
    const cu = cfgUser(String(b.user || ''));
    if (!cu || (s.role !== 'admin' && s.user !== cu.id)) return json(res, { ok: false, error: 'Not allowed' }, 403);
    const keys = b.account ? [String(b.account)].filter((k) => spotifyProfileOf(k) === cu.id && (spotifyConn(k) || {}).refreshToken) : spotifyAccounts(cu.id);
    if (!keys.length) return json(res, { ok: false, message: 'Not connected yet. Press Connect Spotify and sign in as ' + (cu.label || cu.id) + '.' });
    if (keys.length > 1) { // one line per account
      const parts = []; let ok = true;
      for (const k of keys) { const r = await spotifyTestOne(k); ok = ok && r.ok; parts.push((spotifyConn(k).name || 'Spotify') + ': ' + r.message); }
      return json(res, { ok, message: parts.join(' ') });
    }
    return json(res, await spotifyTestOne(keys[0]));
  }

  // ---- ListenBrainz: check a username before saving it (Settings > Players)
  if (p === '/api/listenbrainz/check' && req.method === 'POST') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const b = await readJson(req, res); if (!b) return;
    const name = validLbName(b.name);
    if (!name) return json(res, { ok: false, message: 'Type a ListenBrainz username.' });
    if (Date.now() < lbBackoffUntil) return json(res, { ok: false, message: 'ListenBrainz asked us to slow down. Try again in a few seconds.' });
    try {
      const r = await lbPlayingNow(name);
      if (!r.exists) return json(res, { ok: false, message: 'ListenBrainz has no user called "' + name + '". Use the name in your profile link, listenbrainz.org/user/<name>.' });
      const md = r.listen && r.listen.track_metadata;
      const svc = md ? lbService(md.additional_info || {}) : '';
      return json(res, { ok: true, message: md ? 'Found it. Playing now: "' + md.track_name + '" by ' + md.artist_name + (svc ? ' (' + svc + ')' : '') + '.' : 'Found it. Nothing is playing right now; once something plays it shows up here within a few seconds of ListenBrainz hearing about it.' });
    } catch (e) { return json(res, { ok: false, message: 'Could not reach ListenBrainz: ' + (e.message || e) }); }
  }

  if (p === '/api/control' && req.method === 'POST') {
    const b = await readJson(req, res); if (!b) return;
    const id = pickViewId(req, String(b.user || '')), cu = id && cfgUser(id), r = id && runtime.get(id);
    if (!cu || !r) return json(res, { ok: false, error: 'Remote control is not set up for this display' }, 403);
    const s = getSession(req), dev = pairedDevice(cu, req);
    const allowed = (s && (s.role === 'admin' || s.user === cu.id)) || !!dev;
    if (dev) dev.lastUsed = Date.now();
    if (!allowed) { audit(`control refused user=${cu.id} ip=${clientIp(req)}`); return json(res, { ok: false, error: 'Remote control is not set up for this display' }, 403); }
    const cmd = String(b.cmd || '');
    if (!CONTROL_CMDS.includes(cmd)) return json(res, { ok: false, error: 'Unknown command' }, 400);
    const want = pinnedPlayer(cu, b.player), pinned = want ? (r.byPlayer || {})[want] : null;
    const target = want ? (pinned && pinned.player) : r.player, cur = want ? (pinned && pinned.track) : r.latest;
    if (!target || !target.id || !cur || !cur.title) return json(res, { ok: false, error: 'Nothing is playing' }, 409);
    if (target.listenbrainz) return json(res, { ok: false, error: 'ListenBrainz only shows what plays; control it from the app you are playing in' }, 409);
    if (target.audiobookshelf) return json(res, { ok: false, error: 'Audiobookshelf can\'t be paused from here; use the app you are listening in' }, 409);
    const out = target.spotifyUser ? await sendSpotifyCommand(target, cmd) : await sendPlayerCommand(target, cmd);
    if (!out.ok) audit(`control ${cmd} failed user=${cu.id}: ${out.error}`);
    return json(res, out, out.ok ? 200 : 502);
  }
  // ---- Settings > Sources: switch one source of a profile's Now Playing on or off (applies right away)
  if (p === '/api/sources' && req.method === 'POST') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const b = await readJson(req, res); if (!b) return;
    const cu = cfgUser(String(b.user || '')), src = String(b.source || '');
    if (!cu || !(s.role === 'admin' || s.user === cu.id)) return json(res, { ok: false, error: 'Not allowed' }, 403);
    if (!SOURCES.includes(src) || typeof b.on !== 'boolean') return json(res, { ok: false, error: 'bad request' }, 400);
    cu.sourcesOff = normalizeSourcesOff((cu.sourcesOff || []).filter((x) => x !== src).concat(b.on ? [] : [src])); saveConfig();
    // Forget what was playing there, so switching it back on later starts from a fresh read.
    if (!b.on && src === 'spotify') for (const k of spotifyAccounts(cu.id)) spotifyLive.delete(k);
    if (!b.on && src === 'listenbrainz') lbLive.delete(cu.id);
    audit(`source ${src} switched ${b.on ? 'on' : 'off'} for ${cu.id} by ${s.user} ip=${clientIp(req)}`);
    poll().catch(() => {});
    return json(res, { ok: true, sourcesOff: cu.sourcesOff });
  }
  // ---- Settings > Players: forget a player (it comes back if this profile plays on it again)
  // Live state of a profile's players for Settings > Players: which one the displays show and what each is playing.
  if (p === '/api/players/status' && req.method === 'GET') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const cu = cfgUser(String(u.searchParams.get('user') || ''));
    if (!cu || !(s.role === 'admin' || s.user === cu.id)) return json(res, { ok: false, error: 'Not allowed' }, 403);
    const rt = runtime.get(cu.id) || {}, act = rt.activePlayers || {}, out = {};
    for (const x of rt.mine || []) {
      const id = (x.Player || {}).machineIdentifier; if (!id || out[id]) continue;
      out[id] = { state: act[id] || 'playing', title: String(x.title || '').slice(0, 120), artist: String(x.grandparentTitle || x.originalTitle || '').slice(0, 120) };
    }
    const onId = (rt.player || {}).id || '';
    const anyShowing = !!onId && !(cu.players || []).some((q) => q.id === onId);
    return json(res, { ok: true, players: out, showing: onId, anyShowing });
  }
  if (p === '/api/players/remove' && req.method === 'POST') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const b = await readJson(req, res); if (!b) return;
    const cu = cfgUser(String(b.user || '')), pid = String(b.id || '');
    if (!cu || !(s.role === 'admin' || s.user === cu.id)) return json(res, { ok: false, error: 'Not allowed' }, 403);
    if (!pid || pid === ANY_PLAYER) return json(res, { ok: false, error: 'That row can\'t be removed' }, 400);
    cu.players = normalizePlayers((cu.players || []).filter((x) => x.id !== pid), cu.playerName); saveConfig();
    audit(`player ${pid.slice(0, 40)} removed from ${cu.id} by ${s.user} ip=${clientIp(req)}`);
    return json(res, { ok: true });
  }
  // ---- pairing: a display asks for remote control, the person approves it in Settings
  if (p === '/api/pair/request' && req.method === 'POST') {
    const b = await readJson(req, res); if (!b) return;
    const id = pickUserId(String(b.user || '')), cu = id && cfgUser(id), tok = deviceToken(req);
    if (!cu || !tok) return json(res, { ok: false, error: 'bad request' }, 400);
    if (pairedDevice(cu, req)) return json(res, { ok: true, approved: true });
    const hash = sha256(tok), ip = clientIp(req);
    let pr = [...pairReqs.values()].find((x) => x.hash === hash && x.user === cu.id);
    if (!pr) {
      const mine = [...pairReqs.values()].filter((x) => x.user === cu.id || x.ip === ip);
      if (mine.length >= 5) return json(res, { ok: false, error: 'Too many requests waiting. Try again later.' }, 429);
      let code; do { code = String(crypto.randomInt(1000, 10000)); } while (pairReqs.has(code));
      pr = { code, user: cu.id, hash, ip, name: deviceName(b.name, req), at: Date.now() };
      pairReqs.set(code, pr);
      audit(`pair request ${code} for ${cu.id} (${pr.name}) ip=${ip}`);
    }
    return json(res, { ok: true, approved: false, code: pr.code });
  }
  if (p === '/api/pair/status') {
    const id = pickUserId(u.searchParams.get('user')), cu = id && cfgUser(id), tok = deviceToken(req);
    if (!cu || !tok) return json(res, { approved: false });
    if (pairedDevice(cu, req)) return json(res, { approved: true });
    const hash = sha256(tok), pr = [...pairReqs.values()].find((x) => x.hash === hash && x.user === cu.id);
    return json(res, { approved: false, code: pr ? pr.code : null });
  }
  if (p === '/api/pair/list' || p === '/api/pair/decide' || p === '/api/pair/remove') {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const b = req.method === 'POST' ? await readJson(req, res) : {}; if (!b) return;
    const target = s.role === 'admin' ? String(b.user || u.searchParams.get('user') || '') : s.user, cu = cfgUser(target);
    if (!cu) return json(res, { ok: false, error: 'Save the profile first.' }, 400);
    if (p === '/api/pair/decide' && req.method === 'POST') {
      const pr = pairReqs.get(String(b.code || ''));
      if (!pr || pr.user !== cu.id) return json(res, { ok: false, error: 'That request has expired.' }, 404);
      pairReqs.delete(pr.code);
      if (b.approve) {
        cu.devices = (cu.devices || []).filter((d) => d.hash !== pr.hash);
        cu.devices.push({ id: crypto.randomBytes(5).toString('hex'), hash: pr.hash, name: pr.name, addedAt: Date.now(), lastUsed: 0 });
        cu.devices = normalizeDevices(cu.devices.slice(-50)); saveConfig();
      }
      audit(`pair ${pr.code} ${b.approve ? 'approved' : 'denied'} for ${cu.id} by ${s.user} ip=${clientIp(req)}`);
    } else if (p === '/api/pair/remove' && req.method === 'POST') {
      cu.devices = (cu.devices || []).filter((d) => d.id !== String(b.id || '')); saveConfig();
      audit(`paired display removed for ${cu.id} by ${s.user} ip=${clientIp(req)}`);
    }
    return json(res, {
      ok: true,
      pending: [...pairReqs.values()].filter((x) => x.user === cu.id).map((x) => ({ code: x.code, name: x.name, at: x.at })),
      devices: (cu.devices || []).map((d) => ({ id: d.id, name: d.name, addedAt: d.addedAt, lastUsed: d.lastUsed })),
    });
  }
  // ---- displays: list every display that has checked in, name it, give it a profile (admin only)
  if (p === '/api/agent' && req.method === 'POST') {
    const tok = String(req.headers['x-agent-token'] || '');
    if (!/^[A-Za-z0-9_-]{32,128}$/.test(tok)) return json(res, { ok: false, error: 'bad token' }, 400);
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return json(res, { ok: false, error: 'JSON required' }, 415);
    let b; try { b = JSON.parse((await readBody(req, 8192)) || '{}'); } catch (e) { return json(res, { ok: false, error: 'bad request' }, 400); }
    const serial = String(b.serial || '').toLowerCase().replace(/[^0-9a-f]/g, '').slice(0, 20);
    if (serial.length < 6) return json(res, { ok: false, error: 'bad serial' }, 400);
    const h = sha256(tok); let a = agents.get(serial);
    if (!a) {
      if (agents.size >= 100) return json(res, { ok: false, error: 'too many' }, 429);
      a = { serial, hash: h, status: {}, lastSeen: 0, pending: null, pendingAt: 0, lastCmd: '', lastCmdAt: 0 }; agents.set(serial, a);
      audit(`new pi helper ${serial} ip=${clientIp(req)}`);
    } else if (!safeEq(a.hash, h)) { audit(`pi helper ${serial} wrong token ip=${clientIp(req)}`); return json(res, { ok: false, error: 'token mismatch' }, 403); }
    if (b.done && a.pending === b.done) a.pending = null; // the Pi confirms it ran (or is running) a command
    a.status = cleanStatus(b.status); a.lastSeen = Date.now(); agentsDirty = true;
    let cmd = null;
    if (a.pending && Date.now() - a.pendingAt < 10 * 60000) { cmd = a.pending; a.lastCmd = cmd; a.lastCmdAt = Date.now(); }
    else a.pending = null;
    const disp = [...displays.values()].filter((x) => x.serial === serial).sort((x, y) => y.lastSeen - x.lastSeen)[0];
    return json(res, { ok: true, cmd, tz: disp ? displayTz(disp) : '', res: (disp && disp.res) || '', agent: AGENT_HASH });
  }
  if (p.startsWith('/kiosk/') && AGENT_FILES.includes(p.slice(7))) {
    try { const buf = fs.readFileSync(path.join(KIOSK_DIR, p.slice(7))); res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' }); return res.end(buf); }
    catch (e) { res.writeHead(404); return res.end('not found'); }
  }
  // Theme packs (Settings > Themes, admin only): list, upload (.zip body), switch on/off, remove.
  if (p === '/api/themes' || p.startsWith('/api/themes/')) {
    const s = getSession(req); if (!s || s.role !== 'admin') return json(res, { ok: false, error: 'Admin sign-in required' }, 401);
    if (req.method === 'GET' && p === '/api/themes') return json(res, { ok: true, canInstall: !!PACKS_DIR, limits: PACK_TOOLS.LIMITS, packs: PACKS.map(packView), builtin: builtinView(), bundles: BUILTIN_BUNDLES.map((b) => ({ id: b.id, label: b.label, group: b.group || '', description: b.description || '', artStyle: b.artStyle || '' })) });
    if (req.method !== 'POST') return json(res, { ok: false, error: 'POST required' }, 405);
    // Switch built-in items on and off: {items: [{kind, id, enabled}]} (the defaults can't be switched off).
    if (p === '/api/themes/builtin') {
      const b = await readJson(req, res); if (!b) return;
      if (!PACKS_DIR) return json(res, { ok: false, error: 'Switching themes off needs a data folder (DATA_DIR) on the server.' }, 400);
      const st = readPackState(), list = Array.isArray(b.items) ? b.items : [b];
      for (const it of list) {
        const k = String(it.kind || '') + ':' + String(it.id || '');
        if (!BUILTIN_THEMES.some((x) => themeKey(x) === k) || THEME_LOCKED.includes(k)) continue;
        st.builtinOff = st.builtinOff.filter((x) => x !== k); if (!it.enabled) st.builtinOff.push(k);
      }
      writePackState(st); rebuildThemes();
      audit(`built-in themes switched by ${s.user}: ${list.map((it) => it.kind + ':' + it.id + '=' + (it.enabled ? 'on' : 'off')).join(', ').slice(0, 300)}`);
      return json(res, { ok: true, builtin: builtinView() });
    }
    if (p === '/api/themes/upload') {
      if (!sameOrigin(req)) return json(res, { ok: false, error: 'bad origin' }, 403);
      if (!PACKS_DIR) return json(res, { ok: false, errors: ['Theme packs need a data folder (DATA_DIR) to be installed into.'] }, 400);
      let files, buf;
      try { buf = await readRaw(req, PACK_TOOLS.LIMITS.packBytes * 2); } catch (e) { return json(res, { ok: false, errors: ['The file is too big (at most ' + (PACK_TOOLS.LIMITS.packBytes * 2 / 1048576) + ' MB).'] }, 413); }
      try { files = PACK_TOOLS.unzip(buf).files; } catch (e) { return json(res, { ok: false, errors: [e.message] }, 400); }
      const r = PACK_TOOLS.checkPack(files);
      if (!r.ok) return json(res, { ok: false, errors: r.errors }, 400);
      const id = r.manifest.id, dir = path.join(PACKS_DIR, id), tmp = path.join(PACKS_DIR, '.' + id + '-' + Date.now());
      try {
        fs.mkdirSync(tmp, { recursive: true });
        Object.keys(files).forEach((n) => fs.writeFileSync(path.join(tmp, n), files[n]));
        const old = fs.existsSync(dir);
        if (old) fs.rmSync(dir, { recursive: true, force: true });
        fs.renameSync(tmp, dir);
        loadPacks(); rebuildThemes();
        audit(`theme pack ${id} ${r.manifest.version} ${old ? 'updated' : 'installed'} by ${s.user}`);
        return json(res, { ok: true, updated: old, pack: packView(PACKS.find((x) => x.id === id)) });
      } catch (e) {
        try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e2) { /* ignore */ }
        return json(res, { ok: false, errors: ['Could not install the pack: ' + e.message] }, 500);
      }
    }
    const b = await readJson(req, res); if (!b) return;
    const pk = PACKS.find((x) => x.id === String(b.id || ''));
    if (!pk) return json(res, { ok: false, error: 'That pack is gone. Reload the list.' }, 404);
    if (p === '/api/themes/state') {
      const st = readPackState(); st.off = st.off.filter((x) => x !== pk.id); if (!b.enabled) st.off.push(pk.id);
      writePackState(st); loadPacks(); rebuildThemes();
      audit(`theme pack ${pk.id} switched ${b.enabled ? 'on' : 'off'} by ${s.user}`);
      return json(res, { ok: true, pack: packView(PACKS.find((x) => x.id === pk.id)) });
    }
    if (p === '/api/themes/remove') {
      try { fs.rmSync(path.join(PACKS_DIR, pk.id), { recursive: true, force: true }); } catch (e) { return json(res, { ok: false, error: 'Could not remove: ' + e.message }, 500); }
      const st = readPackState(); st.off = st.off.filter((x) => x !== pk.id); writePackState(st);
      loadPacks(); rebuildThemes();
      // Profiles that used the pack fall back to the defaults.
      for (const u of config.users) u.display = normalizeDisplay(u.display);
      config.display = normalizeDisplay(config.display);
      saveConfig();
      audit(`theme pack ${pk.id} removed by ${s.user}`);
      return json(res, { ok: true });
    }
    return json(res, { ok: false, error: 'Unknown request' }, 404);
  }
  // Displays: Admin > Displays sees and manages every display; My Displays (any signed-in profile, or the admin with
  // ?user=) sees only the displays given to that profile, and can claim a new one with the code it shows.
  if (p === '/api/displays' || p.startsWith('/api/displays/')) {
    const s = getSession(req); if (!s) return json(res, { ok: false, error: 'Sign in first' }, 401);
    const admin = s.role === 'admin';
    let mine = admin ? (u.searchParams.get('user') || null) : s.user;
    if (mine != null && !cfgUser(mine)) return json(res, { ok: false, error: 'Unknown profile' }, 400);
    const reply = () => json(res, Object.assign({ ok: true, now: Date.now(), displays: displayList(mine), mine: mine || '' },
      mine == null ? { profiles: config.users.map((x) => ({ id: x.id, label: x.label })), defaultUserId: config.defaultUserId } : {}));
    if (req.method === 'POST') {
      const b = await readJson(req, res); if (!b) return;
      if (p === '/api/displays/claim') {
        if (mine == null) return json(res, { ok: false, error: 'Pick a profile first.' }, 400);
        const key = s.user || 'admin', f = claimFails.get(key) || { n: 0, since: Date.now() };
        if (Date.now() - f.since > 10 * 60000) { f.n = 0; f.since = Date.now(); }
        if (f.n >= 10) return json(res, { ok: false, error: 'Too many wrong codes. Try again in a few minutes.' }, 429);
        const d = claimCodeUse(b.code, mine);
        if (!d) { f.n++; claimFails.set(key, f); return json(res, { ok: false, error: 'That code doesn\u2019t match a screen. Check the code on the screen (it changes if the screen was off for a while).' }, 400); }
        audit(`display ${d.id} claimed for ${mine} by ${s.user} with a code ip=${clientIp(req)}`);
        return reply();
      }
      const d = displays.get(String(b.id || ''));
      if (!d || (mine != null && d.assigned !== mine)) return json(res, { ok: false, error: 'That display is gone. Reload the list.' }, 404);
      if (p === '/api/displays/update') {
        if (typeof b.name === 'string') d.name = b.name.replace(/[^\w .,'()&-]/g, '').trim().slice(0, 40);
        if (b.lyrOff !== undefined) d.lyrOff = clampLyrOff(b.lyrOff);
        if (b.vol !== undefined) d.vol = dispVol(b.vol);
        if (b.sched !== undefined) d.sched = dispSched(b.sched);
        if (b.apps !== undefined) d.apps = cleanAppIds(b.apps);
        if (b.perf !== undefined) { d.perf = PERF_MODES.includes(b.perf) ? b.perf : null; audit(`display ${d.id} performance set to ${d.perf || 'full'} by ${s.user}`); }
        if (b.layout !== undefined) d.layout = DISP_LAYOUTS.includes(b.layout) ? b.layout : '';
        if (b.res !== undefined) { d.res = PI_RES.includes(b.res) ? b.res : ''; audit(`display ${d.id} resolution set to ${d.res || '(Pi default)'} by ${s.user}`); }
        if (b.assigned !== undefined) {
          if (!admin) return json(res, { ok: false, error: 'Only the admin can move a display to another profile.' }, 403);
          const want = b.assigned === null ? null : String(b.assigned);
          if (want && !cfgUser(want)) return json(res, { ok: false, error: 'Unknown profile' }, 400);
          d.assigned = want; d.assignRev = want === null ? '' : crypto.randomBytes(4).toString('hex');
          audit(`display ${d.id} profile set to ${want === null ? '(none)' : want || '(link default)'} by ${s.user} ip=${clientIp(req)}`);
        }
        displaysDirty = true;
      } else if (p === '/api/displays/identify') {
        identifyUntil.set(d.id, Date.now() + 20000);
      } else if (p === '/api/displays/command') {
        const a = d.serial && agents.get(d.serial), cmd = String(b.cmd || '');
        if (!a) return json(res, { ok: false, error: 'This display has no Pi helper installed.' }, 400);
        if (!AGENT_CMDS.includes(cmd)) return json(res, { ok: false, error: 'Unknown command' }, 400);
        a.pending = cmd; a.pendingAt = Date.now();
        audit(`pi ${a.serial} (display ${d.id}) command ${cmd} queued by ${s.user} ip=${clientIp(req)}`);
      } else if (p === '/api/displays/remove' && mine != null) {
        // My Displays: let go of it (it goes back to the "not set up" screen with a new code). The admin can still see it.
        d.assigned = null; d.assignRev = ''; d.sched = null; displaysDirty = true;
        audit(`display ${d.id} removed from ${mine} by ${s.user} ip=${clientIp(req)}`);
      } else if (p === '/api/displays/remove') {
        if (d.serial && agents.has(d.serial)) { agents.delete(d.serial); agentsDirty = true; }
        displays.delete(d.id); identifyUntil.delete(d.id); displaysDirty = true;
        audit(`display ${d.id} forgotten by ${s.user} ip=${clientIp(req)}`);
      } else return json(res, { ok: false, error: 'not found' }, 404);
    }
    return reply();
  }
  // A display nudging its own lyrics timing from the remote overlay (its device token says which display it is).
  if (p === '/api/display/lyrics-offset' && req.method === 'POST') {
    const b = await readJson(req, res); if (!b) return;
    const tok = deviceToken(req), d = tok && displays.get(sha256(tok).slice(0, 12));
    if (!d) return json(res, { ok: false, error: 'Unknown display' }, 404);
    d.lyrOff = clampLyrOff(b.lyrOff); displaysDirty = true;
    return json(res, { ok: true, lyrOff: d.lyrOff });
  }
  // The TV app's page reporting what is installed on its TV.
  if (p === '/api/display/apps' && req.method === 'POST') {
    const b = await readJson(req, res); if (!b) return;
    const tok = deviceToken(req), d = tok && displays.get(sha256(tok).slice(0, 12));
    if (!d) return json(res, { ok: false, error: 'Unknown display' }, 404);
    const list = cleanTvApps(b.apps);
    if (!list) return json(res, { ok: false, error: 'bad request' }, 400);
    d.tvApps = list; d.tvAppsRev = appsRev(b.rev); displaysDirty = true;
    return json(res, { ok: true });
  }
  // Timed lyrics for what a display is showing: ?user= and ?player= as for /api/nowplaying.
  if (p === '/api/lyrics') {
    const id = pickViewId(req, u.searchParams.get('user')), cu = id && cfgUser(id), r = id && runtime.get(id);
    if (!cu || !r) return json(res, { status: 'locked' }, 403);
    if (lyricsCfg().provider === 'off') return json(res, { status: 'off' });
    if (!lyricsAllowed(req, cu)) return json(res, { status: 'locked' }, 403);
    const want = pinnedPlayer(cu, u.searchParams.get('player'));
    const t = want ? (((r.byPlayer || {})[want] || {}).track) : r.latest;
    if (!t || !t.title) return json(res, { status: 'none' });
    const st = lyricsStatus(t), e = st === 'synced' ? lyricsCached(lyricsKey(t)) : null;
    return json(res, { status: st, title: t.title, artist: t.artist, album: t.album, source: e ? e.source : '', lines: e ? e.lines : [] });
  }
  if (p === '/api/nowplaying') {
    if (!config.users.length) return json(res, { state: 'no-users' });
    const id = pickViewId(req, u.searchParams.get('user')); const r = id && runtime.get(id);
    if (!r) { const disp = seeDisplay(req, ''), claim = claimCodeFor(req); return json(res, Object.assign({ state: 'locked', build: BUILD_ID + '.' + CONFIG_REV }, disp ? { display: disp } : {}, claim ? { claim } : {})); }
    // ?player=<id>: a display pinned to one player (picked on the remote) shows only that player.
    const want = pinnedPlayer(cfgUser(id), u.searchParams.get('player'));
    let out = r.latest;
    if (want && r.latest && r.latest.state !== 'error') {
      const hit = (r.byPlayer || {})[want];
      out = hit ? hit.track : { state: 'idle', last: (r.lastBy || {})[want] || null, updatedAt: Date.now() };
    }
    const disp = seeDisplay(req, id);
    // Spotify asked us to wait (rate limit): the display shows a small note until then, unless something is playing.
    const spWait = Date.now() < spotifyBackoffUntil && out && out.state !== 'playing' && sourceOn(cfgUser(id), 'spotify') && spotifyAccounts(id).length ? { spotifyWait: spotifyBackoffUntil } : {};
    // Seconds, not a start time: a display's own clock can be off.
    const turn = out && out.turn ? { turn: { sec: Math.round((Date.now() - out.turn.start) / 1000), tracks: out.turn.tracks, albums: out.turn.albums } } : {};
    return json(res, Object.assign({}, out, turn, { build: BUILD_ID + '.' + CONFIG_REV }, spWait, disp ? { display: disp } : {}));
  }
  if (p === '/api/stats') { const id = pickViewId(req, u.searchParams.get('user')); const r = id && runtime.get(id); return json(res, r ? r.stats : { ready: false, reason: 'locked' }, r ? 200 : 403); }
  if (p === '/api/weather') { const id = pickViewId(req, u.searchParams.get('user')); const r = id && runtime.get(id); return json(res, r ? (r.weather || { enabled: false }) : { enabled: false }, r ? 200 : 403); }
  if (p === '/api/geocode') { if (!getSession(req)) return json(res, { error: 'Sign in first' }, 401); return geocode(res, u); }
  if (p === '/api/accounts') {
    const s0 = getSession(req); if (!s0 || s0.role !== 'admin') return json(res, { error: 'Admin sign-in required' }, 401);
    // Diagnostic: which Plex accounts the server can see (ids + names only), and how each profile resolved.
    try {
      const data = await (await plexFetch('/accounts')).json();
      const accounts = (data.MediaContainer && (data.MediaContainer.Account || data.MediaContainer.Directory)) || [];
      return json(res, {
        plexAccounts: accounts.map((a) => ({ id: a.id, name: a.name || a.title || '' })),
        profiles: config.users.map((x) => ({ id: x.id, plexUsername: x.plexUsername, accountId: (runtime.get(x.id) || {}).accountId || null, stats: ((runtime.get(x.id) || {}).stats || {}).reason || 'ok' })),
      });
    } catch (e) { return json(res, { error: String(e.message || e) }, 502); }
  }
  if (p === '/api/config') return json(res, displayConfig(viewableIds(req)));
  if (p === '/art') return serveArt(res, u);
  // Android TV app: short link for the Downloader app / browsers. The APK is published by the
  // "Build Android TV app" workflow to the android-tv GitHub Release.
  if (p === '/tv' || p === '/tv.apk' || p === '/apk') return redirect(res, TV_APK_URL);
  if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (p.startsWith('/brand/')) {
    const BRAND = { 'app-icon.svg': 'image/svg+xml', 'app-icon-dark.svg': 'image/svg+xml', 'mark.svg': 'image/svg+xml', 'mark-dark.svg': 'image/svg+xml',
      'apple-touch-icon.png': 'image/png', 'icon-192.png': 'image/png', 'icon-512.png': 'image/png' };
    const name = p.slice(7);
    if (Object.prototype.hasOwnProperty.call(BRAND, name)) {
      try {
        const buf = fs.readFileSync(path.join(PUBLIC_DIR, 'brand', name));
        res.writeHead(200, { 'Content-Type': BRAND[name], 'Cache-Control': 'public, max-age=86400' });
        return res.end(buf);
      } catch (e) { /* fall through to 404 */ }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  // Pictures the built-in themes use (public/themes/art/*.webp) and the little screen pictures of them in Settings
  // (public/themes/previews/*.webp) and of each part (public/themes/parts/*.webp), versioned like the scenes.
  const picDir = ['art', 'previews', 'parts'].find((x) => p.startsWith('/themes/' + x + '/'));
  if (picDir) {
    const name = p.slice(('/themes/' + picDir + '/').length);
    if (/^[a-z0-9-]+\.webp$/.test(name)) {
      try {
        const buf = fs.readFileSync(path.join(PUBLIC_DIR, 'themes', picDir, name));
        res.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': u.searchParams.has('v') ? 'public, max-age=86400' : 'no-cache' });
        return res.end(buf);
      } catch (e) { /* fall through to 404 */ }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  // Idle Mode widgets and their settings scripts (public/widgets/*.js), versioned like the scenes.
  if (p.startsWith('/widgets/')) {
    const name = p.slice(9);
    if (/^[a-z0-9-]+\.js$/.test(name)) {
      try {
        const buf = fs.readFileSync(path.join(PUBLIC_DIR, 'widgets', name));
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': u.searchParams.has('v') ? 'public, max-age=86400' : 'no-cache' });
        return res.end(buf);
      } catch (e) { /* fall through to 404 */ }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  // A theme pack's files (DATA_DIR/themes/<pack>/<file>.js), only for installed packs that passed their checks.
  const pm = /^\/themes\/packs\/([a-z0-9][a-z0-9-]{0,39})\/([a-z0-9][a-z0-9_-]{0,59}\.js)$/.exec(p);
  if (pm) {
    const pk = PACKS.find((x) => x.id === pm[1] && x.enabled && x.items.some((it) => it.file === pm[2]));
    if (pk) {
      try {
        const buf = fs.readFileSync(path.join(PACKS_DIR, pk.id, pm[2]));
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
        return res.end(buf);
      } catch (e) { /* fall through to 404 */ }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  // The paste-in prompt for making a theme pack with an AI assistant (Settings > Themes > Copy the AI prompt).
  if (p === '/themes/ai-prompt.md') {
    try {
      const buf = fs.readFileSync(path.join(PUBLIC_DIR, 'themes', 'ai-prompt.md'));
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      return res.end(buf);
    } catch (e) { res.writeHead(404); return res.end('Not found'); }
  }
  // The example theme pack (themes/examples/christmas-village, the built-in Christmas Village as a pack), zipped on
  // first request: Settings > Themes > "Download an example".
  if (p === '/themes/example.zip') {
    try {
      if (!EXAMPLE_ZIP) EXAMPLE_ZIP = PACK_TOOLS.zip(PACK_TOOLS.readDir(path.join(__dirname, 'themes', 'examples', 'christmas-village')), 'christmas-village');
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="christmas-village.zip"', 'Cache-Control': 'no-cache' });
      return res.end(EXAMPLE_ZIP);
    } catch (e) { res.writeHead(404); return res.end('Not found'); }
  }
  // The theme registry (see THEMES above).
  if (p === '/themes/registry.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(THEMES_JS);
  }
  // Scene engine, manifest and scene files (public/scenes/*.js), album art frames (public/frames/*.js), clock faces (public/faces/*.js), panels (public/panels/*.js) and the
  // built-in theme list (public/themes/*.js). Versioned by ?v=<build> from the page.
  const jsDir = ['/scenes/', '/frames/', '/faces/', '/panels/', '/themes/'].find((x) => p.startsWith(x));
  if (jsDir) {
    const name = p.slice(jsDir.length);
    if (/^[a-z0-9-]+\.js$/.test(name)) {
      try {
        const buf = fs.readFileSync(path.join(PUBLIC_DIR, jsDir.slice(1, -1), name));
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': u.searchParams.has('v') ? 'public, max-age=86400' : 'no-cache' });
        return res.end(buf);
      } catch (e) { /* fall through to 404 */ }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  if (p === '/offline.html') return servePage(res, path.join(PUBLIC_DIR, 'offline.html'));
  // Saved to a Home Screen or installed, Mantel opens as an app. ?user= keeps it on the profile it was saved from.
  if (p === '/app.webmanifest') {
    const who = String(u.searchParams.get('user') || '').slice(0, 64);
    res.writeHead(200, { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-cache' });
    return res.end(JSON.stringify({ id: '/', name: 'Coffee Pub Mantel', short_name: 'Mantel', start_url: who ? '/?user=' + encodeURIComponent(who) : '/', scope: '/',
      display: 'standalone', display_override: ['fullscreen', 'standalone'], background_color: '#0a0a0c', theme_color: '#0a0a0c',
      icons: [192, 512].map((n) => ({ src: `/brand/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }));
  }
  if (p === '/sw.js') {
    try {
      const buf = fs.readFileSync(path.join(PUBLIC_DIR, 'sw.js'));
      res.writeHead(200, { 'Content-Type': 'application/javascript', 'Cache-Control': 'no-cache' });
      return res.end(buf);
    } catch (e) { res.writeHead(404); return res.end('Not found'); }
  }
  if (p === '/config' || p === '/config.html') { if (!getSession(req)) return redirect(res, '/login?next=/config'); return servePage(res, CONFIG_PAGE_PATH); }
  if (p === '/' || p === '/index.html') return servePage(res, INDEX_PATH);

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('not found');
});

// ---- Boot ------------------------------------------------------------------
loadSessionKey();
loadConfig();
migratePlayerTicks();
loadStatsCache();
loadDisplays();
pruneDisplays();
migrateDisplayAccess();
migrateDisplayTz();
migrateDisplayLook();
loadAgents();
loadSpotify();
if (adminGenerated) console.warn(`[nowplaying] ADMIN_PASSWORD is not set. Temporary admin sign-in for this run: user "${ADMIN_USER}", password "${ADMIN_PASSWORD}" — set ADMIN_PASSWORD to choose your own.`);
else console.log(`[nowplaying] admin sign-in enabled (username "${ADMIN_USER}", ADMIN_PASSWORD set)`);

server.listen(PORT, () => {
  console.log(`[nowplaying] listening on :${PORT}`);
  console.log(`[nowplaying] Plex: ${HAS_PLEX ? PLEX_BASE_URL : '(not set up)'}  users: ${config.users.map((x) => x.id).join(', ') || '(none)'}`);
});

poll();
setInterval(poll, POLL_MS);
setInterval(() => abs.poll(), 1000); // each profile's Audiobookshelf (5 s while listening, 20 s otherwise)
setInterval(pollLb, 1000); // likewise each ListenBrainz profile (8 s while playing, 20 s idle)
setInterval(pollSpotify, 1000); // each profile is read on its own schedule (faster while playing); see pollSpotifyFor

resolveAccounts().then(refreshAllStats).catch(() => {});
setInterval(refreshAllStats, STATS_REFRESH_MS);

refreshAllWeather(true);
setInterval(() => refreshAllWeather(false), 60000); // check often; actual fetch is rate-limited per user
