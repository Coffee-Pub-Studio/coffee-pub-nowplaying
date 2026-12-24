// Valentine's Day, second background: red satin seen from above, with roses, chocolates, paper lace and tea lights laid
// round the edges. The candle light flickers over the folds and a few petals drift down. The satin, the roses and the
// petals are height maps lit from the top left, like the sweets (public/scenes/sweets.js). The first one is valentine.js.
NPScene.register('valentine-roses', function (VW, VH, K) {
  'use strict';
  var S = window.NPSweets, f = S.f, R = K.rng(214), Q = K.lite ? .6 : 1;
  function rn(a, b) { return a + R() * (b - a); }

  // ---- satin: long folds bent by slow noise, in a coarse picture (it is all soft) stretched over the screen ----
  function satin() {
    return S.once('satin' + Math.round(VW) + 'x' + Math.round(VH) + K.lite, function () {
      var lo = S.hex('#4c0617'), hi = S.hex('#a3142f');
      return S.paint(0, 0, VW / 100, VH / 100, K.lite ? 14 : 20, function (x, y, o) {
        var w = S.noise(x * .33 + 4, y * .33) * 2.6 + S.noise(x * .8, y * .8 + 6) * .7, u = x * .62 + y * .95 + w * 1.5, v = x * .9 - y * .42 + w;
        var a = Math.sin(u * 1.55), b = Math.sin(v * 1.15 + 1.4), c = Math.sin(u * 3.6 + v * 1.3), k = .5 + .5 * a;
        o.a = 1; o.h = .30 * k * k + .17 * b + .035 * c; o.c = S.mix(lo, hi, .28 + .42 * k + .16 * b); o.g = .13; o.s = .12;
      });
    });
  }

  // ---- a rose from above: petals round a spiral, the inner ones on top ----
  var TINT = { red: ['#c30f2c', '#5b0312', '#f0405a'], pink: ['#f08aa4', '#a83256', '#ffd0da'], cream: ['#ffe9dc', '#d99a90', '#fff8f0'] };
  function rose(n, tint) {
    return S.once('rose' + n + tint + Q, function () {
      var N = 24, P = [], i, c = TINT[tint].map(S.hex);
      for (i = 0; i < N; i++) { var t = (i + 1) / N, a = i * 2.39996 + n * 1.7, d = .47 * Math.pow(t, 1.05); P.push([d * Math.cos(a), d * Math.sin(a), .07 + .41 * Math.pow(t, .92), t, a]); }
      return S.paint(-1.02, -1.02, 2.04, 2.04, 122 * Q, function (x, y, o) {
        var gap = 9, k, p, dx, dy, r, e, wob = (S.noise(x * 4 + n * 9, y * 4) - .5) * .07;
        for (k = 0; k < N; k++) {
          p = P[k]; dx = x - p[0]; dy = y - p[1]; r = Math.sqrt(dx * dx + dy * dy); e = p[2] + wob * p[3] + .035 * p[3] * Math.cos((Math.atan2(dy, dx) - p[4]) * 2) - r;
          if (e > 0) break;
          gap = Math.min(gap, -e);
        }
        if (k === N) { o.a = 0; return; }
        var t2 = p[3], lip = Math.exp(-Math.pow(e / (.03 + .035 * t2), 2)), deep = S.step(0, .05 + .13 * t2, gap), vein = S.noise(Math.atan2(dy, dx) * 9 + k * 5, r * 3);
        o.a = k === N - 1 || t2 > .6 ? Math.min(1, e * 70) : 1; if (o.a < 1 && t2 < .95) { for (var j = k + 1; j < N; j++) { var q = P[j], z = Math.sqrt(Math.pow(x - q[0], 2) + Math.pow(y - q[1], 2)); if (z < q[2] - .02) { o.a = 1; break; } } }
        o.h = .62 * (1 - t2) + .16 * Math.min(gap, .4) / (.2 + t2 * .5) + .035 * lip * (.5 + t2) + .008 * vein;
        o.c = S.mix(c[1], S.mix(c[0], c[2], .5 * lip + .1 * vein), .16 + .84 * deep); o.g = .07; o.s = .12;
      });
    });
  }
  function petal(tint) {   // one loose petal: broad at the top, narrow and pale where it was joined, a little curled
    return S.once('petal' + tint + Q, function () {
      var c = TINT[tint].map(S.hex);
      return S.paint(-1, -1, 2, 2, 70 * Q, function (x, y, o) {
        var t = (y + .9) / 1.8, bend = x + .1 * Math.sin(y * 2.6), w = t > 0 && t < 1 ? .8 * Math.pow(Math.sin(Math.PI * Math.pow(t, .56)), .62) * (1 + .05 * Math.sin(y * 7 + 1)) : 0, e = w - Math.abs(bend), top = .9 + y - .1 * Math.exp(-bend * bend * 30), rim = Math.min(e, top);
        o.a = Math.max(0, Math.min(1, rim * 45)); o.h = .42 * bend * bend + .13 * Math.sin(bend * 2.4 + y * 2.1) + .07 * Math.exp(-Math.pow(rim / .09, 2)) + .012 * S.noise(bend * 14 / (.4 + t), y * 2);
        o.c = S.mix(S.mix(c[0], c[2], .45 * S.step(.5, 1, t)), c[1], .55 * S.step(.5, 0, t) * S.step(.35, 0, e)); o.g = .16; o.s = .14;
      });
    });
  }
  function leaf() {
    return S.once('leaf' + Q, function () {
      var a = S.hex('#27502a'), b = S.hex('#6b8f4c');
      return S.paint(0, -.5, 2, 1, 90 * Q, function (x, y, o) {
        var u = x / 1.9, w = u > 0 && u < 1 ? .44 * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .85) * (1 + .045 * Math.sin(u * 95)) : 0, d = w - Math.abs(y), v = Math.abs(((x - Math.abs(y) * 1.1) * 5.5 % 1 + 1) % 1 - .5);
        o.a = Math.max(0, Math.min(1, d * 60)); o.h = .16 * Math.min(1, Math.abs(y) * 5) - .28 * y * y + .035 * S.step(0, .16, v); o.c = S.mix(b, a, .35 + .65 * S.step(0, .1, Math.min(v * .5, Math.abs(y) * 2.4))); o.g = .22;
      });
    });
  }

  // ---- laying the table ----
  var under = [], lay = [], lights = [], SHADE = 'url(#vrS)';
  function pic(url, x, y, w, h, turn) { return '<image href="' + url + '" x="' + f(-w / 2) + '" y="' + f(-h / 2) + '" width="' + f(w) + '" height="' + f(h) + '" transform="translate(' + f(x) + ' ' + f(y) + ')rotate(' + f(turn || 0) + ')"/>'; }
  function shade(x, y, r, k) { return '<ellipse cx="' + f(x + r * .16) + '" cy="' + f(y + r * .24) + '" rx="' + f(r * 1.32) + '" ry="' + f(r * 1.28) + '" fill="' + SHADE + '" opacity="' + (k || 1) + '"/>'; }
  function addLeaf(x, y, l, deg) { var a = deg * Math.PI / 180; lay.push(shade(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5, l * .34, .7) + pic(leaf(), x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5, l, l / 2, deg)); }
  function addRose(x, y, r, tint, n) { lay.push(shade(x, y, r) + pic(rose(tint === 'red' ? n % 2 : 1, tint), x, y, r * 2.04, r * 2.04, 0)); }      // never turned: the light has to stay top left
  function addPetal(x, y, r, tint) { r *= 1.2; lay.push(shade(x, y, r * .8, .75) + pic(petal(tint), x, y, r * 2, r * 2, rn(-50, 50))); }
  function addSweet(x, y, r, i) { lay.push(shade(x, y, r) + '<g transform="translate(' + f(x) + ' ' + f(y) + ')">' + S.img(S.cup(i % 5 === 0), 1.06, r) + S.img(S.choc(i), .8, r) + '</g>'); }
  function addLight(x, y, r) {   // a tea light in a little rose glass
    lay.push(shade(x, y, r * 1.05) + '<g transform="translate(' + f(x) + ' ' + f(y) + ')scale(' + f(r / 10) + ')"><circle r="10" fill="url(#vrG)"/><circle r="9.7" fill="none" stroke="#ffd3da" stroke-opacity=".75" stroke-width=".35"/><circle r="8.1" fill="#4b0715"/><circle r="7.7" fill="url(#vrW)"/>' +
      '<circle r="7.7" fill="none" stroke="#ffc79a" stroke-opacity=".5" stroke-width=".4"/><path d="M0 2.4V.4" stroke="#2a0f08" stroke-width=".7" stroke-linecap="round"/><path d="M-8.7 -2.6A9 9 0 0 1 -2.4 -8.7" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".55" stroke-linecap="round"/></g>');
    lights.push({ x: x, y: y, r: r, p: rn(0, 6.3) });
  }
  function doily(x, y, r) {
    var n = Math.round(r / 7.5), l = S.ring(0, 0, r, n, r * .062), m = S.ring(0, 0, r * .7, Math.round(n * .7), r * .05), i, s = '';
    for (i = 0; i < n * 2; i++) { var a = i / n * 3.14159; s += '<circle cx="' + f(Math.cos(a) * r * .94) + '" cy="' + f(Math.sin(a) * r * .94) + '" r="' + f(r * .016) + '"/>'; }
    under.push('<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g transform="translate(5 8)" opacity=".5">' + S.lace(l, '#1c0006') + '<circle r="' + f(r) + '" fill="#1c0006"/></g>' + S.lace(l, '#f7e3dc') + '<circle r="' + f(r + .5) + '" fill="url(#vrD)"/><g fill="#7a1a30">' + s + '</g><circle r="' + f(r * .87) + '" fill="none" stroke="#d9a6a4" stroke-width="1.2"/><g opacity=".9"><circle r="' + f(r * .775) + '" fill="#7a1a30"/>' + S.lace(m, '#f7e3dc') + '<circle r="' + f(r * .705) + '" fill="url(#vrD)"/></g></g>');
  }
  // Two rich corners across from each other and two light ones, so every layout keeps some of the table in sight.
  var B = VH, W = VW, k = K.port ? .86 : 1;
  function n(v) { return v * k; }
  doily(n(120), n(70), n(200)); doily(W - n(150), B - n(60), n(235));
  [[205, 60, 105, 12], [95, 190, 100, 80], [250, 120, 85, 40], [20, 230, 90, 62]].forEach(function (p) { addLeaf(n(p[0]), n(p[1]), n(p[2]), p[3]); });
  [[330, 60, 120, 196], [300, 175, 110, 215], [40, 260, 115, -108], [175, 235, 100, -70], [420, 40, 95, 170]].forEach(function (p) { addLeaf(W - n(p[0]), B - n(p[1]), n(p[2]), p[3]); });
  addRose(n(52), n(150), n(72), 'cream', 1); addRose(n(190), n(52), n(76), 'pink', 2); addRose(n(78), n(48), n(92), 'red', 0);
  addRose(W - n(312), B - n(42), n(80), 'pink', 0); addRose(W - n(48), B - n(232), n(78), 'cream', 2); addRose(W - n(208), B - n(150), n(88), 'red', 1); addRose(W - n(168), B - n(18), n(84), 'cream', 0); addRose(W - n(62), B - n(82), n(108), 'red', 2);
  addLight(n(92), B - n(84), n(50)); addLight(n(202), B - n(48), n(38)); addLight(W - n(84), n(86), n(46));
  addSweet(n(300), B - n(62), n(35), 6); addSweet(n(66), B - n(190), n(34), 3); addSweet(n(158), B - n(150), n(33), 1); addSweet(W - n(188), n(52), n(34), 0); addSweet(W - n(60), n(196), n(33), 9); addSweet(n(330), n(56), n(32), 4);
  if (!K.port) { addSweet(W - n(470), B - n(50), n(33), 5); }
  [[262, 150, 26, 'red', 0], [150, 262, 22, 'pink', 0], [420, 46, 24, 'red', 0], [400, 44, 25, 'red', 1], [250, 150, 21, 'pink', 1]].forEach(function (p) { addPetal(p[4] ? n(p[0]) : n(p[0]), p[4] ? B - n(p[1]) : n(p[1]), n(p[2]), p[3]); });
  [[280, 60, 24, 'red', 0], [150, 170, 22, 'pink', 0], [350, 215, 27, 'red', 1], [130, 335, 24, 'red', 1], [560, 70, 22, 'pink', 1]].forEach(function (p) { addPetal(W - n(p[0]), p[4] ? B - n(p[1]) : n(p[1]), n(p[2]), p[3]); });
  var i, far = Math.round(W * B / 170000); for (i = 0; i < far; i++) addPetal(rn(W * .2, W * .8), rn(B * .1, B * .9), rn(22, 32), i % 3 ? 'red' : 'pink');

  // ---- what moves ----
  var fall = [], IM = {};
  ['red', 'pink'].forEach(function (c) { IM[c] = new Image(); IM[c].src = petal(c); });
  for (i = 0; i < (K.lite ? 6 : 11); i++) fall.push({ x: rn(0, W), y: rn(-60, B), v: rn(16, 30), s: rn(15, 25), r: rn(0, 6.3), w: rn(-.5, .5), p: rn(0, 6.3), c: i % 3 ? 'red' : 'pink' });
  function flick(l, t) { return .86 + .07 * Math.sin(t * 5.3 + l.p) + .05 * Math.sin(t * 11.7 + l.p * 2.3) + .05 * Math.sin(t * 1.3 + l.p); }

  function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] == null ? '' : ' stop-opacity="' + s[2] + '"') + '/>'; }).join(''); }
  return {
    bg: '#3a0412',
    defs: '<radialGradient id="vrS">' + stops([[0, '#160005', .95], [.62, '#160005', .72], [1, '#160005', 0]]) + '</radialGradient><radialGradient id="vrG" cx=".4" cy=".35" r=".75">' + stops([[0, '#ff9fb0'], [.6, '#c8314f'], [1, '#6e0a20']]) + '</radialGradient>' +
      '<radialGradient id="vrW">' + stops([[0, '#ffe9a8'], [.3, '#f3ae62'], [.7, '#c4673f'], [1, '#7c2c22']]) + '</radialGradient><radialGradient id="vrD" cx=".4" cy=".35" r=".8">' + stops([[0, '#fff2ea'], [.7, '#f5ddd5'], [1, '#dfb6b0']]) + '</radialGradient>' +
      '<radialGradient id="vrV" cx=".5" cy=".5" r=".72">' + stops([[0, '#1a0006', .12], [.6, '#1a0006', .1], [1, '#1a0006', .5]]) + '</radialGradient>',
    svg: '<image href="' + satin() + '" width="' + f(W) + '" height="' + f(B) + '" preserveAspectRatio="none"/><rect width="' + f(W) + '" height="' + f(B) + '" fill="url(#vrV)"/>' + under.join('') + lay.join(''),
    drawBack: function (c, t) {   // candle light over the satin and whatever lies near
      c.globalCompositeOperation = 'lighter';
      lights.forEach(function (l) { var a = flick(l, t); K.glow(c, l.x, l.y, l.r * 7.5, '#ff8a4a', .24 * a); K.glow(c, l.x, l.y, l.r * 2.6, '#ffb56b', .14 * a); });
      c.globalAlpha = 1;
    },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      lights.forEach(function (l) {   // the flame leans about
        var a = flick(l, t), z = l.r * .62 * a, dx = (Math.sin(t * 1.7 + l.p) * .16 + .1) * l.r, x = l.x, y = l.y + l.r * .1;
        K.glow(c, x, y - z * .4, l.r * 1.5, '#ffa64f', .42 * a);
        [['rgba(255,150,50,.75)', 1, 1], ['rgba(255,236,170,.95)', .62, .72]].forEach(function (q) {
          var h = z * q[2], w = z * .3 * q[1]; c.globalAlpha = 1; c.fillStyle = q[0]; c.beginPath(); c.moveTo(x + dx * q[2], y - h); c.bezierCurveTo(x + w * 1.1, y - h * .5, x + w * 1.2, y + z * .12, x, y + z * .14); c.bezierCurveTo(x - w * 1.2, y + z * .12, x - w * 1.1, y - h * .5, x + dx * q[2], y - h); c.fill();
        });
      });
      c.globalCompositeOperation = 'source-over';
      fall.forEach(function (p) {
        p.y += p.v * dt; p.r += p.w * dt; if (p.y > B + 40) { p.y = -40; p.x = Math.random() * W; }
        var x = p.x + Math.sin(t * .5 + p.p) * 34, m = IM[p.c]; if (!m.complete || !m.naturalWidth) return;
        c.save(); c.translate(x, p.y); c.rotate(p.r + Math.sin(t * .5 + p.p) * .5); c.scale(1, .45 + .55 * Math.abs(Math.cos(t * .7 + p.p))); c.globalAlpha = .8; c.drawImage(m, -p.s, -p.s, p.s * 2, p.s * 2); c.restore();
      });
      c.globalAlpha = 1;
    }
  };
});
