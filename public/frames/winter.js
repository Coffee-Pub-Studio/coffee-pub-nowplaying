// Album art frame and panel: Winter Wonderland: the stock frosted glass, iced. The background shows through; fern frost grows
// in from the corners, with snow crystals in two of them and a spray of frosted spruce, snowberries and pine cones in the
// other two. Original design. Built-in; one file for both, so they share the drawing kit (see public/frames/engine.js and
// public/panels/engine.js for the contracts).
(function () {
  // ---- drawing kit: snow crystals, frosted spruce, pine cones, snowberries, fern frost ----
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
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' + defs('p') + '<radialGradient id="h" cx="0" cy="0" r="1"><stop offset="0" stop-color="#e6f3fd" stop-opacity=".5"/><stop offset=".4" stop-color="#cfe5f7" stop-opacity=".16"/><stop offset="1" stop-color="#cfe5f7" stop-opacity="0"/></radialGradient></defs>' + s + '</svg>') + '")'; }
  // One iced corner, as a background image. Everything hugs the two edges, so the text in the middle and the times at the foot stay clear.
  function corner(rot, big, small) {
    var F = [[-4, 4, -4, 62, 22], [30, -3, 14, 58, -26], [-3, 14, 8, 30, 58], [4, -4, 94, 62, -22], [-3, 30, 76, 58, 26], [14, -3, 82, 30, -58], [2, 2, 45, 26, 10]].map(function (a) { return frond(a[0], a[1], a[2], a[3], a[4]); });
    return uri('<g transform="rotate(' + rot + ' 50 50)"><rect width="100" height="100" fill="url(#h)"/><g fill="none" stroke="#f3faff" stroke-linecap="round"><path d="' + F.map(function (x) { return x.barbs; }).join('') + '" stroke-opacity=".62" stroke-width=".5"/><path d="' + F.map(function (x) { return x.stem; }).join('') + '" stroke-opacity=".95" stroke-width=".85"/></g>' +
      use('p', big, 15, 15, 0, 2.3) + use('p', small, 40, 8, 10, 1) + use('p', 'f2', 8, 40, 0, 1) + '</g>');
  }
  // ---- frame ----
  var P = 'calc(var(--art) * 0.1)', S = 'html.np-std.af-winter ', id = 'wg';
  var EDGE = 'inset 0 0 0 0.16vmin rgba(255,255,255,0.6), inset 0 0.35vmin 0.5vmin rgba(255,255,255,0.35), inset 0 0 2.6vmin rgba(205,232,255,0.4)';
  var css =
    S + '#art-wrap { padding: ' + P + '; overflow: visible; border-radius: calc(var(--art) * 0.045); background: linear-gradient(135deg, rgba(240,249,255,0.34), rgba(190,220,246,0.12) 42%, rgba(225,242,255,0.26)); -webkit-backdrop-filter: blur(14px) saturate(1.15); backdrop-filter: blur(14px) saturate(1.15); box-shadow: ' + EDGE + ', 0 0.8vmin 1.8vmin rgba(0,15,40,0.3), 0 3vmin 7vmin rgba(0,10,30,0.45); }\n' +
    'html.lite.np-std.af-winter #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(135deg, rgba(120,160,200,0.85), rgba(70,110,155,0.8)); }\n' +
    S + '#art, ' + S + '#artph { position: relative; border-radius: calc(var(--art) * 0.012); box-shadow: 0 0 0 calc(var(--art) * 0.004) rgba(255,255,255,0.85), 0 0.6vmin 1.8vmin rgba(0,20,50,0.45); }\n' +
    S + '#artph { position: absolute; inset: ' + P + '; overflow: hidden; }\n' + S + '#art-wrap::after { display: none; }\n' +
    S + '#affront { display: block; inset: 0; }\n' + S + '#affront svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n';
  function frost(rot) {
    var F = [[-1, 2.6, 0, 34, 6], [12, -1, 24, 30, -34], [2.6, -1, 90, 34, -6], [-1, 12, 66, 30, 34], [1, 1, 45, 11, 8]].map(function (a) { return frond(a[0], a[1], a[2], a[3], a[4]); });
    return '<g transform="rotate(' + rot + ' 50 50)"><path d="M0 0H48V10H10V48H0Z" fill="url(#wgh)" stroke="none"/><path d="' + F.map(function (x) { return x.barbs; }).join('') + '" stroke-opacity=".7" stroke-width=".2"/><path d="' + F.map(function (x) { return x.stem; }).join('') + '" stroke-width=".32"/></g>';
  }
  function spray(rot) {   // out of the bottom left corner, along both edges
    var s = '', i, u = function (n, x, y, r, k) { s += use(id, n, x, y, r, k); };
    for (i = 3; i >= 0; i--) { u(i % 2 ? 'sa' : 'sb', 6 + i * 4.4, 95 - (i % 2) * .8, i % 2 ? -14 : 12, .98 - i * .07); u(i % 2 ? 'sb' : 'sa', 5 + (i % 2) * .8, 94 - i * 4.4, i % 2 ? -76 : -102, .98 - i * .07); }
    u('sb', 6, 94, -45, .8); u('cone', 7.6, 91.4, -28, 1.05); u('cone', 5, 90.8, 16, 1);
    return '<g transform="rotate(' + rot + ' 50 50)">' + s + berries(id, 13.6, 93.6, 1.05) + berries(id, 4.6, 84.6, 1.05) + berries(id, 21, 95, .8) + '</g>';
  }
  function front() {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>' + defs(id) + '<radialGradient id="wgh" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="44"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="wgc"><path clip-rule="evenodd" d="M4.5 0H95.5Q100 0 100 4.5V95.5Q100 100 95.5 100H4.5Q0 100 0 95.5V4.5Q0 0 4.5 0ZM9.6 9.6V90.4H90.4V9.6Z"/></clipPath><filter id="wgs" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy=".35" stdDeviation=".35" flood-color="#04142e" flood-opacity=".5"/></filter></defs>' +
      '<g clip-path="url(#wgc)" fill="none" stroke="#fff" stroke-linecap="round">' + frost(0) + frost(90) + frost(180) + frost(270) + '</g><g filter="url(#wgs)">' + spray(0) + spray(180) + use(id, 'f0', 6.4, 6.4, 0, 1.3) + use(id, 'f2', 16.6, 4.8, 10, .62) + use(id, 'f1', 4.8, 17, 0, .62) + use(id, 'f1', 93.6, 93.6, 0, 1.3) + use(id, 'f2', 83.4, 95.2, 10, .62) + use(id, 'f0', 95.2, 83, 0, .62) + '</g></svg>';
  }
  // Round photos: the same iced glass, with frost and a crystal in two corners.
  var ice = function (rot) { return corner(rot, 'f0', 'f1'); };
  var photo = { pad: 0.022, css:
    '.np-photo { background: linear-gradient(135deg, rgba(240,249,255,0.34), rgba(190,220,246,0.12) 42%, rgba(225,242,255,0.26)); -webkit-backdrop-filter: blur(14px) saturate(1.15); backdrop-filter: blur(14px) saturate(1.15); box-shadow: ' + EDGE + ', 0 1vmin 2.4vmin rgba(0,20,50,0.4); }\n' +
    '.np-photo::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: ' + ice(0) + ' left top no-repeat, ' + ice(180) + ' right bottom no-repeat; background-size: calc(var(--pb) * 4 + 2vmin) calc(var(--pb) * 4 + 2vmin); }\n' +
    '.np-photo-img { box-shadow: 0 0 0 0.18vmin rgba(255,255,255,0.85), 0 0.5vmin 1.2vmin rgba(0,30,60,0.4); }\n' +
    '.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(135deg, rgba(120,160,200,0.85), rgba(70,110,155,0.8)); }\n' };
  NPFrame.register('winter', { css: css, front: front, photo: photo });
  // The tint is a cool blue, dark enough for light text even over snow.
  NPPanel.register('winter', { css:
    '.np-panel { border: 0; background-color: rgba(14,50,104,0.64); background-image: ' + corner(180, 'f0', 'f1') + ', ' + corner(0, 'f1', 'f0') + ', linear-gradient(135deg, rgba(235,247,255,0.2), rgba(235,247,255,0.03) 38%, rgba(235,247,255,0.1));' +
    ' background-repeat: no-repeat; background-size: 16vmin 16vmin, 16vmin 16vmin, auto; background-position: right bottom, left top, 0 0; -webkit-backdrop-filter: blur(14px) saturate(1.15); backdrop-filter: blur(14px) saturate(1.15);' +
    ' box-shadow: ' + EDGE + ', 0 2vmin 5vmin rgba(0,12,35,0.45); }\n.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(18,48,88,0.82); }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background-image: linear-gradient(135deg, rgba(235,247,255,0.34), rgba(235,247,255,0.05) 45%, rgba(235,247,255,0.24)); background-size: auto; }\n' });
})();
