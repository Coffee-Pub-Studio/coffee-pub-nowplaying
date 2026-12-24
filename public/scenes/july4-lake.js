// Background: 4th of July Lake. The evening of the Fourth in a small town across the water: lamps and flags on the shore, a band
// in the bandstand, a wheel turning at the fair, sparklers on the grass, and the town's fireworks going up behind the hills.
// The lake gives all of it back. When the clock chimes the hour, a run of shells goes up together.
// The town and the clouds are pictures (themes/art/july4-town.webp and july4-clouds.webp, painted by tools/july4-art.html);
// the bunting comes from scenes/parade.js. The older night scene is july4.js and stays as it is.
NPScene.register('july4-lake', function (VW, VH, K) {
  'use strict';
  var P = window.NPParade, R = K.rng(1776), M = Math.random, i, f = function (n) { return Math.round(n * 10) / 10; };
  var WHEEL = [800, 366, 146], POLE = [1805, 366], FOLK = [1130, 1182, 1476, 1512, 1868, 1931, 2010];   // where these stand in the town picture
  var hz = VH * (K.port ? .775 : .765), z = K.port ? .74 : Math.max(.667, VW / 2640), iw = 2700 * z, ih = 560 * z, ix = K.port ? VW / 2 - 1270 * z : (VW - iw) / 2, iy = hz - 551 * z, ch = Math.min(hz * .9, VW * .62), cw = Math.max(VW, ch * 1.5);
  function art(n) { return '/themes/art/' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''); }
  function rn(a, b) { return a + M() * (b - a); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function px(x) { return ix + x * z; }
  function py(y) { return iy + y * z; }

  // ---- sky ----
  var stops = [[0, '#050b26'], [.34, '#0e1b4c'], [.56, '#2c3c7c'], [.72, '#6d6399'], [.84, '#c98a92'], [.93, '#f2b283'], [1, '#f6c590']], st = '', live = [];
  for (i = 0; i < VW * hz / 5200; i++) { var x = R() * VW, y = Math.pow(R(), 1.5) * hz * .55, m = Math.pow(R(), 4); st += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + (.5 + m).toFixed(2) + '" fill="#e8edff" fill-opacity="' + ((.2 + .55 * R()) * (1 - 1.6 * y / hz)).toFixed(2) + '"/>'; if (m > .5) live.push({ x: x, y: y, r: 1.1, c: '#e6eeff' }); }

  // ---- fireworks ----
  // Every spark is a short stroke on a picture of its own that fades a little each frame, which leaves the trails.
  var q = K.lite ? .45 : Math.min(1, .8 * K.s * Math.min(window.devicePixelRatio || 1, 1.5)), sky = cv(VW * q, hz * q), g = sky.getContext('2d'), bloom = cv(VW / 12, hz / 12), bg = bloom.getContext('2d');
  var sparks = [], shells = [], puffs = [], flash = [], odd = 0, idle = 0, wait = .4, clock = 0, run = 0, was = false, thin = K.lite ? .5 : 1;
  var RED = '#ff4a52', BLUE = '#5f92ff', WHITE = '#fff4e4', GOLD = '#ffc566', TRIO = [[RED, WHITE], [BLUE, WHITE], [WHITE, RED], [GOLD, BLUE], [RED, GOLD], [BLUE, RED]];
  function ball(v) { var u = M() * 2 - 1, a = M() * 6.283, r = Math.sqrt(1 - u * u); return [r * Math.cos(a) * v, u * v]; }   // even over a sphere, seen from the side
  function spark(x, y, v, life, c, w, o) { var s = { x: x, y: y, vx: v[0], vy: v[1], t: 0, life: life, c: c, w: w, drag: 1.6, grav: 46 }; for (var k in o) s[k] = o[k]; sparks.push(s); }
  function burst(x, y, big, kind, pair) {
    var v = rn(230, 290) * big, a = pair[0], b = pair[1], n, i, k, d;
    if (kind === 'willow') for (i = 0, n = 92 * thin; i < n; i++) spark(x, y, ball(v * (.72 + .28 * M())), rn(3.2, 4.6), GOLD, 1.5, { grav: 62, drag: 1.35, ash: 1 });
    else if (kind === 'palm') for (i = 0, n = 15; i < n; i++) { k = i / n * 6.283 + rn(-.12, .12); d = v * rn(.78, 1); spark(x, y, [Math.cos(k) * d, Math.sin(k) * d * .9 - 24], rn(2, 2.7), '#ffd58c', 3, { grav: 66, drag: 1.25, shed: b }); }
    else if (kind === 'rings') [[1, a], [.66, b], [.34, a === GOLD ? WHITE : GOLD]].forEach(function (r) { for (i = 0, n = 78 * r[0] * thin; i < n; i++) spark(x, y, ball(v * r[0] * rn(.96, 1.03)), rn(1.8, 2.4), r[1], 1.9, {}); });
    else if (kind === 'cross') for (i = 0, n = 13; i < n; i++) { k = i / n * 6.283 + rn(-.1, .1); d = v * rn(.62, .9); spark(x, y, [Math.cos(k) * d, Math.sin(k) * d], rn(.8, .95), WHITE, 2.4, { split: a }); }
    else for (i = 0, n = (kind === 'chrys' ? 104 : 132) * thin; i < n; i++) spark(x, y, ball(v * rn(.93, 1.04)), rn(1.8, 2.7), a, kind === 'chrys' ? 1.7 : 1.9, { ash: kind === 'chrys', turn: M() < .55 ? b : null });
    flash.push({ x: x, y: y, t: 0, c: a, big: big }); if (!K.lite) for (i = 0; i < 4; i++) puffs.push({ x: x + rn(-60, 60), y: y + rn(-40, 50), r: rn(70, 120) * big, t: 0, c: a });
  }
  function launch(big, kind, pair, at) {
    var x = at ? at[0] : VW * rn(.07, .93), y = at ? at[1] : hz * rn(.12, .42), k = ['peony', 'peony', 'rings', 'willow', 'willow', 'chrys', 'palm', 'cross'];
    shells.push({ x0: x + rn(-60, 60), x: x, y: y, t: 0, T: rn(1.1, 1.5), big: big || rn(.72, 1.1), kind: kind || k[Math.floor(M() * k.length)], c: pair || TRIO[Math.floor(M() * TRIO.length)] });
  }
  function step(dt) {
    var i, s, u, e, a, ox, oy;
    odd = 1 - odd; if (!odd) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1 - Math.exp(-dt * 2 * 3.8); g.fillStyle = '#000'; g.fillRect(0, 0, sky.width, sky.height); g.globalAlpha = 1; }
    if (!sparks.length && !shells.length) { idle += dt; if (idle > 1.4) g.clearRect(0, 0, sky.width, sky.height); } else idle = 0;
    g.setTransform(q, 0, 0, q, 0, 0); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (i = shells.length - 1; i >= 0; i--) {
      s = shells[i]; s.t += dt; u = Math.min(1, s.t / s.T); e = 1 - (1 - u) * (1 - u); var x = s.x0 + (s.x - s.x0) * e, y = hz - 90 + (s.y - hz + 90) * e;
      g.globalAlpha = .6 * (1 - u * .7); g.strokeStyle = '#ffd9a0'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(s.px == null ? x : s.px, s.py == null ? y : s.py); g.lineTo(x, y); g.stroke(); s.px = x; s.py = y;
      if (u >= 1) { shells.splice(i, 1); burst(x, y, s.big, s.kind, s.c); }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      s = sparks[i]; s.t += dt;
      if (s.t > s.life) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); if (s.split) for (a = 0; a < 9; a++) { ox = ball(rn(66, 104)); spark(s.x, s.y, [ox[0] + s.vx * .3, ox[1] + s.vy * .3], rn(.8, 1.3), s.split, 1.6, {}); } continue; }
      ox = s.x; oy = s.y; u = s.t / s.life; e = Math.exp(-s.drag * dt); s.vx *= e; s.vy = s.vy * e + s.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > hz) continue;
      a = Math.min(1, (1 - u) * (s.ash ? 1.2 : 1.8)); if (s.ash && u > .5 && M() < .3) a *= .35;
      g.strokeStyle = u < .05 ? '#fffdf4' : s.turn && u > .42 ? s.turn : s.c; g.globalAlpha = a; g.lineWidth = s.w * (1 - u * .35); g.beginPath(); g.moveTo(ox, oy); g.lineTo(s.x + .01, s.y); g.stroke();
      if (s.w > 1.6 && u < .5) { g.strokeStyle = '#fffaf0'; g.globalAlpha = a * .45; g.lineWidth = s.w * .45; g.stroke(); }
      if (s.shed && M() < dt * 24) spark(s.x, s.y, [rn(-14, 14), rn(-8, 16)], rn(.5, 1.1), s.shed, 1.3, { grav: 34 });
    }
    g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
    bg.clearRect(0, 0, bloom.width, bloom.height); bg.drawImage(sky, 0, 0, bloom.width, bloom.height);
  }
  function plan(dt) {
    var hour = document.documentElement.classList.contains('ev-hour'); clock += dt; wait -= dt;
    if (hour && !was) { run = 14; wait = 0; } was = hour; run -= dt;
    if (wait > 0) return;
    if (run > 0) { launch(rn(.8, 1.15)); wait = rn(.4, 1); }
    else { launch(); if (M() < .28) launch(); wait = clock < 8 ? rn(.8, 1.6) : rn(3.8, 8.5); }   // a few at once when the screen opens, then one now and then
  }

  // ---- the wheel at the fair ----
  var wr = WHEEL[2] * z, W2 = cv(wr * 5, wr * 5), CARS = 14; (function () {
    var c = W2.getContext('2d'), i, a, r = wr; c.scale(2, 2); c.translate(r * 1.25, r * 1.25); c.strokeStyle = 'rgba(226,218,234,.85)';
    [[1, 1.5], [.93, .8], [.5, .7], [.12, 2.4]].forEach(function (q) { c.lineWidth = q[1]; c.beginPath(); c.arc(0, 0, r * q[0], 0, 7); c.stroke(); });
    for (i = 0; i < CARS * 2; i++) { a = i / CARS * Math.PI; c.lineWidth = i % 2 ? .5 : 1; c.beginPath(); c.moveTo(Math.cos(a) * r * .1, Math.sin(a) * r * .1); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); c.beginPath(); c.lineWidth = .5; c.moveTo(Math.cos(a) * r, Math.sin(a) * r); a += Math.PI / CARS; c.lineTo(Math.cos(a) * r * .93, Math.sin(a) * r * .93); c.stroke(); }
    c.globalCompositeOperation = 'lighter';
    for (i = 0; i < 56; i++) { a = i / 56 * 6.2832; K.glow(c, Math.cos(a) * r, Math.sin(a) * r, 5.5, [RED, WHITE, BLUE, WHITE][i % 4], .85); K.glow(c, Math.cos(a) * r, Math.sin(a) * r, 1.7, '#ffffff', .95); }
    for (i = 0; i < CARS * 6; i++) { a = i % CARS / CARS * 6.2832; var d = r * (.2 + .12 * Math.floor(i / CARS)); K.glow(c, Math.cos(a) * d, Math.sin(a) * d, 3.2, GOLD, .8); }
    K.glow(c, 0, 0, r * .3, GOLD, .7);
  })();
  function wheel(c, t) {
    var a = t * .055, x = px(WHEEL[0]), y = py(WHEEL[1]), i, s = wr * 1.25; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 1; c.drawImage(W2, -s, -s, s * 2, s * 2); c.restore();
    for (i = 0; i < CARS; i++) { var b = a + i / CARS * 6.2832, X = x + Math.cos(b) * wr, Y = y + Math.sin(b) * wr, k = wr * .062; c.fillStyle = ['#c23546', '#e9dfd0', '#3a59b4'][i % 3]; c.beginPath(); c.moveTo(X - k, Y + k * .9); c.lineTo(X + k, Y + k * .9); c.lineTo(X + k * .72, Y + k * 2); c.lineTo(X - k * .72, Y + k * 2); c.fill(); c.fillStyle = '#e8d3a4'; c.fillRect(X - k * 1.15, Y, k * 2.3, k * .34); c.fillRect(X - .4, Y, .8, k); }
  }

  // ---- the lake ----
  // Everything above the shore, small and upside down (mir), laid on the water in thin rows that slide against each other.
  var wh = VH - hz, mk = K.lite ? .4 : .75, see = Math.min(hz, wh * 2.3), still0 = cv(VW * mk, see * mk), mir = cv(VW * mk, see * mk), mg = mir.getContext('2d'), ready = 0;
  function base() {
    var c = still0.getContext('2d'), s; c.setTransform(mk, 0, 0, -mk, 0, hz * mk); c.globalAlpha = 1; c.clearRect(0, 0, VW, hz);
    s = c.createLinearGradient(0, 0, 0, hz); stops.forEach(function (q) { s.addColorStop(q[0], q[1]); }); c.fillStyle = s; c.fillRect(0, 0, VW, hz);
    if (pic[1].width) c.drawImage(pic[1], (VW - cw) / 2, hz - 60 - ch, cw, ch); if (pic[0].width) { c.fillStyle = '#141c30'; c.fillRect(0, hz - 8 * z, VW, 8 * z); c.drawImage(pic[0], 0, 0, 2700, 551, ix, iy, iw, 551 * z); }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  var pic = ['july4-town', 'july4-clouds'].map(function (n) { var m = new Image(); m.onload = function () { ready = 0; }; m.src = art(n); return m; });
  var rip = [0, 1].map(function () {   // sheets of short dark ripples, small far off and long close by
    var e = cv(VW * .6, wh * .6), r = e.getContext('2d'), y = 1, W = e.width; r.fillStyle = '#0a1236';
    while (y < e.height) { var u = y / e.height, h = .5 + 3 * u, n = W / (12 + 74 * u); for (var j = 0; j < n; j++) { var x = R() * W, w = (6 + 54 * u) * (.4 + R()); r.globalAlpha = .12 + .4 * R(); [0, -W, W].forEach(function (d) { r.beginPath(); r.ellipse(x + d, y, w / 2, h * .4, 0, 0, 7); r.fill(); }); } y += h * .95; }
    return e; });
  function lake(c, t) {
    if (!ready) { ready = 1; base(); }
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'source-over'; mg.globalAlpha = 1; mg.drawImage(still0, 0, 0);
    mg.setTransform(mk, 0, 0, -mk, 0, hz * mk); wheel(mg, t); if (!K.lite) flag(mg, t); mg.globalCompositeOperation = 'lighter'; mg.globalAlpha = .9; mg.drawImage(sky, 0, 0, VW, hz); mg.globalAlpha = .8; mg.drawImage(bloom, 0, 0, VW, hz);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    for (var y = 0, n = 0; y < wh; n++) {
      var u = y / wh, h = (K.lite ? 1.6 : 1) + 4.6 * u, A = 1 + 17 * u, d = y * (1 + 1.2 * u) + A * (.62 * Math.sin(n * 1.9 - t * 1.9) + .5 * Math.sin(n * .83 + t * 1.15) + .4 * Math.sin(n * 3.7 + t * .7)), sx = A * .3 * Math.sin(n * 1.27 + t * .9), sh = h * (1 + u);
      d = Math.max(0, Math.min(see - sh - 1, d)); c.drawImage(mir, 0, d * mk, mir.width, Math.max(1, sh * mk), sx - 8, hz + y, VW + 16, h + .8); y += h;
    }
    for (n = 0; n < 2; n++) { var X = (t * (n ? -5 : 7)) % VW; if (X > 0) X -= VW; c.globalAlpha = .62 + .2 * Math.sin(t * .8 + n * 2); c.drawImage(rip[n], X, hz, VW, wh); c.drawImage(rip[n], X + VW, hz, VW, wh); }
    c.globalAlpha = 1;
  }

  // ---- near things: bunting in the top corners, bulbs between, grass and cattails at the water's edge ----
  var fr = K.port ? 128 : 150, near = '', bulbs = [], flies = [], nb, sag = K.port ? 40 : 50;
  if (P) { var cloth = P.fan(fr, 90, 180, 10, 'jlG'), veil = '<path d="M0 0H' + f(fr * 1.05) + 'A' + f(fr * 1.05) + ' ' + f(fr * 1.05) + ' 0 0 1 0 ' + f(fr * 1.05) + 'Z" fill="url(#jlV)"/>'; near = '<g transform="translate(-2 -2)">' + cloth + veil + '</g><g transform="translate(' + f(VW + 2) + ' -2) scale(-1 1)">' + cloth + veil + '</g>'; }
  var spans = K.port ? 1 : 2, x0 = fr * .9, sw = (VW - 2 * x0) / spans; near += '<g fill="none" stroke="#0a1026" stroke-width="1.6">';
  for (i = 0; i < spans; i++) { near += '<path d="M' + f(x0 + i * sw) + ' -1Q' + f(x0 + (i + .5) * sw) + ' ' + f(sag * 2) + ' ' + f(x0 + (i + 1) * sw) + ' -1"/>'; nb = Math.round(sw / 44); for (var j = 1; j < nb; j++) { var u = j / nb; bulbs.push({ x: x0 + (i + u) * sw, y: 4 * u * (1 - u) * sag + 6, r: 2.7, c: ['#ffcd7e', '#ff8b7e', '#ffe9c8', '#9dbcff'][(j + i) % 4] }); } }
  near += '</g>'; bulbs.forEach(function (b) { near += '<rect x="' + f(b.x - 1.6) + '" y="' + f(b.y - 7) + '" width="3.2" height="5" fill="#0a1026"/>'; });
  var blades = ['', '', ''], tails = '', side = K.port ? 250 : 330;
  for (i = 0; i < 330; i++) { var e = Math.pow(R(), 1.7), L = R() < .5, X = L ? e * side : VW - e * side, H = (1 - e * .8) * (50 + 96 * R()), b = (R() - .5) * 46; blades[i % 3] += 'M' + f(X - 1.7) + ' ' + f(VH + 4) + 'Q' + f(X + b * .2) + ' ' + f(VH - H * .6) + ' ' + f(X + b) + ' ' + f(VH - H) + 'Q' + f(X + b * .2 + 2) + ' ' + f(VH - H * .55) + ' ' + f(X + 1.9) + ' ' + f(VH + 4) + 'Z'; }
  for (i = 0; i < 9; i++) { e = .04 + R() * .5; X = i % 2 ? e * side : VW - e * side; H = 128 + 70 * R() - e * 60; b = (R() - .5) * 22; tails += '<path d="M' + f(X) + ' ' + f(VH + 4) + 'Q' + f(X) + ' ' + f(VH - H * .6) + ' ' + f(X + b) + ' ' + f(VH - H) + '" fill="none" stroke="#0b1424" stroke-width="2"/><g transform="translate(' + f(X + b) + ' ' + f(VH - H) + ') rotate(' + f(b * .5) + ')"><rect x="-3.6" y="-3" width="7.2" height="27" rx="3.6" fill="#1b1822"/><rect x="-2.6" y="-1" width="2" height="22" rx="1" fill="#8a6a66" fill-opacity=".45"/><path d="M0 -3V-15" stroke="#0b1424" stroke-width="1.4"/></g>'; }
  near += '<path d="' + blades[0] + '" fill="#16243a"/>' + tails + '<path d="' + blades[1] + '" fill="#0d182b"/><path d="' + blades[2] + '" fill="#070e1c"/>';
  for (i = 0; i < (K.lite ? 8 : 16); i++) flies.push({ x: (i % 2 ? R() * side * 1.2 : VW - R() * side * 1.2), y: VH - 20 - R() * 150, p: R() * 6.3, w: .25 + R() * .3, r: 14 + R() * 24 });

  var stripe = Math.max(26, 66 * z), fh = stripe * .56;
  function flag(c, t) {   // on the pole beside the bandstand
    var x = px(POLE[0] + 1), y = py(POLE[1]) - 1, n = 14, w = stripe / n; c.globalCompositeOperation = 'source-over';
    for (var i = 0; i < n; i++) { var u = i / n, dy = Math.sin(t * 2.1 - u * 6) * 2.6 * u, k; for (k = 0; k < 13; k++) { c.fillStyle = k % 2 ? '#efe4d8' : '#b92c3c'; c.fillRect(x + i * w, y + dy + k * fh / 13, w + .5, fh / 13 + .4); } if (u < .4) { c.fillStyle = '#2b4394'; c.fillRect(x + i * w, y + dy, w + .5, fh * 7 / 13); } c.fillStyle = 'rgba(10,12,40,' + (.2 + .16 * Math.sin(t * 2.1 - u * 6 + .8)).toFixed(3) + ')'; c.fillRect(x + i * w, y + dy, w + .5, fh); }
    c.fillStyle = 'rgba(255,250,240,.9)'; for (i = 0; i < 12; i++) { var X = 1.6 + (i % 4) * stripe * .095, q = X / stripe; c.fillRect(x + X, y + 1.8 + (i >> 2) * fh * .165 + Math.sin(t * 2.1 - q * 6) * 2.6 * q, 1, 1); }
  }
  function g0(id, s, more) { return '<linearGradient id="' + id + '" ' + (more || 'x2="0" y2="1"') + '>' + s.map(function (q) { return '<stop offset="' + q[0] + '" stop-color="' + q[1] + '"' + (q[2] == null ? '' : ' stop-opacity="' + q[2] + '"') + '/>'; }).join('') + '</linearGradient>'; }

  var ran = 0;
  return {
    bg: '#0a1236', light: true,
    defs: g0('jlS', stops) + g0('jlV', [[0, '#0a1030', .62], [.55, '#141338', .3], [1, '#3a1c30', .12]], 'x2="1" y2="1"') + (P ? P.gather('jlG', fr) : ''),
    svg: '<rect width="' + f(VW) + '" height="' + f(hz + 1) + '" fill="url(#jlS)"/><rect y="' + f(hz) + '" width="' + f(VW) + '" height="' + f(wh + 1) + '" fill="#2a3568"/>' + st + '<rect y="' + f(hz - 7 * z) + '" width="' + f(VW) + '" height="' + f(8 * z) + '" fill="#141c30"/><image href="' + art('july4-clouds') + '" x="' + f((VW - cw) / 2) + '" y="' + f(hz - 60 - ch) + '" width="' + f(cw) + '" height="' + f(ch) + '" preserveAspectRatio="none"/>',
    drawBack: function (c, t, dt, E) {
      if (E.still) { if (!ran++) { burst(VW * .2, hz * .25, 1, 'rings', TRIO[0]); burst(VW * .81, hz * .22, 1.05, 'willow', TRIO[3]); burst(VW * .55, hz * .13, .72, 'peony', TRIO[1]); for (var j = 0; j < 28; j++) step(1 / 30); } }   // Light: one frame with three open
      else if (dt) { plan(dt); step(dt); }
      c.globalCompositeOperation = 'lighter'; K.twinkle(c, live, t);
      for (var i = puffs.length - 1; i >= 0; i--) { var p = puffs[i]; p.t += dt; if (p.t > 8) { puffs.splice(i, 1); continue; } p.x += 6 * dt; var u = p.t / 8; K.glow(c, p.x, p.y + p.t * 4, p.r * (1 + u), p.t < 1.4 ? p.c : '#8f8cb4', .09 * (1 - u) * Math.min(1, p.t * 2.5) + (p.t < 1.4 ? .07 * (1 - p.t / 1.4) : 0)); }
      c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; c.drawImage(sky, 0, 0, VW, hz); c.globalAlpha = .5; c.drawImage(sky, 0, 0, VW, hz); c.globalAlpha = .9; c.drawImage(bloom, 0, 0, VW, hz); lake(c, t);
    },
    over: '<image href="' + art('july4-town') + '" x="' + f(ix) + '" y="' + f(iy) + '" width="' + f(iw) + '" height="' + f(ih) + '" preserveAspectRatio="none"/>' + near,
    draw: function (c, t, dt, E) {
      var i, p; c.globalCompositeOperation = 'source-over'; wheel(c, t); flag(c, t); c.globalCompositeOperation = 'lighter';
      for (i = flash.length - 1; i >= 0; i--) { p = flash[i]; p.t += dt; if (p.t > 1.2 || E.still) { flash.splice(i, 1); continue; } K.glow(c, p.x, p.y + 60, 600 * p.big, p.c, .13 * Math.pow(1 - p.t / 1.2, 2)); }   // each burst lights the town for a moment
      FOLK.forEach(function (x, n) {   // sparklers, each lit for a while and then out
        var on = (t * .11 + n * .37) % 1; if (on > .62) return; var X = px(x + 6), Y = py(531), k = Math.min(1, on * 14, (.62 - on) * 14); K.glow(c, X, Y, 15 * z * 1.5, '#ffd27a', .55 * k * rn(.7, 1)); K.glow(c, X, Y, 4 * z * 1.5, '#ffffff', k);
        c.strokeStyle = '#fff0c4'; c.lineWidth = .7; c.globalAlpha = .8 * k; c.beginPath(); for (var j = 0; j < 7; j++) { var a = rn(0, 6.283), l = rn(3, 8.5) * z * 1.5; c.moveTo(X + Math.cos(a) * 1.6, Y + Math.sin(a) * 1.6); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); } c.stroke();
      });
      K.twinkle(c, bulbs, t);
      for (i = 0; i < flies.length; i++) { p = flies[i]; var u = .5 + .5 * Math.sin(t * p.w * 3 + p.p); K.glow(c, p.x + Math.sin(t * p.w + p.p) * p.r, p.y + Math.cos(t * p.w * .8 + p.p) * p.r * .4, 8, '#e4ff94', .75 * u * u * u); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
  };
});
