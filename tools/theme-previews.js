// Takes the little screen pictures shown in Settings > Theme and Settings > Themes: one per built-in theme and clock,
// public/themes/previews/<theme>-<clock>.webp (640x360), the Now Playing screen with the album art, the clock and Song Info.
// Run it again when a theme's looks change or a theme is added. A theme without a picture still works: Settings then
// shows a small live preview instead.
//
// With --parts it takes the pictures the theme builder shows instead (Settings > Theme > Custom Themes): one per part,
// public/themes/parts/<kind>-<id>.webp. Backgrounds are 400x225, the other parts 400x300 on a soft, plain backdrop.
//
// Needs Playwright with Chromium (not a dependency of the app) and a running server:
//   PLEX_BASE_URL=http://127.0.0.1:1 PLEX_TOKEN=x PLEX_USERNAME=demo DATA_DIR=/tmp/np-demo node server.js
//   node tools/theme-previews.js [http://127.0.0.1:8097] [theme id ...]
//   node tools/theme-previews.js --parts [http://127.0.0.1:8097] [kind, kind-id or theme id ...]
// Cover Mosaic and Sliding Tiles show a person's own album covers: made-up ones stand in for them (sampleCover below).
// The Photos theme shows a profile's own photos: PHOTO=/path/to/any.jpg stands in for them (without it the picture shows
// the background it has when no photos are connected).
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const base = /^https?:/.test(process.argv[2] || '') ? process.argv[2].replace(/\/+$/, '') : 'http://127.0.0.1:8097';
const PARTS = process.argv.includes('--parts');
const only = process.argv.slice(2).filter((x) => !/^(https?:|--)/.test(x));
const OUT = path.join(__dirname, '..', 'public', 'themes', PARTS ? 'parts' : 'previews');
const PAGES = 4, COVERS = 40;

// A made-up album cover (never a real one): five simple designs in many colours.
function sampleCover(i) {
  const r = (k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); };
  const c = (a, s, l) => `hsl(${Math.round(r(1) * 360 + a) % 360} ${s}% ${Math.round(l)}%)`, list = (n, f) => Array.from({ length: n }, (_, j) => f(j)).join('');
  const art = [
    () => `<circle cx="${100 + r(2) * 200}" cy="${110 + r(3) * 120}" r="${50 + r(4) * 50}" fill="${c(40, 75, 68)}"/><path d="M0 290L90 200L180 270L290 170L400 280V400H0Z" fill="${c(200, 40, 18)}"/>`,
    () => list(9, (j) => `<rect x="${j * 45}" width="${15 + r(j + 5) * 28}" height="400" fill="${c(j * 14, 55, 30 + r(j) * 45)}"/>`),
    () => list(11, (j) => `<circle cx="200" cy="200" r="${180 - j * 16}" fill="${c(j * 9, 50, j % 2 ? 72 : 32)}"/>`),
    () => list(36, (j) => `<circle cx="${r(j + 9) * 400}" cy="${r(j + 77) * 400}" r="${8 + r(j + 3) * 46}" fill="${c(r(j) * 60, 50, 25 + r(j + 2) * 55)}" fill-opacity=".7"/>`),
    () => `<path d="M0 400A400 400 0 0 1 400 0V120A280 280 0 0 0 120 400Z" fill="${c(180, 45, 60)}"/><path d="M200 400A200 200 0 0 1 400 200V290A110 110 0 0 0 290 400Z" fill="${c(30, 65, 62)}"/>`,
  ][i % 5]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><rect width="400" height="400" fill="${c(0, 45, [16, 46, 80][i % 3])}"/>${art}</svg>`;
}

// Background pictures are shown small, so they are taken with less of the dimming that keeps widgets readable.
const BRIGHT = ':root{--scrimo:.25!important;--dimc:0!important;--dime:.2!important}';

const jobs = [];
const BUILTIN = require('../public/themes/builtin.js');
if (PARTS) {
  const bundleOf = (k) => (BUILTIN.find((b) => b.kind === 'bundle' && b.items.includes(k)) || {}).id;
  const list = BUILTIN.filter((x) => x.kind !== 'bundle').map((x) => [x.kind, x.id])
    .concat(require('../public/scenes/manifest.js').map((x) => ['background', x.id]), [['panel', 'none']],
      require('../themes.js').ART_STYLES.map((x) => ['style', x]));
  const LOOK = {
    background: { npslots: 'none', param: 'npbg' }, face: { npslots: 'clock', param: 'face', panel: 'none', npbg: 'album' },
    frame: { npslots: 'art', param: 'artframe', npbg: 'album' }, panel: { npslots: 'info', param: 'panel', npbg: 'album' },
    style: { npslots: 'art', param: 'np', npbg: 'album', artframe: 'clean' },
  };
  const ZOOM = { face: 1.12, 'face:time': 1.35, frame: 1.12, style: 1.1 };
  list.filter(([kind, id]) => !only.length || only.some((o) => o === kind || o === kind + '-' + id || o === bundleOf(kind + ':' + id))).forEach(([kind, id]) => {
    const { param, ...rest } = LOOK[kind];
    const q = new URLSearchParams(Object.assign({ preview: 'chime', pvscreen: 'np', np: 'standard', nplayout: 'single' }, rest, { [param]: id }));
    const time = kind === 'face' && (/^(flip|digital)$/.test(id) || (BUILTIN.find((x) => x.kind === kind && x.id === id) || {}).time);   // these are wide and low
    const wall = kind === 'background' && id === 'mosaic', covers = wall || id === 'tiles' || (kind === 'face' && /^(covers|slide)/.test(id));
    if (covers) q.set('pvlive', '1');
    jobs.push({ name: kind + '-' + id, url: base + '/?' + q, covers, bright: kind === 'background', wait: wall ? 45000 : 4500, w: 400, h: kind === 'background' ? 225 : 300, zoom: ZOOM[kind + (time ? ':time' : '')] || 1 });
  });
} else BUILTIN.filter((x) => x.kind === 'bundle' && (!only.length || only.includes(x.id))).forEach((b) => {
  const of = (kind) => b.items.filter((k) => k.startsWith(kind + ':')).map((k) => k.slice(kind.length + 1));
  of('face').forEach((face) => {
    const q = new URLSearchParams({ preview: 'chime', pvscreen: 'np', np: b.artStyle || 'standard', nplayout: 'triple', npslots: 'art,clock,info', face });
    [['npbg', 'background'], ['artframe', 'frame'], ['panel', 'panel']].forEach(([p, kind]) => { if (of(kind)[0]) q.set(p, of(kind)[0]); });
    const wall = of('background')[0] === 'mosaic', covers = wall || of('background')[0] === 'tiles';
    if (covers) q.set('pvlive', '1');   // the kind of preview that asks for the profile's covers
    jobs.push({ name: b.id + '-' + face, url: base + '/?' + q, covers, wait: wall ? 45000 : 6000, w: 640, h: 360 });   // the wall fills one cover at a time
  });
});

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, timezoneId: 'UTC' });
  // The clocks show about 10:09, so the hands leave the dial clear.
  await ctx.addInitScript(() => {
    const Real = Date, off = Real.UTC(2027, 5, 15, 10, 9, 24) - Real.now();
    window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off); } static now() { return Real.now() + off; } };
  });
  if (jobs.some((j) => j.covers)) {
    const top = Array.from({ length: COVERS }, (_, i) => 'sample/' + i);
    await ctx.route('**/api/stats*', (r) => r.fulfill({ json: { ready: true, topArtists: [], topTracks: [], topAlbums: [], mosaic: top, mosaicPools: { top } } }));
    await ctx.route('**/art?path=sample*', (r) => r.fulfill({ contentType: 'image/svg+xml', body: sampleCover(+/sample%2F(\d+)/.exec(r.request().url())[1]) }));
  }
  if (process.env.PHOTO) {
    await ctx.route('**/api/photos?*', (r) => r.fulfill({ json: { status: 'ok', photos: [{ id: 'sample', date: '' }] } }));
    await ctx.route('**/api/photo?*', (r) => r.fulfill({ path: process.env.PHOTO, contentType: 'image/jpeg' }));
  }
  const enc = await ctx.newPage();
  let failed = 0;
  await Promise.all(Array.from({ length: PAGES }, async () => {
    const page = await ctx.newPage();
    for (let j; (j = jobs.shift());) {
      try {
        await page.goto(j.url); if (j.bright) await page.addStyleTag({ content: BRIGHT }); await page.waitForTimeout(j.wait);
        const png = (await page.screenshot()).toString('base64');
        // The browser shrinks and encodes the picture, so no image library is needed.
        const webp = await enc.evaluate(async ([b64, w, h, zoom]) => {
          const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; // The middle of the screen, as wide as the picture's shape asks for.
          const sw = Math.min(im.width, im.height * w / h) / zoom, sh = sw * h / w;
          x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, w, h);
          return c.toDataURL('image/webp', 0.82).split(',')[1];
        }, [png, j.w, j.h, j.zoom || 1]);
        fs.writeFileSync(path.join(OUT, j.name + '.webp'), Buffer.from(webp, 'base64'));
        console.log(j.name);
      } catch (e) { failed++; console.error(j.name + ': ' + e.message); }
    }
  }));
  await browser.close();
  if (failed) process.exit(1);
})();
