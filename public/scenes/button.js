// Button Dial: a haberdasher's table from above. Dark teal cloth strewn with buttons, thickest in the corners, with reels of
// thread, a tape measure and a few pins. Window light wanders over the cloth, and now and then a button hops up, turns over
// and drops back; while the clock chimes the hour they hop to the tune. Nothing sits anywhere special: any widget can cover it.
// The buttons and reels are pictures (themes/art/button-*.webp, painted by tools/button-art.py).
NPScene.register('button', function (VW, VH, K) {
  'use strict';
  var R = K.rng(41), V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), W = VW, B = VH, still = document.documentElement.classList.contains('light');
  function url(n) { return '/themes/art/button-' + n + V; }
  function f(n) { return n.toFixed(1); }
  function rn(a, b) { return a + R() * (b - a); }

  // ---- the cloth: folds painted small (they are all soft) and stretched over the screen ----
  function folds() {
    var cv = document.createElement('canvas'), w = cv.width = 160, h = cv.height = Math.round(160 * B / W), c = cv.getContext('2d'), im = c.createImageData(w, h), x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var X = x / w * W / 900, Y = y / h * B / 900, a = X * 2.1 + Y * 3.3 + 1.2 * Math.sin(X * 2.3 + Y) + .8 * Math.sin(Y * 3.1 - X * 1.7);
      var v = .55 * Math.sin(a) + .3 * Math.sin(a * 1.9 + X * 2) + .15 * Math.sin(X * 6 - Y * 5), i = (y * w + x) * 4, up = v > 0;
      im.data[i] = up ? 190 : 4; im.data[i + 1] = up ? 214 : 14; im.data[i + 2] = up ? 200 : 16; im.data[i + 3] = up ? v * 46 : -v * 120;
    }
    c.putImageData(im, 0, 0); return cv.toDataURL();
  }

  // ---- laying the table ----
  function shade(x, y, r) { return '<ellipse cx="' + f(x + r * .13) + '" cy="' + f(y + r * .22) + '" rx="' + f(r * 1.22) + '" ry="' + f(r * 1.2) + '" fill="url(#bdS)"/>'; }
  function crop(n, cols, rows, i, x, y, w, h) { return '<svg x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" viewBox="' + i % cols + ' ' + Math.floor(i / cols) + ' 1 1" preserveAspectRatio="none"><image href="' + url(n) + '" width="' + cols + '" height="' + rows + '" preserveAspectRatio="none"/></svg>'; }
  function button(p) { return shade(p.x, p.y, p.r) + crop('loose', 6, 4, p.i, p.x - p.r * 1.06, p.y - p.r * 1.06, p.r * 2.12, p.r * 2.12); }   // never turned: the light has to stay top left
  function reel(x, y, l, deg, i) {
    var h = l * .548;
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')rotate(' + deg + ')"><rect x="' + f(-l * .47) + '" y="' + f(-h * .32) + '" width="' + f(l * .98) + '" height="' + f(h * .98) + '" rx="' + f(h * .3) + '" fill="#040c0d" opacity=".45"/><rect x="' + f(-l * .53) + '" y="' + f(-h * .4) + '" width="' + f(l * 1.09) + '" height="' + f(h * 1.18) + '" rx="' + f(h * .4) + '" fill="#040c0d" opacity=".22"/>' + crop('reels', 2, 2, i, -l / 2, -h / 2, l, h) + '</g>';
  }
  function bez(P, n) {   // points along a chain of cubic curves, evenly apart, each with its direction
    var raw = [], i, k, t, u, out = [], d = 0, want = 0;
    for (i = 0; i + 3 < P.length; i += 3) for (k = 0; k < 90; k++) { t = k / 90; u = 1 - t; raw.push([0, 1].map(function (j) { return u * u * u * P[i][j] + 3 * u * u * t * P[i + 1][j] + 3 * u * t * t * P[i + 2][j] + t * t * t * P[i + 3][j]; })); }
    for (i = 1; i < raw.length; i++) { var dx = raw[i][0] - raw[i - 1][0], dy = raw[i][1] - raw[i - 1][1], l = Math.sqrt(dx * dx + dy * dy) || 1e-6; while (d + l >= want) { t = (want - d) / l; out.push([raw[i - 1][0] + dx * t, raw[i - 1][1] + dy * t, dx / l, dy / l]); want += n; } d += l; }
    return out;
  }
  function path(P) { return 'M' + P[0].map(f).join(' ') + P.slice(1).map(function (p, i) { return (i % 3 ? ' ' : 'C') + p.map(f).join(' '); }).join(''); }
  function tape(P, w) {   // printed cloth tape: a mark every 5 units, a number every tenth mark
    var d = path(P), s = '', big = '', num = '', st = function (c, sw, o, m) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + f(sw) + '" stroke-opacity="' + o + '"' + (m || '') + '/>'; };
    bez(P, 5).forEach(function (p, i) {
      var nx = p[3], ny = -p[2], a = w * .5, len = i % 10 ? i % 5 ? .22 : .36 : .5, l = 'M' + f(p[0] + nx * a) + ' ' + f(p[1] + ny * a) + 'L' + f(p[0] + nx * a * (1 - 2 * len)) + ' ' + f(p[1] + ny * a * (1 - 2 * len));
      if (i % 5) s += l; else big += l;
      if (i % 10 === 5 && i > 5) num += '<text transform="translate(' + f(p[0] - nx * a * .38) + ' ' + f(p[1] - ny * a * .38) + ')rotate(' + f(Math.atan2(p[3], p[2]) * 57.2958) + ')" y="' + f(w * .15) + '">' + ((i - 5) / 10) + '</text>';
    });
    return st('#040c0d', w * 1.5, .14, ' transform="translate(3 6)"') + st('#040c0d', w * 1.2, .3, ' transform="translate(2 4)"') + st('#8f6420', w + 1.6, 1) + st('#dfa747', w, 1) + st('#efc067', w * .62, .55) +
      '<g fill="none" stroke="#343c38"><path d="' + s + '" stroke-width="1.1"/><path d="' + big + '" stroke-width="1.9"/></g><g fill="#343c38" font-size="' + f(w * .42) + '" font-weight="700" text-anchor="middle">' + num + '</g>';
  }
  function thread(P, c, hi) { var d = path(P); return [['#040c0d', 5, .3, 3], [c, 3, 1, 0], [hi, 1, .7, -.6]].map(function (q) { return '<path d="' + d + '" fill="none" stroke="' + q[0] + '" stroke-width="' + q[1] + '" stroke-opacity="' + q[2] + '" stroke-linecap="round" transform="translate(' + q[3] * .6 + ' ' + q[3] + ')"/>'; }).join(''); }
  function pin(x, y, deg, c) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ')rotate(' + deg + ')"><path d="M0 0H74" stroke="#040c0d" stroke-opacity=".5" stroke-width="3" transform="translate(2 5)"/><path d="M0 0H74L82 .3" stroke="#8d979a" stroke-width="2.4"/><path d="M0 -.5H76" stroke="#f3f6f6" stroke-width=".9"/><circle r="7.5" cx="2" cy="4" fill="#040c0d" fill-opacity=".45"/><circle r="7" fill="' + c + '"/><circle r="2.300" cx="-1" cy="-2.500" fill="#fff" fill-opacity=".8"/></g>'; }

  var k = K.port ? .82 : 1, heap = [], loose = [], i, j, p, n, ok;
  function near(L, x, y, r, gap) { for (var q = 0; q < L.length; q++) if (Math.hypot(L[q].x - x, L[q].y - y) < (L[q].r + r) * gap) return true; return false; }
  // The corners each hold a pile: [x, y, reach]; two big ones across from each other and two small.
  var PILES = [[W, B, 430 * k], [0, 0, 350 * k], [0, B, 250 * k], [W, 0, 230 * k]], area = W * B;
  PILES.forEach(function (c) {
    n = Math.round(c[2] * c[2] / 2100);
    for (i = 0; i < n * 5 && n > 0; i++) {
      var a = R() * 1.5708, d = c[2] * Math.sqrt(R()) * (.75 + .35 * R()), r = rn(20, 40) * k * (1.12 - .4 * d / c[2]);
      p = { x: c[0] + (c[0] ? -1 : 1) * Math.cos(a) * d, y: c[1] + (c[1] ? -1 : 1) * Math.sin(a) * d, r: r, i: Math.floor(R() * 24) };
      if (near(heap, p.x, p.y, r, .58 + .5 * d / c[2])) continue;
      heap.push(p); n--;
    }
  });
  // Singles strewn over the rest of the cloth. These are the ones that hop, so none of them touches another.
  n = Math.round(area / 52000);
  for (i = 0; i < 900 && loose.length < n; i++) { p = { x: rn(40, W - 40), y: rn(40, B - 40), r: rn(17, 31) * k, i: Math.floor(R() * 24) }; if (!near(heap, p.x, p.y, p.r, 1.15) && !near(loose, p.x, p.y, p.r, 2.3)) loose.push(p); }
  heap.sort(function (a, b) { return b.r - a.r; });
  loose.sort(function (a, b) { return a.x + a.y * .4 - b.x - b.y * .4; });

  function kp(x, y) { return [x * k, y * k]; }
  function br(x, y) { return [W - x * k, B - y * k]; }
  function tr(x, y) { return [W - x * k, y * k]; }
  function bl(x, y) { return [x * k, B - y * k]; }
  var under = tape([bl(-40, 262), bl(90, 350), bl(210, 250), bl(250, 150), bl(290, 50), bl(420, 20), bl(560, -30)], 40 * k) +
    tape([tr(470, -30), tr(430, 90), tr(320, 60), tr(250, 130), tr(180, 200), tr(90, 150), tr(-40, 235)], 40 * k) +
    thread([kp(330, 150), kp(470, 190), kp(430, 40), kp(560, 60), kp(660, 80), kp(620, 190), kp(720, 170)], '#c96f4a', '#f3b799') + thread([br(420, 190), br(560, 260), br(600, 120), br(700, 170), br(780, 210), br(760, 60), br(880, 70)], '#6f9a6d', '#c5dfbf');
  var top = '';
  [[kp(258, 128), 176, 14, 0], [kp(86, 306), 158, -24, 2], [br(330, 128), 190, -18, 3], [br(98, 366), 168, 21, 1], [tr(150, 74), 150, 9, 2]].forEach(function (q) { top += reel(q[0][0], q[0][1], q[1] * k, q[2], q[3]); });
  top += pin(bl(330, 170)[0], bl(330, 170)[1], -34, '#f1e6d2') + pin(bl(372, 128)[0], bl(372, 128)[1], -58, '#c96f4a') + pin(tr(330, 170)[0], tr(330, 170)[1], 152, '#5f9a98');

  // ---- what moves ----
  var IM = new Image(); IM.src = url('loose');
  var GAP = .43, hour = 0, next = 0;
  loose.forEach(function (b, q) { b.t = -99; b.d = 1; b.note = Math.floor(q / loose.length * 8); });
  function draw1(c, b, t) {
    var u = (t - b.t) / b.d, up = 0, turn = 1, s, z;
    if (u >= 0 && u < 1) { up = Math.sin(Math.PI * Math.min(1, u / .86)); if (u > .86) up = .09 * Math.sin(Math.PI * (u - .86) / .14); turn = u < .86 ? Math.cos(u / .86 * 6.28318 * b.turns) : 1; }
    z = b.r * (1 + .5 * up);
    c.globalAlpha = .85 - .4 * up; s = z * (1.24 + .25 * up); c.drawImage(SH, b.x + b.r * (.13 + .7 * up) - s, b.y + b.r * (.22 + 1.3 * up) - s, s * 2, s * 2);
    c.globalAlpha = 1; c.save(); c.translate(b.x, b.y - b.r * .25 * up); c.rotate(b.a);
    if (Math.abs(turn) < .16) { c.fillStyle = '#6d5b45'; c.beginPath(); c.ellipse(0, 0, z * .96, z * .13, 0, 0, 6.3); c.fill(); }
    c.scale(1, Math.max(.04, Math.abs(turn))); c.rotate(-b.a); z *= 1.06; c.drawImage(IM, b.i % 6 * 180, Math.floor(b.i / 6) * 180, 180, 180, -z, -z, z * 2, z * 2); c.restore();
  }
  function hop(b, t, d) { b.t = t; b.d = d; b.a = Math.random() * 3.14; b.turns = Math.random() < .5 ? 1 : 1.5; }
  var SH = K.sprite('#020a0b', .8, .8);

  return {
    bg: '#223536',
    defs: '<pattern id="bdC" width="190" height="190" patternUnits="userSpaceOnUse"><image href="' + url('cloth') + '" width="190" height="190"/></pattern>' +
      '<radialGradient id="bdS"><stop offset="0" stop-color="#020a0b" stop-opacity=".9"/><stop offset=".66" stop-color="#020a0b" stop-opacity=".62"/><stop offset="1" stop-color="#020a0b" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="bdV" cx=".45" cy=".42" r=".75"><stop offset=".35" stop-color="#03100f" stop-opacity="0"/><stop offset="1" stop-color="#03100f" stop-opacity=".5"/></radialGradient>',
    svg: '<rect width="' + f(W) + '" height="' + f(B) + '" fill="#2c4243"/><rect width="' + f(W) + '" height="' + f(B) + '" fill="url(#bdC)"/><image href="' + folds() + '" width="' + f(W) + '" height="' + f(B) + '" preserveAspectRatio="none"/><rect width="' + f(W) + '" height="' + f(B) + '" fill="url(#bdV)"/>' +
      under + heap.map(button).join('') + top + (still ? loose.map(button).join('') : ''),
    drawBack: function (c, t) {
      if (!still && IM.complete && IM.naturalWidth) {
        var on = document.documentElement.classList.contains('ev-hour');
        if (on && !hour) { hour = 1; loose.forEach(function (b) { hop(b, t + b.note * GAP, .8); }); }
        if (on && hour > 0 && hour < 2 && t - loose[0].t > 3.67 + .05) { hour = 2; loose.forEach(function (b) { hop(b, t + Math.random() * .25, 1); }); }
        if (!on) { hour = 0; if (!next) next = t + 5; if (t > next) { next = t + 7 + Math.random() * 8; hop(loose[Math.floor(Math.random() * loose.length)], t, 1.05); } }
        loose.forEach(function (b) { if (t - b.t >= b.d || !(t >= b.t)) draw1(c, b, -200); }); loose.forEach(function (b) { if (t >= b.t && t - b.t < b.d) draw1(c, b, t); });   // the ones in the air last
      }
      // sunlight through a window, wandering
      c.globalCompositeOperation = 'lighter';
      for (var q = 0; q < 3; q++) { var a = t * .035 + q * 2.1; K.glow(c, W * (.5 + .36 * Math.sin(a)), B * (.45 + .32 * Math.cos(a * .8 + q)), 420 + 60 * q, '#ffd9a0', .10 + .03 * Math.sin(t * .11 + q)); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
  };
});
