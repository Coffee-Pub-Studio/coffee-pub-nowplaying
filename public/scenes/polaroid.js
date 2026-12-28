// Background: Polaroid. Instant prints scattered on a walnut table in window light, with the shadow of leaves moving slowly
// over them. Every so often a new print is laid down, still milky, and the picture comes up. The prints show the profile's own
// photos (the same ones as the Photos background, per-screen PhotoSet), art or album covers (per-screen PolaroidArt); with none connected they show the theme's twelve
// photographs (scenes/snapshots.js). Paper prints only: the camera belongs to the Photos theme.
// Lite: no leaf shadow, prints fade in. Light (still): prints appear and stay.
(function () {
  'use strict';
  var N = window.NPSnap, S = null, EVERY = 26000;
  var CSS = '.snbg, .snbg .snt, .snbg .snl, .snbg .snv, .snbg .snd { position: absolute; inset: 0; } .snbg { overflow: hidden; background: #2a1a10; } .snbg canvas { position: absolute; display: block; }\n' +
    '.snbg .snt canvas { inset: 0; width: 100%; height: 100%; } .snbg .snl canvas { left: -12%; top: -12%; width: 124%; height: 124%; animation: snleaf 38s ease-in-out infinite alternate; }\n' +
    '@keyframes snleaf { 0% { transform: translate(-1.6%, -1%) rotate(-1.4deg); } 50% { transform: translate(.6%, .8%) rotate(.6deg); } 100% { transform: translate(1.8%, -.4%) rotate(1.8deg); } }\n' +
    '.snpr { position: absolute; background: ' + N.CARD + '; border-radius: .5px; box-shadow: 0 .1em .16em rgba(12,6,2,.5), .1em .42em 1em rgba(12,6,2,.5); }\n' +
    '.snpr i { position: absolute; left: 7.4%; right: 7.4%; top: 6.6%; height: 73%; background: #8fa39c center 40% / cover; box-shadow: 0 0 0 max(1px, .02em) rgba(60,52,40,.22); }\n' +
    '.snpr i b, .snpr i u { position: absolute; inset: 0; } .snpr i b { background: ' + N.MILK + '; opacity: 0; transition: opacity 9s cubic-bezier(.5,0,.4,1); } .snpr.raw i b { opacity: 1; transition: none; } .snpr i u { background: linear-gradient(152deg, rgba(255,255,255,.2), rgba(255,255,255,0) 38%); }\n' +
    '.snpr.new { animation: snlay 1.3s cubic-bezier(.2,.7,.3,1) both; } @keyframes snlay { from { opacity: 0; transform: translate(var(--fx), var(--fy)) rotate(calc(var(--r) + 9deg)) scale(1.16); } 35% { opacity: 1; } to { opacity: 1; transform: rotate(var(--r)) scale(1); } }\n' +
    '.snbg.lite .snpr.new { animation-name: snfade; } @keyframes snfade { from { opacity: 0; } } .snbg.lite .snl { display: none; } .snbg.still .snpr.new { animation: none; } .snbg.still .snpr i b { transition: none; }\n' +
    '.snbg .snv { background: radial-gradient(90% 80% at 22% 8%, rgba(255,206,140,.2), rgba(255,206,140,0) 62%), radial-gradient(120% 110% at 34% 28%, rgba(14,7,2,0) 38%, rgba(14,7,2,.62) 100%); } .snbg .snd { background: #140b05; }\n';
  function css() { if (document.getElementById('snbg-css')) return; var s = document.createElement('style'); s.id = 'snbg-css'; s.textContent = CSS; document.head.appendChild(s); }

  // Walnut boards: rings of growth pulled out along each board, fine pores, and a dark joint between boards.
  function table(W, H, lite) {
    var k = Math.min(1, (lite ? 640 : 1000) / Math.max(W, H)), c = N.canvas(W * k, H * k), g = c.getContext('2d'), w = c.width, h = c.height, im = g.createImageData(w, h), d = im.data, R = N.rng(21), P = [], i, x, y, u = 900 / Math.min(w, h);
    for (i = 0; i < 4096; i++) P.push(R());
    function n2(a, b) { var ia = Math.floor(a), ib = Math.floor(b), fa = a - ia, fb = b - ib; fa = fa * fa * (3 - 2 * fa); fb = fb * fb * (3 - 2 * fb); function v(p, q) { return P[(p * 57 + q * 131) & 4095]; } return (v(ia, ib) * (1 - fa) + v(ia + 1, ib) * fa) * (1 - fb) + (v(ia, ib + 1) * (1 - fa) + v(ia + 1, ib + 1) * fa) * fb; }
    var BH = 236, up = h > w;   // boards run along the long side
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var X = (up ? y : x) * u, Y = (up ? x : y) * u + 60, b = Math.floor(Y / BH), yy = Y - b * BH, o = b * 77.3, t = P[(b * 397 + 11) & 4095];
      var warp = n2(X * .0016 + o, yy * .006 + o) * 9 + n2(X * .006 + o, yy * .02) * 1.6, ring = .5 + .5 * Math.sin((yy * .045 + warp) * 4.2), fine = n2(X * .012 + o, Y * .55), pore = n2(X * .035, Y * 1.3 + o);
      var L = .5 + .2 * t + .24 * (ring * ring - .4) + .26 * (fine - .5) - (pore > .78 ? (pore - .78) * 1.1 : 0), e = Math.min(yy, BH - yy); if (e < 5) L *= .42 + .116 * e; i = (y * w + x) * 4;
      d[i] = 118 * L + 16; d[i + 1] = 74 * L + 8; d[i + 2] = 44 * L + 4; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }
  // Leaves at a window, far enough away to have no edges. Small and soft: it is stretched over the screen.
  function leaves(W, H) {
    var c = N.canvas(W / 5, H / 5), g = c.getContext('2d'), R = N.rng(8), m = Math.min(c.width, c.height), i;
    // a few twigs reaching in from the upper right, each with pairs of narrow leaves
    function leaf(x, y, a, l) { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .36); var q = g.createRadialGradient(l * .5, 0, 0, l * .5, 0, l * .62); q.addColorStop(0, 'rgba(18,8,2,.3)'); q.addColorStop(.62, 'rgba(18,8,2,.22)'); q.addColorStop(1, 'rgba(18,8,2,0)'); g.fillStyle = q; g.fillRect(-l * .2, -l, l * 1.4, l * 2); g.restore(); }
    for (i = 0; i < 7; i++) { var x = c.width * (.42 + .62 * R()), y = c.height * (i / 7 * .9 - .1), a = 2.2 + R() * .8, L = m * (.55 + .4 * R()), k; g.strokeStyle = 'rgba(18,8,2,.16)'; g.lineWidth = m * .012; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
      for (k = 1; k <= 9; k++) { a += .035; x += Math.cos(a) * L / 9; y += Math.sin(a) * L / 9; g.lineTo(x, y); } g.stroke(); a -= .315; x -= Math.cos(a + .16) * L; y -= Math.sin(a + .16) * L;
      for (k = 1; k <= 9; k++) { a += .035; x += Math.cos(a) * L / 9; y += Math.sin(a) * L / 9; leaf(x, y, a + .75, m * (.17 - .009 * k)); leaf(x, y, a - .75, m * (.17 - .009 * k)); } leaf(x, y, a, m * .1); }
    return c;
  }

  // Where prints lie: a loose grid running off every edge, with a few gaps so the table shows.
  function spots(E, R) {
    var s = E.s, cell = 318, nx = Math.max(2, Math.round(E.VW / cell)), ny = Math.max(2, Math.round(E.VH / cell)), cw = E.VW / nx, ch = E.VH / ny, L = [], i, j;
    for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) { if ((i * 3 + j * 5) % 7 === 3) continue; L.push({ x: (i + (j % 2 ? .1 : -.1) + (R() - .5) * .34) * cw * s, y: (j + (R() - .5) * .34) * ch * s, r: (R() * 2 - 1) * 17, w: (232 + R() * 26) * s, k: -1 }); }
    for (i = L.length - 1; i > 0; i--) { j = (R() * (i + 1)) | 0; var t = L[i]; L[i] = L[j]; L[j] = t; } return L;
  }
  function opts(E) { var d = E.d || {}, k = E.key || 'am'; var a = d[k + 'PolaroidArt'] || 'photos'; return { set: a === 'photos' ? d[k + 'PhotoSet'] || 'all' : a === 'art' ? d[k + 'ArtSet'] || 'art-all' : 'covers-' + a, dim: d[k + 'BgDim'] != null ? Number(d[k + 'BgDim']) : .5, lite: !!E.lite, still: !!E.still }; }
  function dim() { S.dim.style.opacity = Math.max(0, Math.min(.9, S.o.dim * .62)).toFixed(3); S.box.className = 'snbg' + (S.o.lite ? ' lite' : '') + (S.o.still ? ' still' : ''); }

  function own(p) { return { url: p.url, done: p.done }; }
  // One of the theme's own for spot sp: the one whose twin lies furthest away.
  function drawn(sp) {
    var best = -1, far = -1, i; for (i = 0; i < N.count; i++) { var k = (S.turn + i * 5) % N.count, d = 1e9; S.spots.forEach(function (q) { if (q.k === k) d = Math.min(d, q === sp ? 0 : Math.hypot(q.x - sp.x, q.y - sp.y)); }); if (d > far) { far = d; best = k; } }
    S.turn += 7; sp.k = best; return { url: N.uri(best, 420, 360), done: function () {} };
  }
  // One photo of the person's own, or null when there are none (or they are slow to come).
  function photo(wait) {
    if (!window.NPPhotos) return Promise.resolve(null);
    var me = S, late = false;
    return new Promise(function (res) {
      setTimeout(function () { late = true; res(null); }, wait);
      NPPhotos.feed(S.o.set).next(S.o.lite ? 480 : 720).then(function (p) { if (!p) return res(null); if (late || S !== me) { p.done(); return; } res(own(p)); }, function () { res(null); });
    });
  }
  function show(pr, pic) { if (pr.pic) pr.pic.done(); pr.pic = pic; pr.im.style.backgroundImage = 'url("' + pic.url + '")'; }
  function lay(sp, fresh) {
    var e = document.createElement('div'), im = document.createElement('i'), w = sp.w, h = w * 1.17; im.innerHTML = '<b></b><u></u>'; e.appendChild(im);
    var r = sp.r + (fresh ? (Math.random() * 2 - 1) * 9 : 0), dx = fresh ? (Math.random() - .5) * w * .16 : 0, dy = fresh ? (Math.random() - .5) * w * .16 : 0;
    e.className = 'snpr raw' + (fresh ? ' new' : ''); e.style.cssText = 'left:' + (sp.x - w / 2 + dx).toFixed(1) + 'px;top:' + (sp.y - h / 2 + dy).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;font-size:' + (w / 14).toFixed(2) + 'px;--r:' + r.toFixed(1) + 'deg;--fx:' + (w * .12).toFixed(0) + 'px;--fy:' + (-w * .2).toFixed(0) + 'px;transform:rotate(' + r.toFixed(1) + 'deg)';
    S.lay.appendChild(e); return { el: e, im: im, pic: null };
  }
  function up(pr) { void pr.el.offsetWidth; pr.el.classList.remove('raw'); }
  function drop(pr) { if (pr.pic) pr.pic.done(); if (pr.el.parentNode) pr.el.parentNode.removeChild(pr.el); }
  // A new print goes down on top of an old one, which is taken away once it is covered.
  function step() {
    if (!S || document.hidden) return; var me = S, sp = S.spots[S.at++ % S.spots.length];
    photo(8000).then(function (p) { if (S !== me) { if (p) p.done(); return; } var old = sp.pr, n = lay(sp, true); show(n, p || drawn(sp)); sp.pr = n;
      S.t.push(setTimeout(function () { up(n); }, 1500), setTimeout(function () { old.el.style.transition = 'opacity 2s'; old.el.style.opacity = 0; }, 2600), setTimeout(function () { drop(old); }, 4800)); if (S.t.length > 30) S.t.splice(0, 12); });
  }
  function mount(host, E) {
    css(); if (S) unmount(); var R = N.rng(E.port ? 17 : 5);
    var box = document.createElement('div'); box.innerHTML = '<div class="snt"></div><div class="snp"></div><div class="snl"></div><div class="snv"></div><div class="snd"></div>'; host.appendChild(box);
    S = { box: box, lay: box.children[1], dim: box.children[4], o: opts(E), t: [], turn: 0, at: 0, iv: 0, spots: spots(E, R) }; dim();
    box.children[0].appendChild(table(E.W, E.H, S.o.lite)); if (!S.o.lite && !S.o.still) box.children[2].appendChild(leaves(E.W, E.H));
    S.spots.forEach(function (sp) { sp.pr = lay(sp); });
    // The first photo decides: the person's own, or the theme's. Their pictures come up one after another.
    var me = S; photo(4000).then(function (p) {
      if (S !== me) { if (p) p.done(); return; }
      S.spots.forEach(function (sp, i) { var pic = p && !i ? Promise.resolve(p) : p ? photo(15000) : Promise.resolve(null);
        pic.then(function (q) { if (S !== me) { if (q) q.done(); return; } show(sp.pr, q || drawn(sp)); if (S.o.still) up(sp.pr); else S.t.push(setTimeout(function () { up(sp.pr); }, 60 + i * 130)); }); });
      if (!S.o.still) S.iv = setInterval(step, EVERY);
    });
  }
  function update(E) { if (!S) return; var o = opts(E), again = o.set !== S.o.set; S.o = o; dim(); if (again) { var h = S.box.parentNode; unmount(); mount(h, E); } }
  function unmount() { if (!S) return; clearInterval(S.iv); S.t.forEach(clearTimeout); var q = S; S = null; q.spots.forEach(function (sp) { if (sp.pr) drop(sp.pr); }); if (q.box.parentNode) q.box.parentNode.removeChild(q.box); }
  NPScene.register('polaroid', { mount: mount, update: update, unmount: unmount });
})();
