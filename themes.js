// Theme packs: reading a pack's .zip, checking it against the rules every theme must follow, and the CLI checker.
// A pack is a folder with theme.json and the .js files its items name:
//
//   { "id": "spooky", "name": "Spooky Season", "author": "Jane", "version": "1.0.0", "license": "CC-BY-4.0",
//     "description": "optional", "items": [
//       { "kind": "background" | "face" | "frame", "id": "pumpkin", "label": "Pumpkin", "file": "pumpkin.js",
//         "group": "optional dropdown group", "chimes": true /* faces with chime songs */,
//         "time": "flip" | "digital" /* faces that show the time in figures instead of hands */ } ],
//     "artStyle": "lp" /* optional: the Now Playing Style the theme suggests, one of ART_STYLES */ }
//
// Each item's saved id is "<pack>/<item>" (e.g. "spooky/pumpkin"), and its file must register exactly that id:
// NPScene.register('spooky/pumpkin', ...), NPFace.register('spooky/pumpkin', ...) or NPFrame.register('spooky/pumpkin', ...).
// In CSS the "/" becomes "--": html.face-spooky--pumpkin, html.af-spooky--pumpkin.
//
// The checks are text checks: a guard rail, not a sandbox. Only the admin can install a pack.
//
// CLI: node themes.js <pack folder or .zip>   (npm run check-themes -- <path>)
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const LIMITS = { fileBytes: 200 * 1024, packBytes: 1024 * 1024, files: 40, items: 30 };
const ID_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const FILE_RE = /^[a-z0-9][a-z0-9_-]{0,59}\.js$/;
const KINDS = { background: 'NPScene', face: 'NPFace', frame: 'NPFrame', panel: 'NPPanel' };
// Now Playing Styles a theme can suggest ("artStyle"). Random / Cycle / By Era are the owner's own mixes, so not here.
const ART_STYLES = ['standard', 'lp', 'picture', 'cassette', 'cassette-art', '8track', 'cd', 'cd-art', 'zune', 'phone'];
// Things a theme may never do: reach the network, read or write the page's storage, run strings as code, or add pages.
const FORBIDDEN = [
  [/\bfetch\s*\(/, 'fetch() (no network access)'],
  [/\bXMLHttpRequest\b/, 'XMLHttpRequest (no network access)'],
  [/\bWebSocket\b/, 'WebSocket (no network access)'],
  [/\bEventSource\b/, 'EventSource (no network access)'],
  [/\bsendBeacon\b/, 'navigator.sendBeacon (no network access)'],
  [/\bimportScripts\b|\bimport\s*\(|^\s*import\s/m, 'import (a theme is one self-contained file)'],
  [/\b(localStorage|sessionStorage|indexedDB)\b/, 'browser storage (localStorage, sessionStorage, indexedDB)'],
  [/\bdocument\s*\.\s*cookie\b/, 'document.cookie'],
  [/\beval\s*\(/, 'eval()'],
  [/\bnew\s+Function\b|\bFunction\s*\(/, 'new Function() / Function()'],
  [/\bset(Timeout|Interval)\s*\(\s*['"`]/, 'setTimeout/setInterval with a string'],
  [/\bdocument\s*\.\s*write\b/, 'document.write'],
  [/\b(window\s*\.\s*)?open\s*\(\s*['"`]/, 'window.open'],
  [/\blocation\s*\.\s*(href|assign|replace|reload)\b|\b(window|document)\s*\.\s*location\b/, 'changing the page location'],
  [/\bpostMessage\b/, 'postMessage'],
  [/\bserviceWorker\b/, 'service workers'],
  [/<\s*script\b/i, '<script> tags'],
  [/<\s*(iframe|object|embed)\b/i, '<iframe>, <object> or <embed>'],
  [/\bNP_THEMES\b|\bNP_SCENE_LIST\b/, 'changing the theme registry'],
  [/@import\b/i, 'CSS @import (embed fonts and images instead)'],
];
// URLs: only XML namespaces (needed in SVG data URIs) and data: URIs are allowed.
// (Checked outside comments.)
const URL_RE = /\b(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s'"`)]*/gi;
const URL_OK = /^(?:https?:)?\/\/www\.w3\.org\//i;

// ---- zip --------------------------------------------------------------------------------------------------------
// Reads a .zip (stored or deflated entries). Returns { files: {name: Buffer} } or throws with a readable message.
// A zip of the pack folder itself (every entry under one top folder) is unwrapped.
function unzip(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 22) throw new Error('That is not a .zip file.');
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('That is not a .zip file.');
  const count = buf.readUInt16LE(eocd + 10), cdOff = buf.readUInt32LE(eocd + 16);
  if (count > LIMITS.files + 20) throw new Error('The zip has too many files (at most ' + LIMITS.files + ').');
  const files = {}; let p = cdOff, total = 0;
  for (let n = 0; n < count; n++) {
    if (p + 46 > buf.length || buf.readUInt32LE(p) !== 0x02014b50) throw new Error('The zip is damaged.');
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28), elen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), lho = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nlen).toString('utf8').replace(/\\/g, '/');
    p += 46 + nlen + elen + clen;
    if (name.endsWith('/')) continue;                                           // folder entry
    if (/(^|\/)(__MACOSX|\.DS_Store|Thumbs\.db)(\/|$)/.test(name)) continue;    // OS clutter
    if (name.startsWith('/') || name.split('/').includes('..')) throw new Error('The zip has an unsafe path: ' + name);
    total += usize;
    if (usize > LIMITS.fileBytes * 2 || total > LIMITS.packBytes * 2) throw new Error('The zip is too big unpacked.');
    if (lho + 30 > buf.length || buf.readUInt32LE(lho) !== 0x04034b50) throw new Error('The zip is damaged.');
    const start = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28);
    const raw = buf.slice(start, start + csize);
    let data;
    if (method === 0) data = raw;
    else if (method === 8) data = zlib.inflateRawSync(raw, { maxOutputLength: LIMITS.fileBytes * 2 + 1 });
    else throw new Error('The zip uses a compression this server can\'t read (' + name + '). Save it as a normal .zip.');
    files[name] = data;
  }
  const names = Object.keys(files);
  const tops = new Set(names.map((x) => x.includes('/') ? x.split('/')[0] : ''));
  if (tops.size === 1 && !tops.has('')) {
    const top = [...tops][0] + '/', out = {};
    names.forEach((x) => { out[x.slice(top.length)] = files[x]; });
    return { files: out };
  }
  return { files };
}

// ---- checker ----------------------------------------------------------------------------------------------------
// files = {name: Buffer|string}. Returns { ok, errors: [..], manifest }. Each error says what to change, so it can be
// pasted back to whoever (or whatever) wrote the pack.
function checkPack(files, opts) {
  opts = opts || {};
  const errors = [], err = (m) => errors.push(m);
  const str = (b) => Buffer.isBuffer(b) ? b.toString('utf8') : String(b);
  if (!files['theme.json']) return { ok: false, errors: ['theme.json is missing (it must sit at the top of the pack).'], manifest: null };
  let m;
  try { m = JSON.parse(str(files['theme.json'])); } catch (e) { return { ok: false, errors: ['theme.json is not valid JSON: ' + e.message], manifest: null }; }
  if (!m || typeof m !== 'object') return { ok: false, errors: ['theme.json must be a JSON object.'], manifest: null };
  if (!ID_RE.test(m.id || '')) err('theme.json "id" must be lowercase letters, digits and dashes (max 40), e.g. "spooky-season".');
  if (m.id === 'builtin' || (opts.reserved || []).includes(m.id)) err('theme.json "id" "' + m.id + '" is taken; pick another.');
  ['name', 'author', 'version', 'license'].forEach((k) => { if (typeof m[k] !== 'string' || !m[k].trim()) err('theme.json needs "' + k + '" (text).'); });
  ['name', 'author', 'version', 'license', 'description'].forEach((k) => { if (typeof m[k] === 'string' && m[k].length > (k === 'description' ? 300 : 60)) err('theme.json "' + k + '" is too long.'); });
  if (m.artStyle != null && !ART_STYLES.includes(m.artStyle)) err('theme.json "artStyle" (the suggested album art style, optional) must be one of: ' + ART_STYLES.join(', ') + '.');
  if (!Array.isArray(m.items) || !m.items.length) err('theme.json needs "items": a list of at least one background, face or frame.');
  const items = Array.isArray(m.items) ? m.items : [];
  if (items.length > LIMITS.items) err('A pack can hold at most ' + LIMITS.items + ' items.');
  const seen = new Set(), used = new Set();
  items.forEach((it, i) => {
    const at = 'items[' + i + ']';
    if (!it || typeof it !== 'object') return err(at + ' must be an object.');
    if (!KINDS[it.kind]) err(at + ' "kind" must be "background", "face", "frame" or "panel".');
    if (!ID_RE.test(it.id || '')) err(at + ' "id" must be lowercase letters, digits and dashes, e.g. "pumpkin".');
    else if (seen.has(it.id)) err(at + ' "id" "' + it.id + '" is used twice.');
    seen.add(it.id);
    if (typeof it.label !== 'string' || !it.label.trim() || it.label.length > 40) err(at + ' needs a "label" (text, max 40).');
    if (it.group != null && (typeof it.group !== 'string' || it.group.length > 30)) err(at + ' "group" must be short text.');
    if (it.time != null && (it.kind !== 'face' || !['flip', 'digital'].includes(it.time))) err(at + ' "time" is only for faces, and must be "flip" or "digital" (leave it out for a face with hands).');
    if (!FILE_RE.test(it.file || '')) return err(at + ' "file" must be a .js file name in the pack, e.g. "pumpkin.js".');
    if (!files[it.file]) return err(at + ' "file" ' + it.file + ' is not in the pack.');
    used.add(it.file);
    const src = str(files[it.file]), full = m.id + '/' + it.id, fn = KINDS[it.kind];
    if (fn && !new RegExp(fn + '\\.register\\(\\s*[\'"`]' + full.replace(/[/-]/g, '\\$&') + '[\'"`]').test(src))
      err(it.file + ' must call ' + fn + ".register('" + full + "', ...) for " + at + '.');
  });
  let total = 0;
  Object.keys(files).forEach((name) => {
    const size = Buffer.isBuffer(files[name]) ? files[name].length : Buffer.byteLength(String(files[name]));
    total += size;
    if (name === 'theme.json' || /^(readme|license)(\.(md|txt))?$/i.test(name)) return;
    if (!FILE_RE.test(name)) return err(name + ': only .js files (lowercase names, no folders) plus theme.json, README and LICENSE may be in a pack. Embed images and fonts as data: URIs.');
    if (!used.has(name)) err(name + ' is not used by any item in theme.json; remove it.');
    if (size > LIMITS.fileBytes) err(name + ' is ' + Math.round(size / 1024) + ' KB; the limit is ' + LIMITS.fileBytes / 1024 + ' KB per file.');
    const src = str(files[name]);
    FORBIDDEN.forEach(([re, what]) => { const x = re.exec(src); if (x) err(name + ' line ' + lineOf(src, x.index) + ': not allowed: ' + what + '.'); });
    // URLs in comments are fine (a license link); blank comments out, keeping line numbers.
    const code = src.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/^[ \t]*\/\/.*$/gm, '');
    let u; URL_RE.lastIndex = 0;
    while ((u = URL_RE.exec(code))) { if (!URL_OK.test(u[0])) { err(name + ' line ' + lineOf(code, u.index) + ': no outside URLs (' + u[0].slice(0, 60) + '). Embed what you need.'); break; } }
    try { new (require('vm').Script)(src, { filename: name }); } catch (e) { err(name + ': JavaScript syntax error: ' + e.message); }
  });
  if (total > LIMITS.packBytes) err('The pack is ' + Math.round(total / 1024) + ' KB; the limit is ' + LIMITS.packBytes / 1024 + ' KB.');
  return { ok: !errors.length, errors, manifest: m };
}
function lineOf(src, i) { return src.slice(0, i).split('\n').length; }

// Reads a pack folder into {name: Buffer} (top level only).
function readDir(dir) {
  const files = {};
  fs.readdirSync(dir, { withFileTypes: true }).forEach((d) => { if (d.isFile()) files[d.name] = fs.readFileSync(path.join(dir, d.name)); });
  return files;
}

// Writes {name: Buffer} as a .zip (deflated), e.g. the example pack offered for download in Settings > Themes.
let CRC_T = null;
function crc32(buf) {
  if (!CRC_T) { CRC_T = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_T[n] = c; } }
  let c = -1; for (let i = 0; i < buf.length; i++) c = CRC_T[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0;
}
function zip(files, folder) {
  const parts = [], central = []; let off = 0;
  Object.keys(files).sort((a, b) => (a === 'theme.json' ? -1 : b === 'theme.json' ? 1 : a.localeCompare(b))).forEach((name) => {
    const data = Buffer.isBuffer(files[name]) ? files[name] : Buffer.from(String(files[name])), comp = zlib.deflateRawSync(data), crc = crc32(data);
    const fname = Buffer.from((folder ? folder + '/' : '') + name), h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(0, 10); h.writeUInt16LE(0x21, 12);
    h.writeUInt32LE(crc, 14); h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(fname.length, 26); h.writeUInt16LE(0, 28);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10); c.writeUInt16LE(0, 12); c.writeUInt16LE(0x21, 14);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(fname.length, 28); c.writeUInt32LE(off, 42);
    parts.push(h, fname, comp); central.push(c, fname); off += 30 + fname.length + comp.length;
  });
  const cd = Buffer.concat(central), e = Buffer.alloc(22), n = central.length / 2;
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(n, 8); e.writeUInt16LE(n, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat(parts.concat([cd, e]));
}

// ---- performance ratings ------------------------------------------------------------------------------------------
// How powerful a player a theme or a part needs: 'low', 'medium' or 'high', or '' when it was never measured (theme
// packs). The scores in public/themes/perf.json come from tools/theme-perf.js.
// medium, high = the score at which each begins. seen = what a real player showed, over what was measured.
// glass = how much of a frame's or panel's own score counts in a whole theme, and moving = the score at which a background
// counts as moving: clear glass is drawn again with everything that moves behind it, and costs next to nothing over a
// still one. With 0.36 a sum of parts lands on the same level as the measured theme for about 5 in 6 built-in themes.
const LEVELS = { medium: 65, high: 300, glass: 0.36, moving: 40, seen: { 'space-opera': 'high', 'background:spaceopera': 'high' } };
function powerLevel(score, key) { return LEVELS.seen[key] || (typeof score !== 'number' ? '' : score >= LEVELS.high ? 'high' : score >= LEVELS.medium ? 'medium' : 'low'); }

module.exports = { unzip, zip, checkPack, readDir, LIMITS, ID_RE, ART_STYLES, LEVELS, powerLevel };

if (require.main === module) {
  const target = process.argv[2];
  if (!target) { console.log('Usage: node themes.js <pack folder or .zip>'); process.exit(2); }
  let files;
  try { files = fs.statSync(target).isDirectory() ? readDir(target) : unzip(fs.readFileSync(target)).files; }
  catch (e) { console.log('Could not read ' + target + ': ' + e.message); process.exit(1); }
  const r = checkPack(files);
  if (r.ok) { console.log('OK: ' + r.manifest.name + ' ' + r.manifest.version + ' (' + r.manifest.items.length + ' items) passes every check.'); process.exit(0); }
  console.log('The pack has ' + r.errors.length + ' problem' + (r.errors.length > 1 ? 's' : '') + ':');
  r.errors.forEach((e) => console.log(' - ' + e));
  process.exit(1);
}
