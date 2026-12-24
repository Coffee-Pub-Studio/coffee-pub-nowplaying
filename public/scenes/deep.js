// The deep sea: what the Ocean theme's three clocks look into. A canvas of moonlit water with drifting shafts of light,
// twelve glowing jellyfish that swim in place, bubbles, a humpback that crosses during a chime, and (Digital) a school
// of small bright fish that gathers into the figures of the time. Pictures: public/themes/art/ocean-*.webp, painted by
// tools/ocean-art/.
//
//   NPDeep.view(kind)     markup for the canvas; kind 'porthole' (100 x 100) or 'plate' / 'school' (188 x 108)
//   NPDeep.tick(date)     call every second from the clock's tick; it also starts the drawing
//   NPDeep.art(name)      the address of a picture
// A jellyfish answers a chime when the clock's mark with its data-h gets the class evp (see CSS below).
// Performance: Balanced draws 18 frames a second with fewer specks; Light draws one still picture and redraws it only
// when the figures change.
(function () {
  'use strict';
  var BUILD = encodeURIComponent(window.NP_BUILD || ''), JW = 120, JH = 216, JN = 24, IMG = {}, TAU = Math.PI * 2;
  function art(n) { return '/themes/art/ocean-' + n + '.webp?v=' + BUILD; }
  function pic(n) { var i = IMG[n]; if (!i) { i = IMG[n] = new Image(); i.onload = function () { STALE = true; }; i.src = art(n); } return i.complete && i.naturalWidth ? i : null; }
  function has(c) { return document.documentElement.classList.contains(c); }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  var STALE = true, CALM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // ---- the places the jellyfish keep: round the glass with their bells to the rim ----
  // [x, y, turn (radians), size] ; size = the picture's height in units
  var ROUND = [], WIDE = [[94, 17, 0], [128, 17.5, .16], [160, 21, .72], [172, 54, 1.5708], [160, 87, 2.42], [128, 90.5, 2.98], [94, 91, 3.1416], [60, 90.5, 3.30], [28, 87, 3.86], [16, 54, 4.7124], [28, 21, 5.56], [60, 17.5, 6.12]];
  (function () { for (var i = 0; i < 12; i++) { var a = i * TAU / 12, big = i % 3 === 0; ROUND.push([50 + 33.3 * Math.sin(a), 50 - 33.3 * Math.cos(a), a, big ? 27 : 22]); WIDE[i][3] = big ? 25 : 21; } })();
  var KIND = { porthole: { w: 100, h: 100, at: ROUND }, plate: { w: 188, h: 108, at: WIDE }, school: { w: 188, h: 108, at: WIDE, fish: true } };

  // ---- the school: figures as lines through a 22 x 38 box, with fish swimming along them three abreast ----
  function arc(cx, cy, rx, ry, a0, a1) { var o = [], i; for (i = 0; i <= 26; i++) { var t = (a0 + (a1 - a0) * i / 26) * Math.PI / 180; o.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return o; }
  var FIG = [
    [arc(11, 19, 8.2, 16, -90, 270)],
    [[[5, 9], [12, 3], [12, 35]]],
    [arc(11, 11.4, 7.8, 8.4, 190, 385).concat([[15.5, 20], [3.4, 34.6]]), [[3.4, 34.6], [19.4, 34.6]]],
    [arc(10.6, 11, 7.4, 8, 205, 450), arc(10.6, 27, 8.2, 8, -90, 155)],
    [[[14.8, 35], [14.8, 3]], [[13.4, 3.6], [2.6, 25.6], [20, 25.6]]],
    [[[18, 3.4], [5.4, 3.4], [4.4, 17]].concat(arc(10.4, 25.2, 8.4, 9.8, -128, 148))],
    [[[16, 3.2], [9, 10.5], [4, 20]].concat(arc(11, 25.8, 8, 9.2, -165, 195))],
    [[[3, 3.4], [19, 3.4], [8.6, 35]]],
    [arc(11, 11, 6.8, 8, -90, 270), arc(11, 27, 8, 8, -90, 270)],
    [arc(11, 12.2, 8, 9.2, 15, 375), [[19, 13], [16.6, 24], [9.6, 35]]]
  ];
  function places(n) {                                             // [x, y, heading] for every fish of a figure
    var out = [], G = 1.8, step = 2.7;
    FIG[n].forEach(function (l, li) {
      var seg = [], len = 0, i; for (i = 1; i < l.length; i++) { var d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); seg.push(d); len += d; }
      for (var lane = -1; lane <= 1; lane++) {
        var m = Math.max(2, Math.round(len / step)), k; 
        for (k = 0; k < m; k++) {
          var at = (k + (lane ? .5 : 0) + .25) / m * len, j = 0; at = Math.min(at, len - .01); while (j < seg.length - 1 && at > seg[j]) { at -= seg[j]; j++; }
          var a = l[j], b = l[j + 1], q = seg[j] ? at / seg[j] : 0, h = Math.atan2(b[1] - a[1], b[0] - a[0]);
          out.push([a[0] + (b[0] - a[0]) * q - Math.sin(h) * lane * G, a[1] + (b[1] - a[1]) * q + Math.cos(h) * lane * G, h]);
        }
      }
    });
    return out;
  }
  var FISH = null, FKEY = '';
  function fishPic(rose) {
    var id = rose ? 'fr' : 'fa'; if (IMG[id]) return IMG[id];
    var c = document.createElement('canvas'), x; c.width = 72; c.height = 36; x = c.getContext('2d'); x.translate(38, 18);
    var g = x.createRadialGradient(4, 0, 2, 0, 0, 17); g.addColorStop(0, rose ? 'rgba(255,120,160,.55)' : 'rgba(60,220,240,.5)'); g.addColorStop(1, 'rgba(20,120,200,0)');
    x.save(); x.scale(1.9, 1); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 17, 0, TAU); x.fill(); x.restore();
    g = x.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, rose ? '#ffb3c8' : '#7fe9f2'); g.addColorStop(.45, '#ffffff'); g.addColorStop(1, rose ? '#ff8fae' : '#9df3ee'); x.fillStyle = g;
    x.beginPath(); x.moveTo(24, 0); x.bezierCurveTo(17, -8, 3, -8.500, -11, -1.600); x.lineTo(-25, -8.500); x.quadraticCurveTo(-20, 0, -25, 8.500); x.lineTo(-11, 1.600); x.bezierCurveTo(3, 8.500, 17, 8, 24, 0); x.fill();
    x.fillStyle = '#0a2b44'; x.beginPath(); x.arc(15.500, -1.800, 1.700, 0, TAU); x.fill();
    return (IMG[id] = c);
  }
  function gather(date, still) {                                   // where every fish belongs now
    var h = date.getHours() % 12 || 12, m = date.getMinutes(), s = String(h), key = s + ':' + m; if (key === FKEY && FISH) return; FKEY = key;
    var one = s.length < 2, v = [one ? '' : s[0], s[s.length - 1], String(m < 10 ? 0 : (m / 10 | 0)), String(m % 10)], X = one ? [0, 49.5, 82, 107] : [37, 62, 94.5, 119.5], T = [];
    if (!FISH) FISH = [[], [], [], []];
    v.forEach(function (d, i) {
      var P = d === '' ? [] : places(+d), F = FISH[i], n; P.forEach(function (p) { p[0] = p[0] * 1.02 + X[i]; p[1] += 28.5; });
      if (F.v === d && F.x === X[i]) return; F.v = d; F.x = X[i];
      // each fish takes the nearest free place; newcomers swim in from the edge, the ones left over swim off
      var free = P.slice(); F.forEach(function (f) {
        if (!free.length) { f.go = true; f.tx = f.x < 94 ? -14 : 202; f.ty = f.y + (f.r - .5) * 40; return; }
        var b = 0, bd = 1e9, j; for (j = 0; j < free.length; j++) { var e = (free[j][0] - f.x) * (free[j][0] - f.x) + (free[j][1] - f.y) * (free[j][1] - f.y); if (e < bd) { bd = e; b = j; } }
        n = free.splice(b, 1)[0]; f.tx = n[0]; f.ty = n[1]; f.th = n[2]; f.go = false;
      });
      free.forEach(function (p) { var r = Math.random(), side = p[0] < 94 ? -8 : 196; F.push({ x: still ? p[0] : side + r * 6, y: still ? p[1] : p[1] + (Math.random() - .5) * 30, a: p[2], vx: 0, vy: 0, tx: p[0], ty: p[1], th: p[2], r: r, p: Math.random() * TAU }); });
      if (still) { F.forEach(function (f) { f.x = f.tx; f.y = f.ty; f.a = f.th; }); for (n = F.length; n--;) if (F[n].go) F.splice(n, 1); }
    });
  }

  // ---- state ----
  var cv = null, cx = null, kind = '', RAF = 0, last = 0, T = 0, NOW = new Date(), STAMP = 0, J = [], SNOW = [], BUB = [], EV = null;
  function fresh(k) {
    var R = rng(77), i; kind = k; FISH = null; FKEY = ''; BUB = []; J = []; SNOW = [];
    for (i = 0; i < 12; i++) J.push({ ph: R() * JN, sp: .85 + R() * .35, kick: 0, b: R() * TAU, b2: R() * TAU });
    for (i = 0; i < 70; i++) SNOW.push({ x: R(), y: R(), z: .3 + R() * .7, p: R() * TAU });
  }
  // The clock's mark got a note: its jellyfish squeezes, flares and lets a bubble go.
  document.addEventListener('animationstart', function (e) {
    if (e.animationName !== 'ocnote' || !kind || !J.length) return; var h = +e.target.getAttribute('data-h'), j = J[h], p = KIND[kind].at[h]; if (!j || !p) return;
    j.kick = 1; STALE = true; if (still()) return; for (var i = 0; i < 2; i++) BUB.push({ x: p[0] + (Math.random() - .5) * 5, y: p[1] + (Math.random() - .5) * 4, r: .3 + Math.random() * .75, v: 7 + Math.random() * 7, p: Math.random() * TAU, t: 0 });
    if (BUB.length > 60) BUB.splice(0, BUB.length - 60);
  });
  function still() { return has('light') || CALM.matches; }
  function event() {                                               // { e: 0..1, hour } through an hour or half-hour chime
    var on = has('ev-hour') ? 'hour' : has('ev-half') ? 'half' : ''; if (!on) { EV = null; return null; }
    if (!EV || EV.on !== on) EV = { on: on, t0: performance.now(), dur: Math.min(on === 'hour' ? 27 : 11, Math.max(5, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ev-dur')) || 12)) * 1000, flip: Math.random() < .5 };
    EV.e = (performance.now() - EV.t0) / EV.dur; return EV.e < 1 ? EV : null;
  }

  // ---- drawing ----
  function whale(c, K, ev) {
    var im = pic('whale'); if (!im) return null; var far = ev.on === 'half' ? .72 : 1, w = (kind === 'porthole' ? 66 : 92) * far, h = w * im.naturalHeight / im.naturalWidth, N = 48, i;
    var u = ev.e, x = K.w + w * .1 - u * (K.w + w * 1.2), y = K.h * (kind === 'porthole' ? .40 : .42) + Math.sin(u * 6.5) * 3 - h * .46, t = T * 1.5; if (ev.flip) x = K.w - x - w;
    c.save(); c.globalAlpha = .9 * far; if (ev.flip) { c.translate(2 * x + w, 0); c.scale(-1, 1); }
    c.translate(x + w / 2, y + h / 2); c.rotate(Math.cos(u * 6.5) * -.05); c.translate(-w / 2, -h / 2);
    for (i = 0; i < N; i++) {                                      // the beat of the tail: every strip rides a wave that grows toward the flukes
      var q = i / N, amp = (.006 + .062 * Math.pow(Math.max(0, q - .25) / .75, 1.7)) * h * 1.5, d = Math.sin(t - q * 3.4) * amp;
      c.drawImage(im, q * im.naturalWidth, 0, im.naturalWidth / N + 1, im.naturalHeight, q * w, d, w / N + .12, h);
    }
    c.restore(); return { x: x + w * .45, y: y + h * .45, r: w * .30 };
  }
  function jelly(c, i, at, dt) {
    var j = J[i], im = pic(i % 3 ? 'jelly-aqua' : 'jelly-rose'); j.ph = (j.ph + dt * (4.2 * j.sp + 26 * j.kick)) % JN; j.kick = Math.max(0, j.kick - dt * 1.05); if (!im) return;
    var k = j.kick * j.kick * (3 - 2 * j.kick), a = Math.floor(j.ph), f = j.ph - a, h = at[3] * (1 + .10 * k), w = h * JW / JH, n = (a + 1) % JN, bob = Math.sin(T * .5 * j.sp + j.b) * .7 + k * 1.5;
    c.save(); c.translate(at[0] + Math.sin(at[2]) * bob, at[1] - Math.cos(at[2]) * bob); c.rotate(at[2] + Math.sin(T * .33 * j.sp + j.b2) * .07);
    var A = .84 + .16 * k, y = -h * .125; c.globalAlpha = A * (1 - f); c.drawImage(im, a * JW, 0, JW, JH, -w / 2, y, w, h); c.globalAlpha = A * f; c.drawImage(im, n * JW, 0, JW, JH, -w / 2, y, w, h);
    if (k > .01) { c.globalAlpha = k * .95; c.drawImage(im, a * JW, 0, JW, JH, -w / 2, y, w, h); c.globalAlpha = k * .6; c.drawImage(halo(i % 3 === 0), -w * .95, -w * .72, w * 1.9, w * 1.9); }
    c.restore();
  }
  function halo(rose) {
    var id = rose ? 'hr' : 'ha'; if (IMG[id]) return IMG[id]; var c = document.createElement('canvas'), x, g; c.width = c.height = 96; x = c.getContext('2d'); g = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, rose ? 'rgba(255,130,175,.75)' : 'rgba(110,235,250,.7)'); g.addColorStop(.4, rose ? 'rgba(220,70,130,.25)' : 'rgba(40,170,210,.25)'); g.addColorStop(1, 'rgba(0,40,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return (IMG[id] = c);
  }
  function school(c, dt, hush, sc) {
    gather(NOW, hush); var im = fishPic(), i, g, n, amp = hush ? 0 : 1;
    // a glow in the water under each figure, once its fish have arrived
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#4fd6e6';
    for (g = 0; g < 4; g++) if (FISH[g].v) { var off = 0; FISH[g].forEach(function (f) { off += Math.min(9, Math.abs(f.tx - f.x) + Math.abs(f.ty - f.y)); }); off = Math.max(0, 1 - off / FISH[g].length / 4);
      [[11.5, .035], [10, .04], [8.5, .05], [7, .07], [5.5, .09]].forEach(function (w) { c.globalAlpha = w[1] * off; c.lineWidth = w[0]; FIG[+FISH[g].v].forEach(function (l) { c.beginPath(); l.forEach(function (p, q) { c[q ? 'lineTo' : 'moveTo'](p[0] * 1.02 + FISH[g].x, p[1] + 28.5); }); c.stroke(); }); }); }
    for (g = 0; g < 4; g++) for (n = FISH[g].length; n--;) {
      var f = FISH[g][n], dx = f.tx - f.x, dy = f.ty - f.y, D = Math.hypot(dx, dy);
      if (!hush) {
        if (sc) { var ex = f.x - sc.x, ey = f.y - sc.y, ed = Math.hypot(ex, ey * 1.6) || 1; if (ed < sc.r) { var push = (1 - ed / sc.r) * 95; f.vx += ex / ed * push * dt * .35; f.vy += (ey > 0 ? 1 : -1) * push * dt; } }
        var ax = dx * 9 - f.vx * 4.6, ay = dy * 9 - f.vy * 4.6, am = Math.hypot(ax, ay), mx = 150 + f.r * 90; if (am > mx) { ax *= mx / am; ay *= mx / am; }
        f.vx += ax * dt; f.vy += ay * dt; f.x += f.vx * dt; f.y += f.vy * dt;
        var V = Math.hypot(f.vx, f.vy), want = V > 5 && D > 1.2 ? Math.atan2(f.vy, f.vx) : f.th, da = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a)); f.a += da * Math.min(1, dt * 7);
        if (f.go && (f.x < -8 || f.x > 196)) { FISH[g].splice(n, 1); continue; }
      }
      var px = f.x + Math.sin(T * 1.3 + f.p) * .22 * amp, py = f.y + Math.cos(T * 1.1 + f.p * 1.7) * .22 * amp, a = f.a + Math.sin(T * 7 + f.p) * .09 * amp, z = .073 + f.r * .010;
      c.save(); c.translate(px, py); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1); c.globalAlpha = .80 + .20 * Math.sin(T * 1.7 + f.p); c.drawImage(im, -38 * z, -18 * z, 72 * z, 36 * z); c.restore();
    }
    // the colon: two bubbles; and one rose fish that swims the minute, left to right
    var one = FISH[0].v === '', bx = one ? 77 : 89.5; c.globalAlpha = 1; [41.5, 53.5].forEach(function (y, q) { ring(c, bx, y + Math.sin(T * 1.1 + q * 2) * .5 * amp, 2.3); });
    var sec = NOW.getSeconds() + (hush ? 0 : Math.min(.999, (performance.now() - STAMP) / 1000)), fx = 37 + sec / 60 * 114, fy = 72.5 + Math.sin(sec * .9) * .8;
    for (i = 0; i < 60; i += 5) { c.globalAlpha = i <= sec ? .9 : .28; c.fillStyle = '#a8f0f4'; c.beginPath(); c.arc(37 + i / 60 * 114, 72.5, i % 15 ? .38 : .62, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.save(); c.translate(fx, fy); c.rotate(Math.cos(sec * .9) * .12); c.drawImage(fishPic(true), -38 * .115, -18 * .115, 72 * .115, 36 * .115); c.restore();
  }
  function ring(c, x, y, r) {
    c.fillStyle = 'rgba(120,230,240,.22)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = r * .17; c.strokeStyle = 'rgba(200,250,252,.9)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x - r * .38, y - r * .42, r * .2, 0, TAU); c.fill();
  }
  function paint(dt, hush, lite) {
    var K = KIND[kind], c = cx, sx = cv.width / K.w, S = K.w, i, im, ev = hush ? null : event(), wh = null, top = K.fish || kind === 'plate' ? 9 : 14, d = K.w - (kind === 'porthole' ? 28 : 22), hh = kind === 'porthole' ? 72 : 88;
    c.setTransform(sx, 0, 0, sx, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#04182c'; c.fillRect(0, 0, S, K.h);
    var x0 = (K.w - d) / 2; if ((im = pic('deep'))) c.drawImage(im, x0, top, d, hh);
    if ((im = pic('rays'))) { c.globalCompositeOperation = 'lighter';
      var s1 = Math.sin(T * .11), s2 = Math.sin(T * .083 + 2), lift = ev ? Math.min(1, ev.e * 8, (1 - ev.e) * 8) * .12 : 0;
      c.globalAlpha = .40 + .14 * s1 + lift; c.drawImage(im, x0 - 6 + s1 * 5, top, d + 14, hh); c.globalAlpha = .26 - .11 * s2 + lift; c.drawImage(im, x0 - 22 + s2 * 7, top, d * 1.45, hh * 1.05); c.globalCompositeOperation = 'source-over'; }
    c.fillStyle = '#c9f3f6'; for (i = 0; i < (lite ? 30 : 70); i++) { var q = SNOW[i], qx = ((q.x + Math.sin(T * .12 + q.p) * .012 + 1) % 1), qy = (q.y + T * .006 * q.z) % 1; c.globalAlpha = .34 * q.z * (.6 + .4 * Math.sin(T * .8 + q.p)); c.beginPath(); c.arc(x0 + qx * d, top + qy * hh, .16 + .2 * q.z, 0, TAU); c.fill(); }
    if (ev) wh = whale(c, K, ev);
    c.globalCompositeOperation = 'lighter'; for (i = 0; i < 12; i++) jelly(c, i, K.at[i], dt); c.globalCompositeOperation = 'source-over';
    if (K.fish) school(c, dt, hush, wh);
    for (i = BUB.length; i--;) { q = BUB[i]; q.t += dt; q.y -= q.v * dt; if (q.y < top - 3) { BUB.splice(i, 1); continue; } c.globalAlpha = Math.min(1, q.t * 5) * .8; ring(c, q.x + Math.sin(q.t * 4 + q.p) * .8, q.y, q.r); }
    c.globalAlpha = 1;
  }
  function frame(ts) {
    RAF = 0; var e = document.getElementById('ocdeep'); if (!e) { cv = null; return; }
    var lite = has('lite'), hush = still(), k = e.getAttribute('data-k'); if (e !== cv || k !== kind) { cv = e; cx = e.getContext('2d'); fresh(k); STALE = true; }
    var w = e.offsetWidth, W = Math.min(1400, Math.round(w * Math.min(lite ? 1 : 2, window.devicePixelRatio || 1)));
    if (w && !document.hidden && (hush || ts - last > 1000 / (lite ? 18 : 30) - 4)) {
      if (e.width !== W) { e.width = W; e.height = Math.round(W * KIND[k].h / KIND[k].w); STALE = true; }
      var dt = last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts;
      if (hush) { var key = NOW.getHours() + ':' + NOW.getMinutes() + (KIND[k].fish ? ':' + (NOW.getSeconds() / 5 | 0) : ''); if (STALE || frame.key !== key) { STALE = false; frame.key = key; J.forEach(function (j) { j.kick = 0; }); T = 8; paint(0, true, lite); } }
      else { T += dt; paint(dt, false, lite); }
    }
    if (!hush && w) RAF = requestAnimationFrame(frame);
  }
  function tick(d) { NOW = d; STAMP = performance.now(); if (!RAF) RAF = requestAnimationFrame(frame); }
  window.NPDeep = { view: function (k) { return '<canvas id="ocdeep" data-k="' + k + '" aria-hidden="true"></canvas>'; }, tick: tick, art: art };
})();
