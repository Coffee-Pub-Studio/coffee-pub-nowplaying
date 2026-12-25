// Clock faces: Paper Peaks. A box of stacked paper sheets, each cut a little wider than the one behind, with the background's
// folded mountains and their lake at the back of it. Twelve folded paper stars stand on the front sheet for the hours; the hour's
// own star is lit. Three clocks share the box, the stars and the chime: 'peaks' (hands), 'peaks-flip' (folded cards) and
// 'peaks-digital' (figures folded from a strip of paper, standing in the lake, while a paper boat crosses it once a minute).
// Pictures: public/themes/art/peaks-*.webp, made by tools/paper-peaks.py.
(function () {
  'use strict';
  var K = NPFace.kit, V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), FONT = '"NP Peaks", Figtree, sans-serif',
    // Overlock Black (SIL Open Font License 1.1, Copyright (c) 2011 Dario Manuel Muhafara), basic Latin.
    FILE = 'data:font/woff2;base64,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';
  function art(n) { return '/themes/art/peaks-' + n + V; }
  function f(n) { return Math.round(n * 100) / 100; }
  function N(n) { return 'calc(var(--art) * ' + n + ')'; }
  function poly(p, c) { return '<path d="M' + p + 'Z" fill="' + c + '"/>'; }

  // ---- things folded from paper ----
  // A star: ten folds, light and shade by turns. r = 1; the dark one behind it is its shadow.
  var STAR = (function () {
    var s = '', o = '', i, P = function (k) { var a = k * Math.PI / 5, r = k % 2 ? .46 : 1; return f(r * Math.sin(a)) + ' ' + f(-r * Math.cos(a)); }, C = ['#f3d3c4', '#fff6ea', '#e3b5b0', '#fff0e2', '#c98f9c', '#e9c0b6', '#b87f94', '#dcaab0', '#cf98a2', '#ffece0'];
    for (i = 0; i < 10; i++) { s += poly('0 0L' + P(i) + 'L' + P(i + 1), C[(i + 9) % 10]); o += (i ? 'L' : '') + P(i); }
    return { up: s, out: o };
  })();
  function star(i, x, y, r) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g data-h="' + i + '" class="paps"><circle class="papg" r="' + f(r * 2.3) + '" fill="url(#papG)"/><g transform="scale(' + r + ')"><path d="M' + STAR.out + 'Z" transform="translate(.13 .27)" fill="#080618" fill-opacity=".6"/>' + STAR.up +
      '<path class="papl" d="M' + STAR.out + 'Z" fill="#ffc46b"/></g></g></g>';
  }
  // A crane on the wing, flying to the right: about 12 across.
  function crane(x, y, s, d) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="papw" style="animation-delay:' + d + 's">' + poly('-.6 .2L-3.6 -5.6L2.2 -.2', '#c98f9c') + '</g>' +
      poly('-1.4 0L-6 -2.2L-.4 1.1', '#e3b5b0') + poly('1.6 -.1L5 -2.9L2.4 1', '#fff0e2') + poly('5 -2.9L6.5 -2.1L4.6 -2.2', '#f08a6c') + poly('-1.7 -.2L2.4 -.4L2.5 .9L.2 2L-1.6 .9', '#dcaab0') + poly('2.4 -.4L2.5 .9L.2 2', '#b87f94') +
      '<g class="papw" style="animation-delay:' + d + 's">' + poly('-1.4 .3L-1 -6.8L.5 -1.6L.9 .5', '#fff6ea') + poly('-1 -6.8L2.5 .3L.9 .5L.5 -1.6', '#f3cdbf') + '</g></g>';
  }
  function flock() { return '<g class="papf">' + crane(0, 0, 1, 0) + crane(-12, 4.6, .74, -.35) + crane(-10, -5.4, .62, -.7) + '</g>'; }
  function defs(shape) {
    return '<defs><radialGradient id="papG"><stop offset="0" stop-color="#ffd48c" stop-opacity=".95"/><stop offset=".45" stop-color="#ff9e5e" stop-opacity=".4"/><stop offset="1" stop-color="#ff8a50" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="papB" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".75"/><stop offset=".5" stop-color="#ff9c72" stop-opacity=".34"/><stop offset="1" stop-color="#ff7f6a" stop-opacity="0"/></radialGradient><clipPath id="papC">' + shape + '</clipPath></defs>';
  }
  function img(n) { return '<img class="papi" src="' + art(n) + '" alt="">'; }

  // ---- hands ----
  function dart(id, tip, wide, at, tail) {   // a long paper dart, folded down the middle
    var o = '50 ' + tip + 'L' + f(50 + wide) + ' ' + at + 'L50 ' + tail + 'L' + f(50 - wide) + ' ' + at;
    return '<g id="' + id + '" class="hand"><path d="M' + o + 'Z" fill="#120e2c" stroke="#120e2c" stroke-width="1.3" stroke-linejoin="round" stroke-opacity=".75"/>' +
      poly('50 ' + tip + 'L' + f(50 - wide) + ' ' + at + 'L50 ' + f(at - 2.4), '#fff8ee') + poly('50 ' + tip + 'L' + f(50 + wide) + ' ' + at + 'L50 ' + f(at - 2.4), '#f0b7a4') +
      poly('50 ' + f(at - 2.4) + 'L' + f(50 - wide) + ' ' + at + 'L50 ' + tail, '#eccabf') + poly('50 ' + f(at - 2.4) + 'L' + f(50 + wide) + ' ' + at + 'L50 ' + tail, '#c98290') + '</g>';
  }
  function analog() {
    var s = '', i, a;
    for (i = 0; i < 12; i++) { a = K.pol(43.4, i * 30); s += star(i, a[0], a[1], i % 3 ? 2.5 : 3.5); }
    return defs('<circle cx="50" cy="50" r="33.4"/>') + '<g clip-path="url(#papC)"><circle class="papb" cx="50" cy="52" r="36" fill="url(#papB)"/><g transform="translate(50 32)">' + flock() + '</g></g>' + s +
      '<g class="hlow">' + dart('hhour', 26, 3, 45, 54) + dart('hmin', 11.5, 2.3, 44, 55) + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M49.72 60L49.88 14H50.12L50.28 60Z" fill="#ff9a76"/><path d="M50 9.6L51.7 16.6L50 15.2L48.3 16.6Z" fill="#ffc2a4"/><path d="M50 9.6L51.7 16.6L50 15.2Z" fill="#e8765c"/></g></g>' +
      '<circle cx="50" cy="50" r="1.9" fill="#fff2e4" stroke="#120e2c" stroke-width=".5"/><circle cx="50" cy="50" r=".7" fill="#e8765c"/>';
  }

  // ---- the wide box for the Flip and Digital clocks, 188 x 112.8 ----
  var AT = [[94, 9.6], [136, 9.6], [178.3, 27], [178.3, 56.4], [178.3, 85.8], [136, 103.2], [94, 103.2], [52, 103.2], [9.7, 85.8], [9.7, 56.4], [9.7, 27], [52, 9.6]];
  function svg(cls, s) { return '<svg class="' + cls + '" viewBox="0 0 188 112.8" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  function plate() {
    return img('plate') + svg('papo', defs('<rect x="20.4" y="21.6" width="147.2" height="66" rx="7"/>') + '<g clip-path="url(#papC)"><rect class="papb" x="16" y="16" width="156" height="80" fill="url(#papB)"/><g transform="translate(94 30) scale(1.2)">' + flock() + '</g></g>' +
      AT.map(function (p, i) { return star(i, p[0], p[1], i % 3 ? 3 : 4.2); }).join(''));
  }

  // ---- digital ----
  function digit(n) {   // the figure, and the same one upside down in the lake
    var s = function (y) { return '<svg y="' + y + '" width="24" height="37" viewBox="' + n * 24 + ' 0 24 37"><image href="' + art('figures') + '" width="240" height="37" preserveAspectRatio="none"/></svg>'; };
    return '<g class="papn"><g transform="translate(0 48.4) scale(1 -.476)" opacity=".22">' + s(0) + '</g>' + s(0) + '</g>';
  }
  var X0 = 30, X1 = 158;
  function face() {
    return svg('papd', '<g class="papr">' + [29, 55.4, 90.6, 117].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 34.4) scale(1.15)"></g>'; }).join('') +
      [[47.4], [61.4]].map(function (y) { return '<g transform="translate(86.6 ' + y[0] + ')"><path d="M.4 -1.8L3.2 1.2L.4 4.2L-2.4 1.2Z" fill="#0a0820" fill-opacity=".5"/>' + poly('0 -2.8L2.8 0L0 2.8', '#d3a3a6') + poly('0 -2.8L-2.8 0L0 2.8', '#fff6e9') + '</g>'; }).join('') +
      '<text class="papa" data-ap="1" x="146.5" y="70.6"></text></g>' +
      '<g id="papboat" transform="translate(' + X0 + ' 79.6)"><g class="papk">' + '<path d="M-3 .9L3 .9L2.2 3.4L-2.2 3.4Z" fill="#fff0e2" fill-opacity=".16"/>' + poly('0 -4.4L-2.4 -.6L0 -.2', '#fff6ea') + poly('0 -4.4L2.4 -.6L0 -.2', '#e9b3a4') + poly('-4.7 -1.8L-2.9 .9L0 .9L0 -.4', '#ffe9da') + poly('4.7 -1.8L2.9 .9L0 .9L0 -.4', '#d98f86') + '</g></g>' +
      '<text class="papt" data-date="1" x="94" y="90.8" text-anchor="middle"></text>');
  }
  function tick(d) {
    var h = String(d.getHours() % 12), L = document.querySelectorAll('.paps'), i, b = document.getElementById('papboat'), s = d.getSeconds();
    for (i = 0; i < L.length; i++) L[i].classList.toggle('papnow', L[i].getAttribute('data-h') === h);
    if (b) { b.classList.toggle('papnew', s === 0); b.style.transform = 'translate(' + f(X0 + (X1 - X0) * s / 59) + 'px, 79.6px)'; b.style.opacity = s === 0 ? 0 : 1; }   // across the lake in a minute, one stroke a second
  }

  var A = 'html.face-peaks ', F = 'html.face-peaks-flip ', D = 'html.face-peaks-digital ', TXT = 'color: #fff1e4; font-family: ' + FONT + '; font-weight: 900; text-shadow: 0 0 .3em #14122e, 0 .06em .5em #14122e;';
  function both(s) { return F + s + ', ' + D + s; }
  var CORE = '@font-face { font-family: "NP Peaks"; font-weight: 900; src: url(' + FILE + ') format("woff2"); font-display: block; }\n' +
    '.papi { position: absolute; inset: 0; width: 100%; height: 100%; display: block; filter: drop-shadow(0 ' + N(.012) + ' ' + N(.02) + ' rgba(5,4,18,.65)); } html.lite .papi { filter: none; }\n' +
    '.papg, .papl { opacity: 0; transition: opacity 1.5s; } .papl { mix-blend-mode: multiply; } .papnow .papg { opacity: 1; } .papnow .papl { opacity: .75; }\n' +
    // A note folds its star open: it closes to a point, springs out lit, and settles.
    '.paps.evp { animation: papo 1.1s cubic-bezier(.2,.8,.3,1.1) 1; } .paps.evp .papg { transition: none; animation: papg 1.1s ease-out 1; }\n@keyframes papo { 0% { transform: scale(.3) rotate(-72deg); } 38% { transform: scale(1.35) rotate(6deg); } 100% { transform: none; } } @keyframes papg { 0% { opacity: 0; } 30% { opacity: 1; } }\n' +
    '.papb { opacity: 0; } html.clock-ev.ev-hour .papb, html.clock-ev.ev-half .papb { animation: papb var(--ev-dur) ease-in-out 1; } @keyframes papb { 0%, 100% { opacity: 0; } 25%, 75% { opacity: .85; } }\n' +
    '.papf { opacity: 0; } .papw { transform-origin: 0 .4px; } html.clock-ev .papw { animation: papw .7s ease-in-out infinite alternate; } @keyframes papw { from { transform: scaleY(1); } to { transform: scaleY(-.45); } }\n' +
    'html.clock-ev.ev-hour .papf { animation: papf calc(var(--ev-dur) * .5) linear 2; } html.clock-ev.ev-half .papf { animation: papf var(--ev-dur) linear 1; }\n' +
    'html.light .papf, html.light .papb, html.light .papw, html.light .paps.evp { animation: none !important; }\n@media (prefers-reduced-motion: reduce) { .papf, .papb, .papw, .paps.evp { animation: none !important; } }\n';
  function fly(name, w) { return '@keyframes ' + name + ' { 0% { opacity: 1; transform: translate(-' + w + 'px, 6px) rotate(-6deg); } 30% { transform: translate(-' + f(w * .4) + 'px, 0) rotate(-3deg); } 55% { transform: translate(' + f(w * .1) + 'px, -2.5px) rotate(2deg); } 80% { transform: translate(' + f(w * .62) + 'px, 1px) rotate(-3deg); } 100% { opacity: 1; transform: translate(' + f(w * 1.3) + 'px, -5px) rotate(-7deg); } }\n'; }
  var HANDS = A + '#dial, ' + A + '#analog { inset: 0; width: 100%; height: 100%; } ' + A + '#dial { background: none; box-shadow: none; border-radius: 0; overflow: visible; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' + A + '#glass { display: none; }\n' +
    'html.face-peaks.face-analog #aweather { top: 22.5%; max-width: 40%; } html.face-peaks.face-analog #aweather .wsub { font-size: .86em; } html.face-peaks.face-analog #digital { top: 62%; }\n' + A + '#aweather, ' + A + '#digital { ' + TXT + ' }\n';
  var TIME = 'html:root.face-peaks-flip.face-plate.shape-rect #dial, html:root.face-peaks-digital.face-plate.shape-rect #dial { inset: 0; overflow: visible; }\n' + both('#aweather') + ' { ' + TXT + ' font-size: ' + N(.027) + '; max-width: 66%; }\n';
  // Flip: cards of cream paper, each half with a fold across it.
  var R = N(.008), CARD = 'linear-gradient(118deg, #fff7ec 0 46%, #f4ddd0 46.4% 100%)', FOOT = 'linear-gradient(62deg, #f0d3c8 0 52%, #e2b9b4 52.4% 100%)';
  var FLIP = 'html:root.face-peaks-flip.face-time #timeface, html:root.face-peaks-flip.face-time.has-wx #timeface { bottom: 4%; }\n' + F + '#aweather { bottom: 19.5%; }\n' + F + '.fl { transform: scale(.82); }\n' +
    F + '.fc { font-family: ' + FONT + '; font-weight: 900; font-size: ' + N(.235) + '; color: #2c2856; filter: drop-shadow(0 ' + N(.007) + ' ' + N(.01) + ' rgba(6,4,24,.75)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: ' + CARD + '; border-radius: ' + R + ' ' + R + ' 0 0; box-shadow: inset 0 ' + N(.002) + ' 0 #fffdf8; }\n' + F + '.fc .l, ' + F + '.fc .fb { background: ' + FOOT + '; border-radius: 0 0 ' + R + ' ' + R + '; box-shadow: inset 0 ' + N(.014) + ' ' + N(.018) + ' rgba(120,60,90,.28); }\n' +
    F + '.fc::after { background: rgba(110,60,90,.75); height: ' + N(.0026) + '; }\n' + F + '.fc.fapc { font-size: ' + N(.05) + '; color: #fff4e8; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: linear-gradient(118deg, #f2937a 0 46%, #e57f6c 46.4%); box-shadow: none; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(62deg, #d86f63 0 52%, #c45f60 52.4%); box-shadow: none; }\n' +
    F + '.fcol i { width: ' + N(.026) + '; height: ' + N(.026) + '; border-radius: 0; background: linear-gradient(135deg, #fff6e9 50%, #d3a3a6 50%); transform: rotate(-45deg); box-shadow: ' + N(-.004) + ' ' + N(.004) + ' ' + N(.008) + ' rgba(6,4,24,.7); }\nhtml.lite.face-peaks-flip .fc { filter: none; }\n';
  var DIG = 'html:root.face-peaks-digital.face-time #timeface { inset: 0; }\n' + D + '#aweather { bottom: 14.2%; } html.face-peaks-digital.has-wx .papt { translate: 0 -2.4px; } html.face-peaks-digital.has-wx #papboat .papk { translate: 0 -2.4px; }\n' +
    '.papn { animation: papn .6s cubic-bezier(.2,.8,.3,1); transform-origin: 12px 32.8px; } @keyframes papn { from { opacity: 0; transform: scaleX(.12); } } html.lite .papn { animation: none; }\n' +
    '#papboat { transition: transform 1s linear, opacity .8s; } #papboat.papnew { transition: opacity .3s; } html.lite #papboat { transition: none; } .papk { animation: papk 3.4s ease-in-out infinite alternate; } @keyframes papk { from { transform: rotate(-4deg); } to { transform: translateY(.4px) rotate(4deg); } } html.lite .papk { animation: none; }\n' +
    '.papa, .papt { font-family: ' + FONT + '; font-weight: 900; } .papa { font-size: 8.6px; fill: #ffb394; } .papt { font-size: 5.4px; fill: #fff1e4; letter-spacing: .3px; } #timeface.h1 .papr { transform: translate(-13.4px, 0); }\n';

  // The chime: a little Alpine waltz on a zither, original. A rustle of paper as the box opens, then every note of the tune
  // unfolds the next star round the clock, while three paper cranes cross the sky inside.
  function chimes(C) {
    var B = .37, G = ['G2', 'B3', 'D4', 'G4'], D7 = ['D3', 'C4', 'F#4', 'A4'], C1 = ['C3', 'C4', 'E4', 'G4'];
    var BARS = [[G, ['D5', 1], ['G5', 1], ['B5', 1]], [G, ['D6', 2], ['B5', 1]], [D7, ['C6', 1], ['A5', 1], ['F#5', 1]], [D7, ['A5', 2], ['D5', 1]], [D7, ['F#5', 1], ['A5', 1], ['C6', 1]], [D7, ['E6', 1.5], ['D6', .5], ['C6', 1]], [G, ['B5', 1], ['D6', 1], ['B5', 1]], [G, ['G5', 2], ['D5', 1]],
      [C1, ['E5', 1], ['G5', 1], ['C6', 1]], [C1, ['E6', 2], ['C6', 1]], [D7, ['D6', 1], ['C6', 1], ['F#5', 1]]];
    function paper(s) { [0, .13, .27].forEach(function (t) { s.note(t, 'card', 440, .1, .09); }); }
    function play(s, t, list) {
      var k = 0;
      list.forEach(function (b, i) {
        var t0 = t + i * 3 * B, at = 0;
        s.note(t0, 'zither', b[0][0], 1.7, .12); [1, 2].forEach(function (q) { b[0].slice(1).forEach(function (n, j) { s.note(t0 + q * B + j * .012, 'zither', n, .5, .032); }); });
        b.slice(1).forEach(function (n) { s.note(t0 + at * B, 'zither', n[0], .7 + n[1] * .6, .136, ++k % 12); at += n[1]; });
      });
      var e = t + list.length * 3 * B;
      ['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5'].forEach(function (n, i) { s.note(e + i * .06, 'zither', n, 3.2, i === 8 ? .136 : .066); });
      s.cue(e + .5, 'all'); return e;
    }
    return {
      hour: function () { var s = new C.Seq(), e; paper(s); e = play(s, .5, BARS); s.cue(e + 1.7, 'hour'); return s.done(e + 3); },
      half: function () { var s = new C.Seq(), e; paper(s); e = play(s, .4, [BARS[0], BARS[1], BARS[10]]); return s.done(e + 2.4); },
      quarter: function () { var s = new C.Seq(); [['D5', 0], ['G5', B], ['B5', 2 * B]].forEach(function (n) { s.note(n[1], 'zither', n[0], 2, .15, 'pos'); }); return s.done(2.8); },
      strike: { gap: 1.1, fn: function (s, t) { ['G2', 'D3', 'G3', 'B3'].forEach(function (n, i) { s.note(t + i * .035, 'zither', n, 2.2, i ? .065 : .13, i ? null : 'hour'); }); } }
    };
  }
  NPFace.register('peaks', { analog: analog, dial: function () { return img('dial'); }, tick: tick, css: CORE + HANDS + fly('papfn', 50) + A + '.papf { animation-name: papfn !important; }\n', chimes: chimes });
  NPFace.register('peaks-flip', { dial: plate, tick: tick, css: CORE + TIME + FLIP + fly('papf', 92), chimes: chimes });
  NPFace.register('peaks-digital', { dial: plate, face: face, digit: digit, tick: tick, css: CORE + TIME + DIG + fly('papf', 92), chimes: chimes });
})();
