// Clock faces: Retro Groove, a seventies supergraphic in moulded plastic. Twelve petals of nested stripes burst from the
// centre in the background's pastels; the same nested stripes frame the flip clock and draw the digital figures.
// A chime ripples the stripes of one petal a note, while a pinwheel of colour opens in the middle and turns.
// Three clocks share the kit and the chime: 'groove' (hands), 'groove-flip', 'groove-digital'.
(function () {
  // Caprasimo (SIL Open Font License 1.1), Latin letters and figures only.
  var FONT = 'data:font/woff2;base64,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';
  var CREAM = '#fff6ea', INK = '#4b2338', WELL = '#3b1c33';
  var P = ['#f79a63', '#f3a3bd', '#a69fdc', '#8fc6ea'], DEEP = ['#ee7f45', '#e67c9f', '#8a81cc', '#62a9da'];   // coral, pink, lavender, sky
  function f(n) { return Math.round(n * 100) / 100; }
  function at(r, deg) { var a = deg * Math.PI / 180; return [50 + r * Math.sin(a), 50 - r * Math.cos(a)]; }
  function defs(id) {   // id keeps the dial's and the hands' gradients apart
    function lin(n, x2, y2, st) { return '<linearGradient id="rg' + n + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + st.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] == null ? '' : ' stop-opacity="' + s[2] + '"') + '/>'; }).join('') + '</linearGradient>'; }
    return '<defs>' + lin('Case', .35, 1, [[0, '#fffdf8'], [.45, '#fbeedd'], [1, '#dfc4b0']]) + lin('Edge', .3, 1, [[0, '#fff', 1], [.4, '#fff', .25], [1, '#8a5a56', .55]]) +
      lin('Well', .2, 1, [[0, '#2a1226'], [1, '#54294a']]) + lin('Lit', .6, 1, [[0, '#fff', .95], [.4, '#fff', .15], [1, '#fff', 0]]) + '</defs>';
  }
  function svg(vb, s) { return '<svg viewBox="' + vb + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }

  // ---- the petals ----
  var R = 36.4, STEP = [9.15, 7.65, 6.15, 4.65];
  // One stripe of a petal: an arch whose sides run in to the middle of the clock.
  function arch(deg, r, dx, dy) {
    var h = Math.asin(r / R) * 180 / Math.PI, t = Math.sqrt(R * R - r * r), a = at(t, deg - h), b = at(t, deg + h);
    dx = dx || 0; dy = dy || 0;
    return 'M' + f(50 + dx) + ' ' + f(50 + dy) + 'L' + f(a[0] + dx) + ' ' + f(a[1] + dy) + 'A' + r + ' ' + r + ' 0 1 1 ' + f(b[0] + dx) + ' ' + f(b[1] + dy) + 'Z';
  }
  function petal(i) {
    var d = i * 30, c = at(R, d), o = 'transform-origin:' + f(c[0]) + 'px ' + f(c[1]) + 'px', col = [P[i % 4], CREAM, DEEP[(i + 1) % 4]], s = '';
    col.forEach(function (x, k) {
      s += '<g class="rgs rgs' + k + '" style="' + o + '"><path d="' + arch(d, STEP[k], .25, .5) + '" fill="#2a1024" fill-opacity=".34"/><path d="' + arch(d, STEP[k]) + '" fill="' + x + '"/>' +
        '<path d="' + arch(d, STEP[k] - .14) + '" fill="none" stroke="url(#rgLitA)" stroke-width=".28"/></g>';
    });
    return '<g class="rgh" data-h="' + i + '">' + s + '<g class="rgs rgs3" style="' + o + '"><circle cx="' + f(c[0] + .2) + '" cy="' + f(c[1] + .4) + '" r="4.65" fill="#2a1024" fill-opacity=".34"/><circle class="rgn" cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="4.65"/>' +
      '<text x="' + f(c[0]) + '" y="' + f(c[1] + 2.2) + '" text-anchor="middle" class="rgt">' + (i || 12) + '</text></g></g>';
  }
  // The pinwheel in the middle: twelve curved rays, shown in cream and, for the length of the hour's tune, in colour.
  function pinwheel(r, fill) {
    var s = '', i, a, b, c, e;
    for (i = 0; i < 12; i++) { a = at(r, i * 30 + 34); b = at(r, i * 30 + 49); c = at(r * .56, i * 30 + 8); e = at(r * .56, i * 30 + 23);
      s += '<path d="M50 50Q' + f(c[0]) + ' ' + f(c[1]) + ' ' + f(a[0]) + ' ' + f(a[1]) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(b[0]) + ' ' + f(b[1]) + 'Q' + f(e[0]) + ' ' + f(e[1]) + ' 50 50Z" fill="' + fill(i) + '"/>'; }
    return s;
  }
  var HUB = 27;
  function dial() {
    return svg('0 0 100 100', defs('D') + '<circle cx="50" cy="50" r="50" fill="url(#rgCaseD)"/><circle cx="50" cy="50" r="49.7" fill="none" stroke="url(#rgEdgeD)" stroke-width=".6"/>' +
      '<circle cx="50" cy="50" r="46.7" fill="url(#rgWellD)"/><circle cx="50" cy="50" r="46.9" fill="none" stroke="#c9a493" stroke-width=".5"/>');
  }
  function hand(id, tip, w, tail) {   // a fat round-ended plastic hand with a cream stripe
    var g = '<g id="' + id + '" class="hand"><rect x="' + f(50 - w / 2) + '" y="' + tip + '" width="' + w + '" height="' + (tail - tip) + '" rx="' + w / 2 + '" fill="' + INK + '"/>';
    return g + '<rect x="' + f(50 - w * .17) + '" y="' + f(tip + w * .34) + '" width="' + f(w * .34) + '" height="' + f((43 - tip) * .62) + '" rx="' + f(w * .17) + '" fill="' + CREAM + '"/></g>';
  }
  function analog() {
    var s = defs('A'), i, p;
    for (i = 0; i < 12; i++) s += petal(i);
    s += '<circle cx="50.3" cy="51" r="' + (HUB + .5) + '" fill="#2a1024" fill-opacity=".32"/><circle cx="50" cy="50" r="' + HUB + '" fill="url(#rgCaseA)"/>' +
      '<g class="rgw">' + pinwheel(HUB - 2.6, function (i) { return i % 2 ? '#f9dfd3' : '#f6e4d6'; }) + '<g class="rgc">' + pinwheel(HUB - 2.6, function (i) { return P[i % 4]; }) + '</g></g>' +
      '<circle cx="50" cy="50" r="' + (HUB - .3) + '" fill="none" stroke="url(#rgEdgeA)" stroke-width=".6"/>';
    for (i = 0; i < 60; i++) { p = at(HUB - 1.5, i * 6); s += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + (i % 5 ? .22 : .5) + '" fill="' + (i % 5 ? '#a9797c' : DEEP[(i / 5) % 4]) + '"/>'; }
    return s + '<g class="hlow">' + hand('hhour', 31.5, 5, 55.5) + hand('hmin', 22.4, 3.6, 57) + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M50 59V24.8" stroke="#ee7f45" stroke-width=".8" stroke-linecap="round"/><circle cx="50" cy="26" r="1.7" fill="#ee7f45"/></g></g>' +
      '<circle cx="50" cy="50" r="3.7" fill="#ee7f45"/><circle cx="50" cy="50" r="2.6" fill="' + CREAM + '"/><circle cx="50" cy="50" r="1.4" fill="' + INK + '"/>';
  }

  // ---- the plate for the flip and digital clocks (188 x 112.8, the box's own shape): stripes nested round a dark window ----
  var W = 188, H = 112.8, IN = [3.6, 6.9, 10.2, 13.5, 16.8];
  function rr(i, r, x) { return '<rect x="' + i + '" y="' + i + '" width="' + f(W - 2 * i) + '" height="' + f(H - 2 * i) + '" rx="' + f(r) + '" ' + x + '/>'; }
  var AT = [[94, 10.2], [135, 10.2], [169.6, 18.4], [177.8, 56.4], [169.6, 94.4], [135, 102.6], [94, 102.6], [53, 102.6], [18.4, 94.4], [10.2, 56.4], [18.4, 18.4], [53, 10.2]];
  function badge(i) {
    var b = i % 3 ? 5.4 : 6.8, r = [b, b * .76, b * .52], c = [CREAM, DEEP[(i + 2) % 4], CREAM], p = AT[i];
    return '<g class="rgh" data-h="' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle cx=".4" cy=".8" r="' + f(b) + '" fill="#2a1024" fill-opacity=".36"/>' +
      r.map(function (x, k) { return '<g class="rgs rgs' + (k + 1) + '"><circle ' + (k === 2 ? 'class="rgn" ' : '') + 'r="' + f(x) + '"' + (k === 2 ? '' : ' fill="' + c[k] + '"') + '/></g>'; }).join('') +
      '<circle r="' + f(b - .15) + '" fill="none" stroke="url(#rgLitP)" stroke-width=".3"/></g>';
  }
  function plate() {
    var s = defs('P') + rr(0, 33, 'fill="url(#rgCaseP)"') + rr(.3, 32.7, 'fill="none" stroke="url(#rgEdgeP)" stroke-width=".6"'), k;
    for (k = 0; k < 4; k++) s += rr(IN[k], 33 - IN[k], 'fill="' + P[k] + '" class="rgb rgb' + k + '"') + rr(IN[k] + .15, 33 - IN[k] - .15, 'fill="none" stroke="url(#rgLitP)" stroke-width=".35"');
    s += rr(IN[4], 33 - IN[4], 'fill="url(#rgWellP)"') + rr(IN[4] - .2, 33 - IN[4] + .2, 'fill="none" stroke="#2a1024" stroke-opacity=".45" stroke-width=".7"') +
      // digital only: a cream line on the inner stripe that grows from the top through each minute
      '<path id="rgsec" pathLength="60" d="M94 15.150H155A17.850 17.850 0 0 1 172.850 33V79.800A17.850 17.850 0 0 1 155 97.650H33A17.850 17.850 0 0 1 15.150 79.800V33A17.850 17.850 0 0 1 33 15.150H94" fill="none" stroke="#fff6ea" stroke-width="1.5" stroke-dasharray="0 61"/>';
    return svg('0 0 ' + W + ' ' + H, s + AT.map(function (p, i) { return badge(i); }).join(''));
  }

  // ---- digital: each figure is one line in a 30 x 46 box, drawn as five nested stripes ----
  var S6 = 'M21.500 6.300C11.500 6.300 6.300 14 6.300 24V31A8.700 8.700 0 1 0 15 22.300C10.200 22.300 6.300 26.200 6.300 31';
  var LINE = ['M6.300 15V31A8.700 8.700 0 0 0 23.700 31V15A8.700 8.700 0 0 0 6.300 15Z', 'M7 6.300H17.500V46', 'M6.300 17.500V15A8.700 8.700 0 0 1 23.700 15C23.700 25 6.300 27.500 6.300 39.700H25.500',
    'M6.650 14.650A8.350 8.350 0 1 1 15 23A8.350 8.350 0 1 1 6.650 31.350', 'M20 46V6.800L6.800 30.500H29.500', 'M24.500 6.300H7.300V22.500H14.500A8.600 8.600 0 0 1 14.500 39.700H5.500', S6, 'M4.500 6.300H23.700C23.700 23 13 27 13 46',
    'M15 23A8.350 8.350 0 1 1 15.010 23A8.350 8.350 0 1 1 15 23Z', S6];
  var BAND = [[12.6, '#f58a50'], [9.9, '#f7a9c2'], [7.2, '#fff6ea'], [4.5, '#a69fdc'], [1.9, '#7fc0ea']];
  function digit(n) {
    var g = BAND.map(function (b, i) { return '<path class="rgd rgd' + i + '" d="' + LINE[n] + '" fill="none" stroke="' + b[1] + '" stroke-width="' + b[0] + '" stroke-linejoin="round"/>'; }).join('');
    return n === 9 ? '<g transform="rotate(180 15 23)">' + g + '</g>' : g;
  }
  function face() {
    var Z = 1, X = [20.5, 53, 105, 137.5];
    function dot(y) { return '<g transform="translate(94 ' + y + ')">' + [[5.2, 0], [4, 1], [2.8, 2], [1.5, 3]].map(function (d) { return '<circle r="' + d[0] + '" fill="' + BAND[d[1]][1] + '"/>'; }).join('') + '</g>'; }
    return '<svg class="rgdg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><g class="rgdm"><g class="rgdw">' + X.map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 25)scale(' + Z + ')"></g>'; }).join('') + dot(39) + dot(57) +
      '</g><text class="rgdt" x="94" y="84.5" text-anchor="middle"><tspan data-ap="1" fill="#f7a075"></tspan><tspan dx="3" data-date="1"></tspan></text></g></svg>';
  }
  function tick(d) {   // the current hour's petal or badge has a coloured middle
    var n = document.querySelectorAll('#clockface .rgh'), h = d.getHours() % 12, i;
    var l = document.getElementById('rgsec'); if (l && document.querySelector('.rgdg')) l.setAttribute('stroke-dasharray', d.getSeconds() + ' 61');
    for (i = 0; i < n.length; i++) n[i].classList.toggle('now', +n[i].getAttribute('data-h') === h);
  }

  // ---------------------------------------------------------------- styles
  var A = 'calc(var(--art) * ';
  var ALL = ['groove', 'groove-flip', 'groove-digital'].map(function (k) { return 'html.face-' + k; }), PL = ALL.slice(1);
  function each(L, s) { return L.map(function (p) { return p + ' ' + s; }).join(', '); }
  var BASE = '@font-face { font-family: "NP Caprasimo"; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    '.rgn { fill: ' + CREAM + '; transition: fill .6s; } .rgh.now .rgn { fill: #ee7f45; } .rgt { font: 400 6.4px "NP Caprasimo", Georgia, serif; fill: ' + INK + '; } .rgh.now .rgt { fill: #fff; }\n' +
    '.rgc { opacity: 0; } .rgw, .rgc { transform-box: view-box; transform-origin: 50px 50px; }\n' +
    '#clockface .rgh.evp .rgs { animation: rgrip .95s cubic-bezier(.3,.6,.3,1); } #clockface .rgh.evp .rgs2 { animation-delay: .07s; } #clockface .rgh.evp .rgs1 { animation-delay: .14s; } #clockface .rgh.evp .rgs0 { animation: rgripo .95s .21s cubic-bezier(.3,.6,.3,1); }\n' +
    '@keyframes rgrip { 0%, 100% { transform: scale(1); filter: none; } 28% { transform: scale(1.17); filter: brightness(1.12) saturate(1.25); } 62% { transform: scale(.95); } }\n' +
    '@keyframes rgripo { 0%, 100% { transform: scale(1); filter: none; } 28% { transform: scale(1.05); filter: brightness(1.1) saturate(1.35); } }\n' +
    'html.clock-ev .rgw { animation: rgspin var(--ev-dur) cubic-bezier(.35,0,.3,1) 1; } html.clock-ev .rgc { animation: rgbloom var(--ev-dur) ease-in-out 1; } html.clock-ev.ev-quarter .rgw { animation: none; } html.clock-ev.ev-quarter .rgc { animation: none; }\n' +
    '@keyframes rgspin { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } } @keyframes rgbloom { 0%, 100% { opacity: 0; transform: scale(.05); } 14%, 84% { opacity: .82; transform: scale(1); } }\n' +
    'html.clock-ev.ev-hour .rgb, html.clock-ev.ev-half .rgb { animation: rgroll var(--ev-dur) linear 1; } html.clock-ev .rgb1 { --o: 1; } html.clock-ev .rgb2 { --o: 2; } html.clock-ev .rgb3 { --o: 3; }\n' +
    'html.light .rgw, html.light .rgc, html.light .rgb { animation: none !important; }\n' +
    each(ALL, '#clockface') + ' { background: none !important; border: 0 !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; box-shadow: 0 ' + A + '.026) ' + A + '.07) rgba(34,10,28,.5), 0 ' + A + '.006) ' + A + '.014) rgba(34,10,28,.4) !important; }\n' +
    each(ALL, '#clockface::before') + ', ' + each(ALL, '#clockface::after') + ', ' + each(ALL, '#glass') + ' { display: none; }\n';
  var ROUND = BASE + 'html:root.face-groove.shape-circle #dial { inset: 0; border-radius: 50%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    // The middle is part of #analog (a chime looks for the petals there), so the weather and the time come up over it.
    'html.face-groove #analog { inset: 0; width: 100%; height: 100%; z-index: 0; } html.face-groove .hlow, html.face-groove .hhigh { filter: none; }\n' +
    'html.face-groove.face-analog #aweather, html.face-groove.face-analog #digital { color: ' + INK + '; text-shadow: none; } html.face-groove.face-analog #aweather { top: 28.5%; max-width: 42%; font-size: ' + A + '.023); } html.face-groove.face-analog #digital { top: 61%; font-size: ' + A + '.031); }\n';
  // the stripes round the window take each other's colours in turn
  var ROLL = [0, 1, 2, 3].map(function (k) { return '@keyframes rgroll' + k + ' { ' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (j) { return f(j * 12.5) + '% { fill: ' + P[((k - j) % 4 + 4) % 4] + '; }'; }).join(' ') + ' } html.clock-ev.ev-hour .rgb' + k + ', html.clock-ev.ev-half .rgb' + k + ' { animation-name: rgroll' + k + '; }'; }).join('\n') + '\n';
  var PLATE = BASE + ROLL + each(PL, '#clockface') + ' { border-radius: ' + A + '.165) !important; } ' + each(PL, '.rgs') + ' { transform-origin: 0 0; }\n' +
    each(PL.map(function (p) { return p.replace('html', 'html:root.face-plate.shape-rect'); }), '#dial') + ' { inset: 0; }\n' +
    each(PL, '#aweather') + ' { color: #ffe9dc; text-shadow: none; bottom: 19.5%; font-weight: 600; font-size: ' + A + '.029); max-width: 68%; }\n';
  var F = 'html.face-groove-flip ', RAD = A + '.03)';
  var FLIP = PLATE + 'html.face-groove-flip.has-wx #timeface { bottom: 10%; }\n' + F + '.fl { transform: scale(.88); gap: ' + A + '.012); }\n' +
    F + '.fc { font-family: "NP Caprasimo", Georgia, serif; font-weight: 400; font-size: ' + A + '.21); color: ' + INK + '; filter: drop-shadow(0 ' + A + '.008) ' + A + '.01) rgba(20,4,16,.55)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#fffaf2, #f8e6d8); border-radius: ' + RAD + ' ' + RAD + ' 0 0; box-shadow: inset 0 ' + A + '.003) 0 #fff; }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#fdeee1, #f3d3c4); border-radius: 0 0 ' + RAD + ' ' + RAD + '; }\n' +
    F + '.fc::after { background: #a8787a; height: ' + A + '.0028); }\n' +
    F + '.fc.fapc { font-family: inherit; font-weight: 800; font-size: ' + A + '.037); width: ' + A + '.1); color: #fff6ea; letter-spacing: 0; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: #f08a53; box-shadow: none; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: #e27741; } ' + F + '.fc.fapc::after { background: #9c4526; height: ' + A + '.002); }\n' +
    F + '.fcol { gap: ' + A + '.04); } ' + F + '.fcol i { width: ' + A + '.03); height: ' + A + '.03); background: radial-gradient(circle, #8fc6ea 0 26%, #fff6ea 28% 50%, #f3a3bd 52%); box-shadow: none; }\nhtml.lite.face-groove-flip .fc { filter: none; }\n';
  var DIG = PLATE + 'html:root.face-groove-digital #timeface { inset: 0; } .rgdg { display: block; width: 100%; height: 100%; }\n' +
    '.rgdt { font: 400 6.6px "NP Caprasimo", Georgia, serif; fill: #ffe9dc; letter-spacing: .15px; } .rgdm { transform: scale(.96); transform-origin: 94px 56px; } html.face-groove-digital.has-wx .rgdm { transform: scale(.92); transform-origin: 94px 21px; }\n' +
    '#timeface.h1 .rgdw { transform: translate(-16.2px, 0); } .rgd { animation: rgdraw .7s ease-out backwards; } .rgd1 { animation-delay: .08s; } .rgd2 { animation-delay: .16s; } .rgd3 { animation-delay: .24s; } .rgd4 { animation-delay: .32s; }\n' +
    '@keyframes rgdraw { from { opacity: 0; } } html.lite .rgd { animation: none; } @media (prefers-reduced-motion: reduce) { .rgd { animation: none; } }\n';

  // ---------------------------------------------------------------- chimes
  // An original soul groove: a seven-note tune on electric piano that climbs a step each bar, over bass, light drums and
  // a wah-wah guitar. One petal answers each note, so the hour's tune goes round the clock twice.
  function chimes(C) {
    function chord(s, t, a, len, vol) { a.forEach(function (n, i) { s.note(t + i * .012, 'epiano', n, len, vol); }); }
    return {
      hour: function () {
        var s = new C.Seq(), b = .56, k = 0;
        [[['D3', 'A3'], ['F4', 'C5'], ['A4', 'C5', 'D5', 'F5', 'D5', 'C5']], [['G2', 'D3'], ['F4', 'B4'], ['B4', 'D5', 'E5', 'G5', 'E5', 'D5']],
          [['C3', 'G3'], ['E4', 'B4'], ['E5', 'G5', 'B5', 'A5', 'G5', 'E5']], [['A2', 'E3'], ['G4', 'C#5'], ['G5', 'E5', 'C#5', 'E5', 'Bb4', 'A4']]].forEach(function (m, i) {
          var t = i * 4 * b;
          s.note(t, 'bass', m[0][0], .9, .26); s.note(t + 1.5 * b, 'bass', m[0][0], .4, .16); s.note(t + 2.5 * b, 'bass', m[0][1], .7, .2);
          chord(s, t, m[1], 1.5, .06); [1.5, 3.5, 3.75].forEach(function (x) { m[1].forEach(function (n) { s.note(t + x * b, 'wah', n, .16, .045); }); });
          s.hit(t, 'kick', .24); s.hit(t + 2.5 * b, 'kick', .18); s.hit(t + b, 'snare', .05); s.hit(t + 3 * b, 'snare', .05); [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].forEach(function (x) { s.hit(t + x * b, 'brush', x % 1 ? .035 : .02, .07); });
          [0, .5, 1, 2, 2.5, 3.25].forEach(function (x, j) { s.note(t + x * b, 'epiano', m[2][j], 1.1, .17, k++ % 12); });
        });
        var e = 16 * b; s.note(e, 'bass', 'D3', 3, .24); s.hit(e, 'kick', .24); chord(s, e, ['F4', 'A4', 'C5', 'E5'], 3.6, .09); ['D5', 'F5', 'A5', 'C6'].forEach(function (n, i) { s.note(e + .1 + i * .12, 'vib', n, 3, .09); }); s.note(e, 'wah', 'D4', .7, .06); s.cue(e, 'all');
        return s.done(12.4);
      },
      half: function () {
        var s = new C.Seq(), b = .56; s.note(0, 'bass', 'D3', .9, .24); chord(s, 0, ['F4', 'C5'], 1.6, .06); s.hit(0, 'kick', .2);
        ['A4', 'C5', 'D5', 'F5', 'D5', 'C5'].forEach(function (n, i) { s.note([0, .5, 1, 2, 2.5, 3.25][i] * b, 'epiano', n, 1.1, .17, i * 2); }); s.note(1.5 * b, 'wah', 'F4', .16, .06); s.note(3.5 * b, 'wah', 'F4', .16, .06);
        s.note(4 * b, 'bass', 'D3', 2.4, .22); chord(s, 4 * b, ['F4', 'A4', 'C5', 'E5'], 2.6, .09); s.cue(4 * b, 'all'); return s.done(4.8);
      },
      quarter: function () { var s = new C.Seq(); s.note(0, 'epiano', 'A4', 1, .17, 'pos'); s.note(.28, 'epiano', 'C5', 1, .17); s.note(.56, 'epiano', 'D5', 2, .18, 'pos'); s.note(.56, 'bass', 'D3', 1.4, .16); return s.done(2.3); },
      strike: { gap: 1.12, fn: function (s, t) { s.note(t, 'epiano', 'D4', 1.7, .2, 'hour'); s.note(t, 'bass', 'D3', 1, .2); } }
    };
  }
  NPFace.register('groove', { analog: analog, dial: dial, tick: tick, css: ROUND, chimes: chimes });
  NPFace.register('groove-flip', { dial: plate, tick: tick, css: FLIP, chimes: chimes });
  NPFace.register('groove-digital', { dial: plate, face: face, digit: digit, tick: tick, css: DIG, chimes: chimes });
})();
