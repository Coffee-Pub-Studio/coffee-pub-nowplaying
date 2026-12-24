// Shared Holiday Plaid drawing kit for the clocks, frame and panel: woven tartan, wool felt, stitching, and twelve little
// felt ornaments. The cloth is woven thread by thread on a small canvas, once per page, and used as a repeating picture;
// everything else is SVG markup. `p` is an id prefix, so every drawing on the page can carry its own cloth (P.defs(p)).
window.NPTartan = (function () {
  'use strict';
  function f(n) { return Math.round(n * 100) / 100; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  var RED = '#b3202a', GREEN = '#1c5a3c', NAVY = '#1b2b4d', GOLD = '#e9b949', CREAM = '#f6ecd8', INK = '#173d2a';

  // ---- cloth ----
  // A sett is [colour, threads] from one pivot to the other; it is woven there and back, the same both ways.
  var SETT = {
    red: [['#b8232c', 17], ['#152440', 3], ['#b8232c', 3], ['#1a5538', 9], ['#e8c25a', 1], ['#1a5538', 4], ['#152440', 4], ['#f3ead8', 1]]
  }, CLOTH = {};
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function weave(k) {
    if (CLOTH[k]) return CLOTH[k];
    var T = [], T3 = 4, i, j, x, y;
    SETT[k].forEach(function (s) { for (i = 0; i < s[1]; i++) T.push(hex(s[0])); });
    T = T.concat(T.slice(1, -1).reverse());
    while (T.length % 4) T.splice(1, 0, T[1]);   // a 2/2 twill repeats every four threads
    var n = T.length, S = n * T3, cv = document.createElement('canvas'), R = rng(91); cv.width = cv.height = S;
    var g = cv.getContext('2d'), im = g.createImageData(S, S), d = im.data, WARP = [.8, 1.08, 1.12, .9], nap = [];
    for (i = 0; i < n * 2; i++) nap.push(.94 + R() * .12);
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
      var up = ((i + j) & 3) < 2, c = up ? T[i] : T[j], m = up ? nap[i] : nap[n + j] * .94;
      for (y = 0; y < T3; y++) for (x = 0; x < T3; x++) {
        var q = ((j * T3 + y) * S + i * T3 + x) * 4, v = m * WARP[up ? x : y] * (.95 + R() * .1);
        d[q] = c[0] * v; d[q + 1] = c[1] * v; d[q + 2] = c[2] * v; d[q + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    return (CLOTH[k] = cv.toDataURL('image/jpeg', .86));
  }
  // Boiled wool: short curled fibres, lighter and darker than the cloth. The tile wraps.
  function wool(c) {
    if (CLOTH[c]) return CLOTH[c];
    var S = 256, cv = document.createElement('canvas'), R = rng(417), i, ox, oy; cv.width = cv.height = S;
    var g = cv.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, S, S); g.lineCap = 'round';
    for (i = 0; i < 3400; i++) {
      var x = R() * S, y = R() * S, a = R() * 6.28, l = 4 + R() * 11, b = (R() - .5) * 9, t = i % 2 ? '255,250,238' : '20,12,4';
      g.strokeStyle = 'rgba(' + t + ',' + (i % 2 ? .05 + R() * .1 : .02 + R() * .045) + ')'; g.lineWidth = .7 + R() * .9;
      for (ox = -S; ox <= S; ox += S) for (oy = -S; oy <= S; oy += S) {
        if (x + ox < -16 || x + ox > S + 16 || y + oy < -16 || y + oy > S + 16) continue;
        g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l * .5 - Math.sin(a) * b, y + oy + Math.sin(a) * l * .5 + Math.cos(a) * b, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke();
      }
    }
    return (CLOTH[c] = cv.toDataURL('image/jpeg', .82));
  }
  function pat(id, src, w, turn) { return '<pattern id="' + id + '" width="' + w + '" height="' + w + '" patternUnits="userSpaceOnUse"' + (turn ? ' patternTransform="rotate(' + turn + ')"' : '') + '><image href="' + src + '" width="' + (w + .04) + '" height="' + (w + .04) + '" preserveAspectRatio="none"/></pattern>'; }
  // Fills url(#<p>red): tartan with a repeat `w` wide; url(#<p>bias): the same cut on the diagonal, small.
  function defs(p, w) { return pat(p + 'red', weave('red'), w) + pat(p + 'bias', weave('red'), w * .5, 45); }
  function felt(id, c, w) { return pat(id, wool(c), w); }

  // ---- stitches ----
  // Running stitch along a path; whip = short stitches across it (over a cut edge).
  function run(d, c, w, on, off, x) { return '<path d="' + d + '" fill="none" stroke="#1a0d04" stroke-opacity=".35" stroke-width="' + w + '" stroke-dasharray="' + on + ' ' + off + '" stroke-linecap="round" transform="translate(0 ' + f(w * .45) + ')"/><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-dasharray="' + on + ' ' + off + '" stroke-linecap="round"' + (x || '') + '/>'; }
  // Worked out stitch by stitch, so none is bent round a sharp corner.
  var SEW = {}, ruler = null;
  function whip(d, c, len, w, gap) {
    var key = [d, len, w + gap].join('|'), s = SEW[key], n, i, L;
    if (s == null) {
      s = ''; ruler = ruler || document.createElementNS('http://www.w3.org/2000/svg', 'path'); ruler.setAttribute('d', d);
      L = ruler.getTotalLength(); n = Math.round(L / (w + gap));
      for (i = 0; i < n; i++) {
        var at = (i + .5) * L / n, a = ruler.getPointAtLength(Math.max(0, at - .2)), b = ruler.getPointAtLength(Math.min(L, at + .2)), x = b.x - a.x, y = b.y - a.y, h = Math.hypot(x, y);
        if (h < .34 || h > .45) continue;   // on a corner, or between two outlines
        var m = ruler.getPointAtLength(at), u = -y / h * len / 2, v = x / h * len / 2;
        s += 'M' + f(m.x - u) + ' ' + f(m.y - v) + 'L' + f(m.x + u) + ' ' + f(m.y + v);
      }
      SEW[key] = s;
    }
    return '<path d="' + s + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }

  // ---- the twelve ornaments: cut felt, about 8 x 8 round 0,0 ----
  // piece = one cut shape: its shadowed edge, the felt, and blanket stitch round it.
  function piece(d, c, th, deep) {
    return '<path d="' + d + '" fill="' + (deep || '#000') + '" fill-opacity="' + (deep ? 1 : .45) + '" transform="translate(.12 .3)"/><path d="' + d + '" fill="' + c + '" stroke="#1a0d04" stroke-opacity=".28" stroke-width=".14"/>' + (th ? whip(d, th, .85, .2, .62) : '');
  }
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + f(y + .12) + '" r="' + r + '" fill="#1a0d04" fill-opacity=".4"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/><circle cx="' + f(x - r * .3) + '" cy="' + f(y - r * .35) + '" r="' + f(r * .3) + '" fill="#fff" fill-opacity=".55"/>'; }
  function ln(d, c, w, dash) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function starD(R, r, n) { var s = '', i, a, q; for (i = 0; i < n * 2; i++) { a = i * Math.PI / n; q = i % 2 ? r : R; s += (i ? 'L' : 'M') + f(q * Math.sin(a)) + ' ' + f(-q * Math.cos(a)); } return s + 'Z'; }
  var LEAF = 'M0 0C.7 -.5 1 -1.300 .8 -1.700C1.500 -1.600 1.900 -2 1.900 -2.600C2.400 -2.300 3 -2.600 3.200 -3.100C3.700 -2.900 4.300 -3.100 4.900 -3.900C5.100 -2.900 4.800 -2.200 4.300 -1.900C4.500 -1.300 4.200 -.8 3.700 -.7C3.700 0 3.200 .4 2.600 .3C2.200 .9 1.200 .9 0 0Z';
  function orn(p, h) {
    var T = 'url(#' + p + 'red)', B = 'url(#' + p + 'bias)', s, i, d;
    switch (h) {
      case 0: return piece(starD(4.7, 2.15, 5), GOLD, '#b3202a', '#8f6512') + '<g transform="scale(.5)">' + piece(starD(4.2, 1.9, 5), CREAM, null, '#a99878') + '</g>' + dot(0, 0, .55, RED);
      case 1: d = 'M-2.500 1.900V-1.700C-2.500 -5 2.300 -5 2.300 -1.700V-1.200C3 -2.300 4.600 -1.700 4.200 -.4C3.800 .9 3 1.500 2.300 1.900Z';
        return piece(d, RED, CREAM, '#5f0c12') + piece('M-3 1.700H2.800V4H-3Z', CREAM, null, '#a99878') + ln('M-2.200 2.200V3.500M-1.200 2.200V3.500M-.2 2.200V3.500M.8 2.200V3.500M1.800 2.200V3.500', '#cdbb98', .3) + '<g transform="translate(-.1 -1.200)scale(.32)">' + ln('M0 -4V4M-3.500 -2L3.500 2M-3.500 2L3.500 -2', CREAM, 1) + '</g>';
      case 2: return piece('M-.6 2.500H.6V4.500H-.6Z', '#6d4320', null, '#34200e') + piece('M0 -4.700L2 -1.900H1.200L3 .4H1.900L3.900 3H-3.900L-1.900 .4H-3L-1.200 -1.900H-2Z', GREEN, CREAM, '#0b2b1b') + dot(-.5, -1.700, .38, GOLD) + dot(.7, .1, .38, RED) + dot(-1.200, 1, .38, CREAM) + dot(1.500, 2, .38, GOLD) + dot(-.4, 2.100, .38, RED);
      case 3: return piece('M0 4.100C-2.400 2.300 -4.400 .5 -4.300 -1.700C-4.100 -4.300 -1 -4.500 0 -2.300C1 -4.500 4.100 -4.300 4.300 -1.700C4.400 .5 2.400 2.300 0 4.100Z', T, CREAM, '#5f0c12');
      case 4: return piece('M-4.700 3.500L-2.200 .5C-1.900 -1.200 -1.100 -2.300 .2 -2.600L1.500 -4.700L2.300 -2.600C3.300 -2.100 3.500 -1.200 3.300 -.3C3.200 1.900 1.600 3.300 -.6 3.200C-1.700 3.200 -2.500 2.700 -4.700 3.500Z', RED, CREAM, '#5f0c12') + piece('M-1.900 1.300C-1.500 -.5 .2 -.9 1.300 0C.9 1.700 -.6 2.300 -1.900 1.300Z', '#86141c', null) + '<path d="M2.200 -2.300C3 -2.200 3.500 -1.200 3.200 -.6C2.500 -.5 1.900 -1.200 2.200 -2.300Z" fill="#1d1411"/><path d="M3.200 -1.800L4.700 -1.200L3.200 -.7Z" fill="' + GOLD + '"/>' + dot(1.900, -1.900, .24, '#1d1411');
      case 5: return piece('M-2.100 -2.800H1.900V1.200C2.400 1.700 4.300 1.700 4.200 3.100C4 4.600 1.500 4.700 -.2 4.400C-1.800 4.100 -2.100 3 -2.100 1.800Z', T, null, '#5f0c12') + '<path d="M1.900 1.200C2.400 1.700 4.300 1.700 4.200 3.100C4.100 4 3.200 4.400 2.200 4.500C1.600 3.500 1.500 2.300 1.900 1.200Z" fill="' + GREEN + '"/>' + whip('M-2.100 -2.800V1.800C-2.100 3 -1.800 4.100 -.2 4.400C1.500 4.700 4 4.600 4.200 3.100C4.300 1.700 2.400 1.700 1.900 1.200V-2.800', CREAM, .85, .2, .62) + piece('M-2.700 -4.500H2.500V-2.400H-2.700Z', CREAM, null, '#a99878') + ln('M-2 -4V-3M-1 -4V-3M0 -4V-3M1 -4V-3M1.900 -4V-3', '#cdbb98', .3);
      case 6: s = ''; for (i = 0; i < 6; i++) s += '<g transform="rotate(' + i * 60 + ')">' + ln('M0 0V-3M0 -1.500L-.8 -2.300M0 -1.500L.8 -2.300', CREAM, .36) + '</g>';
        return piece('M0 -4.200A4.200 4.200 0 1 1 0 4.200A4.200 4.200 0 1 1 0 -4.200Z', NAVY, GOLD, '#0a1224') + s;
      case 7: return '<g transform="translate(-.1 1.200)">' + piece(LEAF, GREEN, null, '#0b2b1b') + '<g transform="scale(-1 1)">' + piece(LEAF, '#246b48', null, '#0b2b1b') + '</g><g transform="rotate(118)scale(.86)">' + piece(LEAF, '#1c5a3c', null, '#0b2b1b') + '</g>' + ln('M.6 -.4L3.900 -2.900M-.6 -.4L-3.900 -2.900M-.1 .8L-.2 2.800', '#bfe0b6', .2, '.5 .45') + dot(-.8, -.2, .85, RED) + dot(.8, -.3, .85, RED) + dot(0, .9, .85, '#cf2f38') + '</g>';
      case 8: return scottie(p);
      case 9: return piece('M-.9 -4.400H.9V-3H-.9Z', GOLD, null, '#8f6512') + piece('M0 -3.300A3.700 3.700 0 1 1 0 4.100A3.700 3.700 0 1 1 0 -3.300Z', RED, null, '#5f0c12') + '<path d="M-3.650 -.4Q0 .7 3.650 -.4V1.200Q0 2.400 -3.650 1.200Z" fill="' + CREAM + '"/>' + ln('M-3.300 .5L-2.200 1.300L-1.100 .7L0 1.550L1.100 .7L2.200 1.300L3.300 .5', GREEN, .34) + ln('M-2 -1.800Q0 -1.200 2 -1.800M-1.900 2.900Q0 3.500 1.900 2.900', GOLD, .28, '.5 .45');
      case 10: return piece('M0 -5C1.500 -3.500 1.300 -2 0 -1.800C-1.300 -2 -1.500 -3.500 0 -5Z', GOLD, null, '#8f6512') + '<path d="M0 -3.900C.6 -3.100 .5 -2.300 0 -2.200C-.5 -2.300 -.6 -3.100 0 -3.900Z" fill="#fff3c4"/>' + piece('M-1.300 -1.500H1.300V2.600H-1.300Z', CREAM, null, '#a99878') + ln('M-1.200 .1L1.200 -.9M-1.200 1.500L1.200 .5M-1.200 2.500L1.200 1.900', RED, .42) + piece('M-3.300 2.300H3.300C3.300 3.600 2.300 4.300 1.300 4.300H-1.300C-2.300 4.300 -3.300 3.600 -3.300 2.300Z', GREEN, GOLD, '#0b2b1b');
      default: s = 'M0 -4.300A4.300 4.300 0 1 1 0 4.300A4.300 4.300 0 1 1 0 -4.300ZM0 -2.100A2.100 2.100 0 1 0 0 2.100A2.100 2.100 0 1 0 0 -2.100Z';
        d = '<path d="' + s + '" fill="#0b2b1b" transform="translate(.12 .3)"/><path d="' + s + '" fill="' + GREEN + '"/>' + ln('M0 -3.200A3.200 3.200 0 1 1 -.01 -3.200', '#8dc08a', .26, '.6 .55');
        for (i = 1; i < 6; i++) d += dot(f(3.2 * Math.sin(i * 1.047 + 3.14)), f(-3.2 * Math.cos(i * 1.047 + 3.14)), .42, i % 2 ? RED : GOLD);
        return d + piece('M0 3.200C-1 1.800 -2.900 1.900 -2.700 3.200C-2.900 4.600 -1 4.500 0 3.200C1 4.500 2.900 4.600 2.700 3.200C2.900 1.900 1 1.800 0 3.200Z', B, null, '#5f0c12') + dot(0, 3.200, .55, RED);
    }
  }
  // A Scottish terrier in a tartan coat.
  function scottie(p) {
    var body = 'M-4.300 -2.900C-3.900 -2.700 -3.600 -1.900 -3.400 -1.100H.7C.8 -2.100 1 -2.900 1.300 -3.300L1.400 -4.800L2.200 -3.700L2.900 -4.700L3.200 -3.200C3.700 -2.900 4.300 -2.600 4.900 -2.400C5 -1.500 4.900 -.7 4.600 -.1L3.400 .1C3 .7 2.900 1.400 2.900 2V4.100H1.300V2.700H-1.700V4.100H-3.500V1.900C-4 1 -4.300 0 -4.100 -.8C-4.300 -1.500 -4.500 -2.200 -4.300 -2.900Z';
    return piece(body, '#2c2b30', null, '#0d0d10') + piece('M-3.100 -1.250H.9L1.200 1.700C.2 2.300 -2 2.300 -2.900 1.700Z', 'url(#' + p + 'red)', CREAM) + ln('M.95 -1.300L2.800 .4', GOLD, .5) + dot(2.900, .55, .32, GOLD) + '<circle cx="3" cy="-2.500" r=".28" fill="#fff"/><circle cx="3.050" cy="-2.500" r=".15" fill="#000"/><ellipse cx="4.850" cy="-2.200" rx=".36" ry=".3" fill="#000"/>' + ln('M3.500 -.2L3.300 .5M4 -.1L3.900 .5M4.400 -.2L4.400 .3M-3 3L-3 3.800M2.100 3V3.800', '#5c5a63', .2);
  }
  var TIE = { 4: -2.4, 7: .4, 8: -1.2 };   // where the thread is sewn on, when that is lower than the top
  // Ornament for dial position h (0 = 12), hung by a thread it swings from when its note plays (P.css).
  function hung(p, h, x, y, sc) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')scale(' + f(sc) + ')"><g class="hph" data-h="' + h + '"><path class="hpg" d="' + starD(7.6, 6, 12) + '" fill="#ffd873"/><g class="hps"><path d="M0 ' + (TIE[h] || -3.6) + 'V-3.600C-1.100 -5 -.7 -6.300 0 -6.300C.7 -6.300 1.100 -5 0 -3.600" fill="none" stroke="#8f1820" stroke-width=".3"/>' + orn(p, h) + '</g></g></g>';
  }
  var css = '.hps { transform-origin: 0 -6.3px; } .hpg { opacity: 0; }\n' +
    'html.clock-ev .hph.evp .hps { animation: hpswing 1.15s ease-out 1; } html.clock-ev .hph.evp .hpg { animation: hpglow 1.05s ease-out 1; }\n' +
    '@keyframes hpswing { 0% { transform: rotate(0); } 12% { transform: rotate(24deg) scale(1.16); } 34% { transform: rotate(-17deg) scale(1.1); } 56% { transform: rotate(10deg) scale(1.04); } 78% { transform: rotate(-5deg); } 100% { transform: rotate(0); } }\n' +
    '@keyframes hpglow { 0% { opacity: 0; } 14% { opacity: .6; } 100% { opacity: 0; } }\n';
  return { f: f, rng: rng, RED: RED, GREEN: GREEN, NAVY: NAVY, GOLD: GOLD, CREAM: CREAM, INK: INK, weave: weave, wool: wool, defs: defs, felt: felt, run: run, whip: whip, piece: piece, dot: dot, line: ln, orn: orn, tie: function (h) { return TIE[h] || -3.6; }, hung: hung, css: css };
})();
