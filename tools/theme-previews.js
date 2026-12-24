// Takes the little screen pictures shown in Settings > Theme and Settings > Themes: one per built-in theme and clock,
// public/themes/previews/<theme>-<clock>.webp (640x360), the Now Playing screen with the album art, the clock and Song Info.
// Run it again when a theme's looks change or a theme is added. A theme without a picture still works: Settings then
// shows a small live preview instead.
//
// Needs Playwright with Chromium (not a dependency of the app) and a running server:
//   PLEX_BASE_URL=http://127.0.0.1:1 PLEX_TOKEN=x PLEX_USERNAME=demo DATA_DIR=/tmp/np-demo node server.js
//   node tools/theme-previews.js [http://127.0.0.1:8097] [theme id ...]
// The Photos theme shows a profile's own photos: PHOTO=/path/to/any.jpg stands in for them (without it the picture shows
// the background it has when no photos are connected).
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const base = /^https?:/.test(process.argv[2] || '') ? process.argv[2].replace(/\/+$/, '') : 'http://127.0.0.1:8097';
const only = process.argv.slice(2).filter((x) => !/^https?:/.test(x));
const OUT = path.join(__dirname, '..', 'public', 'themes', 'previews');
const PAGES = 4;

const jobs = [];
require('../public/themes/builtin.js').filter((x) => x.kind === 'bundle' && (!only.length || only.includes(x.id))).forEach((b) => {
  const of = (kind) => b.items.filter((k) => k.startsWith(kind + ':')).map((k) => k.slice(kind.length + 1));
  of('face').forEach((face) => {
    const q = new URLSearchParams({ preview: 'chime', pvscreen: 'np', np: b.artStyle || 'standard', nplayout: 'triple', npslots: 'art,clock,info', face });
    [['npbg', 'background'], ['artframe', 'frame'], ['panel', 'panel']].forEach(([p, kind]) => { if (of(kind)[0]) q.set(p, of(kind)[0]); });
    jobs.push({ name: b.id + '-' + face, url: base + '/?' + q });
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
        await page.goto(j.url); await page.waitForTimeout(6000);
        const png = (await page.screenshot()).toString('base64');
        // The browser shrinks and encodes the picture, so no image library is needed.
        const webp = await enc.evaluate(async (b64) => {
          const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
          const c = document.createElement('canvas'); c.width = 640; c.height = 360;
          const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 640, 360);
          return c.toDataURL('image/webp', 0.82).split(',')[1];
        }, png);
        fs.writeFileSync(path.join(OUT, j.name + '.webp'), Buffer.from(webp, 'base64'));
        console.log(j.name);
      } catch (e) { failed++; console.error(j.name + ': ' + e.message); }
    }
  }));
  await browser.close();
  if (failed) process.exit(1);
})();
