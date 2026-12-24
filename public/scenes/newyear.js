// Background: New Year's Eve. A city across the water at night, and fireworks going up behind it: every so often on an
// ordinary day, a volley when the clock chimes the hour. The sky is given back by the water.
// In the last minute of December 31 the sky goes quiet and the crystal ball comes down its mast on the tall tower; the last
// ten seconds are counted down in sparks, and at midnight the new year is written across the sky with everything going up.
// The city is a picture (themes/art/newyear-city.webp, painted by tools/newyear-art.html); needs scenes/gala.js.
NPScene.register('newyear', function (VW, VH, K) {
  'use strict';
  var G = window.NPGala, R = K.rng(1231), M = Math.random, i, st = '', live = [];
  var hz = VH * (K.port ? .73 : .745), z = K.port ? Math.max(.98, VW / 1500) : Math.max(VW / 2380, hz / 1010), iw = 2400 * z, ih = 1200 * z, ix = K.port ? VW / 2 - 900 * z : (VW - iw) / 2, iy = hz - 760 * z;
  function rn(a, b) { return a + M() * (b - a); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  for (i = 0; i < VW * hz / 3400; i++) { var x = R() * VW, y = R() * hz * .8, m = Math.pow(R(), 5); st += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (.5 + m * 1.2).toFixed(2) + '" fill="' + ['#fff', '#d9e4ff', '#ffeeda'][i % 3] + '" fill-opacity="' + ((.18 + .5 * R()) * (1 - .8 * y / hz)).toFixed(2) + '"/>'; if (m > .45) live.push({ x: x, y: y, r: 1.2, c: '#e6eeff' }); }

  // ---- fireworks ----
  // Sparks are drawn as short strokes on a picture of their own that fades a little each frame, which leaves the trails.
  var q = K.lite ? .45 : Math.min(1, .8 * K.s * Math.min(window.devicePixelRatio || 1, 1.5)), sky = cv(VW * q, hz * q), g = sky.getContext('2d'), bloom = cv(VW / 14, hz / 14), bg = bloom.getContext('2d');
  var sparks = [], shells = [], puffs = [], flash = [], odd = 0, wait = .3, idle = 0;
  var COL = ['#ffb83e', '#ffb83e', '#ffd477', '#ffe9bd', '#ff4f7d', '#54b0ff', '#9a6bff', '#43e0a4', '#ff7a3c'];
  function any() { return COL[Math.floor(M() * COL.length)]; }
  function ball3(v) { var u = M() * 2 - 1, a = M() * 6.283, r = Math.sqrt(1 - u * u); return [r * Math.cos(a) * v, u * v]; }   // even over a sphere, seen from the side
  function spark(x, y, v, life, col, w, o) { var s = { x: x, y: y, vx: v[0], vy: v[1], t: 0, life: life, c: col, w: w, drag: 1.75, grav: 62 }; for (var k in o) s[k] = o[k]; sparks.push(s); }
  function burst(x, y, big, kind, col) {
    var n = K.lite ? .5 : 1, v = rn(250, 330) * big, c2 = any(), i, a, d;
    kind = kind || ['peony', 'peony', 'pistil', 'willow', 'willow', 'chrys', 'ring', 'palm', 'glitter'][Math.floor(M() * 9)];
    if (kind === 'willow') for (i = 0; i < 84 * n; i++) { d = ball3(v * .92 * (.7 + .3 * M())); spark(x, y, d, rn(2.8, 4), '#ffbe5a', 1.5, { grav: 88, drag: 1.5, tail: 1 }); }
    else if (kind === 'palm') for (i = 0; i < 17; i++) { a = i / 17 * 6.283 + rn(-.1, .1); d = v * rn(.75, 1); spark(x, y, [Math.cos(a) * d, Math.sin(a) * d * .9 - 30], rn(1.9, 2.5), '#ffd27c', 3.2, { grav: 80, drag: 1.35, shed: col }); }
    else if (kind === 'ring') { a = rn(-.6, .6); d = rn(.32, .8); for (i = 0; i < 52 * n; i++) { var b = i / (52 * n) * 6.283, X = Math.cos(b) * v, Y = Math.sin(b) * v * d; spark(x, y, [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a)], rn(1.5, 1.8), col, 2); } for (i = 0; i < 40 * n; i++) spark(x, y, ball3(v * .5), rn(1.1, 1.7), c2, 1.7); }
    else {
      for (i = 0; i < (kind === 'chrys' ? 96 : 120) * n; i++) { d = ball3(v * (.93 + .1 * M())); spark(x, y, d, rn(1.5, 2.3), kind === 'glitter' ? '#fff1cf' : col, kind === 'chrys' ? 1.8 : 1.9, { tail: kind === 'chrys', late: kind === 'glitter', turn: kind === 'peony' && M() < .5 ? c2 : null }); }
      if (kind === 'pistil') for (i = 0; i < 46 * n; i++) spark(x, y, ball3(v * .45), rn(1.3, 1.9), c2, 1.9);
    }
    flash.push({ x: x, y: y, t: 0, c: col, big: big }); if (!K.lite) for (i = 0; i < 4; i++) puffs.push({ x: x + rn(-70, 70), y: y + rn(-50, 60), r: rn(70, 130) * big, t: 0, c: col });
  }
  function launch(big, kind, col, at) { var x = at ? at[0] : VW * rn(.06, .94), y = at ? at[1] : hz * rn(.1, .44); if (clock - wrote < 9 && !at) x = VW * (M() < .5 ? rn(.02, .17) : rn(.83, .98)); shells.push({ x0: x + rn(-70, 70), x: x, y: y, t: 0, T: rn(.95, 1.35), big: big || rn(.7, 1.12), kind: kind, c: col || any() }); }
  // Figures written in sparks: they fly out from the middle to their places, hang there, then fall.
  function write(text, cy, h, hold, col) {
    var near = text.length > 2 ? .3 : .8, k = h / 38, w = text.length * 25 * k - 3 * k, x0 = VW / 2 - w / 2;
    text.split('').forEach(function (ch, n) { G.points(+ch, K.lite ? 2.6 : 1.7).forEach(function (p) { var X = x0 + n * 25 * k + p[0] * k, Y = cy - h / 2 + p[1] * k; sparks.push({ x: VW / 2 + (X - VW / 2) * near, y: cy + (Y - cy) * near, X: X, Y: Y, vx: rn(-16, 16), vy: rn(-10, 26), t: 0, life: hold + (text.length > 2 ? 1.6 : .6), hold: hold, c: col || (M() < .7 ? '#ffd888' : '#fff6e2'), w: K.port ? 4.4 : 5, drag: .8, grav: 70 }); }); });
    flash.push({ x: VW / 2, y: cy, t: 0, c: '#ffd888', big: 1.3 });
  }
  function step(dt) {
    var i, s, u, e;
    odd = 1 - odd; if (!odd) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1 - Math.exp(-dt * 2 * 4.4); g.fillStyle = '#000'; g.fillRect(0, 0, sky.width, sky.height); g.globalAlpha = 1; }
    if (!sparks.length && !shells.length) { idle += dt; if (idle > 1.5) { g.clearRect(0, 0, sky.width, sky.height); } } else idle = 0;
    g.setTransform(q, 0, 0, q, 0, 0); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (i = shells.length - 1; i >= 0; i--) { s = shells[i]; s.t += dt; u = Math.min(1, s.t / s.T); e = 1 - (1 - u) * (1 - u); var x = s.x0 + (s.x - s.x0) * e, y = hz + (s.y - hz) * e;
      g.globalAlpha = .55 * (1 - u * .7); g.strokeStyle = '#ffd9a0'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(s.px == null ? x : s.px, s.py == null ? y : s.py); g.lineTo(x, y); g.stroke(); s.px = x; s.py = y; if (u >= 1) { shells.splice(i, 1); burst(x, y, s.big, s.kind, s.c); } }
    for (i = sparks.length - 1; i >= 0; i--) {
      s = sparks[i]; s.t += dt; if (s.t > s.life) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
      var ox = s.x, oy = s.y, a; u = s.t / s.life;
      if (s.hold && s.t < s.hold) { e = 1 - Math.exp(-dt * 7); s.x += (s.X - s.x) * e; s.y += (s.Y - s.y) * e; a = .75 + .25 * Math.sin(s.t * 13 + s.X); }
      else { e = Math.exp(-s.drag * dt); s.vx *= e; s.vy = s.vy * e + s.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.hold) u = (s.t - s.hold) / (s.life - s.hold);
        a = s.late ? (u < .45 ? .3 : M() < .45 ? 1 : .1) * (1 - Math.max(0, u - .75) * 4) : Math.min(1, (1 - u) * (s.tail ? 1.15 : 1.7)); if (s.tail && u > .5 && M() < .3) a *= .35; }
      if (s.y > hz) continue;
      var c = s.turn && u > .42 ? s.turn : s.c; g.strokeStyle = u < .05 && !s.hold ? '#fffdf4' : c; g.globalAlpha = Math.max(0, a); g.lineWidth = s.w * (1 - u * .35); g.beginPath(); g.moveTo(ox, oy); g.lineTo(s.x + .01, s.y); g.stroke();
      if (s.w > 1.6 && u < .5) { g.strokeStyle = '#fffaf0'; g.globalAlpha = a * (s.hold ? .8 : .45); g.lineWidth = s.w * .45; g.stroke(); }
      if (s.shed && M() < dt * 26) spark(s.x, s.y, [rn(-14, 14), rn(-8, 16)], rn(.5, 1.1), s.shed, 1.3, { grav: 40 });
    }
    g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
    bg.clearRect(0, 0, bloom.width, bloom.height); bg.drawImage(sky, 0, 0, bloom.width, bloom.height);
  }

  // ---- what goes up when ----
  var P = { left: 0, since: -1 }, ask = 0, lastLeft = -1, wrote = -99, clock = 0;
  function plan(dt) {
    ask -= dt; clock += dt; if (ask <= 0) { ask = .1; P = G.phase(G.now()); }
    if (P.left) {
      if (P.left !== lastLeft && P.left <= 10) { write(String(P.left), hz * .3, hz * .4, .62); }
      lastLeft = P.left; wait = 0; wrote = -99; return;   // hush: nothing goes up while the ball comes down
    }
    lastLeft = -1; wait -= dt; var party = P.since >= 0, chime = document.documentElement.classList.contains('ev-hour');
    if (party && clock - wrote > 34) { write(String(P.year), hz * .34, Math.min(hz * .4, VW * .2), wrote < 0 ? 9 : 6); if (wrote < 0) for (var i = 0; i < 6; i++) launch(rn(.9, 1.2), i % 3 ? null : 'willow', null, [VW * (i % 2 ? .05 + i * .025 : .95 - i * .025), hz * (.12 + i * .06)]); wrote = clock; }
    if (wait > 0) return;
    if (party) { launch(rn(.8, 1.3)); if (M() < .5) launch(); wait = P.since < 90 ? rn(.18, .5) : rn(.6, 1.5); }
    else if (chime) { launch(rn(.8, 1.2)); wait = rn(.35, .95); }
    else { launch(); if (M() < .3) launch(); wait = clock < 9 ? rn(.7, 1.5) : P.eve ? rn(1.4, 3.4) : rn(3.5, 8); }   // a few at once when the screen opens
  }

  // ---- water ----
  var wat = cv(VW * .6, (VH - hz) * .6), wg = wat.getContext('2d'), rip = [0, 1].map(function () {   // sheets of short dark ripples, small far off and long close by
    var e = cv(wat.width, wat.height), r = e.getContext('2d'), y = 1, W = e.width; r.fillStyle = '#000';
    while (y < e.height) { var u = y / e.height, h = .5 + 3 * u, n = W / (13 + 80 * u); for (var j = 0; j < n; j++) { var x = R() * W, w = (6 + 56 * u) * (.4 + R()); r.globalAlpha = .25 + .6 * R(); [0, -W, W].forEach(function (d) { r.beginPath(); r.ellipse(x + d, y, w / 2, h * .42, 0, 0, 7); r.fill(); }); } y += h * .9; }
    return e; });
  function water(c, t) {
    var h = bloom.height, k = h * .94;
    wg.globalCompositeOperation = 'source-over'; wg.globalAlpha = 1; wg.clearRect(0, 0, wat.width, wat.height); wg.save(); wg.scale(1, -1); wg.drawImage(bloom, 0, h - k, bloom.width, k, 0, -wat.height, wat.width, wat.height); wg.globalCompositeOperation = 'lighter'; wg.drawImage(bloom, 0, h - k, bloom.width, k, 0, -wat.height, wat.width, wat.height); wg.restore(); wg.globalCompositeOperation = 'destination-out';
    for (var n = 0; n < 2; n++) { var X = (t * (n ? -5 : 7)) % wat.width; if (X > 0) X -= wat.width; wg.globalAlpha = .6 + .2 * Math.sin(t * .8 + n * 2); wg.drawImage(rip[n], X, 0); wg.drawImage(rip[n], X + wat.width, 0); }
    c.globalAlpha = 1; c.drawImage(wat, 0, hz, VW, VH - hz);
  }

  // ---- confetti: a few flecks of gold leaf on any day, a storm of it at midnight ----
  var conf = [], CC = ['#f7d58a', '#fff1c8', '#e2a94a', '#f7d58a', '#ffb3c4', '#bcdcff'];
  function fleck(top) { return { x: M() * VW, y: top ? -12 - M() * VH * .5 : M() * VH, v: rn(20, 40), w: rn(.4, 1.1), sw: rn(12, 34), p: M() * 6.3, r: M() * 6.3, vr: rn(-1.6, 1.6), f: rn(1.6, 4.4), s: rn(.6, 1.25), c: CC[Math.floor(M() * CC.length)] }; }
  var few = K.lite ? 10 : 22; for (i = 0; i < few; i++) conf.push(fleck());

  var bx = ix + 1240 * z, by0 = iy + 228 * z, by1 = iy + 362 * z, drop = null, still = 0;
  function crystal(c, t) {
    var to = P.landed ? 1 : P.left ? (60 - P.left) / 60 : 0; if (drop == null || to < drop) drop = to; drop += (to - drop) * .06;
    var r = 17 * z, y = by0 + (by1 - by0) * drop, hot = P.left || P.since >= 0; c.globalCompositeOperation = 'lighter'; K.glow(c, bx, y, r * (hot ? 8 : 5), '#ffd48a', (hot ? .4 : .2) + .05 * Math.sin(t * 1.7)); K.glow(c, bx, y, r * 2.3, '#fff0cc', .55);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(G.ball(1), bx - r, y - r, r * 2, r * 2); c.globalAlpha = .5 + .5 * Math.sin(t * 2.3); c.drawImage(G.ball(2), bx - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
  }

  var defs = '<linearGradient id="nySky" x2="0" y2="1"><stop offset="0" stop-color="#030616"/><stop offset=".45" stop-color="#0b1238"/><stop offset=".78" stop-color="#2e2560"/><stop offset="1" stop-color="#80507e"/></linearGradient><linearGradient id="nyWat" x2="0" y2="1"><stop offset="0" stop-color="#1c1840"/><stop offset=".3" stop-color="#0c1030"/><stop offset="1" stop-color="#040719"/></linearGradient>';
  return {
    bg: '#040719', light: true, defs: defs,
    svg: '<rect width="' + VW + '" height="' + (hz + 1) + '" fill="url(#nySky)"/><rect y="' + hz + '" width="' + VW + '" height="' + (VH - hz + 1) + '" fill="url(#nyWat)"/>' + st,
    drawBack: function (c, t, dt, E) {
      if (E.still) { if (still++) { if (still < 31) return; } else { P = G.phase(G.now()); burst(VW * .2, hz * .24, 1.05, 'peony', '#ffc862'); burst(VW * .8, hz * .2, 1.1, 'willow', '#ffc862'); burst(VW * .57, hz * .13, .75, 'pistil', '#8ecbff'); for (var j = 0; j < 27; j++) step(1 / 30); } }   // Light: one frame with three open
      else if (dt) { plan(dt); step(dt); }
      c.globalCompositeOperation = 'lighter'; K.twinkle(c, live, t); var i, p;
      for (i = puffs.length - 1; i >= 0; i--) { p = puffs[i]; p.t += dt; if (p.t > 7) { puffs.splice(i, 1); continue; } p.x += 7 * dt; var u = p.t / 7; K.glow(c, p.x, p.y + p.t * 4, p.r * (1 + u * .9), p.t < 1.4 ? p.c : '#8a86a8', .1 * (1 - u) * Math.min(1, p.t * 2.5) + (p.t < 1.4 ? .07 * (1 - p.t / 1.4) : 0)); }
      c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; c.drawImage(sky, 0, 0, VW, hz); c.globalAlpha = .55; c.drawImage(sky, 0, 0, VW, hz); c.globalAlpha = 1; c.drawImage(bloom, 0, 0, VW, hz); water(c, t); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    },
    over: '<image href="/themes/art/newyear-city.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + '" x="' + ix.toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + iw.toFixed(1) + '" height="' + ih.toFixed(1) + '" preserveAspectRatio="none"/>',
    draw: function (c, t, dt, E) {
      var i, p; crystal(c, t); c.globalCompositeOperation = 'lighter';
      for (i = flash.length - 1; i >= 0; i--) { p = flash[i]; p.t += dt; if (p.t > 1.1 || E.still) { flash.splice(i, 1); continue; } K.glow(c, p.x, p.y + 40, 620 * p.big, p.c, .16 * Math.pow(1 - p.t / 1.1, 2)); }   // each burst lights the town for a moment
      c.globalCompositeOperation = 'source-over';
      var want = P.since >= 0 && P.since < 420 ? (K.lite ? 60 : 230) : few; if (conf.length < want) for (i = 0; i < 6 && conf.length < want; i++) conf.push(fleck(true));
      for (i = conf.length - 1; i >= 0; i--) { p = conf[i]; p.y += p.v * dt; p.r += p.vr * dt; if (p.y > VH + 12) { if (conf.length > want) { conf.splice(i, 1); continue; } p.y = -12; p.x = M() * VW; }
        var tip = Math.cos(t * p.f + p.p); c.save(); c.translate(p.x + Math.sin(t * p.w + p.p) * p.sw, p.y); c.rotate(p.r); c.scale(1, tip); c.globalAlpha = .5 + .45 * Math.abs(tip); c.fillStyle = p.c; c.fillRect(-4.4 * p.s, -2.6 * p.s, 8.8 * p.s, 5.2 * p.s); c.restore(); }
      c.globalAlpha = 1;
    }
  };
});
