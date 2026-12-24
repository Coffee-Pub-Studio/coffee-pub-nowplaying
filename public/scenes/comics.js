// Background: Christmas Comics. One snowy street told as a four-panel strip without words: afternoon, sunset, dusk and
// night. A snowman goes up from panel to panel (the sled, the bobble hat and the cocoa are the ones on the clock).
// Motion: falling snow, chimney smoke, twinkling lights, and now and then a car with a tree on its roof that drives
// through all four panels. Upright screens stack the panels. Drawing kit: public/scenes/comickit.js. Original artwork.
NPScene.register('comics', function (VW, VH, K) {
  var C = window.NPComic, f = C.f, INK = C.INK, port = VW < VH, R = K.rng(1225), M = port ? 26 : 28, G = port ? 20 : 18, BW = 5, i, N = 4;
  var panels = [];
  for (i = 0; i < N; i++) panels.push(port ? { x: M, y: M + i * ((VH - 2 * M - 3 * G) / N + G), w: VW - 2 * M, h: (VH - 2 * M - 3 * G) / N } : { x: M + i * ((VW - 2 * M - 3 * G) / N + G), y: M, w: (VW - 2 * M - 3 * G) / N, h: VH - 2 * M });
  // The street is drawn in its own units: 0,0 = the foot of the houses at the panel's left edge, y up is negative.
  var Z = port ? Math.max(.62, panels[0].h / 590) : 1, FOOT = 128;
  panels.forEach(function (p) { p.gx = p.x; p.gy = p.y + p.h - FOOT * Z; p.uw = p.w / Z; p.uh = p.h / Z; });
  // Light: what it does to every colour, the sky (top to bottom), its dots, and how many windows are lit.
  var DAY = [
    { a: [255, 250, 238], sky: ['#8ecbe6', '#d9eef0'], dot: '#4fa3cf', lit: .12, glow: 0, far: '#a9c9d8', snowdot: '#7fb4d6' },
    { a: [255, 218, 196], sky: ['#f08a6a', '#fbd98a'], dot: '#d9534a', lit: .5, glow: .35, far: '#c98f94', snowdot: '#d98a86' },
    { a: [172, 184, 228], sky: ['#3f5fa8', '#c08cb8'], dot: '#27418a', lit: .8, glow: .75, far: '#6a78b0', snowdot: '#5f7fc4' },
    { a: [126, 144, 208], sky: ['#141d4c', '#3a52a0'], dot: '#0b1236', lit: .9, glow: 1, far: '#39498a', snowdot: '#3f5fae' }
  ];
  DAY.forEach(function (d) { d.T = function (hex) { var n = parseInt(hex.slice(1), 16), v = [n >> 16 & 255, n >> 8 & 255, n & 255]; return '#' + v.map(function (c, k) { return ('0' + Math.round(c * d.a[k] / 255).toString(16)).slice(-2); }).join(''); }; });
  var bulbs = [], smokes = [];

  function P(d, fill, sw, more) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (sw ? ' stroke="' + INK + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"' : '') + (more || '') + '/>'; }
  function B(x, y, w, h, fill, sw, more) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (sw ? ' stroke="' + INK + '" stroke-width="' + sw + '"' : '') + (more || '') + '/>'; }

  // ---- parts of a house ----
  function win(e, x, y, w, h, on, arch) {
    var T = e.T, d = arch ? 'M' + f(x) + ' ' + f(y + h) + 'V' + f(y + w * .4) + 'Q' + f(x + w / 2) + ' ' + f(y - w * .25) + ' ' + f(x + w) + ' ' + f(y + w * .4) + 'V' + f(y + h) + 'Z' : 'M' + f(x) + ' ' + f(y) + 'H' + f(x + w) + 'V' + f(y + h) + 'H' + f(x) + 'Z';
    var s = P(d, T('#fff4e0'), 7) + P(d, on ? '#ffd451' : T('#8fbcd3'), 0) + P(d, 'url(#' + (on ? 'coWarm' : 'coCool') + ')');
    if (on) s += P('M' + f(x) + ' ' + f(y + h * .1) + 'Q' + f(x + w * .34) + ' ' + f(y + h * .3) + ' ' + f(x) + ' ' + f(y + h * .82) + 'ZM' + f(x + w) + ' ' + f(y + h * .1) + 'Q' + f(x + w * .66) + ' ' + f(y + h * .3) + ' ' + f(x + w) + ' ' + f(y + h * .82) + 'Z', '#d9674a', 1.6);
    else s += P('M' + f(x + w * .18) + ' ' + f(y + h * .62) + 'L' + f(x + w * .52) + ' ' + f(y + h * .2) + 'M' + f(x + w * .3) + ' ' + f(y + h * .72) + 'L' + f(x + w * .48) + ' ' + f(y + h * .5), 0, 0, ' stroke="#fff" stroke-opacity=".75" stroke-width="2.200" stroke-linecap="round"');
    s += P('M' + f(x + w / 2) + ' ' + f(y) + 'V' + f(y + h) + 'M' + f(x) + ' ' + f(y + h * .46) + 'H' + f(x + w), 0, 2.200) + P(d, 0, 2.800);
    return s + B(x - 5, y + h + 1, w + 10, 6, T('#fff4e0'), 2.200) + C.snowOn(x - 4, x + w + 4, y + h + 2, 7, 2, 11 + (x * 7 | 0), T, .5);
  }
  function wreath(e, x, y, r) {
    var T = e.T, s = '', k; s += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="none" stroke="' + INK + '" stroke-width="' + f(r * .72 + 3.4) + '"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="none" stroke="' + T('#358a4e') + '" stroke-width="' + f(r * .72) + '"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 1.02) + '" fill="none" stroke="' + T('#7cc47d') + '" stroke-width="' + f(r * .2) + '" stroke-dasharray="' + f(r * .3) + ' ' + f(r * .36) + '"/>';
    for (k = 0; k < 5; k++) { var a = k * 1.257 + .3; s += '<circle cx="' + f(x + r * Math.sin(a)) + '" cy="' + f(y - r * Math.cos(a)) + '" r="' + f(r * .17) + '" fill="' + T('#e8453c') + '"/>'; }
    return s + '<g transform="translate(' + f(x) + ' ' + f(y + r) + ')scale(' + f(r / 9) + ')">' + P('M0 0C-3 -4 -8 -4 -7.500 0S-3 4 0 0C3 4 8 4 7.500 0S3 -4 0 0M-.8 1L-4 9L-1.500 8L0 2L1.500 8L4 9L.8 1Z', T('#d9372f'), f(18 / r)) + '</g>';
  }
  function door(e, x, w, h, col) {
    var T = e.T, d = 'M' + f(x) + ' 0V' + f(-h + w * .3) + 'Q' + f(x + w / 2) + ' ' + f(-h - w * .18) + ' ' + f(x + w) + ' ' + f(-h + w * .3) + 'V0Z';
    return P(d, T('#fff4e0'), 9) + P(d, T(col), 2.800) + P('M' + f(x + w * .2) + ' -8V' + f(-h * .34) + 'H' + f(x + w * .8) + 'V-8Z', 'url(#coShade)', 1.800) + '<circle cx="' + f(x + w * .82) + '" cy="' + f(-h * .42) + '" r="2.600" fill="' + T('#f4c542') + '" stroke="' + INK + '" stroke-width="1.600"/>' + wreath(e, x + w / 2, -h * .66, w * .19) +
      B(x - 9, -6, w + 18, 8, T('#cfc6bb'), 2.400) + C.snowOn(x - 8, x + w + 8, -4, 5, 1.800, 5, T, .3);
  }
  function shade(x, y, w, h) { return B(x, y, w, h, 'url(#coShade)'); }
  function bricks(e, x, w, y0, y1, seed) { var r = C.rng(seed), d = '', k; for (k = 0; k < 16; k++) { var bx = x + 8 + r() * (w - 40), by = y0 + 12 + r() * (y1 - y0 - 30); d += 'M' + f(bx) + ' ' + f(by) + 'h15m3 0h9M' + f(bx + 8) + ' ' + f(by + 6) + 'h14'; } return P(d, 0, 0, ' stroke="' + INK + '" stroke-opacity=".42" stroke-width="1.600" stroke-linecap="round"'); }
  function chimney(e, x, y, w, h, smoke) { var T = e.T; if (smoke) smokes.push({ e: e, x: x + w / 2, y: y - h - 8 }); return B(x, y - h, w, h + 40, T('#b4574a'), 3) + shade(x + w * .55, y - h, w * .45, h + 40) + B(x - 4, y - h - 3, w + 8, 9, T('#d98a70'), 2.600) + C.snowOn(x - 3, x + w + 3, y - h - 1, 9, 2.400, x | 0, T, .4); }
  // Lights along a line of points, hung from the eaves.
  function eaves(e, pts, n0) {
    var s = '', k, j, n = 0, T = e.T;
    for (k = 0; k + 1 < pts.length; k++) {
      var a = pts[k], b = pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 54)), q;
      for (q = 0; q < m; q++) {
        var A = [a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m], D = [a[0] + (b[0] - a[0]) * (q + 1) / m, a[1] + (b[1] - a[1]) * (q + 1) / m], w = C.swag(A, D, 5);
        s += P(w.d, 0, 1.800);
        for (j = 0; j < 3; j++) { var p = w.at((j + .5) / 3), c = C.BULBS[(n0 + n++) % 5]; s += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1] + 3.500) + '" r="3.900" fill="' + (e.glow ? c : T(c)) + '" stroke="' + INK + '" stroke-width="1.700"/>'; bulbs.push({ e: e, x: p[0], y: p[1] + 3.5, c: c, r: 2.7 }); }
      }
    }
    return s;
  }
  // ---- the houses ---- each stands on 0 at x and is w wide
  var HOUSES = [
    // a cottage with its gable to the street
    { w: 216, d: function (e, x, r) { var T = e.T, w = this.w, h = 176, t = -h - 128, s = chimney(e, x + 152, -h - 40, 30, 74, 1);
      s += P('M' + (x + 10) + ' 0V' + -h + 'L' + (x + w / 2) + ' ' + t + 'L' + (x + w - 10) + ' ' + -h + 'V0Z', T('#f2d9a4'), 3.4) + shade(x + w * .6, -h + 6, w * .4 - 11, h - 6) + bricks(e, x + 10, w - 30, -h, -10, 31);
      s += P('M' + (x - 12) + ' ' + (-h + 14) + 'L' + (x + w / 2) + ' ' + (t - 12) + 'L' + (x + w + 12) + ' ' + (-h + 14) + 'L' + (x + w - 4) + ' ' + (-h + 28) + 'L' + (x + w / 2) + ' ' + (t + 26) + 'L' + (x + 4) + ' ' + (-h + 28) + 'Z', T('#a8453c'), 3.2);
      s += P('M' + (x - 14) + ' ' + (-h + 12) + 'C' + (x + 10) + ' ' + (-h - 34) + ' ' + (x + 60) + ' ' + (t + 30) + ' ' + (x + w / 2 - 8) + ' ' + (t - 30) + 'Q' + (x + w / 2) + ' ' + (t - 38) + ' ' + (x + w / 2 + 8) + ' ' + (t - 30) + 'C' + (x + w - 60) + ' ' + (t + 30) + ' ' + (x + w - 10) + ' ' + (-h - 34) + ' ' + (x + w + 14) + ' ' + (-h + 12) + 'Q' + (x + w + 6) + ' ' + (-h + 22) + ' ' + (x + w - 4) + ' ' + (-h + 10) + 'Q' + (x + w - 20) + ' ' + (-h - 2) + ' ' + (x + w - 26) + ' ' + (-h - 22) + 'L' + (x + w / 2) + ' ' + (t + 6) + 'L' + (x + 30) + ' ' + (-h - 26) + 'Q' + (x + 24) + ' ' + (-h) + ' ' + (x + 8) + ' ' + (-h + 8) + 'Q' + (x - 6) + ' ' + (-h + 24) + ' ' + (x - 14) + ' ' + (-h + 12) + 'Z', T('#ffffff'), 3.200);
      s += win(e, x + w / 2 - 20, -h - 50, 40, 46, r[0], 1) + win(e, x + 30, -h + 50, 56, 60, r[1]) + door(e, x + 128, 50, 104, '#2f7d4a');
      return s + eaves(e, [[x - 2, -h + 24], [x + w / 2, t + 24], [x + w + 2, -h + 24]], 0); } },
    // a corner shop with a striped awning
    { w: 250, d: function (e, x, r) { var T = e.T, w = this.w, h = 318, k, s = chimney(e, x + 28, -h, 34, 44, 0);
      s += B(x, -h, w, h, T('#c65a4c'), 3.400) + bricks(e, x, w, -h + 30, -150, 47) + shade(x + w * .74, -h, w * .26, h);
      s += B(x - 8, -h - 6, w + 16, 22, T('#f3dfb6'), 3.200); for (k = 0; k < 8; k++) s += B(x + 6 + k * 31, -h + 16, 12, 10, T('#f3dfb6'), 2.400);
      s += C.snowOn(x - 8, x + w + 8, -h - 5, 19, 3, 77, T, .75);
      for (k = 0; k < 3; k++) s += win(e, x + 26 + k * 74, -h + 52, 48, 66, r[k]);
      s += B(x + 12, -132, w - 24, 132, T('#2f6b57'), 3) + B(x + 24, -112, 132, 86, '#ffdf72', 2.800) + B(x + 24, -112, 132, 86, 'url(#coWarm)') + B(x + 18, -26, 144, 10, T('#f3dfb6'), 2.400);
      s += '<g transform="translate(' + (x + 52) + ' -26)">' + tree(e, 74, 1) + '</g>' + gift(e, x + 84, -26, 30, 24, '#d9372f', '#fff4e0') + gift(e, x + 92, -50, 20, 17, '#3b8fd4', '#ffd451') + gift(e, x + 119, -26, 26, 34, '#3aa75c', '#ffd451');
      s += '<g transform="translate(' + (x + 200) + ' 0)scale(.86)">' + door(e, -25, 50, 112, '#c8322b') + '</g>';
      var a = ''; for (k = 0; k < 9; k++) { var ax = x + 4 + k * (w - 8) / 9, aw = (w - 8) / 9; a += P('M' + f(ax + aw * .12 + 4 - k) + ' -164H' + f(ax + aw + 3 - k) + 'L' + f(ax + aw) + ' -128Q' + f(ax + aw / 2) + ' -112 ' + f(ax) + ' -128Z', T(k % 2 ? '#fffaf0' : '#d9372f'), 2.400); }
      return s + a + C.snowOn(x + 6, x + w - 8, -162, 13, 2.800, 21, T, .5) + eaves(e, [[x - 6, -h + 18], [x + w + 6, -h + 18]], 2); } },
    // a tall town house with a stepped gable
    { w: 172, d: function (e, x, r) { var T = e.T, w = this.w, h = 296, c = x + w / 2, k, s = '', st = [[0, 0], [0, -34], [24, -34], [24, -68], [48, -68], [48, -102], [68, -102], [68, -128]];
      var d = 'M' + x + ' 0V' + -h; st.slice(1).forEach(function (p) { d += 'L' + (x + p[0]) + ' ' + (-h + p[1]); }); st.slice().reverse().forEach(function (p) { d += 'L' + (x + w - p[0]) + ' ' + (-h + p[1]); }); d += 'V0Z';
      s += P(d, T('#6fa3ad'), 3.400) + shade(x + w * .7, -h - 34, w * .3, h + 34) + bricks(e, x, w, -h, -120, 63);
      [[0, 24, -34], [24, 48, -68], [48, 68, -102], [104, 124, -102], [124, 148, -68], [148, 172, -34]].forEach(function (q, n) { s += C.snowOn(x + q[0] - (n < 3 ? 3 : 0), x + q[1] + (n > 2 ? 3 : 0), -h + q[2] + 1, 9, 2.400, 9 + n, T, .4); }); s += C.snowOn(x + 65, x + 107, -h - 127, 13, 2.800, 4, T, .5);
      s += '<circle cx="' + c + '" cy="' + (-h - 66) + '" r="17" fill="' + T('#fff4e0') + '" stroke="' + INK + '" stroke-width="3"/>' + P('M' + c + ' ' + (-h - 66) + 'V' + (-h - 77) + 'M' + c + ' ' + (-h - 66) + 'L' + (c + 7) + ' ' + (-h - 62), 0, 2.600);
      s += win(e, x + 24, -h - 14, 46, 66, r[0], 1) + win(e, x + 102, -h - 14, 46, 66, r[1], 1) + win(e, x + 24, -h + 92, 46, 62, r[2]) + win(e, x + 102, -h + 92, 46, 62, r[3]);
      s += win(e, x + 22, -96, 50, 58, r[1]) + door(e, x + 98, 48, 104, '#a8453c');
      return s + eaves(e, [[x + 2, -h + 72], [x + w - 2, -h + 72]], 1); } },
    // a wide house with a long roof and dormers
    { w: 262, d: function (e, x, r) { var T = e.T, w = this.w, h = 200, k, s = chimney(e, x + 26, -h - 74, 32, 62, 1) + chimney(e, x + 206, -h - 74, 32, 50, 0);
      s += B(x + 8, -h, w - 16, h, T('#eab4a0'), 3.400) + shade(x + w * .72, -h, w * .28 - 9, h) + bricks(e, x + 8, w - 16, -h + 20, -10, 91);
      s += P('M' + (x - 10) + ' ' + (-h + 8) + 'L' + (x + 24) + ' ' + (-h - 104) + 'H' + (x + w - 24) + 'L' + (x + w + 10) + ' ' + (-h + 8) + 'Z', T('#4c6a8c'), 3.400) + P('M' + (x + 4) + ' ' + (-h - 12) + 'H' + (x + w - 6) + 'M' + (x + 10) + ' ' + (-h - 34) + 'H' + (x + w - 12), 0, 0, ' stroke="' + INK + '" stroke-opacity=".5" stroke-width="2" stroke-dasharray="16 7"');
      s += C.snowOn(x + 14, x + w - 14, -h - 72, 38, 3.200, 57, T, .62);
      [60, 162].forEach(function (q, n) { s += B(x + q - 6, -h - 66, 52, 62, T('#fff4e0'), 3) + win(e, x + q, -h - 56, 40, 42, r[n]) + P('M' + (x + q - 14) + ' ' + (-h - 62) + 'L' + (x + q + 20) + ' ' + (-h - 96) + 'L' + (x + q + 54) + ' ' + (-h - 62) + 'Q' + (x + q + 50) + ' ' + (-h - 52) + ' ' + (x + q + 40) + ' ' + (-h - 60) + 'L' + (x + q + 20) + ' ' + (-h - 76) + 'L' + (x + q) + ' ' + (-h - 60) + 'Q' + (x + q - 10) + ' ' + (-h - 52) + ' ' + (x + q - 14) + ' ' + (-h - 62) + 'Z', T('#ffffff'), 2.800); });
      s += C.snowOn(x - 9, x + w + 9, -h + 10, 11, 2.800, 33, T, .9);
      s += win(e, x + 28, -h + 58, 58, 66, r[2]) + win(e, x + 178, -h + 58, 58, 66, r[3]) + door(e, x + 106, 52, 112, '#c8322b');
      return s + eaves(e, [[x - 4, -h + 22], [x + w + 4, -h + 22]], 3); } }
  ];
  // A full, healthy Christmas tree on 0,0. deco = lights and a star.
  function tree(e, h, deco) {
    var T = e.T, k = h / 100, s = '<g transform="scale(' + f(k) + ')">', sw = f(Math.max(3.2, 2.2 / k) > 5 ? 5 : Math.max(3, 2 / k)), t;
    s += P('M-6 0V-16H6V0Z', T('#8a5a3a'), sw);
    [['M0 -52C14 -38 30 -20 44 -12Q38 -4 26 -9Q18 0 6 -8Q-4 0 -14 -8Q-24 0 -32 -8Q-40 -2 -44 -12C-30 -20 -14 -38 0 -52Z', '#2c7a48'], ['M0 -78C11 -62 22 -48 35 -40Q28 -31 18 -37Q8 -28 0 -36Q-10 -28 -18 -37Q-28 -31 -35 -40C-22 -48 -11 -62 0 -78Z', '#358a4e'], ['M0 -100C8 -86 15 -75 25 -67Q18 -58 10 -64Q2 -56 -6 -64Q-16 -58 -25 -67C-15 -75 -8 -86 0 -100Z', '#3f9a55']].forEach(function (q) {
      s += P(q[0], T(q[1]), sw) + P(q[0], 'url(#coLeaf)'); });
    s += P('M-20 -67Q-10 -76 -2 -91Q-4 -75 -11 -65Q-16 -62 -20 -67ZM-29 -40Q-17 -48 -10 -60Q-11 -48 -19 -39Q-25 -35 -29 -40ZM-37 -12Q-24 -20 -17 -31Q-18 -19 -27 -11Q-33 -7 -37 -12Z', T('#ffffff'), 0);
    if (deco) { [[-12, -68], [9, -72], [-20, -44], [0, -46], [19, -45], [-31, -16], [-11, -19], [10, -17], [30, -17]].forEach(function (p, n) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.200" fill="' + C.BULBS[n % 5] + '" stroke="' + INK + '" stroke-width="' + f(sw * .55) + '"/>'; });
      s += P('M0 -117L4.500 -106.500L16 -105.500L7.200 -98L10 -86.500L0 -92.500L-10 -86.500L-7.200 -98L-16 -105.500L-4.500 -106.500Z', '#ffd451', f(sw * .8)); }
    return s + '</g>';
  }
  function gift(e, x, y, w, h, c, r) { return B(x, y - h, w, h, c, 2.200) + B(x + w * .4, y - h, w * .2, h, r) + P('M' + f(x + w / 2) + ' ' + f(y - h) + 'c-3 -7 -11 -8 -10 -3s6 4 10 3c4 1 9 2 10 -3s-7 -4 -10 3Z', r, 1.800); }
  function pine(e, x, h, seed) { return '<g transform="translate(' + f(x) + ' 2)">' + tree(e, h, 0) + '</g>'; }
  function lamp(e, x) {
    var T = e.T, on = e.glow > 0, s = '';
    if (on) s += '<circle cx="' + x + '" cy="-196" r="' + f(70 + 34 * e.glow) + '" fill="url(#coHalo)" opacity="' + f(.55 + .4 * e.glow) + '"/>';
    s += P('M' + (x - 11) + ' 14L' + (x - 5) + ' -14V-172H' + (x + 5) + 'V-14L' + (x + 11) + ' 14Z', T('#3c5a50'), 3) + P('M' + (x - 15) + ' -172L' + (x - 21) + ' -212H' + (x + 21) + 'L' + (x + 15) + ' -172Z', on ? '#ffe27a' : T('#dfeef2'), 3) + P('M' + (x - 1) + ' -174L' + (x - 5) + ' -210', 0, 2) + P('M' + (x - 25) + ' -211L' + x + ' -236L' + (x + 25) + ' -211Z', T('#3c5a50'), 3) + C.snowOn(x - 22, x + 22, -214, 13, 2.600, 3, T, .4);
    return s + wreath(e, x, -140, 13);
  }
  // ---- the snowman, one step further in every panel ---- stands on 0,0
  function ball(e, x, y, r) { var T = e.T; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + T('#ffffff') + '" stroke="' + INK + '" stroke-width="3.400"/><path d="M' + f(x + r * .92) + ' ' + f(y - r * .1) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(x - r * .5) + ' ' + f(y + r * .82) + 'A' + f(r * 1.25) + ' ' + f(r * 1.25) + ' 0 0 0 ' + f(x + r * .92) + ' ' + f(y - r * .1) + 'Z" fill="url(#coSnow' + e.i + ')"/><path d="M' + f(x - r * .7) + ' ' + f(y - r * .2) + 'A' + f(r * .75) + ' ' + f(r * .75) + ' 0 0 1 ' + f(x - r * .2) + ' ' + f(y - r * .7) + '" stroke="' + T('#c5d9ea') + '" stroke-width="2.600" fill="none" stroke-linecap="round"/>'; }
  function sled(e, x, y, a) { var T = e.T; return '<g transform="translate(' + x + ' ' + y + ')rotate(' + (a || 0) + ')">' + P('M-50 0H36Q56 0 55 -20Q53 -31 44 -27', 0, 7) + P('M-50 0H36Q56 0 55 -20Q53 -31 44 -27', 0, 0, ' stroke="' + T('#d9372f') + '" stroke-width="3" stroke-linecap="round"') + P('M-34 0V-15M0 0V-15M30 0V-15', 0, 4) + B(-46, -23, 92, 9, T('#c98a4e'), 3, ' rx="3"') + P('M-38 -18.500H-10M0 -18.500H34', 0, 0, ' stroke="' + T('#f0c48a') + '" stroke-width="2" stroke-linecap="round"') + '</g>'; }
  function hat(e, x, y) { var T = e.T; return '<g transform="translate(' + x + ' ' + y + ')rotate(-7)">' + P('M-25 2Q-26 -34 0 -34T25 2Z', T('#2f5d8a'), 3) + P('M-21 -13Q0 -19 21 -13M-24 -5Q0 -10 24 -5', 0, 0, ' stroke="' + T('#d9372f') + '" stroke-width="3.600"') + B(-28, -3, 56, 12, T('#fff4e0'), 3, ' rx="5"') + P('M-18 0V6M-9 0V6M0 0V6M9 0V6M18 0V6', 0, 1.600) + '<circle cx="0" cy="-39" r="9" fill="' + T('#fff4e0') + '" stroke="' + INK + '" stroke-width="3"/></g>'; }
  function face(e, x, y) { var T = e.T; return '<circle cx="' + (x - 8) + '" cy="' + (y - 5) + '" r="2.800" fill="' + INK + '"/><circle cx="' + (x + 8) + '" cy="' + (y - 5) + '" r="2.800" fill="' + INK + '"/>' + P('M' + (x - 1) + ' ' + (y - 1) + 'L' + (x - 21) + ' ' + (y + 4) + 'L' + x + ' ' + (y + 5) + 'Z', T('#f08a2c'), 2.400) + P('M' + (x - 7) + ' ' + (y + 10) + 'Q' + (x + 2) + ' ' + (y + 16) + ' ' + (x + 11) + ' ' + (y + 8), 0, 2.600); }
  function scarf(e, x, y) { var T = e.T; return P('M' + (x + 10) + ' ' + (y + 2) + 'L' + (x + 27) + ' ' + (y + 36) + 'L' + (x + 13) + ' ' + (y + 40) + 'L' + (x + 1) + ' ' + (y + 6) + 'Z', T('#c8322b'), 2.800) + P('M' + (x - 26) + ' ' + (y - 6) + 'Q' + x + ' ' + (y + 7) + ' ' + (x + 26) + ' ' + (y - 6) + 'L' + (x + 28) + ' ' + (y + 4) + 'Q' + x + ' ' + (y + 18) + ' ' + (x - 28) + ' ' + (y + 4) + 'Z', T('#d9372f'), 2.800) + P('M' + (x - 12) + ' ' + (y - 1) + 'l-2 9M' + (x + 14) + ' ' + (y - 1) + 'l2 9M' + (x + 10) + ' ' + (y + 22) + 'l12 -4', 0, 0, ' stroke="' + T('#fff4e0') + '" stroke-width="3"'); }
  function arm(x, y, s) { return P('M' + x + ' ' + y + 'L' + (x + s * 34) + ' ' + (y - 19) + 'M' + (x + s * 23) + ' ' + (y - 13) + 'l' + s * 5 + ' -13', 0, 4); }
  function story(e) {
    var T = e.T, k = e.i, x = Math.min(e.p.uw * .61, 560), y = 112, s = '';
    s += '<ellipse cx="' + (x + 4) + '" cy="' + (y + 2) + '" rx="58" ry="8" fill="url(#coSnow' + k + ')"/>';
    if (k === 0) return s + P('M' + (x - 250) + ' ' + (y - 5) + 'Q' + (x - 120) + ' ' + (y - 16) + ' ' + (x - 40) + ' ' + (y - 4), 0, 0, ' stroke="' + T('#bcd4e6') + '" stroke-width="16" stroke-linecap="round"') + ball(e, x, y - 38, 40) + sled(e, x - 124, y - 2, -3) + P('M' + (x - 72) + ' ' + (y - 24) + 'Q' + (x - 56) + ' ' + (y - 6) + ' ' + (x - 40) + ' ' + (y + 2), 0, 2.400) + '<g transform="translate(' + (x + 84) + ' ' + (y - 2) + ')scale(3.100)">' + C.robin(.8, T) + '</g>';
    s += ball(e, x, y - 38, 40) + ball(e, x + 1, y - 96, 30);
    if (k === 1) return s + ball(e, x + 82, y - 20, 23) + sled(e, x - 146, y + 2, -2) + '<g transform="translate(' + (x - 2) + ' ' + (y - 124) + ')scale(3)">' + C.robin(.8, T) + '</g>';
    s += (k === 2 ? arm(x - 26, y - 100, -1) + arm(x + 28, y - 100, 1) : '') + [-88, -44].map(function (q) { return '<circle cx="' + (x - 3) + '" cy="' + (y + q) + '" r="3.400" fill="' + INK + '"/>'; }).join('') + ball(e, x + 1, y - 141, 25) + face(e, x - 2, y - 141) + scarf(e, x + 1, y - 119) + hat(e, x + 3, y - 158);
    if (k === 2) return s + '<g transform="translate(' + (x + 92) + ' ' + (y + 2) + ')scale(3.100)">' + C.robin(.8, T) + '</g>' + sled(e, x - 146, y + 2, -2);
    s += arm(x + 28, y - 100, 1) + P('M' + (x - 26) + ' ' + (y - 98) + 'L' + (x - 56) + ' ' + (y - 88), 0, 4) +
      '<g transform="translate(' + (x - 66) + ' ' + (y - 92) + ')">' + P('M-14 -4Q-27 -4 -25 8Q-23 17 -11 14', 0, 7) + P('M-14 -4Q-27 -4 -25 8Q-23 17 -11 14', 0, 0, ' stroke="#d9372f" stroke-width="3"') + P('M-14 -12H14L12 14Q11 19 6 19H-6Q-11 19 -12 14Z', '#d9372f', 3) + '<ellipse cx="0" cy="-12" rx="14" ry="4" fill="#6b3f26" stroke="' + INK + '" stroke-width="2.600"/><circle cx="-4" cy="-14" r="3.400" fill="#fff" stroke="' + INK + '" stroke-width="1.400"/><circle cx="4" cy="-14.500" r="3.200" fill="#fff" stroke="' + INK + '" stroke-width="1.400"/>' + P('M-10 1H10M-10 8H10', 0, 0, ' stroke="#fff4e0" stroke-width="2.600"') + '</g>' +
      '<g transform="translate(' + (x + 8) + ' ' + (y - 203) + ')scale(2.500)">' + C.robin(.95, T) + '</g>' + sled(e, x - 146, y + 4) + gift(e, x - 182, y - 18, 34, 28, T('#3aa75c'), T('#ffd451')) + gift(e, x - 144, y - 18, 26, 38, T('#d9372f'), T('#fff4e0'));
    smokes.push({ e: e, x: x - 66, y: y - 112, mug: 1 });
    return s;
  }

  // ---- one panel ----
  var TR = K.rng(9), LOTS = [], at = port ? -30 : -60, n = 0;
  var need = port ? panels[0].uw + 60 : VW, order = port ? [1, 2, 0, 3] : [1, 2, 3, 0];
  while (at < need) { var hs = HOUSES[order[n % 4]], gap = [58, 26, 78, 40][n % 4]; LOTS.push({ x: at, h: hs, gap: gap, n: n, v: [TR(), TR(), TR(), TR()] }); at += hs.w + gap; n++; }
  function cloud(e, x, y, k) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ')scale(' + k + ')">' + P('M-44 14C-66 14 -64 -12 -42 -11C-40 -32 -14 -38 -6 -21C6 -38 32 -30 30 -12C52 -16 58 14 36 14Z', e.T('#ffffff'), f(3.200 / k)) + P('M-36 14C-10 10 14 12 36 14C48 13 50 2 44 -4C42 6 10 6 -36 14Z', 'url(#coSnow' + e.i + ')') + '</g>'; }
  function star(x, y, r) { return P('M' + f(x) + ' ' + f(y - r) + 'L' + f(x + r * .26) + ' ' + f(y - r * .26) + 'L' + f(x + r) + ' ' + f(y) + 'L' + f(x + r * .26) + ' ' + f(y + r * .26) + 'L' + f(x) + ' ' + f(y + r) + 'L' + f(x - r * .26) + ' ' + f(y + r * .26) + 'L' + f(x - r) + ' ' + f(y) + 'L' + f(x - r * .26) + ' ' + f(y - r * .26) + 'Z', '#fff1b8'); }
  var defs = C.dots('coShade', 7, .3, INK, .34) + C.dots('coLeaf', 9, .24, '#0c3a22', .5) + C.dots('coWarm', 8, .27, '#f08a2c', .5) + C.dots('coCool', 8, .27, '#2f6b94', .4) + C.dots('coHaloD', 8, .38, '#ffe27a', 1) +
    '<radialGradient id="coHaloG"><stop offset=".12" stop-color="#ffe27a" stop-opacity=".85"/><stop offset=".55" stop-color="#ffcf5a" stop-opacity=".25"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>';
  defs += '<radialGradient id="coHalo"><stop offset="0" stop-color="#ffe27a" stop-opacity=".8"/><stop offset=".45" stop-color="#ffd15a" stop-opacity=".34"/><stop offset=".46" stop-color="#ffd15a" stop-opacity=".22"/><stop offset=".72" stop-color="#ffd15a" stop-opacity=".16"/><stop offset=".73" stop-color="#ffd15a" stop-opacity=".08"/><stop offset="1" stop-color="#ffd15a" stop-opacity=".05"/></radialGradient>';
  var svg = '<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="#f7eedb"/>', over = '';
  panels.forEach(function (p, k) {
    var e = { p: p, i: k, T: DAY[k].T, glow: DAY[k].glow }, D = DAY[k], T = D.T, s = '', o = '', h = p.uh - FOOT, w = p.uw, off = port ? 0 : M - p.x, top = -h;
    defs += '<clipPath id="coP' + k + '"><rect x="' + f(p.x) + '" y="' + f(p.y) + '" width="' + f(p.w) + '" height="' + f(p.h) + '"/></clipPath>' + C.dots('coSky' + k, 15, .4, D.dot, .55) + C.dots('coSnow' + k, 8, .3, D.snowdot, .8) +
      '<linearGradient id="coG' + k + '" x2="0" y2="1"><stop offset="0" stop-color="' + D.sky[0] + '"/><stop offset=".72" stop-color="' + D.sky[1] + '"/></linearGradient><linearGradient id="coF' + k + '" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#000"/></linearGradient><mask id="coM' + k + '"><rect x="0" y="' + f(top) + '" width="' + f(w) + '" height="' + f(h) + '" fill="url(#coF' + k + ')"/></mask>';
    s += B(0, top, w, h + 4, 'url(#coG' + k + ')') + '<g mask="url(#coM' + k + ')">' + B(0, top, w, h, 'url(#coSky' + k + ')') + '</g>';
    // sun, low sun, crescent and full stars: the day goes by along the strip
    var ty = top + (port ? 86 : 118), mo = w * (port ? .555 : .3), cr = w * (port ? .555 : .64), r = K.rng(40 + k), q;
    if (k === 0) { var ray = ''; for (q = 0; q < 16; q++) ray += P('M' + f(w * .74 + 50 * Math.cos(q * .3927)) + ' ' + f(ty + 50 * Math.sin(q * .3927)) + 'L' + f(w * .74 + (q % 2 ? 62 : 74) * Math.cos(q * .3927)) + ' ' + f(ty + (q % 2 ? 62 : 74) * Math.sin(q * .3927)), 0, 3.4); s += ray + '<circle cx="' + f(w * .74) + '" cy="' + f(ty) + '" r="40" fill="#ffd23f" stroke="' + INK + '" stroke-width="3.400"/><circle cx="' + f(w * .74) + '" cy="' + f(ty) + '" r="38" fill="url(#coWarm)"/>' + cloud(e, w * .3, ty - 22, 1.15) + cloud(e, w * .6, ty + 108, .8); }
    if (k === 1) { var sy = -340; s += '<circle cx="' + f(w * .3) + '" cy="' + sy + '" r="124" fill="#ffe08a" fill-opacity=".35"/><circle cx="' + f(w * .3) + '" cy="' + sy + '" r="78" fill="#ffd23f" stroke="' + INK + '" stroke-width="3.400"/>' + cloud(e, w * .66, ty - 10, 1.2) + cloud(e, w * .2, ty + 60, .85) + [0, 1, 2].map(function (n) { return P('M' + f(w * .4 + n * 34 - 11) + ' ' + f(ty + 118 - n * 13 - 4) + 'q6 -7 11 2q5 -9 11 -2', 0, 3); }).join(''); }
    if (k === 2) { s += P('M' + f(cr + 10) + ' ' + f(ty - 40) + 'A42 42 0 1 0 ' + f(cr + 38) + ' ' + f(ty + 24) + 'A35 35 0 0 1 ' + f(cr + 10) + ' ' + f(ty - 40) + 'Z', '#ffe89a', 3.400) + cloud(e, w * .3, ty + 46, 1); for (q = 0; q < 9; q++) s += star(w * r(), top + 30 + r() * 190, 4 + r() * 5); }
    if (k === 3) { s += '<circle cx="' + f(mo) + '" cy="' + f(ty) + '" r="78" fill="#fff1b8" fill-opacity=".13"/><circle cx="' + f(mo) + '" cy="' + f(ty) + '" r="50" fill="#fff1c2" stroke="' + INK + '" stroke-width="3.400"/><g fill="#e6cf8e"><circle cx="' + f(mo - 17) + '" cy="' + f(ty - 12) + '" r="10"/><circle cx="' + f(mo + 15) + '" cy="' + f(ty + 15) + '" r="13"/><circle cx="' + f(mo + 17) + '" cy="' + f(ty - 22) + '" r="6"/></g>'; for (q = 0; q < (port ? 60 : 34); q++) { var zx = w * r(), zy = top + 24 + r() * 330; if (Math.hypot(zx - mo, zy - ty) > 74) s += star(zx, zy, 3 + r() * 7); } s += cloud(e, w * .74, ty + 70, .95); }
    // hills with firs, and a church spire, far off
    s += '<g>' + P('M-20 0V-250Q' + f(w * .22) + ' -' + f(330 + (k % 2) * 40) + ' ' + f(w * .5) + ' -270T' + f(w + 20) + ' -' + f(300 + (k % 3) * 26) + 'V0Z', D.far, 3);
    for (q = 0; q < Math.round(w / 46); q++) { var fx = (q + .2 + r() * .6) * 46, fh = 46 + r() * 50, fy = -262 - r() * 26; s += P('M' + f(fx) + ' ' + f(fy - fh) + 'l' + f(fh * .27) + ' ' + f(fh) + 'h' + f(-fh * .54) + 'Z', D.far, 2.200); } s += '</g>';
    s += '<g transform="translate(' + f(off) + ' 0)">';
    LOTS.forEach(function (l) {
      if (l.x + l.h.w + l.gap + 90 < -off || l.x - 40 > -off + w) return;
      if (l.gap > 45) s += pine(e, l.x + l.h.w + l.gap * .5, 180 + (l.n % 3) * 34) ; else s += pine(e, l.x + l.h.w + l.gap * .5, 128);
      s += l.h.d(e, l.x, l.v.map(function (v, z) { return ((v + z * .27 + l.n * .37) % 1) < D.lit; }));
    });
    // pavement, kerb and road
    var L = -off - 10, W = w + 20;
    s += P('M' + f(L) + ' 0H' + f(L + W) + 'V30H' + f(L) + 'Z', T('#ffffff'), 0) + B(L, 0, W, 9, 'url(#coSnow' + k + ')') + P('M' + f(L) + ' 1H' + f(L + W), 0, 3) + B(L, 28, W, 60, T('#b7c3d2')) + P('M' + f(L) + ' 24H' + f(L + W) + 'V33H' + f(L) + 'Z', T('#e6ebf0'), 2.800);
    s += P('M' + f(L) + ' 48Q' + f(L + W * .4) + ' 44 ' + f(L + W) + ' 49M' + f(L) + ' 63Q' + f(L + W * .5) + ' 60 ' + f(L + W) + ' 64', 0, 0, ' stroke="' + T('#ffffff') + '" stroke-width="5"') + P('M' + f(L) + ' 52Q' + f(L + W * .4) + ' 48 ' + f(L + W) + ' 53M' + f(L) + ' 67Q' + f(L + W * .5) + ' 64 ' + f(L + W) + ' 68', 0, 0, ' stroke="' + INK + '" stroke-opacity=".5" stroke-width="2" stroke-dasharray="30 6 12 8"') + '</g>';
    var pos = function (d) { return '<g clip-path="url(#coP' + k + ')"><g transform="translate(' + f(p.gx) + ' ' + f(p.gy) + ')scale(' + f(Z) + ')">' + d + '</g></g>'; };
    svg += pos(s);
    // in front of the road: lamps, the bank of snow and the snowman
    if (port) [w * .1, w * .86].forEach(function (x) { o += lamp(e, x); }); else o += lamp(e, w * .16);
    var bank = 'M-10 78Q' + f(w * .2) + ' 62 ' + f(w * .45) + ' 74T' + f(w + 10) + ' 68V140H-10Z';
    o += P(bank, T('#ffffff'), 3.400) + P('M-10 112Q' + f(w * .3) + ' 96 ' + f(w * .7) + ' 116T' + f(w + 10) + ' 108V140H-10Z', 'url(#coSnow' + k + ')') + story(e);
    over += pos(o);
    over += '<rect x="' + f(p.x) + '" y="' + f(p.y) + '" width="' + f(p.w) + '" height="' + f(p.h) + '" fill="none" stroke="' + INK + '" stroke-width="' + BW + '"/>' + C.snowOn(p.x + 3, p.x + p.w - 3, p.y + 1, 14, 3, 60 + k, null, .8, true);
  });
  bulbs = bulbs.map(function (b) { var x = b.e.p.gx + (b.x + (port ? 0 : -(b.e.p.x - M))) * Z; return { x: x, y: b.e.p.gy + b.y * Z, r: b.r * Z, c: b.c, g: b.e.glow, p: b.e.p }; }).filter(function (b) { return b.g && b.x > b.p.x && b.x < b.p.x + b.p.w; }).map(function (b) { return { x: b.x, y: b.y, r: b.r * (.5 + b.g * .5), c: b.c }; });
  if (K.lite) bulbs = bulbs.filter(function (b, k) { return k % 2 === 0; });
  smokes = smokes.map(function (b) { return { x: b.e.p.gx + (b.x + (b.mug || port ? 0 : -(b.e.p.x - M))) * Z, y: b.e.p.gy + b.y * Z, p: b.e.p, mug: b.mug, c: b.e.T('#ffffff'), ph: R() * 6 }; }).filter(function (b) { return b.x > b.p.x - 20 && b.x < b.p.x + b.p.w + 20; });
  var flakes = []; for (i = 0; i < (K.lite ? 70 : 190); i++) { var z = Math.pow(R(), 1.7); flakes.push({ x: R() * VW, y: R() * VH, r: 1.5 + z * 3.6, v: 26 + z * 48, w: R() * 6.3, sw: 8 + z * 18 }); }
  // The car, as a picture: one for each light.
  function carArt(e) {
    var T = e.T, s = '';
    if (e.glow) s += '<path d="M182 66L250 52V96Z" fill="#ffe27a" fill-opacity="' + f(.2 + .35 * e.glow) + '"/>';
    s += '<g transform="translate(150 26)rotate(-90)scale(1 1.280)">' + tree(e, 104, 0) + '</g>' + P('M60 38Q98 46 146 38M70 30L68 14M128 32L130 16', 0, 2.400);
    s += P('M20 80V62Q22 52 36 50L48 50Q56 34 66 34H122Q134 34 142 51L172 55Q184 58 184 70V80Z', T('#d9372f'), 3.200) + P('M20 80V70H184V80Z', 'url(#a)') + P('M60 50Q65 40 70 40H92V52H59ZM99 40H119Q128 40 133 52H99Z', e.glow ? '#ffe79a' : T('#bfe0ee'), 2.600) + P('M96 54V78M104 60H112', 0, 2) + B(14, 74, 176, 8, T('#dfe5ea'), 2.600, ' rx="4"') + '<circle cx="180" cy="66" r="5" fill="#ffe27a" stroke="' + INK + '" stroke-width="2.400"/>' + B(17, 60, 6, 9, '#ff6a4a', 2);
    [52, 150].forEach(function (x) { s += '<circle cx="' + x + '" cy="82" r="14.500" fill="' + INK + '"/><circle cx="' + x + '" cy="82" r="7" fill="' + T('#dfe5ea') + '"/><circle cx="' + x + '" cy="82" r="2.500" fill="' + INK + '"/>'; });
    var im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="390" height="150" viewBox="0 0 260 100"><defs>' + C.dots('a', 7, .3, INK, .34) + C.dots('coLeaf', 9, .24, '#0c3a22', .5) + '</defs>' + s + '</svg>');
    return im;
  }
  var cars = DAY.map(function (d) { return carArt({ T: d.T, glow: d.glow }); });
  var CAR = 34, RUN = 15;   // every 34 s it takes 15 s to pass (each panel in turn on an upright screen)
  function clipAll(c) { c.beginPath(); panels.forEach(function (p) { c.rect(p.x + 2, p.y + 2, p.w - 4, p.h - 4); }); c.clip(); }
  return {
    light: true, bg: '#f7eedb', defs: defs, svg: svg, over: over,
    drawBack: function (c, t) {
      var u = ((t + 20) % CAR) / RUN;
      if (u < 1) panels.forEach(function (p, k) {
        var im = cars[k]; if (!im.complete || !im.naturalWidth) return;
        var w = 260 * Z, h = 100 * Z, x = port ? p.x - w + (u * 4 - k) * (p.w + w) : -w + u * (VW + w * 1.1); if (x > p.x + p.w || x + w < p.x) return;
        c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip(); c.drawImage(im, x, p.gy + (70 - 96 + Math.sin(t * 9) * .7) * Z, w, h); c.restore();
      });
      c.lineWidth = 2.4 * Z; c.strokeStyle = INK;
      smokes.forEach(function (s) {
        if (s.mug) return; c.save(); c.beginPath(); c.rect(s.p.x, s.p.y, s.p.w, s.p.h); c.clip();
        for (var k = 0; k < 4; k++) { var q = ((t * .11 + k / 4 + s.ph) % 1 + 1) % 1, r = (6 + q * 17) * Z, x = s.x + (Math.sin(q * 5 + s.ph) * 9 + q * 42) * Z, y = s.y - (4 + q * 128) * Z; c.globalAlpha = q < .1 ? q * 9 : Math.min(.9, (1 - q) * 1.6); c.fillStyle = s.c; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.beginPath(); c.arc(x, y, r, .3, 3.5); c.stroke(); }
        c.restore();
      });
      c.globalAlpha = 1;
    },
    draw: function (c, t, dt) {
      var k, p, w = Math.sin(t * .11) * 8 + 9; c.save(); clipAll(c);
      c.globalCompositeOperation = 'lighter'; K.twinkle(c, bulbs, t); c.globalCompositeOperation = 'source-over';
      c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 2.6 * Z;
      smokes.forEach(function (s) { if (!s.mug) return; for (var n = 0; n < 2; n++) { var a = Math.sin(t * 1.3 + n * 2) * 4; c.globalAlpha = .75; c.beginPath(); c.moveTo(s.x + (n * 9 - 5) * Z, s.y); c.bezierCurveTo(s.x + (n * 9 - 13 + a) * Z, s.y - 9 * Z, s.x + (n * 9 + 5 + a) * Z, s.y - 17 * Z, s.x + (n * 9 - 5 + a) * Z, s.y - 27 * Z); c.stroke(); } });
      c.fillStyle = '#fff'; dt = Math.min(dt || 0, .1);
      for (k = 0; k < flakes.length; k++) {
        p = flakes[k]; p.y += p.v * dt; p.x += (Math.sin(t * .6 + p.w) * p.sw + w) * dt;
        if (p.y > VH + 6) { p.y = -6; p.x = R() * VW; } if (p.x > VW + 6) p.x = -6; else if (p.x < -6) p.x = VW + 6;
        c.globalAlpha = .92; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.3); c.fill();
      }
      c.restore(); c.globalAlpha = 1;
    }
  };
});
