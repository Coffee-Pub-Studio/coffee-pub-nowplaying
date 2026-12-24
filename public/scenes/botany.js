// Shared botanical drawing kit (window.NPSpring): the Spring clock's flowers, leaves and vines, for the Spring
// background (scenes/spring.js), Flip and Digital clocks (faces/spring.js), frame (frames/spring.js) and panel (panels/spring.js). index.html loads it before them.
// Flowers are 5 units in radius around 0,0. Kinds: 0 cherry blossom, 1 daffodil, 2 blue, 3 white.
window.NPSpring = (function () {
  function f(n) { return Math.round(n * 100) / 100; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  var CHERRY = 'M0 -.5C-2.7 -1.6 -3 -4.1 -.95 -5.1L0 -4.35L.95 -5.1C3 -4.1 2.7 -1.6 0 -.5Z',
    DAFF = 'M0 -.5C-2 -1.8 -2 -3.7 0 -5.3C2 -3.7 2 -1.8 0 -.5Z', ROUND = 'M0 -.4C-2.9 -1.2 -3.2 -4.9 0 -5C3.2 -4.9 2.9 -1.2 0 -.4Z';
  var KIND = [
    { p: CHERRY, n: 5, g: ['#c9446f', '#ee94ae', '#fbd3dd'], edge: '#c8627f' },
    { p: DAFF, n: 6, g: ['#d98a12', '#f4bd34', '#fbdc74'], edge: '#bf7d14' },
    { p: ROUND, n: 5, g: ['#4a55a8', '#7f8fd8', '#b3c0f0'], edge: '#5561ad' },
    { p: ROUND, n: 5, g: ['#d98aa0', '#f8e4e4', '#ffffff'], edge: '#b08d92' }];
  var BUD = 'M0 .6C-2 -.6 -1.7 -3 0 -4C1.7 -3 2 -.6 0 .6Z', CUP = 'M-1.5 -.9Q0 1.9 1.5 -.9Q.6 -.2 0 -1.5Q-.6 -.2 -1.5 -.9Z';
  function heart(k) {
    var s = '', i, a;
    if (k === 1) { for (i = 0; i < 9; i++) { a = i * 0.698; s += '<circle cx="' + f(1.45 * Math.cos(a)) + '" cy="' + f(1.45 * Math.sin(a)) + '" r=".62" fill="#ee8f1f"/>'; } return s + '<circle r="1.6" fill="#e27a12"/><circle r=".95" fill="#a94f08"/>'; }
    if (k === 2) return '<circle r="1.35" fill="#fdfbf0"/><circle r=".9" fill="#eeb72f"/><circle r=".35" fill="#a86a10"/>';
    for (i = 0; i < 8; i++) { a = (i * 45 + 12) * Math.PI / 180; var r = i % 2 ? 1.95 : 1.55, x = f(r * Math.cos(a)), y = f(r * Math.sin(a));
      s += '<path d="M0 0L' + x + ' ' + y + '" stroke="' + (k ? '#c98a96' : '#a32f56') + '" stroke-width=".16"/><circle cx="' + x + '" cy="' + y + '" r=".28" fill="#f0b93a"/>'; }
    return s + '<circle r=".55" fill="' + (k ? '#a9bd63' : '#8f2a4c') + '"/>';
  }
  function flower(k, id) {
    var K = KIND[k], s = '', i;
    for (i = 0; i < K.n; i++) s += '<g transform="rotate(' + i * 360 / K.n + ')"><path d="' + K.p + '" fill="url(#' + id + 'g' + k + ')" stroke="' + K.edge + '" stroke-width=".18" stroke-linejoin="round"/><path d="M0 -1.6V-3.7" stroke="' + K.edge + '" stroke-opacity=".35" stroke-width=".16"/></g>';
    return s + heart(k);
  }
  // <defs> content; id prefixes every id. Then draw with use(id, 'f0'..'f3' | 'b0'..'b3' | 'la' | 'lb', x, y, rot, scale).
  // A leaf is 10 long, pointing right.
  function defs(id) {
    var s = '', k;
    for (k = 0; k < 4; k++) s += '<radialGradient id="' + id + 'g' + k + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="5.4"><stop offset="0" stop-color="' + KIND[k].g[0] + '"/><stop offset=".45" stop-color="' + KIND[k].g[1] + '"/><stop offset="1" stop-color="' + KIND[k].g[2] + '"/></radialGradient>';
    [['a', '#3f7343', '#82ad62'], ['b', '#54874c', '#a3c479']].forEach(function (l) {
      s += '<linearGradient id="' + id + 'l' + l[0] + 'g"><stop offset="0" stop-color="' + l[1] + '"/><stop offset="1" stop-color="' + l[2] + '"/></linearGradient>' +
        '<g id="' + id + 'l' + l[0] + '"><path d="M0 0C2.5 -3.75 7 -3 10 0C7 3 2.5 3.75 0 0Z" fill="url(#' + id + 'l' + l[0] + 'g)" stroke="#35613a" stroke-width=".35"/><path d="M.5 0H8.6M3 0L4.6 -1.5M3 0L4.6 1.5M5.2 0L6.7 -1.2M5.2 0L6.7 1.2" stroke="#dbe8b8" stroke-opacity=".55" stroke-width=".32" fill="none"/></g>'; });
    for (k = 0; k < 4; k++) s += '<g id="' + id + 'f' + k + '">' + flower(k, id) + '</g><g id="' + id + 'b' + k + '"><path d="' + BUD + '" fill="url(#' + id + 'g' + k + ')" stroke="' + KIND[k].edge + '" stroke-width=".25"/><path d="' + CUP + '" fill="#4c7d47"/></g>';
    return s;
  }
  function use(id, n, x, y, rot, sc) { return '<use href="#' + id + n + '" transform="translate(' + f(x) + ' ' + f(y) + ')rotate(' + f(rot) + ')scale(' + f(sc) + ')"/>'; }
  // A vine along pts [{x,y,a}] (a = direction of travel in degrees): stem, leaves both sides, buds. o = {id, seed, step, leaf, w, buds}
  function vine(pts, o) {
    var R = rng(o.seed || 11), d = '', s = '', b = '', n = 0;
    pts.forEach(function (p, i) {
      d += (i ? 'L' : 'M') + f(p.x) + ' ' + f(p.y);
      if (i % o.step) return; n++;
      var side = n % 2 ? 1 : -1;
      s += use(o.id, R() > 0.5 ? 'la' : 'lb', p.x, p.y, p.a + side * (36 + R() * 24), o.leaf * (0.8 + R() * 0.45) / 10);
      if (o.buds && n % o.buds === 0) { var t = (p.a - side * 62) * Math.PI / 180, L = o.leaf * (o.bud || 0.95), x = p.x + Math.cos(t) * L, y = p.y + Math.sin(t) * L;
        b += '<path d="M' + f(p.x) + ' ' + f(p.y) + 'L' + f(x) + ' ' + f(y) + '" stroke="#5b8d50" stroke-width="' + o.w * 0.6 + '"/>' + use(o.id, 'b' + (R() * 4 | 0), x, y, p.a - side * 62 + 90, o.leaf * (o.bud ? 0.1 : 0.13)); }
    });
    return '<path d="' + d + '" fill="none" stroke="#4c7d47" stroke-width="' + o.w + '" stroke-linecap="round"/>' + b + s;
  }
  // A flowering sprig as a CSS url(): grows out of the bottom right corner along both edges (flip: the top left).
  function sprig(flip) {
    function arm(seed, pts) { return vine(pts, { id: 'p', seed: seed, step: 5, leaf: 9, w: 1.1, buds: 4 }); }
    var a = [], b = [], i; for (i = 0; i <= 42; i++) { var t = i / 42; a.push({ x: 97 - t * 84, y: 91 + 3 * Math.sin(t * 9) - t * 1, a: 180 }); b.push({ x: 91 + 3 * Math.sin(t * 9 + 2), y: 97 - t * 66, a: 270 }); }
    var s = arm(31, a) + arm(52, b) + use('p', 'f0', 88, 88, 10, 2.1) + use('p', 'f1', 69, 91, 30, 1.35) + use('p', 'f3', 90, 67, 0, 1.4) + use('p', 'f2', 49, 92, 0, 1.15) + use('p', 'f2', 91, 49, 20, 1);
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' + defs('p') + '</defs><g' + (flip ? ' transform="rotate(180 50 50)"' : '') + '>' + s + '</g></svg>') + '")';
  }
  return { sprig: sprig, f: f, rng: rng, KIND: KIND, defs: defs, use: use, vine: vine };
})();
