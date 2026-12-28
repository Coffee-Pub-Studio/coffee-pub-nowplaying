'use strict';
// Art as a picture source (Settings > Sources > Art). photos.js serves it beside the profile's photos, so anything that
// shows photos can show art: a screen's photo set can be art-all, art-finds or art-<collection id>.
//
//   - Museum collections: public domain works from the open collections of the Art Institute of Chicago, the
//     Metropolitan Museum of Art and the Cleveland Museum of Art (no keys). A profile ticks artists and styles from
//     CATALOG or adds its own search. Only works the museum itself marks as public domain are used. Lists are kept in
//     DATA_DIR/art/lists.json for two weeks and shared by all profiles; pictures are kept in DATA_DIR/art/pics, up to
//     PIC_CACHE bytes, oldest use out first (they can be fetched again, so they don't count toward a profile's storage).
//   - Own finds: a pasted link to a picture, or to a page that names one (og:image). The server fetches it once and
//     keeps a copy in the profile's photo folder, which does count toward its storage.
//
// Links are typed by people and opened from inside the home network, so fetchLink only talks to public IPv4 addresses
// on the normal web ports, and checks the address it is really connecting to, on every redirect.
//
// Kept per profile in photos.json: users[id].art = { on: [collection id], custom: [{ id, q, artist }], hide: [picture id],
// inAll, nudes, finds: [{ id, ext, name, from, at, w, h }] }
//
//   GET  /api/art/settings?user=                 POST /api/art/settings { user, on, inAll, nudes }
//   GET  /api/art/pictures?user=&id=<collection> the works in one collection, for Settings
//   POST /api/art/add { user, text, kind: artist|subject } search the museums and add it as a collection
//   POST /api/art/remove { user, id }            POST /api/art/hide { user, id, hide }
//   POST /api/art/find { user, url }             POST /api/art/find/delete { user, id }
//   POST /api/art/find/smaller?user=&id=&w=&h=   (body = JPEG) the same picture made smaller by the browser
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dns = require('dns');
const net = require('net');
const http = require('http');
const https = require('https');
const zlib = require('zlib');

const LIST_TTL = 14 * 24 * 3600e3, RETRY_MS = 10 * 60e3;
const PER_MUSEUM = 60;              // works taken from one museum for one collection
const PIC_CACHE = 300 * 1048576;
const MAX_PIC = 20 * 1048576, MAX_PAGE = 3 * 1048576;
const MAX_FINDS = 300, MAX_CUSTOM = 20, MAX_HIDE = 2000;
const CLIENT = 'art-display-client/1.0';

// An artist is looked up by name in all three museums. A style says how each museum describes it.
const A = (id, name, match) => ({ id, name, group: 'artist', q: match || name });
const CATALOG = [
  A('monet', 'Claude Monet'), A('vangogh', 'Vincent van Gogh'), A('cezanne', 'Paul Cézanne'), A('degas', 'Edgar Degas'),
  A('renoir', 'Pierre-Auguste Renoir', 'Auguste Renoir'), A('gauguin', 'Paul Gauguin'), A('manet', 'Édouard Manet'), A('morisot', 'Berthe Morisot'),
  A('cassatt', 'Mary Cassatt'), A('lautrec', 'Henri de Toulouse-Lautrec'), A('redon', 'Odilon Redon'),
  A('hokusai', 'Katsushika Hokusai'), A('hiroshige', 'Utagawa Hiroshige'), A('utamaro', 'Kitagawa Utamaro'),
  A('rembrandt', 'Rembrandt van Rijn'), A('durer', 'Albrecht Dürer'), A('goya', 'Francisco de Goya', 'Goya'), A('turner', 'J.M.W. Turner', 'Joseph Mallord William Turner'),
  A('homer', 'Winslow Homer'), A('whistler', 'James McNeill Whistler'), A('sargent', 'John Singer Sargent'), A('inness', 'George Inness'),
  { id: 'impressionism', name: 'Impressionism', group: 'style', aic: { style: 'Impressionism', types: ['Painting'] }, met: 'q=impressionism&medium=Paintings&dateBegin=1860&dateEnd=1910', cma: 'q=impressionist&type=Painting' },
  { id: 'postimpressionism', name: 'Post-Impressionism', group: 'style', aic: { style: 'Post-Impressionism', types: ['Painting'] }, met: 'q=post-impressionism&medium=Paintings&dateBegin=1880&dateEnd=1915', cma: 'q=post-impressionism&type=Painting&created_after=1880&created_before=1915' },
  { id: 'japanese', name: 'Japanese prints', group: 'style', aic: { place: 'Japan', types: ['Print'] }, met: 'q=ukiyo-e&departmentId=6&medium=Prints', cma: 'department=Japanese%20Art&type=Print' },
  { id: 'chinese', name: 'Chinese painting', group: 'style', aic: { place: 'China', types: ['Painting'] }, met: 'q=landscape&departmentId=6&medium=Paintings&geoLocation=China', cma: 'department=Chinese%20Art&type=Painting' },
  { id: 'dutch', name: 'Dutch Golden Age', group: 'style', aic: { place: ['Holland', 'Netherlands'], types: ['Painting'], from: 1600, to: 1700 }, met: 'q=dutch&departmentId=11&medium=Paintings&dateBegin=1600&dateEnd=1700', cma: 'q=dutch&type=Painting&created_after=1600&created_before=1700' },
  { id: 'renaissance', name: 'Renaissance', group: 'style', aic: { place: ['Italy', 'Florence', 'Venice', 'Flanders'], types: ['Painting'], from: 1400, to: 1600 }, met: 'q=renaissance&departmentId=11&medium=Paintings&dateBegin=1400&dateEnd=1600', cma: 'q=renaissance&type=Painting&created_after=1400&created_before=1600' },
  { id: 'american', name: 'American painting', group: 'style', aic: { place: 'United States', types: ['Painting'], from: 1800, to: 1915 }, met: 'q=landscape&departmentId=1&medium=Paintings&dateBegin=1800&dateEnd=1915', cma: 'q=american%20landscape&type=Painting&created_after=1800&created_before=1915' },
  { id: 'landscapes', name: 'Landscapes', group: 'style', aic: { term: 'landscapes', types: ['Painting'] }, met: 'q=landscape&departmentId=11&medium=Paintings', cma: 'q=landscape&type=Painting&created_after=1600&created_before=1920' },
  { id: 'sea', name: 'Sea and ships', group: 'style', aic: { term: 'seascapes', types: ['Painting', 'Drawing and Watercolor'] }, met: 'q=ships&departmentId=11&medium=Paintings', cma: 'q=sea%20ships&type=Painting' },
  { id: 'stilllife', name: 'Flowers and still life', group: 'style', aic: { term: 'still life', types: ['Painting'] }, met: 'q=still%20life%20flowers&departmentId=11&medium=Paintings', cma: 'q=still%20life&type=Painting' },
  { id: 'botanical', name: 'Botanical pictures', group: 'style', aic: { term: 'flowers', types: ['Painting', 'Print', 'Drawing and Watercolor'] }, met: 'q=botanical%20flowers&departmentId=9', cma: 'q=botanical%20flowers' },
];
const BY_ID = new Map(CATALOG.map((c) => [c.id, c]));

const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 160);
const NUDE = /\b(nudes?|naked|bathers?|bathing|venus|odalisque|shunga|erotic|leda|danae|susanna)\b/i;
// Backs of sheets, scraps and quick studies: real works, but dull on a wall.
const SCRAP = /\b(recto|verso|fragments?|sketchbook|stud(?:y|ies) (?:of|for)|sketch(?:es)? (?:of|for))\b/i;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- Pasted links ----
const NOT_PUBLIC = new net.BlockList();
[['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]].forEach(([a, n]) => NOT_PUBLIC.addSubnet(a, n, 'ipv4'));
// IPv4 only: at home, IPv6 gives every device on the network a public-looking address.
const isPublic = (ip) => net.isIP(ip) === 4 && !NOT_PUBLIC.check(ip, 'ipv4');
class LinkError extends Error {}
const PRIVATE = 'That link points inside a private network, so it can\'t be used.';

function checkUrl(raw) {
  let u; try { u = new URL(String(raw || '').trim()); } catch (e) { throw new LinkError('That doesn\'t look like a web link. It should start with https://'); }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new LinkError('Only web links (https://) can be used.');
  if (u.username || u.password) throw new LinkError('Links with a user name or password in them can\'t be used.');
  if (u.port) throw new LinkError('Links with a port number in them can\'t be used.');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host) && !isPublic(host)) throw new LinkError(PRIVATE);
  return u;
}
// Handed to the connection itself, so the address that was checked is the address that is used.
function safeLookup(ok) {
  return (host, opts, cb) => dns.lookup(host, { family: 4, all: true }, (err, list) => {
    if (err) return cb(new LinkError('No website was found at that address.'));
    if (!list.length || !list.every((a) => ok(a.address))) return cb(new LinkError(PRIVATE));
    if (opts && opts.all) cb(null, list); else cb(null, list[0].address, 4);
  });
}
function requestOnce(u, o) {
  return new Promise((resolve, reject) => {
    const mod = u.protocol === 'https:' ? https : http;
    const req = mod.request(u, { method: 'GET', agent: o.agent || false, lookup: safeLookup(o.ok), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ' + CLIENT + ')', Accept: 'image/jpeg,image/png,image/webp;q=0.9,text/html;q=0.8', 'Accept-Encoding': 'identity' } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) { res.resume(); req.destroy(); return resolve({ to: res.headers.location }); }
      if (res.statusCode !== 200) { req.destroy(); return reject(new LinkError('That website answered with an error (' + res.statusCode + '). Some sites don\'t let other programs open their pictures.')); }
      const type = String(res.headers['content-type'] || '').toLowerCase(), html = /html/.test(type), max = html ? MAX_PAGE : MAX_PIC;
      const parts = []; let size = 0;
      res.on('data', (c) => {
        size += c.length;
        if (size > max) { req.destroy(); return reject(new LinkError('That picture is too big (' + (MAX_PIC / 1048576) + ' MB at most).')); }
        parts.push(c);
      });
      res.on('error', () => reject(new LinkError('The website stopped answering.')));
      res.on('end', () => {
        let body = Buffer.concat(parts);
        const enc = String(res.headers['content-encoding'] || '');
        try {
          if (enc === 'gzip') body = zlib.gunzipSync(body, { maxOutputLength: max });
          else if (enc === 'br') body = zlib.brotliDecompressSync(body, { maxOutputLength: max });
        } catch (e) { return reject(new LinkError('That website\'s answer could not be read.')); }
        resolve({ body, html });
      });
    });
    req.setTimeout(15000, () => req.destroy(new LinkError('That website took too long to answer.')));
    req.on('error', (e) => reject(e instanceof LinkError ? e : new LinkError('That website could not be opened.')));
    if (o.signal) o.signal.addEventListener('abort', () => req.destroy(new LinkError('That website took too long to answer.')), { once: true });
    req.end();
  });
}
// { body, html, url }. o.ok(address) says whether an address may be used.
async function fetchLink(raw, o) {
  let u = checkUrl(raw);
  for (let i = 0; i < 5; i++) {
    const r = await requestOnce(u, o);
    if (!r.to) return Object.assign(r, { url: u.href });
    let next; try { next = new URL(r.to, u).href; } catch (e) { throw new LinkError('That link leads nowhere.'); }
    u = checkUrl(next);
  }
  throw new LinkError('That link keeps sending us somewhere else.');
}
const unent = (s) => String(s).replace(/&#(\d+);/g, (m, n) => { try { return String.fromCodePoint(+n); } catch (e) { return ''; } }).replace(/&quot;/g, '"').replace(/&#x27;|&apos;/gi, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
// The picture a web page puts forward for sharing, and the page's title.
function pagePicture(html, base) {
  const meta = {};
  for (const tag of html.match(/<(?:meta|link)\b[^>]{1,4000}>/gi) || []) {
    const at = {}; tag.replace(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (m, k, a, b) => { at[k.toLowerCase()] = unent(a != null ? a : b); return m; });
    const k = String(at.property || at.name || at.rel || '').toLowerCase(), v = at.content || at.href;
    if (k && v && !meta[k]) meta[k] = v;
  }
  const pic = meta['og:image:secure_url'] || meta['og:image'] || meta['og:image:url'] || meta['twitter:image'] || meta['twitter:image:src'] || meta.image_src;
  const t = meta['og:title'] || (/<title[^>]*>([^<]{1,300})/i.exec(html) || [])[1] || '';
  let url = ''; try { url = pic ? new URL(pic, base).href : ''; } catch (e) { /* none */ }
  return { url, title: clean(unent(t)) };
}

// ---- Museums ----
async function getJson(url, body) {
  const headers = { Accept: 'application/json', 'User-Agent': CLIENT, 'AIC-User-Agent': CLIENT };
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(url, { method: body ? 'POST' : 'GET', headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw Object.assign(new Error('answered ' + res.status), { status: res.status });
  return res.json();
}
// Hanging scrolls and friezes make poor full-screen pictures; so do works with no size given as 0 (kept).
const shapeOk = (w, h) => !w || !h || (w / h < 2.4 && h / w < 2.2);
const AIC_TYPES = ['Painting', 'Print', 'Drawing and Watercolor'];

async function fromAic(c) {
  const a = c.aic || {}, filter = [{ term: { is_public_domain: true } }, { exists: { field: 'image_id' } }, { terms: { 'artwork_type_title.keyword': a.types || AIC_TYPES } }], must = [];
  if (a.from) filter.push({ range: { date_start: { gte: a.from } } }, { range: { date_end: { lte: a.to } } });
  if (a.style) must.push({ match_phrase: { style_titles: a.style } });
  if (a.term) must.push({ match_phrase: { term_titles: a.term } });
  if (a.place) must.push({ bool: { should: [].concat(a.place).map((p) => ({ match_phrase: { place_of_origin: p } })), minimum_should_match: 1 } });
  if (!c.aic) must.push(c.group === 'artist' ? { match_phrase: { artist_title: c.q } } : { multi_match: { query: c.q, type: 'phrase', fields: ['title^3', 'term_titles^2', 'artist_title', 'style_titles', 'place_of_origin'] } });
  const d = await getJson('https://api.artic.edu/api/v1/artworks/search', { limit: 100, fields: ['id', 'title', 'image_id', 'artist_title', 'date_display', 'term_titles', 'thumbnail'], query: { bool: { filter, must } } });
  return (d.data || []).filter((x) => /^[0-9a-f-]{36}$/.test(x.image_id || '')).map((x) => {
    const iiif = 'https://www.artic.edu/iiif/2/' + x.image_id + '/full/', th = x.thumbnail || {};
    return { id: 'm-a' + x.id, t: clean(x.title), by: clean(x.artist_title, 80), d: clean(x.date_display, 40), w: Number(th.width) || 0, h: Number(th.height) || 0,
      n: NUDE.test(x.title + ' ' + (x.term_titles || []).join(' ')) ? 1 : 0, th: iiif + '400,/0/default.jpg', s: iiif + '843,/0/default.jpg', l: iiif + '1686,/0/default.jpg' };
  }).filter((x) => shapeOk(x.w, x.h) && !SCRAP.test(x.t)).slice(0, PER_MUSEUM);
}

// The Met turns callers away (403) for a moment when they ask too fast.
async function metJson(url) {
  for (let i = 0; ; i++) {
    try { return await getJson('https://collectionapi.metmuseum.org/public/collection/' + url); }
    catch (e) { if (i >= 3 || ![403, 429].includes(e.status)) throw e; await wait(3000 * (i + 1)); }
  }
}
let metLine = Promise.resolve();
// One collection at a time, so ticking several boxes doesn't ask for hundreds of works at once.
function fromMet(c) { const p = metLine.then(() => metWorks(c)); metLine = p.catch(() => {}); return p; }
async function metWorks(c) {
  const q = c.met || (c.group === 'artist' ? 'artistOrCulture=true&' : '') + 'q=' + encodeURIComponent(c.q);
  const d = await metJson('v1.1/search?hasImages=true&' + q + '&limit=140');
  const ids = (d.objectIDs || []).slice(), out = [], who = plain(c.q).split(' ').pop();
  let failed = null;
  // The search only gives numbers, and can't leave out works that aren't public domain, so each one is read.
  async function reader() {
    while (ids.length && out.length < PER_MUSEUM && !failed) {
      const id = ids.shift(); let x;
      try { x = await metJson('v1/objects/' + Number(id)); } catch (e) { if (e.status !== 404) failed = e; continue; }
      if (!x.isPublicDomain || !x.primaryImage || !/painting|print|drawing|album/i.test((x.classification || '') + ' ' + (x.objectName || ''))) continue;
      if (c.group === 'artist' && !plain(x.artistDisplayName).includes(who)) continue;
      const small = x.primaryImageSmall || x.primaryImage, t = clean(x.title); if (SCRAP.test(t)) continue;
      out.push({ id: 'm-m' + Number(x.objectID), t, by: clean(x.artistDisplayName, 80), d: clean(x.objectDate, 40), w: 0, h: 0,
        n: NUDE.test(x.title + ' ' + (x.tags || []).map((g) => g.term).join(' ')) ? 1 : 0, th: small, s: small, l: x.primaryImage });
      await wait(40);
    }
  }
  await Promise.all([reader(), reader(), reader()]);
  if (failed) throw Object.assign(failed, { items: out });   // read() keeps what there is and tries again later
  return out.slice(0, PER_MUSEUM);
}

async function fromCma(c) {
  const q = c.cma || (c.group === 'artist' ? 'artists=' : 'q=') + encodeURIComponent(c.q);
  const d = await getJson('https://openaccess-api.clevelandart.org/api/artworks/?cc0&has_image=1&limit=150&fields=id,title,type,creation_date,creators,images,share_license_status&' + q);
  return (d.data || []).filter((x) => x.share_license_status === 'CC0' && x.images && x.images.web && /^(painting|print|drawing|watercolor|portfolio)$/i.test(x.type || '')).map((x) => {
    const web = x.images.web, big = x.images.print || web, by = ((x.creators || [])[0] || {}).description || '';
    return { id: 'm-c' + Number(x.id), t: clean(x.title), by: clean(by.replace(/\s*\(.*$/, ''), 80), d: clean(x.creation_date, 40), w: Number(web.width) || 0, h: Number(web.height) || 0, n: NUDE.test(x.title) ? 1 : 0, th: web.url, s: web.url, l: big.url };
  }).filter((x) => shapeOk(x.w, x.h) && !SCRAP.test(x.t)).slice(0, PER_MUSEUM);
}
const MUSEUMS = [['a', 'Art Institute of Chicago', fromAic], ['m', 'The Met', fromMet], ['c', 'Cleveland Museum of Art', fromCma]];
const PIC_HOSTS = ['www.artic.edu', 'images.metmuseum.org', 'openaccess-cdn.clevelandart.org'];
const picUrl = (s) => { try { const u = new URL(s); return u.protocol === 'https:' && PIC_HOSTS.includes(u.hostname) ? u.href : ''; } catch (e) { return ''; } };

// h: { DATA_DIR, rec(id), save(), dirFor(id), full(id, extra), fullMsg(), sniff(buf), canEdit(session, cu), readRaw,
//      cfgUser, getSession, sameOrigin, json, readJson }
function createArt(h) {
  const root = h.DATA_DIR ? path.join(h.DATA_DIR, 'art') : '', pics = root ? path.join(root, 'pics') : '';
  const listFile = root ? path.join(root, 'lists.json') : '';
  let lists = {};
  try { if (listFile && fs.existsSync(listFile)) lists = JSON.parse(fs.readFileSync(listFile, 'utf8')) || {}; } catch (e) { console.warn('[art] could not read lists.json:', e.message); }
  function saveLists() {
    if (!listFile) return;
    try { fs.mkdirSync(root, { recursive: true }); fs.writeFileSync(listFile + '.tmp', JSON.stringify(lists)); fs.renameSync(listFile + '.tmp', listFile); } catch (e) { console.warn('[art] could not save:', e.message); }
  }
  function of(id) {
    const r = h.rec(id); let a = r.art;
    if (!a || typeof a !== 'object') a = r.art = {};
    ['on', 'custom', 'hide', 'finds'].forEach((k) => { if (!Array.isArray(a[k])) a[k] = []; });
    return a;
  }

  // ---- Lists of works ----
  const busy = new Map();
  const defOf = (a, id) => BY_ID.get(id) || a.custom.map((c) => ({ id: c.id, name: c.q, q: c.q, group: c.artist ? 'artist' : 'search' })).find((c) => c.id === id);
  function read(c) {
    if (busy.has(c.id)) return busy.get(c.id);
    const job = (async () => {
      const old = lists[c.id] || { items: [] }, items = [], bad = [];
      await Promise.all(MUSEUMS.map(async ([k, name, get]) => {
        let got; try { got = await get(c); } catch (e) { bad.push(name + ' ' + (e.name === 'TimeoutError' ? 'took too long' : String(e.message || e).slice(0, 80))); const was = old.items.filter((x) => x.id[2] === k); got = (e.items || []).length > was.length ? e.items : was; }
        got.forEach((x) => { if (picUrl(x.s) && picUrl(x.l)) items.push(x); });
        // The first time, each museum's works can be used as soon as they are in (at 0 = still reading).
        if (!old.at) lists[c.id] = { at: 0, items: items.slice(), error: '' };
      }));
      const seen = new Set();
      const L = lists[c.id] = { at: Date.now(), items: items.filter((x) => !seen.has(x.id) && seen.add(x.id)), error: bad.join('; ') };
      saveLists();
      return L;
    })().finally(() => busy.delete(c.id));
    busy.set(c.id, job);
    return job;
  }
  // What is known now; an old or missing list is read again in the background.
  function listOf(c) {
    const L = lists[c.id];
    if (!L || Date.now() - L.at > (L.error ? RETRY_MS : LIST_TTL)) read(c).catch(() => {});
    return L;
  }
  function works(a, c) {
    const L = listOf(c), hide = new Set(a.hide);
    return ((L && L.items) || []).filter((x) => !hide.has(x.id) && (a.nudes || !x.n));
  }
  const collections = (a) => a.on.map((id) => defOf(a, id)).filter(Boolean);

  // For photos.js listFor: adds the set's pictures to info ({ sources, loading, errors }) and returns them.
  function list(uid, set, info) {
    const a = of(uid), out = [];
    if (set === 'all' ? !a.inAll : !/^art-/.test(set)) return out;
    const one = set === 'all' || set === 'art-all' ? '' : set.slice(4), seen = new Set();
    if ((!one && a.finds.length) || one === 'finds') { info.sources++; a.finds.forEach((f) => out.push({ id: f.id, w: f.w || 0, h: f.h || 0, date: '' })); }
    for (const c of collections(a)) {
      if (one && c.id !== one) continue;
      info.sources++;
      const got = works(a, c), L = lists[c.id];
      got.forEach((x) => { if (!seen.has(x.id)) { seen.add(x.id); out.push({ id: x.id, w: x.w, h: x.h, date: '' }); } });
      if (!L || !L.at) info.loading++;
      else if (!got.length && L.error) info.errors.push(c.name + ': ' + L.error);
    }
    return out;
  }

  // ---- Museum pictures, kept on disk while there is room ----
  let used = -1;
  function prune() {
    try {
      const all = fs.readdirSync(pics).map((n) => { const s = fs.statSync(path.join(pics, n)); return { n, size: s.size, at: s.mtimeMs }; }).sort((x, y) => x.at - y.at);
      used = all.reduce((n, x) => n + x.size, 0);
      while (used > PIC_CACHE * 0.9 && all.length) { const x = all.shift(); fs.unlinkSync(path.join(pics, x.n)); used -= x.size; }
    } catch (e) { used = 0; }
  }
  // One picture at a time from each museum, which is what they ask of programs that keep copies.
  const lines = new Map(), getting = new Map();
  function inLine(host, job) { const p = (lines.get(host) || Promise.resolve()).then(job, job); lines.set(host, p.catch(() => {})); return p; }
  async function download(url) {
    const res = await fetch(url, { headers: { 'User-Agent': CLIENT, 'AIC-User-Agent': CLIENT }, signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error('answered ' + res.status);
    if (Number(res.headers.get('content-length')) > MAX_PIC) throw new Error('too big');
    const buf = Buffer.from(await res.arrayBuffer()), ext = h.sniff(buf);
    if (!ext || buf.length > MAX_PIC) throw new Error('not a picture');
    return { buf, ext };
  }
  function museumPic(x, large) {
    const name = x.id + (large ? '-l' : '-s'), file = pics ? path.join(pics, name) : '';
    if (file) try { const buf = fs.readFileSync(file), now = new Date(); fs.utimes(file, now, now, () => {}); return Promise.resolve({ buf, ext: h.sniff(buf) || 'jpg' }); } catch (e) { /* not kept */ }
    if (getting.has(name)) return getting.get(name);
    const url = picUrl(large ? x.l : x.s);
    const job = inLine(new URL(url).hostname, () => download(url)).then((r) => {
      if (file) try { if (used < 0) { fs.mkdirSync(pics, { recursive: true }); prune(); } fs.writeFileSync(file, r.buf); used += r.buf.length; if (used > PIC_CACHE) prune(); } catch (e) { /* shown, not kept */ }
      return r;
    }).finally(() => getting.delete(name));
    getting.set(name, job);
    return job;
  }
  const findFile = (uid, f) => path.join(h.dirFor(uid), f.id + '.' + f.ext);
  // For /api/photo: { buf, ext }, or null when the profile has no such picture.
  async function picture(uid, id, w) {
    const a = of(uid);
    if (/^k-[0-9a-f]{10}$/.test(id)) {
      const f = a.finds.find((x) => x.id === id); if (!f) return null;
      try { return { buf: fs.readFileSync(findFile(uid, f)), ext: f.ext }; } catch (e) { return null; }
    }
    if (!/^m-[amc]\d{1,9}$/.test(id)) return null;
    for (const c of collections(a)) {
      const x = works(a, c).find((y) => y.id === id); if (!x) continue;
      if (w > 900) try { return await museumPic(x, true); } catch (e) { /* the smaller one instead */ }
      return museumPic(x, false);
    }
    return null;
  }

  // ---- Settings ----
  function countOf(a, c) { const L = lists[c.id]; return L ? works(a, c).length : null; }
  function view(cu) {
    const a = of(cu.id), row = (c) => ({ id: c.id, name: c.name, group: c.group, on: a.on.includes(c.id), count: a.on.includes(c.id) ? countOf(a, c) : null, busy: busy.has(c.id), error: (lists[c.id] || {}).error || '' });
    return { ok: true, canKeep: !!h.DATA_DIR, inAll: !!a.inAll, nudes: !!a.nudes, collections: CATALOG.map(row).concat(a.custom.map((c) => Object.assign(row(defOf(a, c.id)), { group: 'own' }))),
      finds: a.finds.map((f) => ({ id: f.id, name: f.name || '', from: f.from || '', w: f.w || 0, size: f.size || 0 })), storage: h.storageOf(cu.id) };
  }
  // Adds a link's picture to a profile. Mantel's own public address is off limits too: at home it is the router.
  async function addFind(uid, raw, ownHost) {
    const own = new Set();
    try { (await dns.promises.lookup(ownHost, { family: 4, all: true })).forEach((x) => own.add(x.address)); } catch (e) { /* no name, or an address */ }
    const o = { ok: (ip) => isPublic(ip) && !own.has(ip), signal: AbortSignal.timeout(40000) };
    let r = await fetchLink(raw, o), title = '';
    const from = new URL(r.url).hostname.replace(/^www\./, '');
    if (r.html) {
      const p = pagePicture(r.body.toString('utf8'), r.url); title = p.title;
      if (!p.url) throw new LinkError('No picture was found on that page. Open the picture itself, copy its address and paste that.');
      r = await fetchLink(p.url, o);
    }
    const ext = h.sniff(r.body);
    if (!ext) throw new LinkError('That link isn\'t a JPEG, PNG or WebP picture.');
    if (h.full(uid, r.body.length)) throw new LinkError(h.fullMsg());
    if (!title) { try { title = decodeURIComponent(new URL(r.url).pathname.split('/').pop()).replace(/\.\w+$/, '').replace(/[_+-]+/g, ' '); } catch (e) { /* none */ } }
    const f = { id: 'k-' + crypto.randomBytes(5).toString('hex'), ext, name: clean(title, 120), from: clean(from, 80), at: Date.now(), size: r.body.length, w: 0, h: 0 };
    fs.mkdirSync(h.dirFor(uid), { recursive: true });
    fs.writeFileSync(findFile(uid, f), r.body);
    of(uid).finds.push(f); h.save();
    return f;
  }
  const adding = new Set();

  async function handle(req, res, u, p) {
    const s = h.getSession(req), post = req.method === 'POST';
    const no = (code, error) => { h.json(res, { ok: false, error }, code); return true; };
    if (!s) return no(401, 'Sign in first');
    const raw = p === '/api/art/find/smaller';
    if (raw && (!post || !h.sameOrigin(req))) return no(403, 'bad origin');
    let b = {};
    if (post && !raw) { b = await h.readJson(req, res); if (!b) return true; }
    const cu = h.cfgUser(String((post && !raw ? b.user : u.searchParams.get('user')) || ''));
    if (!h.canEdit(s, cu)) return no(403, 'Not allowed');
    const a = of(cu.id), done = () => { h.save(); h.json(res, view(cu)); return true; };

    if (!post) {
      if (p === '/api/art/settings') { collections(a).forEach(listOf); h.json(res, view(cu)); return true; }
      if (p === '/api/art/pictures') {
        const c = defOf(a, String(u.searchParams.get('id') || '')); if (!c) return no(404, 'No such collection');
        const L = lists[c.id] || await read(c), hide = new Set(a.hide);
        h.json(res, { ok: true, id: c.id, name: c.name, error: L.error || '', pictures: L.items.filter((x) => a.nudes || !x.n).map((x) => ({ id: x.id, t: x.t, by: x.by, d: x.d, th: picUrl(x.th), hidden: hide.has(x.id) })) });
        return true;
      }
      return no(404, 'Not found');
    }
    if (p === '/api/art/settings') {
      if (Array.isArray(b.on)) a.on = b.on.map(String).filter((x, i, l) => l.indexOf(x) === i && defOf(a, x));
      if (typeof b.inAll === 'boolean') a.inAll = b.inAll;
      if (typeof b.nudes === 'boolean') a.nudes = b.nudes;
      collections(a).forEach(listOf);
      return done();
    }
    if (p === '/api/art/add') {
      const q = clean(b.text, 60); if (q.length < 3) return no(400, 'Type an artist, a style or a subject.');
      const artist = b.kind === 'artist', w = plain(q);
      const cat = CATALOG.find((c) => plain(c.name) === w || (artist && c.group === 'artist' && plain(c.name).split(' ').pop() === w));
      if (cat) { if (!a.on.includes(cat.id)) a.on.push(cat.id); listOf(cat); return done(); }
      if (a.custom.some((c) => plain(c.q) === w && !!c.artist === artist)) return no(400, 'That one is already in your list.');
      if (a.custom.length >= MAX_CUSTOM) return no(400, MAX_CUSTOM + ' of your own collections at most. Remove one first.');
      const c = { id: 'q-' + crypto.createHash('sha1').update((artist ? 'a:' : 's:') + plain(q)).digest('hex').slice(0, 10), q, artist };
      const got = await read({ id: c.id, name: q, q, group: artist ? 'artist' : 'search' });
      // The museums' name searches are loose, so an artist counts only when works really carry that name.
      const found = artist ? got.items.some((x) => plain(q).split(' ').every((w) => plain(x.by).includes(w))) : got.items.length > 0;
      if (!found) {
        if (!a.custom.some((x) => x.id === c.id)) { delete lists[c.id]; saveLists(); }
        return no(404, got.error ? 'The museums could not be read just now (' + got.error + '). Try again later.' : 'The museums have nothing free to use ' + (artist ? 'by an artist called' : 'for') + ' “' + q + '”. They can only share art that is out of copyright, so most artists of the last hundred years are missing.');
      }
      if (!a.custom.some((x) => x.id === c.id)) { a.custom.push(c); a.on.push(c.id); }
      return done();
    }
    if (p === '/api/art/remove') { const id = String(b.id || ''); a.custom = a.custom.filter((c) => c.id !== id); a.on = a.on.filter((x) => x !== id); if (/^q-/.test(id)) { delete lists[id]; saveLists(); } return done(); }
    if (p === '/api/art/hide') {
      const id = String(b.id || ''); if (!/^m-[amc]\d{1,9}$/.test(id)) return no(400, 'No such picture');
      a.hide = a.hide.filter((x) => x !== id); if (b.hide) a.hide = a.hide.concat(id).slice(-MAX_HIDE);
      return done();
    }
    if (p === '/api/art/find') {
      if (!h.DATA_DIR) return no(400, 'Keeping pictures needs a data folder (DATA_DIR) on the server.');
      if (a.finds.length >= MAX_FINDS) return no(400, 'This profile already has ' + MAX_FINDS + ' finds. Delete some first.');
      if (h.full(cu.id)) return no(400, h.fullMsg());
      if (adding.has(cu.id)) return no(429, 'Still fetching the last one.');
      adding.add(cu.id);
      let f;
      try { f = await addFind(cu.id, b.url, String(req.headers.host || '').replace(/:\d+$/, '')); }
      catch (e) { if (!(e instanceof LinkError)) console.warn('[art] link failed:', e.message); return no(400, e instanceof LinkError ? e.message : 'That picture could not be kept.'); }
      finally { adding.delete(cu.id); }
      h.json(res, Object.assign(view(cu), { added: f.id })); return true;
    }
    if (p === '/api/art/find/delete') {
      const f = a.finds.find((x) => x.id === String(b.id || ''));
      if (f) { try { fs.unlinkSync(findFile(cu.id, f)); } catch (e) { /* gone */ } a.finds = a.finds.filter((x) => x !== f); }
      return done();
    }
    if (raw) {
      const f = a.finds.find((x) => x.id === String(u.searchParams.get('id') || '')); if (!f) return no(404, 'No such picture');
      let buf; try { buf = await h.readRaw(req, MAX_PIC); } catch (e) { return no(413, 'too big'); }
      if (h.sniff(buf) !== 'jpg' || buf.length > (f.size || Infinity)) return no(415, 'Only a smaller JPEG');
      const old = findFile(cu.id, f), num = (k) => Math.max(0, Math.min(20000, parseInt(u.searchParams.get(k), 10) || 0));
      const keep = Object.assign({}, f, { ext: 'jpg' });
      try { fs.writeFileSync(findFile(cu.id, keep) + '.tmp', buf); fs.renameSync(findFile(cu.id, keep) + '.tmp', findFile(cu.id, keep)); if (f.ext !== 'jpg') fs.unlinkSync(old); } catch (e) { return no(500, 'Could not save the picture'); }
      Object.assign(f, { ext: 'jpg', size: buf.length, w: num('w'), h: num('h') });
      return done();
    }
    return no(404, 'Not found');
  }
  const findSizes = (uid) => { const a = of(uid); let used2 = 0; a.finds.forEach((f) => { try { used2 += fs.statSync(findFile(uid, f)).size; } catch (e) { /* gone */ } }); return { art: used2, artCount: a.finds.length }; };
  return { handle, list, picture, findSizes };
}

module.exports = { createArt, CATALOG, test: { fetchLink, checkUrl, isPublic, pagePicture, fromAic, fromMet, fromCma } };
