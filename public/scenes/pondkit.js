// NPPond: the skaters of the Skating Pond theme, drawn in ink and flat colour like the clock's own scene. Original artwork.
//
//   NPPond.figure(who, view, p)  -> [{ d, fill, stroke, w }, ...]  one skater as a list of paths. The blade stands on 0,0 and
//        an adult is about 10.5 units tall. view: 'side' (going right), 'front' or 'back'. p = 0..1 through one push.
//   NPPond.svg(who, view, p)     -> the same as SVG markup
//   NPPond.paint(ctx, who, view, p)  -> the same on a canvas, in the context's current units
//   NPPond.PEOPLE = the crowd: coat, hat, scarf, legs, skin, hair, and kind (skirt, long, short), arms (swing, behind, out), kid.
(function () {
  'use strict';
  var INK = '#1f1a17', IW = 0.2;
  var PEOPLE = [
    { coat: '#b8392f', hat: '#2f4f6e', scarf: '#f0e2bf', legs: '#2c3440', skin: '#eec7a4', hair: '#4b2f20', kind: 'skirt', arms: 'out', lid: 'bobble' },
    { coat: '#33506b', hat: '#6b4a34', scarf: '#c9542f', legs: '#4a4038', skin: '#e8bb95', hair: '#2d211b', kind: 'long', arms: 'behind', lid: 'cap' },
    { coat: '#d9a03a', hat: '#b8392f', scarf: '#b8392f', legs: '#34465a', skin: '#c98e63', hair: '#1f1714', kind: 'short', arms: 'swing', lid: 'bobble', kid: 1 },
    { coat: '#5d7a63', hat: '#e9dcc0', scarf: '#d9a03a', legs: '#3a322c', skin: '#8f5e40', hair: '#1b1412', kind: 'skirt', arms: 'swing', lid: 'beret' },
    { coat: '#6d5470', hat: '#6d5470', scarf: '#e9dcc0', legs: '#2c3440', skin: '#eec7a4', hair: '#a5622c', kind: 'short', arms: 'swing', lid: 'flaps' },
    { coat: '#8a5a3a', hat: '#33506b', scarf: '#5b8f9b', legs: '#2a2d33', skin: '#e3b088', hair: '#8b8378', kind: 'long', arms: 'behind', lid: 'cap' },
    { coat: '#4f8794', hat: '#d9a03a', scarf: '#f0e2bf', legs: '#5a3b30', skin: '#eec7a4', hair: '#c98b3a', kind: 'short', arms: 'out', lid: 'bobble', kid: 1 },
    { coat: '#c97b63', hat: '#5a3b30', scarf: '#33506b', legs: '#3b2f33', skin: '#a8714d', hair: '#241815', kind: 'skirt', arms: 'out', lid: 'bobble' },
    { coat: '#3f4650', hat: '#b8392f', scarf: '#b8392f', legs: '#6a5643', skin: '#e8bb95', hair: '#3a2720', kind: 'short', arms: 'swing', lid: 'bobble' },
    { coat: '#e4d6b6', hat: '#5d7a63', scarf: '#6d5470', legs: '#33506b', skin: '#7a4c33', hair: '#17110f', kind: 'short', arms: 'swing', lid: 'flaps', kid: 1 }
  ];
  function n(v) { return Math.round(v * 100) / 100; }
  function dark(hex, k) { var v = parseInt(hex.slice(1), 16); return 'rgb(' + [v >> 16, v >> 8 & 255, v & 255].map(function (c) { return Math.round(c * k); }).join(',') + ')'; }
  function figure(o, view, p) {
    var out = [], e = Math.sin(Math.PI * p), z = o.kid ? 0.74 : 1, big = o.kid ? 1.22 : 1;
    function put(d, fill, stroke, w) { out.push({ d: d, fill: fill || 'none', stroke: stroke === undefined ? INK : stroke, w: w || IW }); }
    function P(x, y) { return n(x * z) + ' ' + n(y * z); }
    function limb(a, b, c, col, w) {   // a sleeve or a leg: ink underneath, colour on top
      var d = 'M' + P(a[0], a[1]) + 'Q' + P(b[0], b[1]) + ' ' + P(c[0], c[1]); put(d, null, INK, (w + 0.42) * z); put(d, null, col, w * z);
    }
    function boot(x, y, a, s) {        // a: tilt in degrees, s: which way the toe points
      var r = a * Math.PI / 180, c = Math.cos(r), q = Math.sin(r);
      function B(u, v) { return P(x + (u * c - v * q) * s, y + u * q + v * c); }
      put('M' + B(-0.45, -1.25) + 'L' + B(0.35, -1.25) + 'L' + B(0.45, -0.62) + 'Q' + B(1.15, -0.55) + ' ' + B(1.1, -0.16) + 'L' + B(-0.5, -0.16) + 'Z', '#7a4a2c');
      put('M' + B(-0.75, 0.12) + 'L' + B(1.2, 0.12) + 'Q' + B(1.6, 0.1) + ' ' + B(1.55, -0.24), null, '#2b3138', 0.2);
    }
    function mitt(x, y) { var r = 0.42 * z, X = n(x * z), Y = n(y * z); put('M' + n(X - r) + ' ' + Y + 'a' + n(r) + ' ' + n(r) + ' 0 1 0 ' + n(2 * r) + ' 0a' + n(r) + ' ' + n(r) + ' 0 1 0 ' + n(-2 * r) + ' 0Z', o.scarf); }
    var bob = 0.3 * (1 - e), hy = -4.7 + bob, sy = hy - 3.1, L, hx = 0, sx, hd, back, g = dark(o.coat, 0.8);
    if (view === 'side') {
      L = 0.75 + 0.35 * e; sx = L; hd = [sx + 0.42, sy - 1.3];
      var fx = -0.6 - 3.1 * e, fy = -0.05 - 1.1 * e * e;
      var A1 = o.arms === 'behind' ? null : o.arms === 'out' ? [[sx, sy + 0.5], [sx + 1.4, sy + 0.9], [sx + 2.7, sy + 0.55 - 0.4 * e]] : [[sx, sy + 0.5], [sx + 0.9 * e + 0.2, sy + 2], [sx + 2.1 * e - 0.2, sy + 2.5 - 0.9 * e]];
      var A2 = o.arms === 'behind' ? [[sx - 0.1, sy + 0.5], [sx - 1.4, sy + 1.7], [hx - 0.85, hy - 0.7]] : o.arms === 'out' ? [[sx, sy + 0.5], [sx - 1.4, sy + 0.7], [sx - 2.9, sy + 0.1 + 0.4 * e]] : [[sx, sy + 0.5], [sx - 1 * e - 0.2, sy + 1.7], [sx - 2.3 * e, sy + 2.3 - 0.5 * e]];
      if (A1) { limb(A1[0], A1[1], A1[2], g, 0.85); mitt(A1[2][0], A1[2][1]); }
      limb([hx - 0.1, hy], [hx - 0.5 - 0.7 * e, hy + 2.2], [fx, fy - 1.1], dark(o.legs, 0.8), 0.85); boot(fx, fy, 30 * e, 1);
      limb([hx, hy], [hx + 1.15 - 0.3 * e, hy + 2.1], [0.05, -1.15], o.legs, 0.95); boot(0, 0, 0, 1);
      var hem = o.kind === 'long' ? 1.9 : o.kind === 'skirt' ? 1.7 : 0.5, fl = o.kind === 'skirt' ? 1.75 : o.kind === 'long' ? 1.3 : 0.95;
      put('M' + P(sx - 0.75, sy + 0.1) + 'Q' + P(sx, sy - 0.35) + ' ' + P(sx + 0.7, sy + 0.2) + 'Q' + P(hx + 1.1, hy - 1.4) + ' ' + P(hx + 0.75, hy - 0.6) + 'L' + P(hx + fl * 0.75, hy + hem) + 'Q' + P(hx - 0.2, hy + hem + 0.35) + ' ' + P(hx - fl - 0.5 * e, hy + hem - 0.2 * e) + 'L' + P(hx - 0.8, hy - 0.6) + 'Q' + P(sx - 1.1, sy + 1.6) + ' ' + P(sx - 0.75, sy + 0.1) + 'Z', o.coat);
      if (o.kind !== 'short') put('M' + P(hx - 0.8, hy - 0.6) + 'Q' + P(hx, hy - 0.35) + ' ' + P(hx + 0.75, hy - 0.6), null, INK, IW * 0.8);
      limb(A2[0], A2[1], A2[2], o.coat, 0.9); mitt(A2[2][0], A2[2][1]);
      put('M' + P(sx - 0.4, sy - 0.35) + 'Q' + P(sx - 1.6, sy - 0.5 - 0.4 * e) + ' ' + P(sx - 2.5 - 0.5 * e, sy + 0.45 - 0.7 * e) + 'L' + P(sx - 2.1 - 0.5 * e, sy + 1 - 0.7 * e) + 'Q' + P(sx - 1.2, sy + 0.2) + ' ' + P(sx - 0.3, sy + 0.2) + 'Z', o.scarf);
    } else {
      back = view === 'back'; sx = 0.25 * (e - 0.5); hd = [sx, sy - 1.3];
      var bx = 0.7 + 1.9 * e;
      limb([0.35, hy], [0.8 + 0.5 * e, hy + 2.1], [bx, -1.1 - 0.35 * e], dark(o.legs, 0.8), 0.9); boot(bx, -0.35 * e, -8 * e, 0.62);
      limb([-0.35, hy], [-0.75, hy + 2.1], [-0.45, -1.15], o.legs, 0.95); boot(-0.45, 0, 0, -0.62);
      [-1, 1].forEach(function (s) { var q = o.arms === 'behind' ? [[sx + s * 0.7, sy + 0.5], [s * 1.9, sy + 1.8], [s * 0.7, hy - 0.5]] : [[sx + s * 0.7, sy + 0.5], [s * 1.7, sy + 1.4], [s * (2.1 + 0.4 * e), sy + 2.1 - s * 0.5 * (e - 0.5) - (o.arms === 'out' ? 1.2 : 0)]]; limb(q[0], q[1], q[2], g, 0.85); mitt(q[2][0], q[2][1]); });
      var h2 = o.kind === 'long' ? 1.9 : o.kind === 'skirt' ? 1.7 : 0.5, f2 = o.kind === 'skirt' ? 1.9 : o.kind === 'long' ? 1.35 : 1.05;
      put('M' + P(sx - 0.95, sy + 0.2) + 'Q' + P(sx, sy - 0.4) + ' ' + P(sx + 0.95, sy + 0.2) + 'L' + P(0.85, hy - 0.6) + 'L' + P(f2, hy + h2) + 'Q' + P(0, hy + h2 + 0.4) + ' ' + P(-f2, hy + h2) + 'L' + P(-0.85, hy - 0.6) + 'Z', o.coat);
      if (!back) put('M' + P(sx, sy + 0.4) + 'L' + P(0, hy + h2), null, INK, IW * 0.7);
      put('M' + P(sx - 0.7, sy - 0.35) + 'Q' + P(sx, sy + 0.45) + ' ' + P(sx + 0.7, sy - 0.35) + 'L' + P(sx + 0.75, sy + 0.2) + 'Q' + P(sx, sy + 0.85) + ' ' + P(sx - 0.75, sy + 0.2) + 'Z', o.scarf);
      put('M' + P(sx + 0.2, sy + 0.45) + 'L' + P(sx + 0.75, sy + 0.35) + 'L' + P(sx + 0.95, sy + 1.9) + 'L' + P(sx + 0.4, sy + 1.95) + 'Z', o.scarf);
    }
    // head and hat
    var r = 0.78 * big, x = hd[0], y = hd[1] - (big - 1) * 0.6, s1 = view === 'side';
    function disc(cx, cy, R, fill, w) { var a = n(R * z); put('M' + P(cx - R, cy) + 'a' + a + ' ' + a + ' 0 1 0 ' + n(2 * R * z) + ' 0a' + a + ' ' + a + ' 0 1 0 ' + n(-2 * R * z) + ' 0Z', fill, undefined, w); }
    if (s1 || back) disc(x - (s1 ? 0.22 : 0), y + 0.08, r * 1.02, o.hair);
    if (!back) { disc(x + (s1 ? 0.08 : 0), y, r * 0.96, o.skin); if (s1) put('M' + P(x + r * 0.92, y - 0.12) + 'L' + P(x + r * 1.35, y + 0.14) + 'L' + P(x + r * 0.92, y + 0.26) + 'Z', o.skin); }
    var hb = y - r * 0.22;
    if (o.lid === 'cap') { put('M' + P(x - r * 1.1, hb) + 'Q' + P(x - r * 1.1, hb - r * 1.15) + ' ' + P(x + r * 0.2, hb - r * 1.05) + 'Q' + P(x + r * 1.15, hb - r * 0.8) + ' ' + P(x + r * (s1 ? 1.75 : 1.1), hb) + 'Z', o.hat); }
    else if (o.lid === 'beret') put('M' + P(x - r * 1.5, hb - r * 0.15) + 'Q' + P(x - r * 0.9, hb - r * 1.25) + ' ' + P(x + r * 0.5, hb - r * 0.95) + 'Q' + P(x + r * 1.3, hb - r * 0.6) + ' ' + P(x + r * 0.95, hb) + 'Q' + P(x, hb + r * 0.2) + ' ' + P(x - r * 1.5, hb - r * 0.15) + 'Z', o.hat);
    else {
      put('M' + P(x - r * 1.08, hb + 0.05) + 'Q' + P(x - r * 1.1, hb - r * 1.35) + ' ' + P(x - 0.05, hb - r * 1.35) + 'Q' + P(x + r * 1.1, hb - r * 1.35) + ' ' + P(x + r * 1.08, hb + 0.05) + 'Z', o.hat);
      put('M' + P(x - r * 1.18, hb + 0.18) + 'L' + P(x - r * 1.14, hb - r * 0.36) + 'Q' + P(x, hb - r * 0.55) + ' ' + P(x + r * 1.14, hb - r * 0.36) + 'L' + P(x + r * 1.18, hb + 0.18) + 'Q' + P(x, hb) + ' ' + P(x - r * 1.18, hb + 0.18) + 'Z', o.lid === 'flaps' ? '#efe4cf' : o.scarf);
      if (o.lid === 'flaps') (s1 ? [-0.62] : [-1.12, 0.72]).forEach(function (q) { put('M' + P(x + r * q, hb + 0.1) + 'Q' + P(x + r * (q - 0.05), hb + r * 1.3) + ' ' + P(x + r * (q + 0.22), hb + r * 1.3) + 'Q' + P(x + r * (q + 0.5), hb + r * 1.2) + ' ' + P(x + r * (q + 0.42), hb + 0.1) + 'Z', o.hat); });
      else disc(x - (s1 ? 0.15 : 0), hb - r * 1.55, r * 0.42, o.scarf);
    }
    return out;
  }
  window.NPPond = {
    INK: INK, PEOPLE: PEOPLE, figure: figure,
    svg: function (o, view, p) { return '<g stroke-linecap="round" stroke-linejoin="round">' + figure(o, view, p).map(function (a) { return '<path d="' + a.d + '" fill="' + a.fill + '" stroke="' + a.stroke + '" stroke-width="' + n(a.w) + '"/>'; }).join('') + '</g>'; },
    paint: function (c, o, view, p) { c.lineCap = c.lineJoin = 'round'; figure(o, view, p).forEach(function (a) { var q = new Path2D(a.d); if (a.fill !== 'none') { c.fillStyle = a.fill; c.fill(q); } c.strokeStyle = a.stroke; c.lineWidth = a.w; c.stroke(q); }); }
  };
})();
