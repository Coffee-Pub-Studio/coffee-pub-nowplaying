// Shared Christmas Wrap drawing kit for the clocks, frame and panel: satin ribbon and bows, baker's twine, kraft paper,
// wrapped boxes, and the twelve gifts of the carol. Everything is SVG markup; `p` is an id prefix, so every drawing on
// the page can carry its own gradients (P.defs(p) once per <svg>).
window.NPWrap = (function () {
  'use strict';
  function f(n) { return Math.round(n * 100) / 100; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function stops(a) { return a.map(function (s, i) { return '<stop offset="' + f(i / (a.length - 1)) + '" stop-color="' + s + '"/>'; }).join(''); }
  // Satin: light, body, shade, deep (for folds), edge line.
  var SATIN = {
    red: ['#f0555a', '#c9202c', '#970f1b', '#5f0710', '#ffd9c9'],
    gold: ['#fff0b8', '#e9b949', '#b97f1f', '#754a0c', '#fff6d6'],
    green: ['#5fae76', '#23794a', '#125232', '#08301c', '#d9f2d8'],
    white: ['#ffffff', '#f2ebde', '#cbbfa9', '#94866e', '#ffffff']
  };
  function defs(p) {
    var s = '', k;
    for (k in SATIN) { var c = SATIN[k];
      s += '<linearGradient id="' + p + 'l' + k + '" x1="0" y1="0" x2="1" y2=".35">' + stops([c[2], c[1], c[0], c[1], c[2]]) + '</linearGradient>' +
        '<linearGradient id="' + p + 'b' + k + '" x1="0" y1="0" x2="1" y2="0">' + stops([c[2], c[1], c[0], c[1], c[2]]) + '</linearGradient>' +
        '<linearGradient id="' + p + 't' + k + '" x1="0" y1="0" x2="0" y2="1">' + stops([c[3], c[2], c[1], c[0], c[1]]) + '</linearGradient>'; }
    return s;
  }

  // A satin bow about 20 wide with its knot at 0,0. tails = draw the two swallow-tailed ends.
  function bow(p, k, tails) {
    var c = SATIN[k], s = '', E = ' stroke="' + c[3] + '" stroke-width=".22" stroke-linejoin="round"';
    function side(m) {
      var t = '';
      if (tails) t += '<path d="M.2 .6C1.4 3.4 3.6 5.2 4 10.2L6.1 8.7L8.4 9.5C7.4 5 4.600 2.400 1.600 .1Z" fill="url(#' + p + 't' + k + ')"' + E + '/><path d="M1.3 1.400C3.300 3.600 4.900 5.700 5.600 8.600" fill="none" stroke="' + c[4] + '" stroke-opacity=".45" stroke-width=".22"/>';
      // the loop: its dark inside, then the front of the band folding over it
      t += '<path d="M0 -.2C2.600 -4.700 7.400 -7.100 10 -5.200C11.800 -3.600 11.300 1.800 9.200 3.300C6.600 4.800 2.700 2.300 0 .5Z" fill="url(#' + p + 'l' + k + ')"' + E + '/>' +
        '<path d="M3.300 -.7C5.200 -3.500 8.200 -4.700 9.500 -3.500C10.500 -2.400 10 .8 8.900 1.500C7.200 2.300 4.800 1 3.300 -.7Z" fill="' + c[3] + '"/>' +
        '<path d="M3.300 -.7C5.500 -1.900 8 -2.300 9.900 -1.600C10 -.2 9.500 1.100 8.900 1.500C7.200 2.300 4.800 1 3.300 -.7Z" fill="' + c[2] + '"/>' +
        '<path d="M1 -.7C3.200 -3.900 6 -5.500 8.400 -5.500M1.200 .5C3.600 2.100 6 3.200 8.200 3" fill="none" stroke="' + c[4] + '" stroke-opacity=".6" stroke-width=".24" stroke-linecap="round"/>' +
        '<path d="M1.200 -.2L3.700 -1.700M1.300 .2L3.900 .9" stroke="' + c[3] + '" stroke-opacity=".65" stroke-width=".22" stroke-linecap="round"/>';
      return '<g' + (m < 0 ? ' transform="scale(-1 1)"' : '') + '>' + t + '</g>';
    }
    s += side(-1) + side(1);
    return s + '<path d="M-1.700 -1.900Q0 -2.500 1.700 -1.900Q2.200 0 1.700 1.900Q0 2.500 -1.700 1.900Q-2.200 0 -1.700 -1.900Z" fill="url(#' + p + 'b' + k + ')"' + E + '/><path d="M-.7 -1.700Q-.3 0 -.7 1.700M.8 -1.600Q1.100 0 .8 1.600" fill="none" stroke="' + c[3] + '" stroke-opacity=".5" stroke-width=".18"/>';
  }

  // Points round a rounded rectangle (or a circle, when it is all corner), clockwise from the top middle.
  function ring(W, H, inset, r, n) {
    var w = W - 2 * inset, h = H - 2 * inset, a = w / 2 - r, b = h - 2 * r, q = Math.PI * r / 2, P = 4 * a + 2 * b + 4 * q, out = [], i;
    for (i = 0; i < n; i++) {
      var s = i / n * P, x, y, t, k, c, L = W - inset, R = H - inset, seg = [a, q, b, q, 2 * a, q, b, q, a];
      for (k = 0; k < 8 && s > seg[k]; k++) s -= seg[k];
      if (k % 2) { c = [[L - r, inset + r], [L - r, R - r], [inset + r, R - r], [inset + r, inset + r]][(k - 1) / 2]; t = (k - 1) * 45 + s / q * 90; x = c[0] + r * Math.sin(t * Math.PI / 180); y = c[1] - r * Math.cos(t * Math.PI / 180); }
      else { t = k * 45; x = [W / 2 + s, L, L - r - s, inset, inset + r + s][k / 2]; y = [inset, inset + r + s, R, R - r - s, inset][k / 2]; }
      out.push([x, y, t]);
    }
    return out;
  }
  // Red-and-cream baker's twine laid along those points, w thick: a cord of slanted, rounded strands.
  function twine(pts, w) {
    var s = '', i, d = 'M' + pts.map(function (q) { return f(q[0]) + ' ' + f(q[1]); }).join('L') + 'Z', h = w / 2;
    for (i = 0; i < pts.length; i += 2) s += '<use href="#cwStrand" transform="translate(' + f(pts[i][0]) + ' ' + f(pts[i][1]) + ')rotate(' + f(pts[i][2]) + ')"/>';
    function ln(c, k, o) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + f(k) + '" stroke-opacity="' + o + '"/>'; }
    var g = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    return '<defs><path id="cwStrand" d="M' + f(-g * 1.15) + ' ' + f(h) + 'C' + f(-g * .5) + ' ' + f(h * .4) + ' ' + f(g * .1) + ' ' + f(-h * .6) + ' ' + f(g * .2) + ' ' + f(-h) + 'H' + f(g * 1.15) + 'C' + f(g) + ' ' + f(-h * .4) + ' ' + f(g * .3) + ' ' + f(h * .6) + ' ' + f(-g * .15) + ' ' + f(h) + 'Z" fill="#c3202c"/></defs>' +
      ln('#4a2a12', w * 1.2, .55) + ln('#fbf3e2', w, 1) + s + ln('#fff', w * .22, .35);
  }

  // Kraft paper fibres and a few prints in white ink, for a w x h sheet. keep(x, y) = false leaves a spot plain.
  function kraft(seed, w, h, n, keep) {
    var R = rng(seed), a = '', b = '', i, x, y, l, t, s = '';
    for (i = 0; i < n; i++) { x = R() * w; y = R() * h; l = .5 + R() * 1.5; t = R() * 3.14; var d = 'M' + f(x) + ' ' + f(y) + 'q' + f(l * .5 * Math.cos(t) + .2) + ' ' + f(l * .5 * Math.sin(t)) + ' ' + f(l * Math.cos(t)) + ' ' + f(l * Math.sin(t)); if (i % 2) a += d; else b += d; }
    s = '<path d="' + a + '" fill="none" stroke="#7d5226" stroke-opacity=".3" stroke-width=".14"/><path d="' + b + '" fill="none" stroke="#fff0d2" stroke-opacity=".34" stroke-width=".14"/>';
    if (keep) for (y = 6, i = 0; y < h; y += 7) for (x = (i++ % 2) * 5.5 + 5; x < w; x += 11) if (keep(x, y)) s += '<use href="#cwInk' + ((Math.round(x) + i) % 2) + '" x="' + f(x) + '" y="' + f(y) + '"/>';
    var fl = ''; for (i = 0; i < 6; i++) fl += '<path transform="rotate(' + i * 60 + ')" d="M0 0V-1.500M0 -.8L-.45 -1.250M0 -.8L.45 -1.250"/>';
    return '<defs><g id="cwInk0" fill="none" stroke="#fffaf0" stroke-opacity=".5" stroke-width=".18" stroke-linecap="round">' + fl + '</g><circle id="cwInk1" r=".32" fill="#fffaf0" fill-opacity=".5"/></defs>' + s;
  }

  // ---- the boxes ----
  var PAPER = [
    ['#b3141f', '<circle cx=".8" cy=".8" r=".34" fill="#fff3e0"/><circle cx="2" cy="2" r=".34" fill="#fff3e0"/>', 'gold'],
    ['#1d6b43', '<path d="M0 0H.7V2.400H0ZM1.200 0H1.500V2.400H1.200Z" fill="#fff" fill-opacity=".28"/>', 'red'],
    ['#fbf3e4', '<path d="M-1 1.400L1.400 -1M-.4 3.200L3.200 -.4M1.400 3.400L3.400 1.400" stroke="#c9202c" stroke-width=".62"/>', 'green'],
    ['#8fc3d6', '<path d="M1.200 .5V1.900M.6 .85L1.800 1.550M1.800 .85L.6 1.550" stroke="#fff" stroke-width=".22" stroke-linecap="round"/>', 'white'],
    ['#e3b347', '<path d="M1.200 .5L1.400 1L1.900 1.200L1.400 1.400L1.200 1.900L1 1.400L.5 1.200L1 1Z" fill="#fff6d2"/>', 'red'],
    ['#20563c', '<path d="M0 0H.9V2.400H0ZM0 0H2.400V.9H0Z" fill="#c9202c" fill-opacity=".62"/><path d="M1.650 0V2.400M0 1.650H2.400" stroke="#f3d27a" stroke-width=".18"/>', 'gold']
  ], WHICH = [4, 1, 2, 0, 3, 5, 0, 4, 1, 3, 2, 5];
  function boxDefs() {
    return PAPER.map(function (q, i) { return '<pattern id="cwP' + i + '" width="2.400" height="2.400" patternUnits="userSpaceOnUse"><rect width="2.400" height="2.400" fill="' + q[0] + '"/>' + q[1] + '</pattern>'; }).join('') +
      '<linearGradient id="cwSh" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1c0503" stop-opacity=".32"/></linearGradient>' +
      '<linearGradient id="cwLip" x2="0" y2="1"><stop offset="0" stop-color="#1c0503" stop-opacity=".45"/><stop offset="1" stop-color="#1c0503" stop-opacity="0"/></linearGradient>';
  }
  // Present for dial position h (0 = 12): the gift inside is hidden until its group gets .evp (P.css).
  function box(p, h, x, y, sc) {
    var w = WHICH[h], k = PAPER[w][2], E = '" stroke="#2a0a06" stroke-opacity=".5" stroke-width=".18"/>';
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')scale(' + f(sc) + ')"><g class="cwh" data-h="' + h + '"><ellipse cx=".5" cy="5.500" rx="5.400" ry=".8" fill="#2b1405" fill-opacity=".34"/>' +
      '<path d="M-4 .2H4V1.400H-4Z" fill="#2b0d08"/><g class="cwg">' + gift(h || 12) + '</g>' +
      '<rect x="-4.200" y=".2" width="8.400" height="5.200" rx=".25" fill="url(#cwP' + w + E + '<rect x="-.75" y=".2" width="1.500" height="5.200" fill="url(#' + p + 'b' + k + ')"/><rect x="-4.200" y=".2" width="8.400" height="5.200" rx=".25" fill="url(#cwSh)"/><rect x="-4.200" y=".2" width="8.400" height="1" fill="url(#cwLip)"/>' +
      '<g class="cwl"><rect x="-4.700" y="-1.700" width="9.400" height="2.200" rx=".3" fill="url(#cwP' + w + E + '<rect x="-.75" y="-1.700" width="1.500" height="2.200" fill="url(#' + p + 'b' + k + ')"/><rect x="-4.700" y="-1.700" width="9.400" height="2.200" rx=".3" fill="url(#cwSh)"/><path d="M-4.500 -1.500H4.500" stroke="#fff" stroke-opacity=".5" stroke-width=".16"/>' +
      '<g transform="translate(0 -2.500)scale(.36)">' + bow(p, k, false) + '</g></g></g></g>';
  }

  // ---- the twelve gifts, each about 8 x 8 round 0,0 ----
  function pa(d, c, st) { return '<path d="' + d + '" fill="' + c + '"' + (st || '') + '/>'; }
  function ci(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; }
  function li(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dove(m) { return '<g transform="' + (m < 0 ? 'scale(-1 1)' : '') + 'translate(.2 0)">' + pa('M.3 -1.200C1 -2.300 2.200 -1.900 2.300 -1C3.400 .2 3.600 1.600 5 2.300C3.700 2.700 1 3 .5 1.200C.2 .4 .7 -.3 .3 -1.200Z', '#fdfaf3', ' stroke="#a49a88" stroke-width=".16"') + pa('M1.900 .2C3 .3 3.600 1.200 4.300 2C3 2.200 1.800 1.600 1.900 .2Z', '#ddd5c6') + pa('M.45 -1.300L-.2 -.95L.5 -.8Z', '#e79a3c') + ci(1.050, -1.250, .17, '#2b1b14') + '</g>'; }
  var GIFT = [null,
    // 1 a partridge on a pear
    pa('M0 -.6C1.300 -.6 1.300 .6 2 1.600C3 3 2.200 4.600 0 4.600S-3 3 -2 1.600C-1.300 .6 -1.300 -.6 0 -.6Z', '#a9bf3f', ' stroke="#5c7020" stroke-width=".18"') + pa('M-1.300 1.700C-1.900 2.700 -1.700 3.700 -.8 4C-1.300 3.200 -1.300 2.500 -1.300 1.700Z', '#dbe48a') + pa('M.6 -.4C2 -1.500 3.500 -1 4 0C2.800 .6 1.500 .5 .6 -.4Z', '#2f7d45') +
      pa('M-3.300 -.9C-3.100 -2.700 -1.800 -3.300 -.9 -3.100C-.5 -4.400 1.300 -4.500 1.700 -3.300C1.800 -1.800 .8 -.4 -.9 -.3C-1.900 -.2 -2.700 -.4 -3.300 -.9Z', '#9a6234', ' stroke="#56310f" stroke-width=".16"') + pa('M-2.600 -1C-2.200 -2.300 -.9 -2.500 0 -1.900C-.4 -.9 -1.500 -.6 -2.600 -1Z', '#6d3f1b') + pa('M1.600 -3.700L2.700 -3.200L1.600 -2.900Z', '#d8432c') + pa('M.2 -2.500Q1.100 -1.900 1.600 -2.600Q1.200 -1.100 .3 -1.300Z', '#f1e2c4') + ci(1, -3.450, .2, '#1c0f06'),
    // 2 turtle doves
    dove(1) + dove(-1) + pa('M0 -2.500C-.5 -3.600 -2 -3.100 -1.300 -2C-1 -1.500 -.4 -1.200 0 -.7C.4 -1.200 1 -1.500 1.300 -2C2 -3.100 .5 -3.600 0 -2.500Z', '#d6293a', ' transform="translate(0 -.9)"'),
    // 3 a French hen, in a beret
    pa('M-3.900 -1.200C-3 -.6 -2 .2 -.7 -.2C-.4 -1.500 0 -3 1.500 -3.100C2.900 -3 3 -1.700 2.800 -.6C3.200 2 2 3.600 -.4 3.600C-3 3.600 -4 1.200 -3.900 -1.200Z', '#f7ecd8', ' stroke="#8c6a42" stroke-width=".18"') + pa('M-2.500 .9C-1.500 .3 0 .5 .6 1.300C.2 2.500 -1.600 2.600 -2.500 .9Z', '#d9b98d') + pa('M2.800 -1.900L4 -1.500L2.800 -1.100Z', '#e59a2f') + pa('M2.300 -1C3 -.9 2.900 .1 2.400 .2C2 0 2 -.7 2.300 -1Z', '#cf2a2a') + ci(2, -1.900, .2, '#1c0f06') + pa('M.1 -2.600C-.4 -3.900 1.300 -4.500 2.500 -3.900C3.300 -3.500 3 -2.800 2.700 -2.600C1.800 -3 1 -3 .1 -2.600Z', '#243a78') + li('M1.500 -4.100L1.700 -4.600', '#243a78', .25) + li('M-.8 3.600V4.500M.6 3.600V4.500', '#e59a2f', .32),
    // 4 a calling bird
    pa('M-4.400 2.900C-3 1.600 -2.700 -.2 -1.200 -1.100C-.9 -2.600 .6 -3.200 1.600 -2.500C2.600 -1.900 2.300 -.7 2 .2C1.600 2.400 -.2 3.200 -1.700 2.600C-2.500 2.700 -3.500 2.800 -4.400 2.900Z', '#23242c', ' stroke="#0d0d12" stroke-width=".16"') + pa('M-2.200 1.400C-1.600 0 -.4 -.4 .6 .2C.2 1.600 -1 2 -2.200 1.400Z', '#454857') + pa('M2.100 -2L3.600 -2.500L2.400 -1.500ZM2.300 -1.400L3.400 -.8L2.200 -1Z', '#f2a72e') + ci(1.400, -1.750, .24, '#ffd966') + ci(1.400, -1.750, .12, '#111') + li('M-.6 2.700V4.200M.4 2.500V4.200', '#c98722', .28) + li('M3.300 -3.400V-5.200L4.700 -5.600V-3.900', '#8a1420', .24) + ci(3, -3.350, .38, '#8a1420') + ci(4.400, -3.850, .38, '#8a1420'),
    // 5 gold rings
    [[-2.300, -1], [0, -1], [2.300, -1], [-1.150, 1.300], [1.150, 1.300]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="1.450" fill="none" stroke="#7a4c08" stroke-width=".72"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="1.450" fill="none" stroke="#f1c04a" stroke-width=".5"/><path d="M' + f(q[0] - 1.250) + ' ' + f(q[1] - .75) + 'A1.450 1.450 0 0 1 ' + f(q[0] + .2) + ' ' + f(q[1] - 1.440) + '" fill="none" stroke="#fff8d8" stroke-width=".24" stroke-linecap="round"/>'; }).join('') + pa('M0 -4.900L.4 -3.900L1.400 -3.500L.4 -3.100L0 -2.100L-.4 -3.100L-1.400 -3.500L-.4 -3.900Z', '#fff3c0'),
    // 6 a goose a-laying
    '<ellipse cx="-1.500" cy="3.500" rx="1.100" ry="1.300" fill="#f0c04a" stroke="#8a5a0c" stroke-width=".16"/>' + pa('M-4.200 -.2C-2.800 -.9 -.6 -1 .6 .1C1.200 -.8 .7 -2 1 -3.200C1.300 -4.500 3 -4.500 3.200 -3.300C3.200 -2.400 2.500 -2.200 2.500 -1.200C2.700 1.400 1.600 3 -.6 3C-2.900 3 -3.800 1.400 -4.200 -.2Z', '#fbf8ef', ' stroke="#8f8772" stroke-width=".18"') + pa('M-2.800 .5C-1.700 -.2 0 .1 .6 1.100C-.2 2.300 -2 2 -2.800 .5Z', '#cfc8b4') + pa('M3.100 -3.700L4.500 -3L3 -2.700Z', '#ee8c27') + ci(2.300, -3.400, .2, '#1c0f06') + li('M.4 3V4.200M1.100 2.700V4.200', '#ee8c27', .3),
    // 7 a swan
    pa('M-4 .1C-3.200 -1.700 -1.500 -2.100 -.3 -1.300C.4 -.7 1 -.2 1.700 -.4C3 -.9 1 -2.300 1.500 -3.700C2 -4.900 3.700 -4.500 3.700 -3.300C3.700 -2.700 3.200 -2.600 3 -2.900C2.500 -3.400 2.300 -2.800 2.600 -2.100C3.200 -.8 3.900 .3 3.100 1.700C2.200 3 -1.200 3.100 -2.700 2.300C-3.700 1.800 -4 1 -4 .1Z', '#ffffff', ' stroke="#8b93a4" stroke-width=".18"') + li('M-3.100 .3C-2 -.6 -.6 -.3 .1 .6M-2.700 1.200C-1.700 .5 -.5 .8 .1 1.500', '#b8c0d0', .24) + pa('M3.500 -3.300L4.700 -2.500L3.300 -2.600Z', '#ee7a27') + ci(3, -3.700, .17, '#15171f') + li('M-4.200 3.300Q-3.200 2.700 -2.100 3.300T0 3.300T2.100 3.300T4.200 3.300', '#4d9dbd', .42),
    // 8 a maid's milk pail
    li('M-2.700 -1.800C-2.700 -5.300 2.700 -5.300 2.700 -1.800', '#6b7681', .34) + pa('M-3 -1.900H3L2.300 3.900H-2.300Z', '#c3ced6', ' stroke="#59646e" stroke-width=".18"') + pa('M-2.300 -1.900H-1L-1 3.900H-1.700Z', '#eef4f7') + pa('M1.600 -1.900H3L2.300 3.900H1.400Z', '#8b98a3') + li('M-2.800 .1H2.800M-2.500 2.600H2.500', '#5f6b76', .24) + '<ellipse cy="-1.900" rx="3" ry=".95" fill="#fffdf6" stroke="#59646e" stroke-width=".22"/><ellipse cx="-.5" cy="-2" rx="1.500" ry=".35" fill="#e9e0cd"/>',
    // 9 a dancing lady's slippers
    '<g transform="translate(-1.200 .3)rotate(-14)">' + slipper() + '</g><g transform="translate(1.500 .5)rotate(12)">' + slipper() + '</g>',
    // 10 a lord's crown
    pa('M-3.700 2.600L-4.200 -2.200L-1.900 -.1L0 -3.700L1.900 -.1L4.200 -2.200L3.700 2.600Z', '#f0c04a', ' stroke="#7a4c08" stroke-width=".2" stroke-linejoin="round"') + pa('M-3.100 1.300L-3.500 -1L-1.800 .6L0 -2.400L0 1.300Z', '#ffe596') + pa('M-3.700 1.500H3.700V3.400H-3.700Z', '#b3141f', ' stroke="#5f0710" stroke-width=".18"') + ci(-4.200, -2.500, .55, '#fff6d8') + ci(0, -4, .62, '#fff6d8') + ci(4.200, -2.500, .55, '#fff6d8') + ci(-2, 2.450, .5, '#f0c04a') + ci(0, 2.450, .5, '#8fd6e8') + ci(2, 2.450, .5, '#f0c04a'),
    // 11 a piper's pipes
    li('M-2.400 -.4L-3.600 -4.600M-1 -.8L-1.200 -5.200M.5 -.6L1.300 -4.800', '#4a2a16', .75) + li('M-3.300 -3.600L-3.200 -3.200M-1.150 -4.200V-3.700M1.150 -3.900L1.050 -3.400', '#f1dfb8', .8) + pa('M-3.500 .9C-3.600 -1.300 -1 -1.700 1 -1.100C3 -.6 3.700 .7 2.900 2C2 3.300 -3.200 3.700 -3.500 .9Z', '#1f6e44', ' stroke="#0c3a22" stroke-width=".18"') + li('M-2.200 -.8L-1.500 2.900M-.2 -1.200L.6 2.900M-3.300 1.300L2.900 .6', '#d6293a', .34) + li('M2.300 1.700L4 4.300', '#4a2a16', .7) + li('M2.500 -.4L4 -1.800', '#f1dfb8', .4),
    // 12 a drummer's drum
    li('M-4.300 -3.900L.5 -1.900M4.300 -4.100L-.3 -1.900', '#c98b45', .5) + ci(.6, -1.900, .5, '#f1dfb8') + ci(-.4, -1.900, .5, '#f1dfb8') + pa('M-3.500 -1.300V2.700C-3.500 4.200 3.500 4.200 3.500 2.700V-1.300Z', '#b3141f', ' stroke="#4e060d" stroke-width=".18"') + li('M-3.400 -.2L-2 3.300L-.6 .2L.8 3.500L2.200 .1L3.400 2.700', '#fff3dc', .26) + pa('M-3.600 -1.300V-.4C-3.600 .9 3.600 .9 3.600 -.4V-1.300ZM-3.600 2.300V3.100C-3.600 4.600 3.600 4.600 3.600 3.100V2.300C3.600 3.700 -3.600 3.700 -3.600 2.300Z', '#e9b949', ' stroke="#7a4c08" stroke-width=".14"') + '<ellipse cy="-1.300" rx="3.600" ry="1.150" fill="#fdf5e4" stroke="#7a4c08" stroke-width=".18"/>'
  ];
  function slipper() { return pa('M-.7 -2.600C-.9 -.8 -1.200 1.600 0 3.700C1.200 1.600 .9 -.8 .7 -2.600Q0 -2 -.7 -2.600Z', '#f2a5b4', ' stroke="#a34b62" stroke-width=".18"') + pa('M-.5 -1.800C-.7 -.7 -.6 .2 0 .6C.6 .2 .7 -.7 .5 -1.800Q0 -1.400 -.5 -1.800Z', '#b65a72') + li('M-.6 -2.600C-1.700 -3.500 .9 -3.700 -.3 -4.700M.6 -2.600C1.600 -3.500 -.8 -3.700 .4 -4.700', '#f7c3cd', .26); }
  function gift(n) { return GIFT[n]; }

  // Lids and gifts move by transition, so a present closes gently when the song is over.
  var css = '.cwg, .cwl { transform-origin: 0 0; } .cwg { opacity: 0; transform: translate(0px, 2.5px) scale(.3); transition: transform .45s ease-in, opacity .2s .3s; } .cwl { transition: transform .5s ease-in-out .15s; }\n' +
    'html.clock-ev .cwh.evp .cwg { opacity: 1; transform: translate(0px, -4.6px) scale(1.08); transition: transform .6s cubic-bezier(.3,1.9,.5,1) .08s, opacity .1s .08s; }\n' +
    'html.clock-ev .cwh.evp .cwl { transform: translate(6.2px, 2.7px) rotate(74deg); transition: transform .45s cubic-bezier(.3,1.4,.5,1); }\n' +
    'html.lite .cwg, html.lite .cwl { transition: none !important; }\n';
  return { f: f, rng: rng, SATIN: SATIN, defs: defs, bow: bow, ring: ring, twine: twine, kraft: kraft, boxDefs: boxDefs, box: box, gift: gift, css: css };
})();
