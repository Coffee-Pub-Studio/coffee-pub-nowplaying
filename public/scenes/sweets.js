// Shared Valentine's Day drawing kit for the clocks, the album art frame and the panel: a box of chocolates and paper lace.
// The sweets are small height maps lit from the top left, so they have real bevels, drizzles and shine. Each one is
// drawn once, the first time something asks for it, and kept as a PNG data URL. The lace is SVG markup.
window.NPSweets = (function () {
  'use strict';
  var DONE = {};
  function f(n) { return Math.round(n * 100) / 100; }
  function once(k, fn) { return DONE[k] || (DONE[k] = fn()); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function step(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  // ---- smooth noise, for cocoa dust and crinkled foil ----
  function hash(x, y) { var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y) {
    var a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v;
  }

  // Distance to the nearest of a scatter of random points: creases in foil, and sugar pearls. cell = that point's own number.
  var cell = 0;
  function scatter(x, y) {
    var a = Math.floor(x), b = Math.floor(y), best = 9, i, j;
    for (i = a - 1; i <= a + 1; i++) for (j = b - 1; j <= b + 1; j++) { var u = i + hash(i, j) - x, v = j + hash(j + 9, i) - y, d = u * u + v * v; if (d < best) { best = d; cell = hash(i + 3, j + 5); } }
    return Math.sqrt(best);
  }

  // ---- the light ----
  // at(x, y, o) fills o: h = height, c = colour [r, g, b], a = opacity, g = gloss 0..1, m = metal 0..1, s = how much light soaks through (icing). x, y in the
  // sprite's own units; px = pixels per unit.
  var L = [-.5, -.62, .6], HV = [-.28, -.35, .894];
  function paint(x0, y0, w, h, px, at) {
    var W = Math.round(w * px), H = Math.round(h * px), cv = document.createElement('canvas'), n = (W + 1) * (H + 1), hh = new Float32Array(n), col = new Float32Array(n * 7), x, y, i, o = {};
    cv.width = W; cv.height = H;
    for (y = 0; y <= H; y++) for (x = 0; x <= W; x++) {
      i = y * (W + 1) + x; o.h = 0; o.a = 0; o.g = .3; o.m = 0; o.s = 0; o.c = [0, 0, 0]; at(x0 + x / px, y0 + y / px, o);
      hh[i] = o.h; col.set([o.c[0], o.c[1], o.c[2], o.a, o.g, o.m, o.s], i * 7);
    }
    var ctx = cv.getContext('2d'), im = ctx.createImageData(W, H), d = im.data;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * (W + 1) + x; var j = (y * W + x) * 4, k = i * 7; if (col[k + 3] <= 0) continue;
      var nx = (hh[i] - hh[i + 1]) * px, ny = (hh[i] - hh[i + W + 1]) * px, q = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= q; ny *= q;
      var dif = Math.max(0, nx * L[0] + ny * L[1] + q * L[2]), hv = Math.max(0, nx * HV[0] + ny * HV[1] + q * HV[2]), g = col[k + 4], m = col[k + 5];
      var spec = g * (.62 * Math.pow(hv, 20 + 90 * g) + .16 * Math.pow(hv, 7)), li = (.4 + .86 * dif) * (1 - col[k + 6]) + col[k + 6], bounce = Math.max(0, nx * .6 + ny * .7) * .16 * (1 - q);
      if (m) { var e = .5 + .5 * Math.sin(ny * 5.2 - nx * 3.4 + 1.1); li = li * (1 - m) + m * (.34 + .72 * dif + .5 * e * e); spec *= 1 + m * .5; }
      for (var c = 0; c < 3; c++) d[j + c] = clamp(col[k + c] * (li + bounce) + 255 * spec * (m ? mix([1, 1, 1], [1.1, .95, .85], m)[c] : 1), 0, 255);
      d[j + 3] = 255 * clamp(col[k + 3], 0, 1);
    }
    ctx.putImageData(im, 0, 0); return cv.toDataURL();
  }

  // ---- outlines: how far a point is inside (negative) or outside a shape ----
  function circle(x, y, r) { return Math.sqrt(x * x + y * y) - r; }
  function box(x, y, w, h, r) { var a = Math.abs(x) - w + r, b = Math.abs(y) - h + r; return Math.min(Math.max(a, b), 0) + Math.sqrt(Math.pow(Math.max(a, 0), 2) + Math.pow(Math.max(b, 0), 2)) - r; }
  function heart(x, y, s) {   // s = half its width, about
    x = Math.abs(x / s) * .6; y = .56 - y / s * .6; var a, b, c;
    if (y + x > 1) return (Math.sqrt(Math.pow(x - .25, 2) + Math.pow(y - .75, 2)) - .35355) * s / .6;
    a = x * x + (y - 1) * (y - 1); c = .5 * Math.max(x + y, 0); b = (x - c) * (x - c) + (y - c) * (y - c);
    return Math.sqrt(Math.min(a, b)) * (x > y ? 1 : -1) * s / .6;
  }
  function turn(x, y, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c + y * s, y * c - x * s]; }
  function dome(d, b) { var t = clamp(-d / b, 0, 1); return Math.sqrt(1 - (1 - t) * (1 - t)); }

  // ---- the twelve chocolates, clockwise from 12. The quarters are hearts, so the dial reads at a glance. ----
  var C = { dark: hex('#4b2115'), milk: hex('#97582f'), white: hex('#fbecd0'), ruby: hex('#e0708f'), pink: hex('#ffa9c0'), red: hex('#d3122f'), gold: hex('#eab54a'), cream: hex('#fff6e6'), nut: hex('#d79c58'), leaf: hex('#9cb35a') };
  function wave(x, y, n, amp, w) { var p = Math.abs(((x * n) % 1 + 1) % 1 - .5) * 2 - .5; return Math.abs(y - p * amp * 2) * .5 - w; }        // one zigzag line
  function lines(x, gap, w) { return Math.abs(((x / gap) % 1 + 1) % 1 - .5) * gap - w; }                                                    // stripes
  function drizzle(o, d, inside, w, c) { if (d < 0 && inside < -.05) { var t = Math.sqrt(1 - Math.pow(Math.max(0, 1 + d / w), 2)); o.h += .075 * t * step(-.05, -.12, inside); if (d < -.012) { o.c = c; o.g = .55; } } }
  function solid(o, d, bevel, high, c, gloss) { o.a = clamp(.5 - d * 60, 0, 1); o.h = high * dome(d, bevel); o.c = c; o.g = gloss == null ? .7 : gloss; }
  function foil(o, x, y, c) { o.h += .085 * scatter(x * 4.2 + 3, y * 4.2) + .03 * scatter(x * 9, y * 9 + 7); o.c = c; o.m = 1; o.g = .7; }
  var KIND = [
    function (x, y, o) { solid(o, heart(x, y, .74), .42, .42, C.red); foil(o, x, y, C.red); },                                                    // red foil heart
    function (x, y, o) { var d = circle(x, y, .69), r = Math.sqrt(x * x + y * y), a = Math.atan2(y, x); solid(o, d, .6, .5, C.dark); o.h += .045 * Math.cos(a + r * 13) * step(.05, .2, r) * step(-.02, -.2, d); },   // dark swirl
    function (x, y, o) { var p = turn(x, y, 12), d = box(p[0], p[1], .6, .6, .13); solid(o, d, .2, .3, C.milk); drizzle(o, lines(p[0] + p[1] * .55, .3, .05), d, .05, C.white); },   // milk square, white stripes
    function (x, y, o) { var d = heart(x, y, .74); solid(o, d, .3, .36, C.ruby); drizzle(o, Math.abs(d + .2) - .035, d, .035, C.cream); },          // ruby heart, piped edge
    function (x, y, o) { var d = circle(x, y, .69); solid(o, d, .55, .46, C.white); o.s = .25; drizzle(o, wave(x * 1.02, y + .02, 1.7, .3, .055), d, .055, C.ruby); },   // white dome, ruby zigzag
    function (x, y, o) { var d = circle(x, y, .69); solid(o, d, .62, .52, C.gold); foil(o, x, y, C.gold); },                                       // gold foil
    function (x, y, o) { var d = heart(x, y, .74); solid(o, d, .34, .38, C.dark, .85); drizzle(o, heart(x, y - .02, .34) , d, .1, C.ruby); },       // dark heart, little heart on top
    function (x, y, o) { var p = turn(x, y, -28), d = box(p[0], p[1], .74, .53, .5), e = Math.sqrt(p[0] * p[0] / .2 + p[1] * p[1] / .06) - 1; solid(o, d, .42, .36, C.milk);          // milk oval, almond
      if (e < 0) { o.h += .2 * Math.sqrt(-e); o.c = mix(C.nut, hex('#a5642c'), .5 + .5 * Math.sin(p[1] * 60 + p[0] * 4)); o.g = .3; } },
    function (x, y, o) { var d = box(x, y, .6, .6, .1); solid(o, d, .14, .28, C.dark); var i = Math.max(Math.abs(x), Math.abs(y)); o.h -= .05 * step(.43, .39, i); o.h += .05 * step(.05, .02, Math.abs(Math.abs(x) - Math.abs(y))) * step(.42, .36, i); },   // dark tile, pressed cross
    function (x, y, o) { var d = heart(x, y, .74); solid(o, d, .4, .4, C.white, .6); o.s = .25; var n = scatter(x * 5.5 + 2, y * 5.5), k = .12 + .2 * cell; if (cell > .3 && n < k && d < -.08) { o.h += .05 * Math.sqrt(1 - n / k); o.c = cell > .75 ? C.ruby : C.red; o.g = .15; } },   // white heart, red and pink sugar pearls
    function (x, y, o) { var d = circle(x, y, .68) + .05 * (noise(x * 5, y * 5) - .5); solid(o, d, .66, .5, mix(hex('#5d3017'), hex('#8b5128'), noise(x * 14, y * 14)), .04); o.h += .05 * noise(x * 15, y * 15); },                 // cocoa truffle
    function (x, y, o) { var p = turn(x, y, 45), d = box(p[0], p[1], .54, .54, .16); solid(o, d, .26, .34, C.pink); drizzle(o, wave(p[0], p[1], 2.6, .22, .045), d, .045, C.dark); }   // pink diamond, dark zigzag
  ];
  var RES = function () { return document.documentElement.classList.contains('lite') ? 70 : 120; };
  function choc(i) { return once('c' + i, function () { return paint(-.8, -.8, 1.6, 1.6, RES(), function (x, y, o) { KIND[i](x, y, o); }); }); }
  // A pleated paper cup, 2.1 across; gold for the current hour's.
  function cup(gold) {
    var c = gold ? hex('#f1bd52') : hex('#fff1ea');
    return once('p' + (gold ? 1 : 0), function () { return paint(-1.06, -1.06, 2.12, 2.12, RES(), function (x, y, o) {
      var r = Math.sqrt(x * x + y * y), a = Math.atan2(y, x), w = Math.cos(a * 36), R = 1 + .025 * w; o.a = clamp(.5 - (r - R) * 50, 0, 1);
      o.h = .55 * step(.62, 1.02, r) + .055 * w * step(.62, .95, r); o.g = gold ? .6 : .12; o.m = gold ? .75 : 0;
      o.c = mix(mix(c, gold ? hex('#7a4408') : hex('#8a2f45'), .75), c, step(.66, .93, r));
    }); });
  }
  // <image> markup for a chocolate or a cup, centred on 0,0, for a cup of radius r.
  function img(url, half, r) { return '<image href="' + url + '" x="' + f(-half * r) + '" y="' + f(-half * r) + '" width="' + f(half * 2 * r) + '" height="' + f(half * 2 * r) + '"/>'; }
  function sweet(i, r) { return '<g class="vlp">' + img(cup(0), 1.06, r) + '</g><g class="vlg">' + img(cup(1), 1.06, r) + '</g><g class="vlc">' + img(choc(i), .8, r) + '</g>'; }

  // One square of a chocolate bar, w x h: bevelled sides and a sunk middle for a figure.
  function bar(w, h, c) {
    return once('b' + w + c, function () { return paint(-w / 2, -h / 2, w, h, RES() * .9, function (x, y, o) {
      var d = box(x, y, w / 2 - .01, h / 2 - .01, .09), e = -d; o.a = clamp(.5 - d * 60, 0, 1); o.c = C[c]; o.g = .5;
      o.h = .2 * step(0, .2, e) - .05 * step(.235, .275, e) + .004 * noise(x * 4, y * 9);
    }); });
  }
  // Piped icing along an SVG path (a w x h box): a rope of icing, squeezed out of a star nozzle.
  function icing(key, d, w, h, fat, c) {
    return once('i' + key, function () {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), P = [], n, i, k = RES() / 13, s = 0; p.setAttribute('d', d);
      var len = p.getTotalLength(); n = Math.ceil(len / .8); for (i = 0; i <= n; i++) { var q = p.getPointAtLength(len * i / n); P.push([q.x, q.y]); }
      return paint(0, 0, w, h, k, function (x, y, o) {
        var best = 1e9, at = 0, side = 0; s = 0;
        for (var j = 1; j <= n; j++) {
          var a = P[j - 1], b = P[j], ux = b[0] - a[0], uy = b[1] - a[1], l2 = ux * ux + uy * uy || 1e-6, t = clamp(((x - a[0]) * ux + (y - a[1]) * uy) / l2, 0, 1), ex = x - a[0] - ux * t, ey = y - a[1] - uy * t, D = ex * ex + ey * ey;
          if (D < best) { best = D; at = (j - 1 + t) * len / n; side = ux * ey - uy * ex; }
        }
        var r = Math.sqrt(best), v = (side < 0 ? -r : r) / fat, wv = Math.cos((at / 3.5 + v * .42) * 6.283), R = fat * (1 + .05 * wv), dd = r - R;
        o.a = clamp(.5 - dd * k, 0, 1); o.h = fat * .95 * dome(dd, fat) + .34 * wv * step(0, -.8, dd); o.c = mix(hex(c[1]), hex(c[0]), .5 + .5 * wv); o.g = .3; o.s = .5;
      });
    });
  }

  // ---- paper lace ----
  // One scallop 4 wide, its joint on y = 0 and its tip at y = -3.2; the holes are cut right through it.
  function o(x, y, r) { return 'M' + f(x - r) + ' ' + f(y) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z'; }
  var SCALLOP = 'M-2 .3V0C-2.05 -1.1 -1.75 -1.8 -1.2 -2.2C-1.05 -2.9 -.5 -3.2 0 -3.2C.5 -3.2 1.05 -2.9 1.2 -2.2C1.75 -1.8 2.05 -1.1 2 0V.3Z' +
    'M0 -.45C-.95 -1.05 -.8 -1.85 -.38 -1.85C-.15 -1.85 0 -1.65 0 -1.5C0 -1.65 .15 -1.85 .38 -1.85C.8 -1.85 .95 -1.05 0 -.45Z' + o(0, -2.62, .27) + o(-.75, -2.3, .2) + o(.75, -2.3, .2) + o(-1.3, -1.6, .23) + o(1.3, -1.6, .23) + o(-1.42, -.75, .26) + o(1.42, -.75, .26);
  function lobes(list, fill, k) {   // list of [x, y, degrees]; one path for all of them, k = size
    return '<g fill="' + fill + '" fill-rule="evenodd">' + list.map(function (p) { return '<path transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ')rotate(' + f(p[2]) + ')scale(' + f(k[0]) + ' ' + f(k[1]) + ')" d="' + SCALLOP + '"/>'; }).join('') + '</g>';
  }
  function ring(cx, cy, r, n, k) { var a = [], i; for (i = 0; i < n; i++) { var t = (i + .5) / n * 6.2832; a.push([cx + r * Math.sin(t), cy - r * Math.cos(t), t * 57.29578]); } return [a, [2 * Math.PI * r / n / 3.96, k]]; }
  function rect(x, y, w, h, nx, ny, k) {   // scallops outwards along the four sides, and a fan of one on each corner
    var a = [], i, dx = w / nx, dy = h / ny;
    for (i = 0; i < nx; i++) { a.push([x + dx * (i + .5), y, 0]); a.push([x + dx * (i + .5), y + h, 180]); }
    for (i = 0; i < ny; i++) { a.push([x + w, y + dy * (i + .5), 90]); a.push([x, y + dy * (i + .5), 270]); }
    [[x, y, 315], [x + w, y, 45], [x + w, y + h, 135], [x, y + h, 225]].forEach(function (c) { a.push(c); });
    return [a, [dx / 3.96, k]];
  }
  function lace(l, fill) { return lobes(l[0], fill, l[1]); }
  var HEART = 'M0 .92C-.55 .5 -1.02 .1 -1.02 -.38C-1.02 -.72 -.8 -.94 -.52 -.94C-.27 -.94 -.08 -.78 0 -.54C.08 -.78 .27 -.94 .52 -.94C.8 -.94 1.02 -.72 1.02 -.38C1.02 .1 .55 .5 0 .92Z';   // about 2 wide
  return { f: f, sweet: sweet, choc: choc, bar: bar, icing: icing, ring: ring, rect: rect, lace: lace, HEART: HEART, img: img, cup: cup, SCALLOP: SCALLOP,
    paint: paint, noise: noise, step: step, mix: mix, hex: hex, once: once };
})();
