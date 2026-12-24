/* Summer (id beach): a tropical beach at sunset. A low sun sinking into the sea, a glittering sun path, wet sand, an island, and
   palms leaning in from both edges so the middle stays open.
   Sky, sea and sand are pictures (themes/art/summer-sky, -sea and -beach.webp, painted by tools/summer-art.py), hung so that
   the sun's place in them lands where this screen has its sun. The rest is drawn here.
   Motion (canvas): waves washing up the sand and sliding back, palm fronds swaying in the breeze, sun-path glitter, a
   sailboat crossing the horizon very slowly, and a few gulls gliding. */
(function () {
  'use strict';
  var ART = '/themes/art/summer-', V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || '');
  function f(n) { return Math.round(n * 10) / 10; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }

  // A palm frond, painted once: a stem arching out from 0,0 to the right and hanging by `bend`, with leaflets down both sides.
  function frond(R, bend, L, k, dark) {
    var W = L * 1.32, up = L * .52, H = up + L * (bend + .52), cv = canvas(W * k, H * k), c = cv.getContext('2d'), n = 58, i, sd;
    function at(q) { return [L * (q - .16 * bend * q * q), L * bend * q * q * (.55 + .45 * q) - L * .10 * Math.sin(q * 2.6)]; }
    c.scale(k, k); c.translate(L * .06, up); c.lineCap = 'round';
    for (sd = -1; sd <= 1; sd += 2) for (i = 2; i <= n; i++) {
      var q = i / n, p = at(q), p2 = at(Math.min(1, q + .02)), t = Math.atan2(p2[1] - at(q - .02)[1], p2[0] - at(q - .02)[0]);
      var a = t + sd * (1.12 - .78 * q + (R() - .5) * .16), l = L * .33 * Math.pow(Math.sin(Math.PI * (.10 + .84 * q)), .62) * (.86 + R() * .2), x = p[0] + Math.cos(a) * l, y = p[1] + Math.sin(a) * l + l * .34 * (.6 + R() * .5);
      var mx = p[0] + Math.cos(a) * l * .5, my = p[1] + Math.sin(a) * l * .5 - l * .02, nx = -Math.sin(a) * (1.5 + L * .0085), ny = Math.cos(a) * (1.5 + L * .0085);
      c.fillStyle = sd < 0 ? dark[i % 3 ? 1 : 2] : dark[0]; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(mx + nx, my + ny, x, y); c.quadraticCurveTo(mx - nx, my - ny, p[0], p[1]); c.fill();
    }
    c.strokeStyle = dark[2]; for (i = 0; i < 30; i++) { p = at(i / 30); p2 = at((i + 1) / 30); c.lineWidth = Math.max(1, L * .022 * (1 - i / 32)); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p2[0], p2[1]); c.stroke(); }
    return { cv: cv, ox: L * .06, oy: up, w: W, h: H };
  }

  NPScene.register('beach', function (VW, VH, K) {
    var R = K.rng(2207), port = VW < VH, i, hy = VH * (port ? .55 : .56), shore = VH * (port ? .72 : .74), sx = VW * (port ? .5 : .62), sr = 70, o = [];   // horizon, water's edge, sun
    // The pictures are 2000 wide with the sun at the middle: as wide as it takes to reach both edges from there.
    var pw = 2 * Math.max(sx, VW - sx, hy * 1000 / 760), px = sx - pw / 2, sh = Math.max(hy, pw * .38);
    function pic(n, y, h, more) { return '<image href="' + ART + n + V + '" x="' + f(px) + '" y="' + f(y) + '" width="' + f(pw) + '" height="' + f(h) + '" preserveAspectRatio="none"' + (more || '') + '/>'; }
    o.push('<defs><radialGradient id="bsun" cy=".4"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#fff6cf"/><stop offset="1" stop-color="#ffe9a6"/></radialGradient><radialGradient id="bhalo"><stop offset="0" stop-color="#fff2bf" stop-opacity=".75"/><stop offset=".25" stop-color="#ffd38a" stop-opacity=".34"/><stop offset="1" stop-color="#ff9a7a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="bisl" x2="0" y2="1"><stop offset="0" stop-color="#4d3565"/><stop offset=".7" stop-color="#7a4a72"/><stop offset="1" stop-color="#b9697a"/></linearGradient><linearGradient id="bisf" x2="0" y2="1"><stop offset="0" stop-color="#38264f"/><stop offset="1" stop-color="#5d3a62"/></linearGradient>' +
      '<linearGradient id="bfade" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".13" stop-color="#fff"/></linearGradient><mask id="bshore" maskUnits="userSpaceOnUse" x="0" y="' + f(shore - 12) + '" width="' + f(VW) + '" height="' + f(VH - shore + 14) + '"><rect y="' + f(shore - 12) + '" width="' + f(VW) + '" height="' + f(VH - shore + 14) + '" fill="url(#bfade)"/></mask>' +
      '<clipPath id="bdisc"><circle cx="' + f(sx) + '" cy="' + f(hy + 16) + '" r="' + sr + '"/></clipPath><clipPath id="bup"><rect width="' + f(VW) + '" height="' + f(hy) + '"/></clipPath><filter id="bsoft" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
      // things on the sand, in the light of the hour
      '<filter id="bdusk" color-interpolation-filters="sRGB"><feColorMatrix values=".74 .05 0 0 .02  0 .60 .04 0 .01  0 .04 .66 0 .06  0 0 0 1 0"/></filter></defs>');
    o.push(pic('sky', hy - sh, sh), pic('sea', hy, shore - hy + 22), '<g mask="url(#bshore)">' + pic('beach', shore - 12, VH - shore + 12) + '</g>');
    // The sun, crossed by a few thin bars of haze.
    var bars = ''; for (i = 0; i < 4; i++) bars += '<rect x="' + f(sx - sr - 14) + '" y="' + f(hy - 37 + i * 10.5) + '" width="' + (sr * 2 + 28) + '" height="' + f(1.6 + i * 1.1) + '" rx="2" fill="#f58e66" fill-opacity="' + f(.42 + i * .13) + '"/>';
    o.push('<g clip-path="url(#bup)"><circle cx="' + f(sx) + '" cy="' + f(hy) + '" r="330" fill="url(#bhalo)"/><circle cx="' + f(sx) + '" cy="' + f(hy + 16) + '" r="' + sr + '" fill="url(#bsun)"/><g clip-path="url(#bdisc)"><g filter="url(#bsoft)">' + bars + '</g></g></g>');
    // The island: a hazy ridge with a nearer, darker shoulder of trees along the water.
    var ix = port ? VW * .12 : VW * .16, far = '', near = '', S = [R() * 6, R() * 6, R() * 6];
    function hump(t, a) { return Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, a))), 1.25); }
    for (i = 0; i <= 90; i++) {
      var t = i / 90, x = ix - 165 + 360 * t, h = 56 * hump(t, .84) * (1 + .10 * Math.sin(t * 23 + S[0]) + .05 * Math.sin(t * 57 + S[1])) + 2.2 * Math.sin(t * 90 + S[2]) * hump(t, .84), h2 = 17 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.12 + .02)) * .5 + .5, 2) * (t < .9 ? 1 : (1 - t) * 10) * Math.min(1, t * 8) * (.8 + .2 * Math.sin(t * 40)) + R() * 2.6 * Math.min(1, t * 8, (1 - t) * 8);
      far += (i ? 'L' : 'M') + f(x) + ' ' + f(hy + 1 - Math.max(0, h)); near += (i ? 'L' : 'M') + f(x) + ' ' + f(hy + 1 - Math.max(0, h2));
    }
    o.push('<path d="' + far + 'Z" fill="url(#bisl)"/><path d="' + near + 'Z" fill="url(#bisf)"/><path d="M' + f(ix - 160) + ' ' + f(hy + 2) + 'h350l-30 7h-300Z" fill="#3a2a55" fill-opacity=".45"/>');
    // Shells and a starfish.
    function lie(n, cx, cy, s, r) { return '<g transform="translate(' + f(cx) + ' ' + f(cy) + ') scale(1 .66) rotate(' + r + ')"><image href="' + ART + n + V + '" x="' + -s + '" y="' + -s + '" width="' + s * 2 + '" height="' + s * 2 + '"/></g>'; }
    o.push('<g filter="url(#bdusk)">' + lie('star', VW * .36, VH - 46, 31, 8) + lie('shell', VW * .62, VH - 32, 23, -20) + lie('shell', VW * .66, VH - 58, 14, 30) + lie('auger', VW * .3, VH - 92, 16, 40) + lie('glass-aqua', VW * .47, VH - 74, 11, 0) + lie('glass-green', VW * .545, VH - 28, 12, 60) + lie('glass-amber', VW * .405, VH - 24, 10, 20) + '</g>');

    // ---- the umbrella and towel, over the waves ----
    var over = '';
    if (!port) {
      var ux = VW * .765, uy = VH - 38, top = uy - 134, G = ['#c9504e', '#f0d3a6'], pts = [-78, -54, -20, 22, 58, 80], rim = [9, 17, 21, 20, 15, 6], can = '', q, k;
      for (k = 0; k < 5; k++) { var a0 = pts[k], a1 = pts[k + 1], y0 = 50 + rim[k] * .5, y1 = 50 + rim[k + 1] * .5; can += '<path d="M8 0Q' + f(a0 * .62) + ' ' + f(6 + k % 2) + ' ' + a0 + ' ' + f(y0) + 'Q' + f((a0 + a1) / 2) + ' ' + f((y0 + y1) / 2 - 6) + ' ' + a1 + ' ' + f(y1) + 'Q' + f(a1 * .62) + ' ' + f(6 + (k + 1) % 2) + ' 8 0Z" fill="' + G[k % 2] + '"/>'; }
      over = '<defs><linearGradient id="bcan" x2="1" y2=".25"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".42"/><stop offset=".45" stop-color="#5a2850" stop-opacity=".12"/><stop offset="1" stop-color="#2a1a3c" stop-opacity=".62"/></linearGradient><linearGradient id="btow" x2="1" y2="1"><stop offset="0" stop-color="#4f93a0"/><stop offset="1" stop-color="#2c5a70"/></linearGradient><radialGradient id="bshd"><stop offset="0" stop-color="#22142c" stop-opacity=".55"/><stop offset="1" stop-color="#22142c" stop-opacity="0"/></radialGradient></defs>' +
        '<ellipse cx="' + f(ux + 34) + '" cy="' + f(uy + 14) + '" rx="112" ry="17" fill="url(#bshd)"/>' +
        '<g transform="translate(' + f(ux - 92) + ' ' + f(uy + 2) + ')"><path d="M2 5L88 -5L112 17L18 29Z" fill="#22142c" fill-opacity=".4"/><path d="M0 2L86 -8L110 13Q88 14 62 19T17 25Z" fill="url(#btow)"/><path d="M8 11L94 0M12.5 18L103 6.5" stroke="#f0d3a6" stroke-width="3" stroke-opacity=".8"/><path d="M0 2L86 -8" stroke="#ffd0a0" stroke-width="1.2" stroke-opacity=".7"/></g>' +
        '<g transform="translate(' + f(ux) + ' ' + f(top) + ')"><path d="M9 4L-2 142" stroke="#3a2436" stroke-width="5" stroke-linecap="round"/><path d="M7.4 6L-3.6 140" stroke="#ffc58a" stroke-width="1.3" stroke-opacity=".75"/>' +
        '<g transform="rotate(5)"><path d="M' + pts.map(function (p, k) { return p + ' ' + f(50 + rim[k] * .5); }).join('L') + 'Q30 40 0 42T-78 54.5Z" fill="#4a2138"/>' + can + '<path d="M8 0Q-48 6 -78 54.5Q-66 50 -54 58.5Q-37 53 -20 60.5Q0 54 22 60Q40 53 58 57.5Q69 51 80 53Q49 7 8 0Z" fill="url(#bcan)"/><path d="M8 0Q-48 6 -78 54.5" fill="none" stroke="#ffe0ac" stroke-width="1.6" stroke-opacity=".8"/><circle cx="8" cy="-3" r="3.6" fill="#f0d3a6"/></g></g>' +
        '<path d="M' + f(ux - 20) + ' ' + f(uy + 7) + 'q18 -9 38 1q-18 6 -38 -1Z" fill="#8f6660"/>';
    }

    // ---- motion ----
    var SC = Math.min(2, K.s * Math.min(window.devicePixelRatio || 1, K.lite ? 1 : 1.5)), waves = [], rolls = [], glints = [], gulls = [], palms = [], boat = { x: VW * .35 };
    for (i = 0; i < 3; i++) waves.push({ ph: i * 2.1, per: 9 + i * 1.7, reach: 40 + i * 12, off: R() * 900 });
    for (i = 0; i < 3; i++) rolls.push({ ph: i / 3, off: R() * 900 });
    for (i = 0; i < (K.lite ? 45 : 110); i++) { var gq = Math.pow(R(), 1.4), gy = hy + 3 + gq * (shore - hy - 8), sp = 16 + (gy - hy) * .75; glints.push({ x: sx + (R() + R() - 1) * 1.5 * sp, y: gy, w: 7 + (gy - hy) * .16 + R() * 9, ph: R() * 6.3, sp: .5 + R() * 1.1 }); }
    for (i = 0; i < 3; i++) gulls.push({ x: R() * VW, y: hy * (.3 + R() * .3), sp: 10 + R() * 8, ph: R() * 6.3, s: .7 + R() * .5 });
    var ps = port ? .8 : 1, FR = null, TRUNKS = null, FOAM = null, im = new Image(); im.src = ART + 'foam' + V;
    // base, crown, width
    [[.02, VH + 10, port ? .2 : .14, VH * .16, 34 * ps], [.1, VH + 10, port ? .26 : .2, VH * .42, 26 * ps], [.97, VH + 10, port ? .8 : .86, VH * .22, 32 * ps]].forEach(function (p) {
      var list = [], n = 17; for (i = 0; i < n; i++) { var u = (i + .5) / n, sd = i % 2 ? 1 : -1, e = Math.floor(i / 2) / 7; list.push({ sd: sd, a: 1.95 - e * 2.55 + (R() - .5) * .18, b: e < .5 ? 0 : e < .8 ? 1 : 2, s: (e < .3 ? .66 : .86) + R() * .2, ph: R() * 6.3, z: R() }); }
      list.sort(function (a, b) { return a.z - b.z; }); palms.push({ bx: VW * p[0], by: p[1], x: VW * p[2], y: p[3], w: p[4], s: p[4] / 30, ph: R() * 6.3, lit: VW * p[2] < sx ? 1 : -1, f: list });
    });
    // The trunks, painted once: ringed, a little swollen at the foot, with the sun on the side that faces it.
    function trunks() {
      var cv = canvas(VW * SC, VH * SC), c = cv.getContext('2d'); c.scale(SC, SC); c.lineCap = 'round';
      palms.forEach(function (p) {
        var n = Math.round((p.by - p.y) / 6), k, L = [], Q = [];
        function at(q) { return [p.bx + (p.x - p.bx) * q + Math.sin(q * Math.PI) * (p.x - p.bx) * .25, p.by + (p.y - p.by) * q, p.w * (1 - q * .48) * (1 + .5 * Math.pow(1 - q, 9))]; }
        for (k = 0; k <= n; k++) { var a = at(k / n), j = (k % 3 === 0 ? 1.07 : 1); L.push([a[0] - a[2] / 2 * j, a[1]]); Q.unshift([a[0] + a[2] / 2 * j, a[1]]); }
        c.fillStyle = '#26172c'; c.beginPath(); L.concat(Q).forEach(function (z, i) { if (i) c.lineTo(z[0], z[1]); else c.moveTo(z[0], z[1]); }); c.fill();
        c.save(); c.clip();
        for (k = 0; k <= n; k++) {
          a = at(k / n); var w = a[2], g = c.createLinearGradient(a[0] - w / 2, 0, a[0] + w / 2, 0), r = p.lit > 0; g.addColorStop(r ? 1 : 0, 'rgba(255,170,112,.72)'); g.addColorStop(r ? .8 : .2, 'rgba(170,84,84,.45)'); g.addColorStop(r ? .45 : .55, 'rgba(84,46,72,.35)'); g.addColorStop(r ? 0 : 1, 'rgba(30,16,36,0)');
          c.fillStyle = g; c.globalAlpha = k % 3 === 1 ? 1 : .7; c.fillRect(a[0] - w, a[1] - 3, w * 2, 6.6);
          if (k % 3 === 0) { c.globalAlpha = .75; c.strokeStyle = '#1a0f20'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(a[0] - w * .6, a[1] - 1); c.quadraticCurveTo(a[0], a[1] + w * .20, a[0] + w * .6, a[1] - 1); c.stroke(); }
        }
        c.restore(); c.globalAlpha = 1;
        [[-9, 11, 9], [7, 13, 8.5], [-1, 17, 8]].forEach(function (n) { var x = p.x + n[0] * p.s, y = p.y + n[1] * p.s, r = n[2] * p.s, g = c.createRadialGradient(x + p.lit * r * .5, y - r * .3, 0, x, y, r); g.addColorStop(0, '#a05c4a'); g.addColorStop(.5, '#4a2838'); g.addColorStop(1, '#1f1226'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
      });
      return cv;
    }
    function foamTile() { var c = canvas(im.width, im.height), g = c.getContext('2d'); g.translate(0, im.height); g.scale(1, -1); g.drawImage(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,206,190,.42)'; g.fillRect(0, 0, c.width, c.height); return c; }
    // A run of foam across the screen, its front at y, h units deep.
    function froth(c, y, h, off, w) { if (!FOAM) return; w = w || 1000; for (var x = -((off % w + w) % w); x < VW; x += w) c.drawImage(FOAM, x, y - h * .87, w + .6, h); }
    return {
      light: true, bg: '#5a3a72', svg: o.join(''), over: over,
      drawBack: function (c, t, dt) {
        var k, s, j, a;
        if (!FR) { FR = [.10, .48, .86].map(function (b, i) { return [frond(R, b, 172 - i * 12, SC, ['#170d1e', '#2c1830', '#40223a']), frond(R, b, 172 - i * 12, SC, ['#241430', '#3a2040', '#522c48'])]; }); TRUNKS = trunks(); }
        if (!FOAM && im.complete && im.width) FOAM = foamTile();
        // sun-path glitter
        c.fillStyle = '#fff0c4';
        for (k = 0; k < glints.length; k++) { s = glints[k]; a = Math.sin(t * s.sp + s.ph); if (a <= .1) continue; c.globalAlpha = a * .85; c.beginPath(); c.ellipse(s.x + Math.sin(t * .4 + s.ph) * 3, s.y, s.w / 2 * a, .7 + (s.y - hy) * .009, 0, 0, 7); c.fill(); }
        // the sailboat on the horizon, and its reflection
        boat.x += 2.2 * dt; if (boat.x > VW + 60) boat.x = -60;
        c.save(); c.translate(boat.x, hy + 3 + Math.sin(t * .8) * .8); c.rotate(Math.sin(t * .6) * .025);
        c.globalAlpha = .28; c.fillStyle = '#ffd2a4'; c.beginPath(); c.ellipse(-3, 12, 13, 5, 0, 0, 7); c.fill(); c.globalAlpha = 1;
        var lit = c.createLinearGradient(-26, 0, 22, 0); lit.addColorStop(0, '#8d5672'); lit.addColorStop(.6, '#f7bf95'); lit.addColorStop(1, '#ffe2b4');
        c.fillStyle = lit; c.beginPath(); c.moveTo(-1, -50); c.quadraticCurveTo(-17, -26, -24, -8); c.quadraticCurveTo(-12, -5, -1, -7); c.fill(); c.beginPath(); c.moveTo(1, -45); c.quadraticCurveTo(15, -24, 21, -7); c.quadraticCurveTo(10, -9, 1, -7); c.fill();
        c.fillStyle = '#3b2444'; c.fillRect(-.6, -52, 1.3, 50); c.beginPath(); c.moveTo(-23, -4); c.quadraticCurveTo(0, -1.5, 24, -5); c.quadraticCurveTo(19, 3, 13, 4.5); c.lineTo(-15, 4.5); c.quadraticCurveTo(-21, 1.5, -23, -4); c.fill(); c.strokeStyle = '#f3b48c'; c.lineWidth = .9; c.beginPath(); c.moveTo(-22, -3.6); c.quadraticCurveTo(0, -1, 23, -4.5); c.stroke(); c.restore();
        // gulls: long wings bent at the wrist
        c.fillStyle = '#33213f';
        for (k = 0; k < gulls.length; k++) {
          s = gulls[k]; s.x += s.sp * dt; if (s.x > VW + 40) { s.x = -40; s.y = hy * (.3 + Math.random() * .3); }
          var gx = s.x, gyy = s.y + Math.sin(t * .4 + s.ph) * 10, beat = Math.max(0, Math.sin(t * .31 + s.ph)), fl = Math.sin(t * (1 + beat * 4) + s.ph) * (2 + beat * 5) * s.s, w = 19 * s.s;
          c.globalAlpha = .9; c.beginPath(); c.moveTo(gx - w, gyy - fl + 2); c.quadraticCurveTo(gx - w * .5, gyy - 9 * s.s - fl * .3, gx - 1.5, gyy - 1.4 * s.s); c.lineTo(gx + 1.5, gyy - 1.4 * s.s); c.quadraticCurveTo(gx + w * .5, gyy - 9 * s.s - fl * .3, gx + w, gyy - fl + 2); c.quadraticCurveTo(gx + w * .5, gyy - 5.4 * s.s - fl * .3, gx + 2, gyy + 2 * s.s); c.lineTo(gx - 2, gyy + 2 * s.s); c.quadraticCurveTo(gx - w * .5, gyy - 5.4 * s.s - fl * .3, gx - w, gyy - fl + 2); c.fill();
        }
        // low waves coming in, breaking as they near the shore
        for (k = 0; k < rolls.length; k++) {
          s = rolls[k]; var q = (t / 15 + s.ph) % 1, ry = shore - 46 * (1 - q) * (1 - q * .4) - 2, al = Math.sin(Math.PI * q); if (al < .02) continue;
          c.globalAlpha = al * .30; c.fillStyle = '#1d2c52'; c.fillRect(0, ry - 1, VW, 3 + q * 3.5); c.globalAlpha = al * .85; froth(c, ry, 5 + q * 13, s.off + Math.floor(t / 15 + s.ph) * 370, 700 + q * 200);
        }
        // waves washing in: each one swells up the sand, then slides back
        for (k = 0; k < waves.length; k++) {
          s = waves[k]; var ph = ((t + s.ph * s.per / 6.283) % s.per) / s.per, up = ph < .45 ? Math.sin(ph / .45 * Math.PI / 2) : Math.cos((ph - .45) / .55 * Math.PI / 2), edge = shore - 6 + up * s.reach, fade = ph < .45 ? 1 : 1 - (ph - .45) / .55, run = s.off + Math.floor((t + s.ph * s.per / 6.283) / s.per) * 430;
          var wg = c.createLinearGradient(0, shore - 26, 0, edge); wg.addColorStop(0, 'rgba(70,96,136,0)'); wg.addColorStop(.35, 'rgba(94,106,142,.55)'); wg.addColorStop(1, 'rgba(214,138,140,.42)');
          c.globalAlpha = .28 + .5 * fade; c.fillStyle = wg; c.fillRect(0, shore - 26, VW, edge - shore + 26);
          c.globalAlpha = Math.min(1, .15 + 1.1 * fade); if (FOAM) froth(c, edge + 3, 30 + up * 34, run); else { c.strokeStyle = '#f6dcd2'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, edge); c.lineTo(VW, edge); c.stroke(); }
        }
        // palms: the fronds sway about the crown, some behind the trunk's top and some before it
        c.globalAlpha = 1; var gust = Math.sin(t * .23) * .5 + Math.sin(t * .37 + 1) * .5;
        for (var pass = 0; pass < 2; pass++) {
          for (k = 0; k < palms.length; k++) { s = palms[k]; for (j = 0; j < s.f.length; j++) {
            var fr = s.f[j]; if ((j < 7 ? 0 : 1) !== pass) continue; var sp2 = FR[fr.b][pass ? 0 : 1], sway = Math.sin(t * .75 + fr.ph) * .035 + Math.sin(t * 1.9 + fr.ph * 2) * .010 + gust * .035 * fr.sd;
            c.save(); c.translate(s.x, s.y); c.scale(fr.sd * s.s * fr.s, s.s * fr.s); c.rotate(-fr.a * .74 + sway); c.drawImage(sp2.cv, -sp2.ox, -sp2.oy, sp2.w, sp2.h); c.restore();
          } }
          if (!pass) c.drawImage(TRUNKS, 0, 0, VW, VH);
        }
      }
    };
  });
})();
