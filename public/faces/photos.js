// Clock faces: Photos. The camera the photos were taken with, in glass and metal, so it sits over any picture without
// competing with it: 'photos' is a lens (hands; the photo shows softly through the glass, inside a nine-blade iris),
// 'photos-flip' a satin chrome rangefinder with flip cards in its window, 'photos-digital' a viewfinder with the time
// in the orange figures a camera stamps on a print. On a chime the shutter fires and every note lights its hour with a
// soft out-of-focus light.
// "NP Barlow" = Barlow Semi Condensed (SIL Open Font License 1.1), basic letters and digits only.
(function () {
  'use strict';
  var FONT = 'data:font/woff2;base64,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';
  var SANS = '"NP Barlow", "Barlow Semi Condensed", "DIN Alternate", "Arial Narrow", sans-serif';
  var HUE = ['#ffe0ad', '#ffc583', '#ffad72', '#ff9b83', '#ff92a6', '#eb9fcf', '#c0a8ee', '#9bbaf7', '#8dd3f0', '#95e2d2', '#bbe6a6', '#ebe493'];
  function f(n) { return Math.round(n * 100) / 100; }
  function rad(d) { return d * Math.PI / 180; }
  function at(r, deg) { return [50 + r * Math.sin(rad(deg)), 50 - r * Math.cos(rad(deg))]; }

  // The iris: n blades round (cx, cy), their inner corners on a circle of radius v. Each blade is a wedge reaching far past
  // the edge, so shrinking the whole set towards the centre while it turns closes the hole just as a real one closes (the
  // blades always tile). Only scale and rotate are animated: lengths in an SVG go wrong when the page is zoomed.
  function iris(cx, cy, v) {
    var n = 9, L = v * 100, s = '', k;
    function to(d) { return 'L' + f(L * Math.cos(rad(d))) + ' ' + f(L * Math.sin(rad(d))); }
    for (k = 0; k < n; k++) {
      var th = k * 360 / n, up = .5 + .5 * Math.cos(rad(th + 90 + 135)), w = 'M0 0' + to(70) + to(110) + 'Z';   // up: 1 = the blade faces the light, upper left
      s += '<g transform="rotate(' + f(th) + ')translate(' + v + ' 0)"><path d="' + w + '" fill="url(#phBl)"/><path d="' + w + '" fill="' + (up > .5 ? '#fff' : '#000') + '" fill-opacity="' + f(Math.abs(up - .5) * .3) + '"/>' +
        '<path d="M0 0' + to(109.3) + to(110) + 'Z" fill="#c9d3e2" fill-opacity="' + f(.22 + .5 * up) + '"/></g>';
    }
    return '<g transform="translate(' + cx + ' ' + cy + ')"><g id="phiris"><g class="phr">' + s + '</g></g></g>';
  }
  var BLADE = '<linearGradient id="phBl" gradientUnits="userSpaceOnUse" x1="-8" y1="6" x2="14" y2="14"><stop offset="0" stop-color="#3a3e47"/><stop offset=".5" stop-color="#22252b"/><stop offset="1" stop-color="#101216"/></linearGradient>';

  // A light far out of focus: a disc the shape of the iris, a little brighter at its rim.
  function disc(x, y, r, h, o) {
    var p = [], i; for (i = 0; i < 9; i++) p.push(f(x + r * Math.cos(i * 40 * Math.PI / 180)) + ' ' + f(y + r * Math.sin(i * 40 * Math.PI / 180)));
    return '<path d="M' + p.join('L') + 'Z" fill="url(#phG' + h + ')" stroke="' + HUE[h] + '" stroke-opacity=".75" stroke-width="' + f(r * .05) + '" stroke-linejoin="round" opacity="' + (o || 1) + '"/>';
  }
  function glows() {
    var s = '', h; for (h = 0; h < 12; h++) s += '<radialGradient id="phG' + h + '"><stop offset="0" stop-color="' + HUE[h] + '" stop-opacity=".42"/><stop offset=".8" stop-color="' + HUE[h] + '" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".72"/></radialGradient>'; return s;
  }
  // One hour: its number, and the lights that come up behind it on a chime. b = [[x, y, r, opacity]...]
  function hour(h, x, y, size, b) {
    var t = h === 0 ? 12 : h, a = ' x="' + f(x) + '" y="' + f(y + size * .355) + '" font-size="' + size + '" text-anchor="middle">' + t + '</text>';
    return '<g data-h="' + h + '" class="phh"><g class="phk">' + b.map(function (p) { return disc(p[0], p[1], p[2], h, p[3]); }).join('') + '</g><text class="phn"' + a + '<text class="phl" fill="' + HUE[h] + '"' + a + '</g>';
  }

  // ---- the lens ----
  function ring(id, r, text, size, from) {   // engraving round the ring, reading clockwise
    var a = at(r, from), b = at(r, from + 179.9);
    return '<path id="' + id + '" d="M' + f(a[0]) + ' ' + f(a[1]) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(b[0]) + ' ' + f(b[1]) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(a[0]) + ' ' + f(a[1]) + '" fill="none"/><text font-size="' + size + '" fill="#d5dae2" fill-opacity=".8" letter-spacing=".34"><textPath href="#' + id + '">' + text + '</textPath></text>';
  }
  function dial() {
    var s = '', i;
    for (i = 0; i < 5; i++) s += '<circle cx="50" cy="50" r="' + f(35.4 + i * .28) + '" stroke="#000" stroke-opacity=".5" stroke-width=".12" fill="none"/>';
    // the glass comes first: a blur behind it that took in the masked rings draws wrongly at small sizes
    return '<div class="phd"><i class="phg"></i><i class="pho"></i><i class="phm"></i><i class="phc"></i><i class="phi"></i>' +
      '<svg viewBox="0 0 100 100"><defs>' + BLADE + '<clipPath id="phCl"><circle cx="50" cy="50" r="34.6"/></clipPath>' +
      '<radialGradient id="phSh"><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>' +
      '<radialGradient id="phFl"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="#fff2dc" stop-opacity=".5"/><stop offset="1" stop-color="#ffe6c0" stop-opacity="0"/></radialGradient></defs>' +
      s + ring('phT1', 37, 'NOW PLAYING', 2.1, -11.6) + ring('phT2', 37, '50 mm', 2.1, 115) + ring('phT3', 37, '1 : 1.4', 2.1, 235) +
      '<g clip-path="url(#phCl)"><circle class="phf" cx="50" cy="50" r="34" fill="url(#phFl)"/>' + iris(50, 50, 31) + '<circle cx="50" cy="50" r="34.6" fill="url(#phSh)"/></g></svg>' +
      '<i class="pha"></i><i class="phw"></i></div>';
  }
  function hand(id, tip, w) {   // satin white paint on black metal
    var a = w / 2;
    return '<g id="' + id + '" class="hand"><path d="M49.35 57V44H50.65V57Z" fill="#e9ecf0" stroke="#0a0b0e" stroke-width=".9" stroke-linejoin="round" paint-order="stroke"/>' +
      '<rect x="' + f(50 - a) + '" y="' + tip + '" width="' + w + '" height="' + f(45 - tip) + '" rx="' + f(a * .55) + '" fill="#f6f7f9" stroke="#0a0b0e" stroke-width=".9" paint-order="stroke"/>' +
      '<rect x="50" y="' + f(tip + .25) + '" width="' + f(a - .15) + '" height="' + f(44.5 - tip) + '" rx=".3" fill="#c3c9d2"/></g>';
  }
  function analog() {
    var s, i, R = [[13, 6.4], [22, 4.2], [26, 5.4], [17, 3.4]], n = '';
    s = '<defs>' + glows() + '</defs>';
    for (i = 0; i < 60; i++) { if (i % 5 === 0) continue; var a = at(40.1, i * 6), b = at(41.1, i * 6); n += 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]); }
    s += '<path d="' + n + '" stroke="#e9edf3" stroke-opacity=".62" stroke-width=".26"/>';
    for (i = 0; i < 12; i++) {
      var p = at(43.6, i * 30), A = at(26.5, i * 30), B = at(R[i % 4][0], i * 30 + 21), C = at(R[(i + 2) % 4][0], i * 30 - 24);
      s += hour(i, p[0], p[1], i % 3 ? 4.9 : 5.7, [[A[0], A[1], 6.6], [B[0], B[1], R[i % 4][1] * .8, .55], [C[0], C[1], R[(i + 1) % 4][1] * .6, .4]]);
    }
    return s + '<g class="hlow">' + hand('hhour', 28, 3.2) + hand('hmin', 15.5, 2.3) + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M50 60V11.5" stroke="#ff8a2a" stroke-width=".6" stroke-linecap="round"/><path d="M50 9.6L51.15 12.6H48.85Z" fill="#ff8a2a"/><rect x="49.2" y="56" width="1.6" height="6" rx=".8" fill="#ff8a2a"/></g></g>' +
      '<circle cx="50" cy="50" r="2.7" fill="#17191d" stroke="#5b606a" stroke-width=".35"/><circle cx="50" cy="50" r="1" fill="#ff8a2a"/>';
  }

  // ---- the plates for the flip and digital clocks (188 x 108) ----
  var AT = [[94, 6], [138, 6], [181.6, 26], [181.6, 54], [181.6, 82], [138, 102], [94, 102], [50, 102], [6.4, 82], [6.4, 54], [6.4, 26], [50, 6]];
  function numbers() {
    var s = '', i; for (i = 0; i < 12; i++) { var x = AT[i][0], y = AT[i][1], ix = x + (94 - x) * .16, iy = y + (54 - y) * .3;
      s += hour(i, x, y, i % 3 ? 6.6 : 7.6, [[ix, iy, 10], [ix + (i % 2 ? 15 : -14), iy + (i % 4 < 2 ? 5 : -4), 5.4, .55], [ix + (i % 2 ? -13 : 16), iy + (i % 3 ? 3 : -6), 3.8, .4]]); }
    return s;
  }
  function rng(q) { return function () { q = q * 16807 % 2147483647; return q / 2147483647; }; }
  // Pebbled camera leather, a small tile that repeats.
  var HIDE = (function () {
    var R = rng(41), s = '', i, j, x, y, r, dx, dy; for (i = 0; i < 9; i++) for (j = 0; j < 9; j++) { x = (i + .5 + (j % 2) * .5) * 4 + (R() - .5) * 1.3; y = (j + .5) * 4 + (R() - .5) * 1.3; r = 1.45 + R() * .5;
      for (dx = -36; dx <= 36; dx += 36) for (dy = -36; dy <= 36; dy += 36) if (x + dx > -3 && x + dx < 39 && y + dy > -3 && y + dy < 39) s += '<ellipse cx="' + f(x + dx) + '" cy="' + f(y + dy) + '" rx="' + f(r * 1.12) + '" ry="' + f(r) + '" fill="url(#a)"/>'; }
    return "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36"><radialGradient id="a" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#4b4e55"/><stop offset=".55" stop-color="#26282d"/><stop offset="1" stop-color="#131417"/></radialGradient><rect width="36" height="36" fill="#0b0c0e"/>' + s + '</svg>').replace(/'/g, '%27') + "')";
  })();
  function svg(s) { return '<svg viewBox="0 0 188 108">' + s + '</svg>'; }
  function body() {
    return '<div class="phpl phfb"><i class="pb1"></i><i class="pb2"></i><i class="pb3"></i><i class="pb4"><b id="phiris"></b></i>' + svg('<defs>' + glows() + '</defs>' + numbers()) + '</div>';
  }
  function finder() {
    var rim = 'M11 0H177A11 11 0 0 1 188 11V97A11 11 0 0 1 177 108H11A11 11 0 0 1 0 97V11A11 11 0 0 1 11 0ZM19 12.4A6 6 0 0 0 13 18.4V89.6A6 6 0 0 0 19 95.6H169A6 6 0 0 0 175 89.6V18.4A6 6 0 0 0 169 12.4Z';
    function br(x, y, a, b) { return 'M' + (x + a) + ' ' + y + 'H' + x + 'V' + (y + b); }
    return '<div class="phpl phvf"><i class="pv2"></i>' + svg('<defs><linearGradient id="phRm" x2=".6" y2="1"><stop offset="0" stop-color="#5a5e67"/><stop offset=".28" stop-color="#26282d"/><stop offset=".65" stop-color="#15161a"/><stop offset="1" stop-color="#34373e"/></linearGradient>' + BLADE + glows() + '<clipPath id="phCw"><rect x="13" y="12.5" width="162" height="83" rx="6"/></clipPath></defs><g clip-path="url(#phCw)">' + iris(94, 54, 101) + '</g>' +
      '<path d="' + rim + '" fill-rule="evenodd" fill="url(#phRm)" stroke="#fff" stroke-opacity=".24" stroke-width=".5"/><rect x="13" y="12.4" width="162" height="83.2" rx="6" fill="none" stroke="#000" stroke-width=".9"/><rect x="12.4" y="11.8" width="163.2" height="84.4" rx="6.6" fill="none" stroke="#aab0ba" stroke-opacity=".6" stroke-width=".35"/>' +
      '<path class="pvl" d="' + br(20, 19, 13, 9) + br(168, 19, -13, 9) + br(20, 89, 13, -9) + br(168, 89, -13, -9) + '" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".9"/>' + numbers()) + '<i class="pv3"></i></div>';
  }

  // ---- digital: the orange date stamp ----
  var SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  var SHAPE = (function () {   // seven strokes in a 22 x 38 box, with slanted ends and a hairline between them
    var w = 4.3, g = .38, L = 1.5, R = 20.5, T = 1, B = 37, M = 19, h = w / 2, d = { };
    function H(y, k) { return k === 0 ? 'M' + (L + h * .5 + g) + ' ' + y + 'H' + (R - h * .5 - g) + 'L' + (R - w - g) + ' ' + (y + w) + 'H' + (L + w + g) + 'Z' : k === 1 ? 'M' + (L + w + g) + ' ' + (y - w) + 'H' + (R - w - g) + 'L' + (R - h * .5 - g) + ' ' + y + 'H' + (L + h * .5 + g) + 'Z' : 'M' + (L + h + g) + ' ' + y + 'L' + (L + w + g) + ' ' + (y - h) + 'H' + (R - w - g) + 'L' + (R - h - g) + ' ' + y + 'L' + (R - w - g) + ' ' + (y + h) + 'H' + (L + w + g) + 'Z'; }
    function V(x, q, up) { var o = q > 0 ? 1 : -1, a = up ? T : B, y1 = up ? 1 : -1;
      return 'M' + x + ' ' + (a + y1 * (h * .5 + g)) + 'L' + (x + o * w) + ' ' + (a + y1 * (w + g)) + 'V' + (M - y1 * (h + g)) + 'L' + (x + o * h) + ' ' + (M - y1 * g) + 'L' + x + ' ' + (M - y1 * (h * .5 + g)) + 'Z'; }
    d.a = H(T, 0); d.d = H(B, 1); d.g = H(M, 2); d.f = V(L, 1, true); d.b = V(R, -1, true); d.e = V(L, 1, false); d.c = V(R, -1, false); return d;
  })();
  function digit(n) { return '<path class="phs" d="' + SEG[n].split('').map(function (c) { return SHAPE[c]; }).join('') + '"/>'; }
  function face() {
    var t = '', i; for (i = -10; i <= 10; i++) t += 'M' + (68 + i * 5.6) + ' ' + (i % 5 ? 50.6 : 49.2) + 'V52.4';
    return '<div class="phdg"><svg aria-hidden="true" viewBox="-1 -2 138 60"><defs><linearGradient id="phO" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="38"><stop offset="0" stop-color="#ffb04a"/><stop offset=".5" stop-color="#ff8b28"/><stop offset="1" stop-color="#ff7a1c"/></linearGradient></defs><g class="phw2"><g class="phst">' +
      [0, 26.5, 64, 90.5].map(function (x, i) { return '<g transform="translate(' + (x + 3) + ' 0)skewX(-5)"><g data-d="' + i + '"></g></g>'; }).join('') +
      '<path class="phs phco" d="M54.2 10.6h4.2v4.2h-4.2zM53.2 23.4h4.2v4.2h-4.2z"/><text class="phap" data-ap="1" x="118" y="37"></text></g></g>' +
      // the light meter counts the seconds
      '<path d="' + t + '" stroke="#fff" stroke-opacity=".85" stroke-width=".5"/><g class="phsc"><text x="12" y="47.6">\u22122</text><text x="40" y="47.6">\u22121</text><text x="68" y="47.6">0</text><text x="96" y="47.6">+1</text><text x="124" y="47.6">+2</text></g><path class="phnd" d="M68 53.4L69.7 56.6H66.3Z" fill="#ff9a3c" transform="translate(-56 0)"/></svg><div class="phdt" data-date="1"></div></div>';
  }
  function tick(d) { var r = document.querySelector('#timeface .phnd'); if (r) r.setAttribute('transform', 'translate(' + f(-56 + 112 * d.getSeconds() / 59) + ' 0)'); }

  var CORE = '@font-face { font-family: "NP Barlow"; font-weight: 500 700; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    '.phd, .phpl { position: absolute; inset: 0; } .phd i, .phpl i { position: absolute; inset: 0; } .phd svg, .phpl svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n' +
    '.phd text, .phh text { font-family: ' + SANS + '; font-weight: 600; }\n.phn { fill: #eef1f5; } .phl, .phk { opacity: 0; }\n' +
    '#phiris.evp .phr { animation: phshut 1.25s cubic-bezier(.45,0,.3,1); }\n@keyframes phshut { 0%, 100% { transform: none; } 20%, 34% { transform: rotate(48deg) scale(.012); } }\n' +
    'html.clock-ev .phh.evp .phk { animation: phbok 2.8s ease-out; } html.clock-ev .phh.evp .phl { animation: phlit 2.8s ease-out; }\n' +
    '@keyframes phbok { 0% { opacity: 0; } 14% { opacity: .95; } 45% { opacity: .6; } 100% { opacity: 0; } }\n@keyframes phlit { 0% { opacity: 0; } 8%, 50% { opacity: 1; } 100% { opacity: 0; } }\n';
  var L = 'html.face-photos ', A = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  function cut(r) { var m = 'radial-gradient(closest-side, #0000 ' + r + '%, #000 ' + (r + .4) + '%)'; return '-webkit-mask: ' + m + '; mask: ' + m + ';'; }   // a ring: clear inside r
  var LENS = L + '#dial { inset: 2%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; } ' + L + '#analog { inset: 2%; width: 96%; height: 96%; }\n.phd i { border-radius: 50%; }\n' +
    // knurled focusing ring, then the satin black barrel the numbers are cut into, a chrome lip and the stepped baffle
    '.pho { background: conic-gradient(from -45deg, #fff5, #fff0 50deg, #0007 150deg, #0003 230deg, #fff3), repeating-conic-gradient(#5c6069 0 .7deg, #2a2d32 1deg 1.7deg, #08090b 2deg 3deg); ' + cut(69.2) + ' }\n' +
    '.phd .phm { inset: 2.6%; background: conic-gradient(from -45deg, #565a63, #2a2c31 32deg, #15161a 85deg, #212328 140deg, #3d4048 180deg, #212328 222deg, #131417 280deg, #2c2f35 328deg, #565a63); box-shadow: 0 0 calc(var(--art) * .006) #000, inset 0 0 0 calc(var(--art) * .0012) #ffffff2e; ' + cut(73) + ' }\n' +
    '.phd .phc { inset: 10.6%; background: conic-gradient(from -45deg, #fff, #8d939e 40deg, #3b3f47 100deg, #9aa0aa 170deg, #e8ebef 185deg, #585d67 235deg, #33363d 290deg, #a9afb9 330deg, #fff); ' + cut(87.8) + ' }\n' +
    '.phd .phi { inset: 11.2%; background: radial-gradient(closest-side, #050608 88%, #191b20 90%, #0c0d10 97%, #1f2227); ' + cut(89.2) + ' }\n' +
    // the glass: the photo, softened and a stop or two darker, so white hands and text read over snow as well as night
    '.phd .phg { inset: 15.2%; background: rgba(8,11,17,.36); -webkit-backdrop-filter: blur(' + A(.008) + ') brightness(.52) saturate(1.15); backdrop-filter: blur(' + A(.008) + ') brightness(.52) saturate(1.15); }\n' +
    '.phd .pha { inset: 15.4%; mix-blend-mode: screen; background: radial-gradient(52% 40% at 30% 17%, #b06bff47, #b06bff00 74%), radial-gradient(46% 36% at 74% 86%, #35d6a04d, #35d6a000 70%), radial-gradient(30% 22% at 82% 26%, #ffb0592e, #ffb05900 70%); }\n' +
    '.phd .phw { inset: 17%; background: radial-gradient(120% 90% at 26% -8%, #ffffff30 0 32%, #ffffff10 40%, #fff0 41%); -webkit-mask: linear-gradient(150deg, #000, #0000 46%); mask: linear-gradient(150deg, #000, #0000 46%); }\n' +
    '.phf { opacity: 0; } html.face-photos.ev-hour .phf { animation: phglow var(--ev-dur, 9s) ease-in-out both; } @keyframes phglow { 0%, 100% { opacity: 0; } 12% { opacity: .1; } 60%, 72% { opacity: .42; } }\n' +
    L + '#glass { display: none; } ' + L + '#aweather { max-width: 54%; top: 27%; } ' + L + '#aweather .wsub { font-size: .88em; } ' + L + '#digital { top: 62%; }\n' + L + '#aweather, ' + L + '#digital { color: #fff; font-family: ' + SANS + '; text-shadow: 0 .06em .35em rgba(0,0,0,.75); }\n' +
    'html.lite .phd .pha { mix-blend-mode: normal; opacity: .7; } html.lite .phd .phg { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(10,13,19,.8); }\n';
  var P = ['flip', 'digital'].map(function (k) { return 'html.face-photos-' + k; });
  function both(s) { return P.map(function (p) { return p + ' ' + s; }).join(', '); }
  var PLATE = both('#aweather') + ' { color: #fff; font-family: ' + SANS + '; font-weight: 600; bottom: 20%; font-size: calc(var(--art) * .032); max-width: 68%; text-shadow: 0 .06em .35em rgba(0,0,0,.8); }\n' +
    '.phpl i { border-radius: calc(var(--art) * .058); }\n';
  var F = 'html.face-photos-flip ';
  var FLIP = 'html.face-photos-flip.has-wx #timeface { bottom: 12%; } html.face-photos-flip.face-plate #aweather { bottom: 26.5%; }\n' +
    '.phfb .pb1 { background: repeating-linear-gradient(90deg, #ffffff12 0 1px, #0000 1px 2px, #0000000d 2px 3px, #0000 3px 5px), linear-gradient(174deg, #f7f8f9, #d3d6db 22%, #b4b8c0 48%, #ced1d7 72%, #9ea3ac); box-shadow: inset 0 0 0 ' + A(.0014) + ' #ffffffb3, inset 0 ' + A(-.005) + ' ' + A(.006) + ' #0005, 0 ' + A(.008) + ' ' + A(.02) + ' #0007; }\n' +
    '.phfb .phn { fill: #23262b; } .phfb .phl { fill: #d8540a; }\n' +
    '.phfb .pb2 { inset: 11.2% 6.6%; border-radius: ' + A(.034) + '; background: ' + HIDE + ' 0 0/' + A(.052) + ' auto; box-shadow: inset 0 ' + A(.003) + ' ' + A(.006) + ' #000, 0 0 0 ' + A(.0016) + ' #63676f, 0 ' + A(.002) + ' 0 ' + A(.0016) + ' #fffc; }\n' +
    '.phfb .pb3 { inset: 18.4% 10.4%; border-radius: ' + A(.022) + '; background: linear-gradient(150deg, #fdfdfe, #888e98 30%, #cfd3d9 55%, #6b7079 80%, #d9dce1); box-shadow: 0 ' + A(.003) + ' ' + A(.008) + ' #000a; }\n' +
    '.phfb .pb4 { inset: 20% 11.4%; border-radius: ' + A(.017) + '; background: linear-gradient(#0c0d10, #1b1d22); box-shadow: inset 0 ' + A(.006) + ' ' + A(.014) + ' #000; overflow: hidden; }\n' +
    '.phfb .pb4::after { content: ""; position: absolute; inset: 0; background: linear-gradient(118deg, #b06bff2b, #ffffff14 22%, #fff0 36%, #fff0 70%, #35d6a01f); }\n' +
    // the focal plane shutter: a slit of light crosses the window behind the cards
    '#phiris { position: absolute; } .phfb #phiris { top: 0; bottom: 0; left: -40%; width: 34%; background: linear-gradient(90deg, #fff0, #ffd9a0 35%, #fff6e6 50%, #ffd9a0 65%, #fff0); opacity: 0; } .phfb #phiris.evp { animation: phslit .9s cubic-bezier(.5,0,.4,1); } @keyframes phslit { 0% { opacity: 1; transform: none; } 100% { opacity: 1; transform: translateX(420%); } }\n' +
    F + '.fl { transform: scale(.775); }\n' +
    F + '.fc { font-family: ' + SANS + '; font-weight: 600; font-size: ' + A(.235) + '; color: #f7f6f2; font-variant-numeric: lining-nums tabular-nums; filter: drop-shadow(0 ' + A(.005) + ' ' + A(.007) + ' #000c); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#3d4148, #2a2d33); box-shadow: inset 0 ' + A(.0018) + ' 0 #ffffff59; border-radius: ' + A(.012) + ' ' + A(.012) + ' 0 0; }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#24262b, #17191c); box-shadow: inset 0 ' + A(-.0016) + ' 0 #ffffff26; border-radius: 0 0 ' + A(.012) + ' ' + A(.012) + '; }\n' +
    F + '.fc::after { background: #050608; height: ' + A(.0036) + '; }\n' + F + '.fc.fapc { font-weight: 600; font-size: ' + A(.044) + '; color: #ffb066; }\n' +
    F + '.fcol { padding: 0 ' + A(.004) + '; gap: ' + A(.05) + '; } ' + F + '.fcol i { width: ' + A(.02) + '; height: ' + A(.02) + '; background: radial-gradient(circle at 38% 32%, #ffd9ae, #ff8a2a 45%, #c9540a); box-shadow: 0 0 ' + A(.012) + ' #ff8a2a99; }\nhtml.lite.face-photos-flip .fc { filter: none; }\n';
  var DIG = 'html.face-photos-digital.has-wx #timeface { bottom: 8%; }\n' +
    '.phvf .pv2 { inset: 11.3% 6.8%; border-radius: ' + A(.032) + '; background: rgba(8,11,17,.3); -webkit-backdrop-filter: blur(' + A(.004) + ') brightness(.5) saturate(1.1); backdrop-filter: blur(' + A(.004) + ') brightness(.5) saturate(1.1); }\nhtml.lite .phvf .pv2 { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(10,13,19,.8); }\n' +
    '.phvf .pv3 { inset: 11.6% 7%; border-radius: ' + A(.031) + '; background: radial-gradient(60% 60% at 12% 0, #b06bff33, #b06bff00), radial-gradient(50% 60% at 94% 104%, #35d6a02e, #35d6a000), linear-gradient(118deg, #ffffff1f 0 24%, #fff0 24.3%); box-shadow: inset 0 ' + A(.004) + ' ' + A(.02) + ' #000a; }\n' +
    '.phdg { width: 60%; text-align: center; } .phdg svg { display: block; width: 100%; overflow: visible; }\n' +
    '.phs { fill: url(#phO); } .phst { filter: drop-shadow(0 0 .5px #ff9a3c) drop-shadow(0 0 2.6px rgba(255,110,20,.75)); } .phap { font: 600 9px ' + SANS + '; fill: #ff9434; }\n' +
    '.phsc text { font: 600 4.1px ' + SANS + '; fill: #fff; fill-opacity: .85; text-anchor: middle; } .phco { animation: phcol 2s steps(1) infinite; } @keyframes phcol { 50% { opacity: .35; } }\n' +
    '.phdt { font: 600 ' + A(.033) + '/1.2 ' + SANS + '; color: #ffa14a; letter-spacing: .05em; margin-top: ' + A(.006) + '; text-transform: uppercase; text-shadow: 0 0 .4em rgba(255,110,20,.6), 0 .05em .2em #000; }\n' +
    '#timeface.h1 .phw2 { transform: translate(-12px, 0); }\nhtml.lite .phst { filter: none; } html.light .phco, html.lite .phco { animation: none; }\n';

  // The chime: the shutter, then a warm little tune for looking through old pictures. Original.
  function chimes(C) {
    function pad(s, t, notes, len, vol) { notes.forEach(function (n) { s.note(t, 'soft', n, len, vol); }); }
    function click(s, t, vol) { s.hit(t, 'shutter', vol, .3); s.cue(Math.max(0, t - .18), '#phiris'); }
    return {
      hour: function () {   // wind on, click, once round the dial, click
        var s = new C.Seq(), b = .46, z = 1.25, T = ['C5', 'A4', 'F4', 'E5', 'D5', 'A4', 'D5', 'Bb4', 'F4', 'C5', 'D5', 'E5'];
        s.hit(0, 'wind', .16, .6); click(s, .86, .3);
        [['F3', 'C4', 'E4'], ['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['C3', 'G3', 'Bb3']].forEach(function (c, i) { pad(s, z + i * 3 * b, c, 1.9, .075); });
        T.forEach(function (n, i) { s.note(z + i * b, 'epiano', n, 1.9, .2, i); });
        var e = z + 12 * b; pad(s, e, ['F2', 'C3', 'A3'], 3.6, .09); ['F4', 'A4', 'C5', 'E5', 'G5'].forEach(function (n, i) { s.note(e + i * .07, 'epiano', n, 3.4, .13, i ? null : 'all'); });
        click(s, e + 1.5, .24); return s.done(e + 3.4);
      },
      half: function () { var s = new C.Seq(); click(s, .2, .26); pad(s, .6, ['Bb2', 'F3', 'D4'], 1.8, .07); pad(s, 1.8, ['F3', 'C4'], 2.4, .07); [['D5', 1], ['Bb4', 2], ['F4', 3], ['C5', 4], ['A4', 6]].forEach(function (x, i) { s.note(.6 + i * .4, 'epiano', x[0], 2, .2, x[1]); }); return s.done(4.4); },
      quarter: function () { var s = new C.Seq(); click(s, .18, .24); s.note(.5, 'epiano', 'C5', 1.6, .19, 'pos'); s.note(.84, 'epiano', 'F5', 1.9, .16); return s.done(2.4); },
      strike: { gap: 1.25, fn: function (s, t) { s.note(t, 'epiano', 'F4', 2, .2, 'hour'); s.note(t, 'soft', 'F3', 1.6, .1); } }
    };
  }
  NPFace.register('photos', { analog: analog, dial: dial, css: CORE + LENS, chimes: chimes });
  NPFace.register('photos-flip', { dial: body, css: CORE + PLATE + FLIP, chimes: chimes });
  NPFace.register('photos-digital', { dial: finder, face: face, digit: digit, tick: tick, css: CORE + PLATE + DIG, chimes: chimes });
})();
