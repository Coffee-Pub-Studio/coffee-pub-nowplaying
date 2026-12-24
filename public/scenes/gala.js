// Shared by the New Year's Eve theme (background, clocks, frame, panel): what the last minute of the year is up to, the crystal
// ball, and the Art Deco drawing kit. Loaded with the page.
// Lettering: Limelight (Copyright (c) Sorkin Type Co, SIL Open Font License 1.1, https://openfontlicense.org), figures and
// a few letters only, embedded so it works offline.
(function () {
  'use strict';
  var FONT = 'data:font/woff2;base64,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';
  var GOLD = [[0, '#fff3cd'], [.28, '#e8c06a'], [.5, '#a87428'], [.68, '#f6dc97'], [1, '#8a5a1c']];
  // The figures 0-9 as centre lines in a 22 x 38 box: the Digital clock draws them in gold, the background in fireworks.
  var SIX = 'M16.6 3C8 8 3 16 3 24.6C3 31 6 35 11 35S19 31 19 25.2S16 16.4 11 16.4S3.6 20 3 24.6';
  var LINE = ['M11 3C5.5 3 3 9 3 19S5.5 35 11 35S19 29 19 19S16.5 3 11 3Z', 'M6.4 9L12 3V35', 'M3.4 12C3.4 6.5 6.6 3 11 3S18.6 6.2 18.6 11.2C18.6 17.5 8 26 3.4 35H19.2',
    'M3.6 3H18L10.6 13.6C15.8 13.6 19 18 19 24.2C19 30.8 15.8 35 10.8 35C6.6 35 3.8 32.4 3 28.4', 'M14.8 35V3L2.8 25H19.6',
    'M18 3H5.6L4.6 15.6C6.4 14 8.4 13.4 10.8 13.4C16 13.4 19 17.8 19 24.2C19 31 15.6 35 10.6 35C6.6 35 3.8 32.6 3 28.8', SIX, 'M3 3H19.2L8.4 35',
    'M11 15.6C7 15.6 4.6 13 4.6 9.3S7 3 11 3S17.4 5.6 17.4 9.3S15 15.6 11 15.6C6 15.6 3 19.6 3 25.3S6 35 11 35S19 31 19 25.3S16 15.6 11 15.6Z', SIX];

  // Where we are on the last night of the year, by the clock's own time (the profile's time zone):
  // {left: 60..1} in the last minute, {since: seconds} for ten minutes after midnight, eve = the evening around them.
  function phase(d) {
    var y = d.getFullYear(), mo = d.getMonth(), day = d.getDate(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    var last = mo === 11 && day === 31, first = mo === 0 && day === 1, p = { year: last ? y + 1 : y, left: 0, since: -1, eve: (last && h >= 18) || (first && h < 3), landed: first };
    if (last && h === 23 && m === 59) p.left = 60 - s;
    if (first && h === 0 && m < 10) p.since = m * 60 + s;
    return p;
  }
  function now() { return window.NPClockNow ? window.NPClockNow() : new Date(); }

  // Evenly spaced points along a figure, for writing it in sparks. n(4) -> [[x, y], ...] in the 22 x 38 box.
  var PT = {};
  function points(n, gap) {
    if (PT[n + '|' + gap]) return PT[n + '|' + gap];
    var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = [], i; e.setAttribute('d', LINE[n]); var L = e.getTotalLength(), m = Math.round(L / gap);
    for (i = 0; i <= m; i++) { var p = e.getPointAtLength(i / m * L), x = n === 9 ? 22 - p.x : p.x, y = n === 9 ? 38 - p.y : p.y; if (!a.some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < gap * .7; })) a.push([x, y]); }
    return (PT[n + '|' + gap] = a);
  }

  // The crystal ball: a sphere of small triangles, each catching the light its own way. seed changes which ones flash.
  var BALL = {};
  function ball(seed) {
    if (BALL[seed]) return BALL[seed];
    var S = 256, c = document.createElement('canvas'), g = c.getContext('2d'), t = (1 + Math.sqrt(5)) / 2, k = seed * 7919 + 13; c.width = c.height = S;
    function R() { k = (k * 16807) % 2147483647; return k / 2147483647; }
    function N(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
    function mid(a, b) { return N([a[0] + b[0], a[1] + b[1], a[2] + b[2]]); }
    var V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(N).map(function (v) { var a = .42, b = .3, x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = -v[0] * Math.sin(a) + v[2] * Math.cos(a); return [x, v[1] * Math.cos(b) - z * Math.sin(b), v[1] * Math.sin(b) + z * Math.cos(b)]; });
    var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map(function (f) { return f.map(function (i) { return V[i]; }); });
    for (var r = 0; r < 2; r++) { var G = []; F.forEach(function (f) { var a = mid(f[0], f[1]), b = mid(f[1], f[2]), d = mid(f[2], f[0]); G.push([f[0], a, d], [f[1], b, a], [f[2], d, b], [a, b, d]); }); F = G; }
    g.translate(S / 2, S / 2); var q = S / 2 - 6, HUE = [[255, 226, 160], [255, 246, 226], [190, 222, 255], [255, 190, 214], [255, 208, 120], [214, 200, 255]];
    g.fillStyle = '#2b2140'; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill();
    F.forEach(function (f) {
      var n = N([f[0][0] + f[1][0] + f[2][0], f[0][1] + f[1][1] + f[2][1], f[0][2] + f[1][2] + f[2][2]]); if (n[2] < -.02) { return; }
      var l = Math.max(0, n[0] * -.45 + n[1] * .62 + n[2] * .64), u = Math.min(1, .14 + .5 * l + (R() < .3 ? .55 * R() : 0) + .22 * R()), h = HUE[Math.floor(R() * HUE.length)], e = .35 + .65 * n[2];
      g.beginPath(); g.moveTo(f[0][0] * q, -f[0][1] * q); g.lineTo(f[1][0] * q, -f[1][1] * q); g.lineTo(f[2][0] * q, -f[2][1] * q); g.closePath();
      g.fillStyle = 'rgb(' + h.map(function (v) { return Math.round(Math.min(255, v * (.16 + u * 1.02) * (.5 + .5 * e))); }).join(',') + ')'; g.fill(); g.strokeStyle = 'rgba(255,240,205,' + (.16 + .3 * u) + ')'; g.lineWidth = 1.1; g.stroke();
    });
    var s = g.createRadialGradient(-q * .36, -q * .42, 0, -q * .36, -q * .42, q * .62); s.addColorStop(0, 'rgba(255,255,255,.75)'); s.addColorStop(.3, 'rgba(255,250,235,.2)'); s.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill();
    s = g.createRadialGradient(0, 0, q * .72, 0, 0, q); s.addColorStop(0, 'rgba(12,6,34,0)'); s.addColorStop(1, 'rgba(12,6,34,.55)'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,232,176,.8)'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke();
    return (BALL[seed] = c);
  }
  var URI = {};
  function ballUri(seed) { return URI[seed] || (URI[seed] = ball(seed).toDataURL('image/png')); }
  // The ball as SVG, centred on 0,0: two lightings that fade into each other (.ngb2 blinks in css).
  function ballSvg(r) { return [1, 2].map(function (n) { return '<image class="ngb' + n + '" href="' + ballUri(n) + '" x="' + -r + '" y="' + -r + '" width="' + r * 2 + '" height="' + r * 2 + '"/>'; }).join(''); }

  function f(n) { return Math.round(n * 100) / 100; }
  function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join(''); }
  function gold(id, x2, y2) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 1 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' + stops(GOLD) + '</linearGradient>'; }
  // A quarter fan for a corner, its hinge at 0,0 and opening to the lower right: ribs of gold between stepped arcs.
  function fan(r, id, w) {
    var s = '', i, n = 7, a, R1 = r * .3;
    for (i = 0; i <= n; i++) { a = i / n * Math.PI / 2; s += '<path d="M' + f(R1 * Math.cos(a)) + ' ' + f(R1 * Math.sin(a)) + 'L' + f(r * (i % 2 ? .84 : 1) * Math.cos(a)) + ' ' + f(r * (i % 2 ? .84 : 1) * Math.sin(a)) + '" stroke-width="' + f(w * (i % 2 ? .6 : 1)) + '"/>'; }
    [.3, .22].forEach(function (k) { s += '<path d="M' + f(r * k) + ' 0A' + f(r * k) + ' ' + f(r * k) + ' 0 0 1 0 ' + f(r * k) + '" stroke-width="' + f(w * .9) + '"/>'; });
    for (i = 0; i < n; i++) { var b = (i + 1) / n * Math.PI / 2, q = r * .7, m = r * .8, c = (i + .5) / n * Math.PI / 2; a = i / n * Math.PI / 2; s += '<path d="M' + f(q * Math.cos(a)) + ' ' + f(q * Math.sin(a)) + 'Q' + f(m * 1.06 * Math.cos(c)) + ' ' + f(m * 1.06 * Math.sin(c)) + ' ' + f(q * Math.cos(b)) + ' ' + f(q * Math.sin(b)) + '" stroke-width="' + f(w * .7) + '"/>'; }
    return '<g fill="none" stroke="url(#' + id + ')" stroke-linecap="round">' + s + '</g>';
  }
  // A firework caught at its widest: long and short needles of light round a crystal bead.
  function burst(r, id, w) {
    var s = '', i, n = 16; for (i = 0; i < n; i++) { var a = i / n * 6.2832, l = r * (i % 4 === 0 ? 1 : i % 2 === 0 ? .74 : .5), k = r * .2; s += '<path d="M' + f(k * Math.sin(a - .3)) + ' ' + f(-k * Math.cos(a - .3)) + 'L' + f(l * Math.sin(a)) + ' ' + f(-l * Math.cos(a)) + 'L' + f(k * Math.sin(a + .3)) + ' ' + f(-k * Math.cos(a + .3)) + 'Z"/>'; }
    return '<g fill="url(#' + id + ')" stroke="#2a1704" stroke-opacity=".5" stroke-width="' + f(w || .08) + '">' + s + '</g><circle r="' + f(r * .27) + '" fill="#fffaf0"/><circle r="' + f(r * .27) + '" fill="none" stroke="url(#' + id + ')" stroke-width="' + f(r * .08) + '"/>';
  }
  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  var st = document.createElement('style'); st.id = 'np-gala'; st.textContent = '@font-face { font-family: "NP Limelight"; src: url(' + FONT + ') format("woff2"); font-display: block; }'; document.head.appendChild(st);
  window.NPGala = { font: '"NP Limelight", Broadway, Georgia, serif', gold: gold, goldStops: GOLD, line: LINE, points: points, phase: phase, now: now, ball: ball, ballSvg: ballSvg, ballUri: ballUri, fan: fan, burst: burst, uri: uri, f: f };
})();
