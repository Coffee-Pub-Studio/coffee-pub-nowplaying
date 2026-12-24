// Shared Winter Wonderland drawing kit for the clocks, frame and panel: snow crystals, frosted spruce, pine cones,
// snowberries, fern frost and two skaters, as SVG. (The ice, the snow and the view behind them are pictures: tools/winter-art.html.)
// use(id, name, x, y, rot, scale) places a symbol from defs(id): f0 f1 f2 = crystals (5 in radius), sa sb = spruce sprigs (10
// long, pointing right), cone (6 long, hanging). skater(id, 'a' | 'b') = a figure about 24 tall, skates at 0,0, facing right.
window.NPFrost = (function () {
  function f(n) { return Math.round(n * 100) / 100; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  // Three snow crystals, 5 units in radius, built from one arm turned six ways.
  var ARM = ['M0 0V-5M0 -1.7L1 -2.7M0 -1.7L-1 -2.7M0 -2.7L1.35 -4.05M0 -2.7L-1.35 -4.05M0 -3.8L.7 -4.5M0 -3.8L-.7 -4.5',
    'M0 0V-4.9M0 -2.2L1.6 -3.2M0 -2.2L-1.6 -3.2M0 -3L1.15 -3.75M0 -3L-1.15 -3.75M0 -3.8L.6 -4.2M0 -3.8L-.6 -4.2',
    'M0 0V-3.9M0 -1.9L1.2 -2.6M0 -1.9L-1.2 -2.6'];
  var PLATE = ['M0 -.9L.42 -1.6L0 -2.3L-.42 -1.6Z', 'M0 -.7L.6 -1.35L0 -2L-.6 -1.35Z', 'M0 -3.2L.62 -4.1L0 -5L-.62 -4.1Z'];
  function hex(r) { var s = ''; for (var i = 0; i < 6; i++) s += (i ? 'L' : 'M') + f(r * Math.sin(i * Math.PI / 3)) + ' ' + f(-r * Math.cos(i * Math.PI / 3)); return s + 'Z'; }
  function defs(id) {
    var s = '<linearGradient id="' + id + 'ic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#a9d2f0"/></linearGradient>' +
      '<radialGradient id="' + id + 'sb" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#dfeaf5"/><stop offset="1" stop-color="#7f9fc0"/></radialGradient>' +
      '<linearGradient id="' + id + 'co" x2="0" y2="1"><stop offset="0" stop-color="#c09a78"/><stop offset="1" stop-color="#5a3b2a"/></linearGradient>';
    for (var k = 0; k < 3; k++) { s += '<g id="' + id + 'f' + k + '">'; for (var pass = 0; pass < 2; pass++) for (var i = 0; i < 6; i++)
      s += '<g transform="rotate(' + i * 60 + ')"><path d="' + ARM[k] + '" fill="none" stroke="' + (pass ? '#fff' : '#3f74a8') + '" stroke-width="' + (pass ? .36 : .72) + '" stroke-linecap="round"/>' + (pass ? '<path d="' + PLATE[k] + '" fill="url(#' + id + 'ic)" stroke="#fff" stroke-width=".14"/>' : '') + '</g>';
      s += '<path d="' + hex(.95) + '" fill="url(#' + id + 'ic)" stroke="#fff" stroke-width=".2"/><path d="' + hex(.45) + '" fill="#6fa5d2" fill-opacity=".7"/></g>'; }
    // Spruce sprigs, 10 long, pointing right: blue-green needles, frosted at the tips.
    [['a', 5, '#1f5a5e', '#3f8583'], ['b', 23, '#28666f', '#5b9a9a']].forEach(function (g) {
      var R = rng(g[1]), lo = '', hi = '', fr = '', i;
      for (i = 0; i < 26; i++) { var x = .3 + i * .37, sd = i % 2 ? 1 : -1, L = (2.9 - Math.abs(i - 10) * .055) * (.85 + R() * .3), a = sd * (38 + R() * 16) * Math.PI / 180, ex = x + Math.cos(a) * L, ey = Math.sin(a) * L;
        var seg = 'M' + f(x) + ' 0L' + f(ex) + ' ' + f(ey); if (i % 3) lo += seg; else hi += seg; fr += 'M' + f(x + Math.cos(a) * L * .55) + ' ' + f(ey * .55 - .1) + 'L' + f(ex) + ' ' + f(ey - .1); }
      s += '<g id="' + id + 's' + g[0] + '" fill="none" stroke-linecap="round"><path d="M0 0H10.4" stroke="#6b4a35" stroke-width=".5"/><path d="' + lo + '" stroke="' + g[2] + '" stroke-width=".52"/><path d="' + hi + '" stroke="' + g[3] + '" stroke-width=".52"/><path d="' + fr + 'M9.6 0H11.4" stroke="#eaf5fd" stroke-width=".34" stroke-opacity=".92"/></g>'; });
    // A pine cone, 6 long, hanging down, with snow on its scales.
    var c = '<g id="' + id + 'cone"><ellipse cy="3" rx="2" ry="3.2" fill="#3f281c"/>', r, j, W = [1, 1.6, 1.95, 1.95, 1.7, 1.25, .7];
    for (r = 6; r >= 0; r--) { var m = r % 2 ? 3 : 4; for (j = 0; j < m; j++) { var cx = (j - (m - 1) / 2) * W[r] * 2 / m * 1.05, y = .3 + r * .86; c += '<path d="M' + f(cx - .62) + ' ' + f(y) + 'Q' + f(cx - .6) + ' ' + f(y + 1.15) + ' ' + f(cx) + ' ' + f(y + 1.3) + 'Q' + f(cx + .6) + ' ' + f(y + 1.15) + ' ' + f(cx + .62) + ' ' + f(y) + 'Z" fill="url(#' + id + 'co)" stroke="#33200f" stroke-width=".13"/><path d="M' + f(cx - .4) + ' ' + f(y + .85) + 'Q' + f(cx) + ' ' + f(y + 1.3) + ' ' + f(cx + .4) + ' ' + f(y + .85) + '" stroke="#eef6fc" stroke-width=".22" fill="none"/>'; } }
    return s + c + '<path d="M-1.3 .7Q-1.1 -.6 0 -.6T1.3 .7Q.6 1.1 0 .8T-1.3 .7Z" fill="#f4faff"/></g>';
  }
  function use(id, n, x, y, rot, sc) { return '<use href="#' + id + n + '" transform="translate(' + f(x) + ' ' + f(y) + ')rotate(' + f(rot) + ')scale(' + f(sc) + ')"/>'; }
  function berries(id, x, y, r) { return [[0, 0], [1.6, .3], [.7, 1.5]].map(function (p) { return '<circle cx="' + f(x + p[0] * r) + '" cy="' + f(y + p[1] * r) + '" r="' + f(r) + '" fill="url(#' + id + 'sb)" stroke="#5c7fa3" stroke-width="' + f(r * .12) + '"/>'; }).join(''); }
  // Fern frost: one feathery frond from x,y at angle a (degrees), curling as it goes. Barbs sweep forward and carry their
  // own finer barbs on the outside. Returns { stem, barbs } path data.
  function frond(x, y, a, len, curl) {
    var stem = 'M' + f(x) + ' ' + f(y), barbs = '', n = Math.max(6, Math.round(len / 2.1)), st = len / n, i;
    for (i = 1; i <= n; i++) {
      a += curl / n; var t = a * Math.PI / 180; x += Math.cos(t) * st; y += Math.sin(t) * st; stem += 'L' + f(x) + ' ' + f(y);
      var k = i / n, l = len * .27 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + k * .84)), .8) * (i % 2 ? 1 : .72); if (l < .5) continue;
      [-1, 1].forEach(function (s) {
        var u = (a + s * 58) * Math.PI / 180, v = (a + s * 24) * Math.PI / 180, mx = x + Math.cos(u) * l * .55, my = y + Math.sin(u) * l * .55, ex = mx + Math.cos(v) * l * .55, ey = my + Math.sin(v) * l * .55;
        barbs += 'M' + f(x) + ' ' + f(y) + 'Q' + f(mx) + ' ' + f(my) + ' ' + f(ex) + ' ' + f(ey);
        if (l > 5) { var h = (a + s * 82) * Math.PI / 180; barbs += 'M' + f(mx * .7 + x * .3) + ' ' + f(my * .7 + y * .3) + 'l' + f(Math.cos(h) * l * .24) + ' ' + f(Math.sin(h) * l * .24); }
      });
    }
    return { stem: stem, barbs: barbs };
  }
  // A tapered limb through points [x, y, half width].
  function limb(p) {
    var a = [], b = [], i, n = p.length;
    for (i = 0; i < n; i++) { var q = p[Math.max(0, i - 1)], r = p[Math.min(n - 1, i + 1)], d = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, nx = -(r[1] - q[1]) / d * p[i][2], ny = (r[0] - q[0]) / d * p[i][2]; a.push([p[i][0] + nx, p[i][1] + ny]); b.unshift([p[i][0] - nx, p[i][1] - ny]); }
    function run(l) { var s = '', i; for (i = 1; i < l.length - 1; i++) s += 'Q' + f(l[i][0]) + ' ' + f(l[i][1]) + ' ' + f(i === l.length - 2 ? l[i + 1][0] : (l[i][0] + l[i + 1][0]) / 2) + ' ' + f(i === l.length - 2 ? l[i + 1][1] : (l[i][1] + l[i + 1][1]) / 2); return s || 'L' + f(l[1][0]) + ' ' + f(l[1][1]); }
    return 'M' + f(a[0][0]) + ' ' + f(a[0][1]) + run(a) + 'L' + f(b[0][0]) + ' ' + f(b[0][1]) + run(b) + 'Z';
  }
  function skate(x, y, rot) { return '<g transform="translate(' + x + ' ' + y + ')rotate(' + rot + ')"><path d="M-1.35 -1.9H.35Q.5 -1.1 1.5 -.95Q2.15 -.8 2.1 -.35H-1.4Z" fill="#3a2a2c"/><path d="M-1.5 .02H2.2Q2.9 0 2.75 -.6" fill="none" stroke="#e8f3ff" stroke-width=".34" stroke-linecap="round"/><path d="M-.9 -.35V0M1.3 -.35V0" stroke="#b9cfe6" stroke-width=".3"/></g>'; }
  function skaterDefs(id) {
    function g(n, a, b) { return '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
    return g('kr', '#f6c667', '#b26d1c') + g('kb', '#7d93bd', '#26345c') + g('ks', '#dd6377', '#8c2340') + g('kt', '#f7ead9', '#b79c8e') + g('kf', '#ffffff', '#bfd3ea');
  }
  function skater(id, who) {
    var u = function (n) { return 'url(#' + id + n + ')'; }, p = function (d, c, x) { return '<path d="' + d + '" fill="' + c + '"' + (x || '') + '/>'; };
    if (who === 'a') return '<g>' +   // she glides on one foot, the other stretched out behind, arms wide
      p(limb([[-1, -11, 1.35], [-6.4, -11.9, 1.05], [-11, -13.6, .62], [-13, -14.4, .6]]), u('kt')) + skate(-13.1, -13.6, 112) +
      p(limb([[3.2, -17, .75], [-.6, -18.4, .62], [-4.2, -20.2, .45]]), '#bd7a26') + '<circle cx="-4.8" cy="-20.5" r=".62" fill="' + u('kf') + '"/>' +
      p(limb([[.3, -11, 1.45], [1.1, -6.6, 1.05], [.1, -1.6, .66]]), u('kt')) + skate(.1, 0, 0) +
      p('M1.9 -13.6C.2 -13.9 -1.6 -13.2 -3.2 -12.6C-5.4 -11.6 -7 -10.9 -8.2 -10.7C-6.7 -9.4 -5.2 -8.8 -3.4 -8.3C-1 -7.6 1.4 -7.5 3.2 -8.2C3.6 -10 3.4 -12 3.1 -13.2Z', u('kr')) +
      '<path d="M-8.2 -10.7C-6.7 -9.4 -5.2 -8.8 -3.4 -8.3C-1 -7.6 1.4 -7.5 3.2 -8.2" fill="none" stroke="' + u('kf') + '" stroke-width=".95" stroke-linecap="round"/><path d="M-3.4 -12C-3.8 -10.8 -4 -10 -4.2 -9M-.6 -13C-.7 -11.4 -.7 -10 -.6 -8.4" stroke="#7a4510" stroke-opacity=".55" stroke-width=".28" fill="none"/>' +
      p('M.8 -12.8C.6 -15 1.6 -17.4 3.4 -18.6C5 -18.4 5.6 -17.2 5.2 -15.8C4.8 -14.4 4 -13.2 3.3 -12.6Q2 -12.2 .8 -12.8Z', u('kr')) +
      p(limb([[4.2, -17.3, .78], [7.6, -17.6, .62], [11, -19.4, .45]]), u('kr')) + '<circle cx="11.6" cy="-19.7" r=".62" fill="' + u('kf') + '"/>' +
      '<path d="M2.9 -18.5Q4.2 -17.7 5.4 -18.2" stroke="' + u('kf') + '" stroke-width="1.05" fill="none" stroke-linecap="round"/>' +
      p('M3 -20.3C1.7 -20.2 1.1 -19.3 .2 -19.4C1 -18.5 2.4 -18.4 3.4 -18.9Z', '#5b3420') + '<ellipse cx="4.9" cy="-20.6" rx="1.45" ry="1.72" fill="#e9bfa2"/><path d="M6.2 -20.7L6.75 -20.2L6.2 -19.9Z" fill="#e9bfa2"/>' + p('M3.2 -20.6C3.1 -23 6.1 -23.4 6.5 -21.5Q4.9 -22 3.2 -20.6Z', u('kr')) + '<path d="M3.2 -20.5Q4.8 -21.9 6.6 -21.4" stroke="' + u('kf') + '" stroke-width=".75" fill="none" stroke-linecap="round"/><circle cx="4" cy="-23" r=".85" fill="' + u('kf') + '"/></g>';
    return '<g>' +   // he leans into the glide, hands clasped behind his back, scarf flying
      p(limb([[-1.6, -11, 1.5], [-5.2, -7.4, 1.15], [-10.4, -5.4, .7]]), '#1c2646') + skate(-10.6, -4.6, 48) +
      p('M3.2 -18.6C.6 -20 -2 -19.4 -4.4 -20.6C-5.6 -21.2 -6.8 -20.6 -7.8 -21.2C-6.6 -19.4 -5.4 -19.6 -4.2 -18.8C-2 -17.4 .6 -17.6 2.8 -17.2Z', u('ks')) +
      p(limb([[-.8, -11, 1.6], [2.4, -6.6, 1.2], [.6, -1.6, .72]]), '#27345a') + skate(.6, 0, 0) +
      p('M4.9 -18C3.4 -19.2 1.8 -18.6 .6 -17C-1.2 -14.8 -2.6 -12.2 -4.4 -9.6C-2.8 -8.4 -.4 -8 1.8 -8.6C2.6 -11 4.2 -13 5.2 -15.2C5.7 -16.4 5.7 -17.4 4.9 -18Z', u('kb')) + '<path d="M1.8 -8.6C2.6 -11 4.2 -13 5.2 -15.2" stroke="#131c38" stroke-opacity=".6" stroke-width=".3" fill="none"/>' +
      p(limb([[2.6, -17, 1], [-1.6, -16, .85], [-3, -12.4, .6]]), '#8ea2cb') + '<circle cx="-3" cy="-12" r=".7" fill="' + u('ks') + '"/>' +
      '<path d="M3 -18.7Q4.6 -17.9 5.9 -18.7" stroke="' + u('ks') + '" stroke-width="1.25" fill="none" stroke-linecap="round"/><ellipse cx="6.1" cy="-20.7" rx="1.5" ry="1.75" fill="#e4b798"/><path d="M7.5 -20.9L8.1 -20.3L7.5 -20Z" fill="#e4b798"/>' + p('M4.4 -20.3C3.9 -23.3 7.3 -24 7.9 -21.7Q6 -21.9 4.4 -20.3Z', u('kb')) + '<path d="M4.4 -20.6Q6 -22 8 -21.5" stroke="' + u('ks') + '" stroke-width=".7" fill="none" stroke-linecap="round"/></g>';
  }
  return { f: f, rng: rng, defs: defs, use: use, berries: berries, frond: frond, skaterDefs: skaterDefs, skater: skater };
})();
