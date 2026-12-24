// Clock faces: Christmas Wrap. Kraft paper tied with baker's twine, and twelve wrapped presents for the hours. The
// chime is The Twelve Days of Christmas: on the hour it sings that day's verse, counting down from the hour to the
// partridge, and each present opens as its gift is sung. So 5 o'clock is five gold rings, and the song strikes the hour.
// Three clocks share the presents and the chime: 'wrap' (hands: the ribbon tails of a bow), 'wrap-flip' (gift tags) and
// 'wrap-digital' (figures folded from ribbon, and a spool that unrolls through each minute).
// Drawing kit: public/scenes/giftwrap.js. "NP Tag" = a subset of Oleo Script Bold (Soytutype, SIL Open Font License 1.1).
(function () {
  'use strict';
  var P = window.NPWrap, f = P.f, W = 188, H = 108, INK = '#43210f';
  var FONT = 'data:font/woff2;base64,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', TAG = '"NP Tag", Georgia, serif';

  // ---- hands ----
  function dial() {
    var c = 50, tw = P.ring(100, 100, 2.6, 47.4, 200);
    return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true"><defs><radialGradient id="cwK" cx=".42" cy=".34" r=".78"><stop offset="0" stop-color="#ecc994"/><stop offset=".6" stop-color="#d9ae72"/><stop offset="1" stop-color="#b98749"/></radialGradient><clipPath id="cwKc"><circle cx="50" cy="50" r="47"/></clipPath></defs>' +
      '<circle cx="50" cy="50" r="49.4" fill="#7a4d20"/><circle cx="50" cy="50" r="47.6" fill="url(#cwK)"/><g clip-path="url(#cwKc)">' + P.kraft(77, 100, 100, 420, function (x, y) { return Math.hypot(x - c, y - c) < 29 && Math.hypot(x - c, y - c) > 9 && !(Math.abs(x - c) < 21 && ((y > 26 && y < 41) || (y > 56 && y < 72))); }) + '</g>' + P.twine(tw, 2.7) + '</svg>';
  }
  function hand(id, tip, w) {   // a satin ribbon end, cut in a swallow tail
    var a = w / 2, b = a * .8;
    return '<g id="' + id + '" class="hand"><path d="M' + f(50 - a) + ' ' + tip + 'L50 ' + f(tip + w * .72) + 'L' + f(50 + a) + ' ' + tip + 'L' + f(50 + b) + ' 50H' + f(50 - b) + 'Z" fill="url(#ch' + id + ')" stroke="#4e060d" stroke-width=".35" stroke-linejoin="round"/>' +
      '<path d="M' + f(50 - a * .7) + ' ' + f(tip + w * .42) + 'L' + f(50 - b * .7) + ' 50M' + f(50 + a * .7) + ' ' + f(tip + w * .42) + 'L' + f(50 + b * .7) + ' 50" stroke="#ffe3b0" stroke-width=".28" stroke-opacity=".9"/></g>';
  }
  function satin(id, w) { return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + (50 - w / 2) + '" y1="0" x2="' + (50 + w / 2) + '" y2="0"><stop offset="0" stop-color="#a3121e"/><stop offset=".38" stop-color="#e3434b"/><stop offset=".55" stop-color="#cf2531"/><stop offset="1" stop-color="#8a0c18"/></linearGradient>'; }
  function analog() {
    var K = NPFace.kit, i, s = '<defs>' + P.defs('cw') + P.boxDefs() + satin('chhhour', 5) + satin('chhmin', 3.6) + '</defs>' + K.minuteTicks(44.2, 45.4, INK, .7, .3);
    for (i = 0; i < 12; i++) { var t = K.pol(43.9, i * 30), u = K.pol(45.4, i * 30); s += '<path d="M' + f(t[0]) + ' ' + f(t[1]) + 'L' + f(u[0]) + ' ' + f(u[1]) + '" stroke="#b3141f" stroke-width=".75"/>'; }
    s += '<g class="cwbs">';
    for (i = 0; i < 12; i++) { var p = K.pol(36.4, i * 30); s += P.box('cw', i, p[0], p[1] - .6, i % 3 ? .98 : 1.16); }
    return s + '</g><g class="hlow">' + hand('hhour', 25, 5) + hand('hmin', 9, 3.6) + '</g><g class="hhigh"><g id="hsec" class="hand"><path d="M50 50V8" stroke="#8a5a10" stroke-width=".75" stroke-linecap="round"/><path d="M50 50V8" stroke="#ffd873" stroke-width=".42" stroke-linecap="round"/><path d="M50 11.500L50.700 13.600L52.800 14.300L50.700 15L50 17.100L49.300 15L47.200 14.300L49.300 13.600Z" fill="#ffe08a" stroke="#8a5a10" stroke-width=".25"/></g>' +
      '<g transform="translate(50 50)scale(.7)">' + P.bow('cw', 'red', false) + '</g></g>';
  }

  // ---- the parcel behind the flip and digital clocks ----
  var AT = [[94, 13.5], [134, 13.5], [172, 16], [174.5, 53.5], [172, 91], [134, 93.5], [94, 93.5], [54, 93.5], [16, 91], [13.5, 53.5], [16, 16], [54, 13.5]];
  function plate() {
    var s = '', i;
    for (i = 0; i < 12; i++) s += P.box('cw', i, AT[i][0], AT[i][1], i % 3 ? 1.12 : 1.3);
    return '<svg viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true"><defs>' + P.defs('cw') + P.boxDefs() +
      '<radialGradient id="cwK" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="#ecc994"/><stop offset=".6" stop-color="#d9ae72"/><stop offset="1" stop-color="#b98749"/></radialGradient><clipPath id="cwKc"><rect x="2" y="2" width="184" height="104" rx="9"/></clipPath></defs>' +
      '<rect width="188" height="108" rx="11" fill="#7a4d20"/><rect x="1.500" y="1.500" width="185" height="105" rx="9.500" fill="url(#cwK)"/><g clip-path="url(#cwKc)">' + P.kraft(31, W, H, 760, function (x, y) { return y < 24 || y > 84 || x < 26 || x > 162; }) + '</g>' + P.twine(P.ring(W, H, 1.8, 9.2, 340), 2.5) + '<g class="cwbs">' + s + '</g></svg>';
  }

  // ---- digital: figures folded from satin ribbon. Each is a line through a 22 x 38 box; c = closed ----
  var L0 = [[7.5, 3], [14.5, 3], [19, 8.5], [19, 29.5], [14.5, 35], [7.5, 35], [3, 29.5], [3, 8.5]], S6 = [[17.6, 3], [8.5, 3], [3, 9.5], [3, 29.5], [7.5, 35], [14.5, 35], [19, 29.5], [19, 21.5], [14.8, 16.6], [5.6, 16.6]];
  var LINE = [{ p: L0, c: 1 }, { p: [[4.6, 9.6], [12.6, 3], [12.6, 35.8]] }, { p: [[3, 11.5], [3, 8], [7.5, 3], [14.5, 3], [19, 8], [19, 13.5], [4.4, 35], [19.8, 35]] }, { p: [[2.8, 3], [17.6, 3], [9.4, 15.4], [14.4, 15.4], [19, 20.4], [19, 29.5], [14.5, 35], [7.500, 35], [2.8, 29.6]] },
    { p: [[14.8, 35.8], [14.8, 3], [3.4, 26], [20.6, 26]] }, { p: [[18.6, 3], [4.4, 3], [4.4, 15.6], [14.4, 15.6], [19, 20.6], [19, 29.5], [14.5, 35], [7.500, 35], [2.8, 30]] }, { p: S6 }, { p: [[2.2, 3], [18.2, 3], [8.6, 35.8]] },
    { p: [[7.5, 16.8], [14.5, 16.8], [19, 21.6], [19, 30], [14.5, 35], [7.5, 35], [3, 30], [3, 21.6]], c: 1, q: [[7.6, 3], [14.4, 3], [18, 7], [18, 12.6], [14.4, 16.8], [7.6, 16.8], [4, 12.6], [4, 7]] }, { p: S6, r: 1 }];
  var cache = {};
  function strip(pts, closed, w, flip) {
    var n = pts.length, m = closed ? n : n - 1, h = w / 2, i, s = '', edge = '', out = '';
    function dir(i) { var a = pts[(i + n) % n], b = pts[(i + 1 + n) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
    // The corner at point i, k = -1 | 1 for the ribbon's two edges: mitred, or squared off where the fold is sharp.
    function corner(i, k, d) {
      var a = dir(i - 1), b = dir(i), p = pts[(i + n) % n], c = a[0] * b[0] + a[1] * b[1], x = a[0] * b[1] - a[1] * b[0], t = (1 - c) / (Math.abs(x) < 1e-4 ? 1e-4 : x), me = d ? b : a, u = (d ? 1 : -1) * k * h * t;
      if (Math.abs(t) > 1.15) u = Math.sign(u) * h * (u * (d ? 1 : -1) < 0 ? .75 : 1.1);
      return [p[0] - me[1] * h * k + me[0] * u * 1, p[1] + me[0] * h * k + me[1] * u];
    }
    function end(p, d, k, out) { return [p[0] - d[1] * h * k + d[0] * out, p[1] + d[0] * h * k + d[1] * out]; }
    function P2(a) { return f(a[0]) + ' ' + f(a[1]); }
    for (i = 0; i < m; i++) {
      var d = dir(i), a = pts[i], b = pts[(i + 1) % n], first = !closed && i === 0, last = !closed && i === m - 1;
      var A = first ? end(a, d, -1, 0) : corner(i, -1, 1), B = first ? end(a, d, 1, 0) : corner(i, 1, 1), C = last ? end(b, d, 1, 0) : corner(i + 1, 1, 0), D = last ? end(b, d, -1, 0) : corner(i + 1, -1, 0);
      var na = first ? [a[0] + d[0] * h * .8, a[1] + d[1] * h * .8] : null, nb = last ? [b[0] - d[0] * h * .8, b[1] - d[1] * h * .8] : null;
      var path = 'M' + P2(A) + (na ? 'L' + P2(na) : '') + 'L' + P2(B) + 'L' + P2(C) + (nb ? 'L' + P2(nb) : '') + 'L' + P2(D) + 'Z';
      var shade = (d[0] * (flip ? 1 : -1) * .5 + d[1] * (flip ? .35 : -.35) + (i % 2 ? .22 : -.12)), v = Math.max(-1, Math.min(1, shade));
      out += '<path d="' + path + '" fill="none" stroke="#fff3dc" stroke-width="1.300" stroke-linejoin="round"/>';
      s += '<path d="' + path + '" fill="#c4202c" stroke="#6d0913" stroke-width=".28" stroke-linejoin="round"/><path d="' + path + '" fill="' + (v > 0 ? '#ff8f86' : '#3d030a') + '" fill-opacity="' + f(Math.abs(v) * .55) + '"/>';
      // the shadow under each fold, and a stitched gold line down both edges
      if (!first) { var e = 1.700, g = [A[0] + d[0] * e, A[1] + d[1] * e], g2 = [B[0] + d[0] * e, B[1] + d[1] * e]; s += '<path d="M' + P2(A) + 'L' + P2(B) + 'L' + P2(g2) + 'L' + P2(g) + 'Z" fill="#3d030a" fill-opacity=".3"/>'; }
      function mix(X, Y, q) { return [X[0] + (Y[0] - X[0]) * q, X[1] + (Y[1] - X[1]) * q]; }
      edge += 'M' + P2(mix(A, B, .15)) + 'L' + P2(mix(D, C, .15)) + 'M' + P2(mix(A, B, .85)) + 'L' + P2(mix(D, C, .85));
    }
    return [out, s + '<path d="' + edge + '" stroke="#ffd98c" stroke-width=".42" stroke-opacity=".95" fill="none"/>'];
  }
  function digit(n) {
    if (cache[n]) return cache[n];
    var L = LINE[n], a = strip(L.p, L.c, 5.2, L.r), b = L.q ? strip(L.q, 1, 5, 0) : ['', ''], g = a[0] + b[0] + b[1] + a[1];
    return (cache[n] = L.r ? '<g transform="rotate(180 11 19)">' + g + '</g>' : g);
  }
  var X0 = 8, X1 = 126;
  function face() {
    function seal(y) { return '<g transform="translate(56.5 ' + y + ')"><use href="#cdS"/></g>'; }
    var i, z = ''; for (i = 0; i < 16; i++) z += (i ? 'L' : 'M') + f((i % 2 ? 2.7 : 3.2) * Math.cos(i * Math.PI / 8)) + ' ' + f((i % 2 ? 2.7 : 3.2) * Math.sin(i * Math.PI / 8));
    var spokes = ''; for (i = 0; i < 5; i++) spokes += '<path transform="rotate(' + i * 72 + ')" d="M0 0V-2.100" stroke="#8a5a2c" stroke-width=".5"/>';
    return '<div class="cwd"><svg aria-hidden="true" viewBox="-1 -2 138 56"><defs>' + P.defs('cd') + '<linearGradient id="cdR" x2="0" y2="1"><stop offset="0" stop-color="#5fae76"/><stop offset=".5" stop-color="#23794a"/><stop offset="1" stop-color="#125232"/></linearGradient><radialGradient id="cdG" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff4c4"/><stop offset=".5" stop-color="#e9b949"/><stop offset="1" stop-color="#a06a12"/></radialGradient>' +
      '<g id="cdS"><path d="' + z + 'Z" fill="url(#cdG)" stroke="#7a4c08" stroke-width=".2"/><circle r="2" fill="none" stroke="#fff3c4" stroke-width=".22"/><path d="M0 -1.300L.4 -.4L1.300 0L.4 .4L0 1.300L-.4 .4L-1.300 0L-.4 -.4Z" fill="#b3141f"/></g></defs>' +
      '<g class="cww"><g class="cws">' + [0, 26.5, 64, 90.5].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + (x + 1) + ' 0)"></g>'; }).join('') + '</g>' + seal(13.5) + seal(25.5) + '<text class="cwap" data-ap="1" x="117" y="37.200"></text></g>' +
      // the minute: a spool rolls along, leaving ribbon behind it
      '<path d="M' + X0 + ' 51.300H' + (X1 + 4) + '" stroke="' + INK + '" stroke-opacity=".28" stroke-width=".4" stroke-linecap="round" stroke-dasharray=".2 2"/><path class="cwm" d="" fill="url(#cdR)" stroke="#08301c" stroke-width=".2"/><path class="cwm2" d="" stroke="#ffe3a0" stroke-width=".3"/>' +
      '<g class="cwsp"><circle r="4.200" fill="#23794a" stroke="#08301c" stroke-width=".25"/><circle r="3.500" fill="none" stroke="#5fae76" stroke-width=".3"/><circle r="2.900" fill="none" stroke="#0f4a2c" stroke-width=".25"/><circle r="2.500" fill="#e6c08a" stroke="#7a4d20" stroke-width=".25"/><g class="cwsr">' + spokes + '</g><circle r=".75" fill="#5d3514"/></g></svg><div class="cwdt" data-date="1"></div></div>';
  }
  function tick(d) {
    var r = document.querySelector('#timeface .cwd'); if (!r) return;
    var s = d.getSeconds(), x = X0 + (X1 - X0) * s / 59, m = r.querySelector('.cwm'), t = r.querySelector('.cwsp');
    m.setAttribute('d', s ? 'M' + (X0 - 4) + ' 49.400H' + f(x) + 'V51.300H' + (X0 - 4) + 'L' + (X0 - 2.8) + ' 50.350Z' : ''); r.querySelector('.cwm2').setAttribute('d', s ? 'M' + (X0 - 2.6) + ' 50.350H' + f(x) : '');
    t.setAttribute('transform', 'translate(' + f(x) + ' 47.100)'); r.querySelector('.cwsr').setAttribute('transform', 'rotate(' + f((x - X0) / 4.2 * 57.3) + ')');
  }

  // ---- styles ----
  var CORE = '@font-face { font-family: "NP Tag"; font-weight: 700; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' + P.css +
    '.cwbs { filter: drop-shadow(.2px .5px .4px rgba(50,20,4,.45)); } html.lite .cwbs { filter: none; }\n';
  var A = 'html.face-wrap ';
  var HANDS = A + '#dial { inset: 5%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    A + '#aweather, ' + A + '#digital { color: ' + INK + '; text-shadow: none; }\n' + A + '#digital { top: 57.5%; } ' + A + '#aweather { top: 25.5%; max-width: 44%; font-size: 1.5vmin; }\n' +
    A + '#analog .hlow { filter: drop-shadow(.4px .7px .5px rgba(50,15,2,.5)); }\n' + A + '#analog .hhigh { filter: drop-shadow(.4px .8px .6px rgba(50,15,2,.45)); }\nhtml.lite.face-wrap #analog .hlow, html.lite.face-wrap #analog .hhigh { filter: none; }\n';
  var TIME = 'html.face-wrap-flip #aweather, html.face-wrap-digital #aweather { color: ' + INK + '; text-shadow: none; font-weight: 700; font-size: calc(var(--art) * .031); bottom: 22%; max-width: 66%; }\n';
  TIME += 'html.face-wrap-flip #aweather { bottom: 25.5%; } html.face-wrap-digital #aweather { transition: opacity .4s; } html.face-wrap-digital.clock-ev #aweather { opacity: 0; }\n';   // the gifts pop up where Digital's weather line is
  var F = 'html.face-wrap-flip ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  // Gift tags: cream card with the top corners cut, a gold eyelet, and a loop of twine. Hours in red, minutes in green.
  var CUT = 'polygon(' + a(.034) + ' 0, calc(100% - ' + a(.034) + ') 0, 100% ' + a(.034) + ', 100% 100%, 0 100%, 0 ' + a(.034) + ')';
  var LOOP = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><g fill="none" stroke-linecap="round"><path d="M20 31C10 22 9 8 17 4C25 1 29 9 20 31" stroke="#5f0710" stroke-width="3.200"/><path d="M20 31C10 22 9 8 17 4C25 1 29 9 20 31" stroke="#fbf3e2" stroke-width="2.300"/><path d="M20 31C10 22 9 8 17 4C25 1 29 9 20 31" stroke="#c9202c" stroke-width="2.300" stroke-dasharray="2.200 2.800" stroke-linecap="butt"/></g><circle cx="20" cy="31" r="3.700" fill="#d9ae72" stroke="#b97f1f" stroke-width="2"/><circle cx="20" cy="31" r="1.700" fill="#6b3f17"/></svg>') + '")';
  var FLIP = 'html.face-wrap-flip.has-wx #timeface { bottom: 6%; }\n' + F + '.fl { transform: scale(.79); }\n' +
    F + '.fc { font-family: ' + TAG + '; font-weight: 700; font-size: ' + a(.225) + '; color: #b3141f; filter: drop-shadow(0 ' + a(.007) + ' ' + a(.008) + ' rgba(50,20,4,.5)); }\n' +
    F + '.fcol ~ .fc { color: #1a6540; }\n' +
    F + '.fc .h { border-radius: 0; } ' + F + '.fc .u, ' + F + '.fc .fu { clip-path: ' + CUT + '; background: radial-gradient(circle at 50% ' + a(.03) + ', #0000 ' + a(.001) + ', #fffaf0 0) ; background: linear-gradient(#fffaf0, #f7ecd8); }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#efe1c8, #fbf2e1 22%, #f5e8d1); border-bottom: ' + a(.008) + ' solid currentColor; }\n' +
    F + '.fc .l span, ' + F + '.fc .fb span { bottom: ' + a(-.008) + '; height: calc(200% + ' + a(.016) + '); }\n' +
    F + '.fc .h span { text-indent: ' + a(-.004) + '; }\n' +
    F + '.fc::after { background: #8d6a40; height: ' + a(.0028) + '; margin-top: ' + a(-.0014) + '; }\n' +
    F + '.fc::before { content: ""; position: absolute; z-index: 6; left: 50%; top: ' + a(-.046) + '; width: ' + a(.086) + '; height: ' + a(.086) + '; margin-left: ' + a(-.043) + '; background: ' + LOOP + ' center / contain no-repeat; }\n' +
    F + '.fc.fapc { font-size: ' + a(.056) + '; letter-spacing: 0; color: #fff6e2; } ' + F + '.fc.fapc::before { display: none; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { clip-path: none; background: linear-gradient(#cf2531, #b3141f); border-radius: ' + a(.012) + ' ' + a(.012) + ' 0 0; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { border: 0; background: linear-gradient(#970f1b, #b3141f 40%); border-radius: 0 0 ' + a(.012) + ' ' + a(.012) + '; } ' + F + '.fc.fapc .l span, ' + F + '.fc.fapc .fb span { bottom: 0; height: 200%; }\n' +
    F + '.fcol { padding: 0; gap: ' + a(.036) + '; } ' + F + '.fcol i { width: ' + a(.03) + '; height: ' + a(.03) + '; background: radial-gradient(circle at 35% 30%, #fff4c4, #e9b949 50%, #a06a12); box-shadow: 0 0 0 ' + a(.0018) + ' #7a4c08, 0 ' + a(.004) + ' ' + a(.006) + ' rgba(50,20,4,.5); }\nhtml.lite.face-wrap-flip .fc { filter: none; }\n';
  var DIG = 'html.face-wrap-digital #timeface { top: 4%; } html.face-wrap-digital.has-wx #timeface { bottom: 9%; } .cwd { width: 56%; text-align: center; } .cwd svg { display: block; width: 100%; overflow: visible; }\n' +
    '.cws { filter: drop-shadow(.3px .8px .6px rgba(50,15,2,.5)); } html.lite .cws { filter: none; }\n.cwap { font: 700 8px ' + TAG + '; fill: ' + INK + '; }\n' +
    '.cws [data-d] > * { animation: cwdrop .5s cubic-bezier(.3,1.5,.5,1); } @keyframes cwdrop { from { opacity: 0; transform: translate(0,-5px); } }\nhtml.lite .cws [data-d] > * { animation: none; }\n' +
    '.cwdt { font: 700 ' + a(.037) + '/1.2 ' + TAG + '; color: ' + INK + '; margin-top: ' + a(.004) + '; }\n#timeface.h1 .cww { transform: translate(-9px, 0); }\n';

  // ---- the chime ----
  // The Twelve Days of Christmas: a traditional carol in Frederic Austin's 1909 setting. [note, beats], '' = rest.
  var OPEN = [['G4', .5], ['G4', .5], ['G4', 1], ['C5', .5], ['C5', .5], ['C5', 1], ['B4', .5], ['C5', .5], ['D5', .5], ['E5', .5], ['F5', .5], ['D5', .5], ['E5', 2]],
    PLAIN = [['G5', 1], ['D5', .5], ['E5', .5], ['F5', 1]],
    DAY = { 5: [['G5', 2], ['A5', .5], ['F#5', 1.5], ['G5', 3]], 4: [['G5', .5], ['F5', .5], ['E5', .5], ['D5', .5], ['C5', 1]], 3: [['F5', 1], ['A4', 1], ['C5', 1]], 2: [['D5', .5], ['C5', .5], ['B4', .5], ['A4', .5], ['G4', 1], ['E5', .5], ['F5', .5]] },
    PEAR = [['G5', 1], ['A5', .5], ['F5', .5], ['E5', .5], ['C5', .5], ['D5', 1], ['C5', 3]], B = .4;
  function chimes(C) {
    // Music box over a soft low octave. cue = the present that opens on the first note. Returns the time after the line.
    function sing(s, t, line, cue, bass, low) {
      line.forEach(function (n, i) { var L = n[1] * B; s.note(t, 'glock', n[0], Math.max(.7, L * 1.7), .28, i ? null : cue); s.note(t, 'marimba', C.n(n[0]) / 2, .7, .17); t += L; });
      if (bass) bass.forEach(function (b) { s.note(low + b[0] * B, 'soft', b[1], b[2] || 1.1, .16); });
      return t;
    }
    var BO = [[1, 'C3'], [3, 'G3'], [5, 'G3'], [7, 'C3', 1.6]], BD = [[0, 'G3', .9], [2, 'B3', .7]];
    function pear(s, t) { t = sing(s, t, PEAR, 1, [[0, 'C3'], [1, 'F3'], [2, 'C3'], [3, 'G3', .8], [4, 'C3', 2.4]], t); ['E5', 'G5', 'C6'].forEach(function (n, i) { s.note(t - 3 * B + i * .07, 'glock', n, 2.2, .15); }); return t; }
    return {
      ownCount: true,
      hour: function (info) {
        var s = new C.Seq(), h = info.hour, t = sing(s, 0, OPEN, null, BO, 0), g;
        for (g = h; g > 1; g--) {
          if (!info.count && g !== h) break;   // "Chime the Hour" off: the hour's own gift, then the partridge
          var line = DAY[g] && h > 4 ? DAY[g] : g === 2 ? PLAIN.concat([['E5', .5], ['F5', .5]]) : PLAIN;   // the first four verses are sung to the plainer tune
          if (g === 5) ['C5', 'B4', 'D5'].forEach(function (n, i) { s.note(t + i * .02 + (i ? 4 * B : 0), 'rim', n, 1.8, .11); });
          s.shake(t, 3, B, .08);
          t = sing(s, t, line, g % 12, g === 5 ? [[0, 'C3', 1.6], [2, 'D3', 1.6], [4, 'G3', 2.2]] : BD, t);
        }
        t = pear(s, t); return s.done(t + .8);
      },
      half: function () { var s = new C.Seq(), t = sing(s, 0, [['E5', .5], ['F5', .5]], null); s.cue(B, 6); t = pear(s, t); return s.done(t + .5); },
      quarter: function () { var s = new C.Seq(); var t = sing(s, 0, DAY[5], 'pos', [[0, 'C3', 1.4], [2, 'D3', 1.4], [4, 'G3', 2]], 0); return s.done(t + .4); }   // five gold rings
    };
  }
  NPFace.register('wrap', { analog: analog, dial: dial, css: CORE + HANDS, chimes: chimes });
  NPFace.register('wrap-flip', { dial: plate, css: CORE + TIME + FLIP, chimes: chimes });
  NPFace.register('wrap-digital', { dial: plate, face: face, digit: digit, tick: tick, css: CORE + TIME + DIG, chimes: chimes });
})();
