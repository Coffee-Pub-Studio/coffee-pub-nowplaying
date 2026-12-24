// Writes the Skating Pond theme's pictures, public/themes/art/pond-<name>.webp, painted by tools/pond-art.html.
// Needs Playwright with Chromium (not a dependency of the app): node tools/pond-art.js [name ...]
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), names = process.argv.length > 2 ? process.argv.slice(2) : ['wide', 'tall', 'hut', 'mittens', 'ice', 'frame'];
  p.on('pageerror', (e) => console.error(e.message));
  await p.goto('file://' + path.join(__dirname, 'pond-art.html'));
  for (const n of names) {
    const d = Buffer.from((await p.evaluate((x) => window.PAINT(x), n)).split(',')[1], 'base64');
    fs.writeFileSync(path.join(__dirname, '..', 'public', 'themes', 'art', 'pond-' + n + '.webp'), d); console.log(n, Math.round(d.length / 1024) + ' KB');
  }
  await b.close();
})();
