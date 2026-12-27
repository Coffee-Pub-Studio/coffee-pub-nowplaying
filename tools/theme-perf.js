// Measures how much work each theme part and each whole theme is for a display, and writes public/themes/perf.json.
// The server turns those scores into the Low / Medium / High ratings in Settings (see LEVELS in themes.js).
// Run it again for a theme when its looks change or when one is added; the rest of the file is kept.
//
// Every run is the same: the Now Playing screen at 1920x1080, nothing drawn by a graphics card, so the processor time
// of the browser covers all of the drawing. The score is the processor time used per second, in percent of one core of
// the machine it ran on: only good for comparing themes with each other, so measure a new theme on a machine that gives
// background:xmas and background:halloween about the scores they have in the file.
//
//   background: alone. face, style: over a still Blurred Album.
//   frame, panel: over a moving background (OVER), less what that background costs alone; clear glass has to be drawn
//   again with everything that moves behind it.
//   theme: art, clock and Song Info side by side with all of the theme's parts, at Full and at Balanced.
//
// Needs Playwright with Chromium (not a dependency of the app), Linux, and a running server:
//   PLEX_BASE_URL=http://127.0.0.1:1 PLEX_TOKEN=x PLEX_USERNAME=demo DATA_DIR=/tmp/np-demo node server.js
//   node tools/theme-perf.js [http://127.0.0.1:8097] [kind, kind:id or theme id ...]
// JOBS=2 or 3 runs that many at once: quicker, and the busiest parts come out a little higher.
// Made-up covers and photos stand in for a person's own.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const base = /^https?:/.test(process.argv[2] || '') ? process.argv[2].replace(/\/+$/, '') : 'http://127.0.0.1:8097';
const only = process.argv.slice(2).filter((x) => !/^(https?:|--)/.test(x));
const OUT = process.env.OUT || path.join(__dirname, '..', 'public', 'themes', 'perf.json');
const SETTLE = 3500, MEASURE = 4000, COVERS = 40, OVER = 'pat-waves';
const AT_ONCE = Math.max(1, +process.env.JOBS || 1);   // browsers side by side: leave a core or more for each

const BUILTIN = require('../public/themes/builtin.js');
const BUNDLES = BUILTIN.filter((x) => x.kind === 'bundle');
const bundleOf = (k) => (BUNDLES.find((b) => b.items.includes(k)) || {}).id;
const url = (q) => base + '/?' + new URLSearchParams(Object.assign({ preview: 'chime', pvscreen: 'np', np: 'standard' }, q));
const LOOK = {
  background: { npslots: 'none', param: 'npbg' }, face: { npslots: 'clock', param: 'face', panel: 'none', npbg: 'album' },
  frame: { npslots: 'art', param: 'artframe', npbg: OVER, less: true }, panel: { npslots: 'info', param: 'panel', npbg: OVER, less: true },
  style: { npslots: 'art', param: 'np', npbg: 'album', artframe: 'clean' },
};
const jobs = [];
const parts = BUILTIN.filter((x) => x.kind !== 'bundle').map((x) => [x.kind, x.id])
  .concat(require('../public/scenes/manifest.js').map((x) => ['background', x.id]), require('../themes.js').ART_STYLES.map((x) => ['style', x]));
parts.forEach(([kind, id]) => {
  const key = kind + ':' + id;
  if (only.length && !only.some((o) => o === kind || o === key || o === bundleOf(key))) return;
  const { param, less, ...rest } = LOOK[kind];
  jobs.push({ key, less, set: 'parts', url: url(Object.assign({ nplayout: 'single' }, rest, { [param]: id })), covers: /:(mosaic|tiles|covers|slide)/.test(key) });
});
BUNDLES.filter((b) => !only.length || only.includes('theme') || only.includes(b.id)).forEach((b) => {
  const first = (kind) => (b.items.find((k) => k.startsWith(kind + ':')) || '').slice(kind.length + 1);
  ['full', 'balanced'].forEach((perf) => jobs.push({ key: b.id, set: perf === 'full' ? 'themes' : 'balanced', covers: /mosaic|tiles/.test(first('background')),
    url: url({ np: b.artStyle || 'standard', nplayout: 'triple', npslots: 'art,clock,info', npbg: first('background'), face: first('face'), artframe: first('frame'), panel: first('panel'), perf }) }));
});

// Processor time (in clock ticks, 100 a second) used so far by a process and everything it started.
function ticks(root) {
  const kids = {}, stat = {}; let total = 0;
  fs.readdirSync('/proc').filter((x) => /^\d+$/.test(x)).forEach((pid) => {
    try { const s = fs.readFileSync('/proc/' + pid + '/stat', 'utf8'), f = s.slice(s.lastIndexOf(')') + 2).split(' ');
      stat[pid] = +f[11] + +f[12]; (kids[f[1]] = kids[f[1]] || []).push(pid); } catch (e) { /* gone */ }
  });
  (function walk(pid) { total += stat[pid] || 0; (kids[pid] || []).forEach(walk); })(String(root));
  return total;
}
const sample = (i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><rect width="400" height="400" fill="hsl(${i * 47 % 360} 45% ${20 + i % 5 * 12}%)"/><circle cx="200" cy="200" r="${60 + i % 7 * 16}" fill="hsl(${i * 83 % 360} 60% 60%)"/></svg>`;

const file = (() => { try { return JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (e) { return {}; } })();
let failed = 0, over = 0;
async function worker(jobs) {
  const srv = await chromium.launchServer({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pid = srv.process().pid, browser = await chromium.connect(srv.wsEndpoint());
  for (let j; (j = jobs.shift());) {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, timezoneId: 'UTC' });
    try {
      // 10:20 or so, clear of the hour and the quarters, so no chime lands in a run. Counts the frames the page asks for
      // itself (a counter of our own would keep a still page awake).
      await ctx.addInitScript(() => {
        const Real = Date, off = Real.UTC(2027, 5, 15, 10, 20, 24) - Real.now(), raf = window.requestAnimationFrame.bind(window);
        window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off); } static now() { return Real.now() + off; } };
        let last = 0; window.NPF = 0;
        window.requestAnimationFrame = (f) => raf((ts) => { if (ts !== last) { last = ts; window.NPF++; } f(ts); });
      });
      if (j.covers) {
        const top = Array.from({ length: COVERS }, (_, i) => 'sample/' + i);
        await ctx.route('**/api/stats*', (r) => r.fulfill({ json: { ready: true, topArtists: [], topTracks: [], topAlbums: [], mosaic: top, mosaicPools: { top } } }));
        await ctx.route('**/art?path=sample*', (r) => r.fulfill({ contentType: 'image/svg+xml', body: sample(+/sample%2F(\d+)/.exec(r.request().url())[1]) }));
        j.url += '&pvlive=1';
      }
      if (/:(photos|polaroid)|^(photos|polaroid)$/.test(j.key)) {
        await ctx.route('**/api/photos?*', (r) => r.fulfill({ json: { status: 'ok', photos: Array.from({ length: 12 }, (_, i) => ({ id: 'sample' + i, date: '' })) } }));
        await ctx.route('**/api/photo?*', (r) => r.fulfill({ contentType: 'image/svg+xml', body: sample((/sample(\d+)/.exec(r.request().url()) || [0, 1])[1] | 0).replace('width="400" height="400"', 'width="1920" height="1080" preserveAspectRatio="none"') }));
      }
      const page = await ctx.newPage(), errs = [];
      page.on('pageerror', (e) => errs.push(e.message));
      await page.goto(j.url); await page.waitForTimeout(j.covers && /mosaic/.test(j.url) ? 40000 : SETTLE);
      const f0 = await page.evaluate(() => window.NPF), a = ticks(pid), t0 = process.hrtime.bigint();
      await page.waitForTimeout(MEASURE);
      const b = ticks(pid), sec = Number(process.hrtime.bigint() - t0) / 1e9, cpu = (b - a) / sec;
      let fps = ((await page.evaluate(() => window.NPF)) - f0) / sec;
      // Moved by CSS alone, and busy: ask for frames now, after the measuring, to see how many it manages.
      if (fps < 1 && cpu > 60) fps = await page.evaluate(() => new Promise((ok) => { let n = 0, t0 = 0; requestAnimationFrame(function f(ts) { t0 = t0 || ts; if (ts - t0 >= 1500) ok(n * 1000 / (ts - t0)); else { n++; requestAnimationFrame(f); } }); }));
      // A page that keeps up is offered 60 frames a second. One too busy for that is scaled up to what they would have cost.
      const score = Math.max(0, Math.round((fps > 1 && fps < 57 ? cpu * 60 / fps : cpu) - (j.less ? over : 0)));
      if (j.over) { over = score; continue; }
      file[j.set] = file[j.set] || {}; file[j.set][j.key] = score;
      console.log(j.set.padEnd(9), j.key.padEnd(30), String(score).padStart(5), 'cpu', cpu.toFixed(0), 'fps', fps.toFixed(1), errs[0] || '');
      if (process.env.SHOT) await page.screenshot({ path: path.join(process.env.SHOT, j.set + '-' + j.key.replace(/[:/]/g, '-') + '.jpg'), type: 'jpeg', quality: 60 });
      fs.writeFileSync(OUT, JSON.stringify(file, null, 1) + '\n');
    } catch (e) { failed++; console.error(j.key + ': ' + e.message); }
    await ctx.close();
  }
  await browser.close(); await srv.close();
}
(async () => {
  if (jobs.some((j) => j.less)) await worker([{ key: 'background:' + OVER, over: true, url: url({ nplayout: 'single', npslots: 'none', npbg: OVER }) }]);
  await Promise.all(Array.from({ length: AT_ONCE }, () => worker(jobs)));
  // Sorted, so running it again only shows what changed.
  Object.keys(file).forEach((set) => { file[set] = Object.fromEntries(Object.entries(file[set]).sort((a, b) => (a[0] < b[0] ? -1 : 1))); });
  fs.writeFileSync(OUT, JSON.stringify(file, null, 1) + '\n');
  if (failed) process.exit(1);
})();
