// Clock faces: New Wave. Three clocks from 1983: 'newwave' (dark glass in a neon ring), 'newwave-flip' (printed laminate with
// coloured cards) and 'newwave-digital' (double neon figures). The hours are twelve acrylic shapes, the ones in the New Wave
// background. On the hour the neon goes out, each note of a synth tune lights the next shape, and a neon zigzag strikes across
// the clock as the ring comes back on. Needs scenes/newwave.js.
(function () {
  'use strict';
  var W = window.NPWave, f = W.f, pol = NPFace.kit.pol, SANS = '"NP Outfit", "Outfit", sans-serif';
  var A = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  function mark(i, x, y, r) { var h = W.HOURS[i]; return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g class="nws" data-h="' + i + '">' + W.shape('nw', h[0], h[1], r, true) + '</g></g>'; }
  function svg(vb, s, c) { return '<svg class="' + (c || '') + '" viewBox="' + vb + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  function tube(d, w) { return W.off(d, w) + '<g class="nwon">' + W.neon(d, 'url(#nwN)', 'url(#nwM)', w) + '</g>'; }
  function bolt(d, w) { return '<g id="nwbolt" class="nwbolt">' + W.neon(d, '#ffd34f', '#fffbe6', w, 'pathLength="100"') + '</g>'; }
  var PRINT = W.print(40, 26, 1.25, 2.7, 11);

  // ---- hands ----
  function ringPath(r) { return 'M50 ' + (50 - r) + 'A' + r + ' ' + r + ' 0 1 1 49.99 ' + (50 - r) + 'Z'; }
  function dial() {
    return svg('0 0 100 100', '<defs>' + W.defs('nw') + '<radialGradient id="nwG" cx=".4" cy=".28" r=".85"><stop offset="0" stop-color="#2b2f63"/><stop offset=".5" stop-color="#161a3d"/><stop offset="1" stop-color="#090b20"/></radialGradient>' +
      '<linearGradient id="nwB" x2="1" y2="1"><stop offset="0" stop-color="#555a86"/><stop offset=".25" stop-color="#1b1e3c"/><stop offset=".7" stop-color="#0b0d20"/><stop offset="1" stop-color="#3a3f68"/></linearGradient>' +
      '<pattern id="nwP" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="scale(.5)">' + PRINT('#aeb4ff', .13) + '</pattern><linearGradient id="nwS" x1=".15" y1="0" x2=".6" y2=".8"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<circle cx="50" cy="50" r="49.5" fill="url(#nwB)"/><circle cx="50" cy="50" r="49.3" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".3"/><circle cx="50" cy="50" r="44" fill="url(#nwG)"/><circle cx="50" cy="50" r="44" fill="url(#nwP)"/>' +
      '<circle cx="50" cy="50" r="43.9" fill="none" stroke="#03040d" stroke-opacity=".7" stroke-width=".7"/>' + tube(ringPath(46.7), 1.15) +
      '<path d="M50 6.5A43.500 43.5 0 0 0 7.5 59C18 52 33 47 50 40.5S79 27 85 24.2A43.500 43.5 0 0 0 50 6.5Z" fill="url(#nwS)"/>' + bolt('M11 60L27 41L37 60L50 38L63 60L73 41L89 60', 1.3));
  }
  function analog() {
    var s = '<defs>' + W.defs('nw') + '</defs>', i, a, b, n = '';
    for (i = 0; i < 60; i++) { a = pol(42.6, i * 6); b = pol(i % 5 ? 41.7 : 40.9, i * 6); n += 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]); }
    s += '<path d="' + n + '" stroke="#e9ebff" stroke-opacity=".7" stroke-width=".3" stroke-linecap="round"/>';
    for (i = 0; i < 12; i++) { a = pol(35.3, i * 30); s += mark(i, a[0], a[1], i % 3 ? 3.3 : 4.3); }
    function hand(id, d, c, hi) { var C = W.COL[c]; return '<g id="' + id + '" class="hand"><path d="' + d + '" fill="' + C[0] + '" stroke="#070919" stroke-width="1.1" stroke-linejoin="round" paint-order="stroke"/><path d="' + hi + '" fill="' + C[2] + '" fill-opacity=".5"/></g>'; }
    return s + '<g class="hlow">' + hand('hhour', 'M50 25.5L54.400 52.5H45.600Z', 'yellow', 'M50 25.5L54.400 52.5H50Z') + hand('hmin', 'M48.700 14.5H51.300V55H48.700Z', 'cream', 'M50 14.5H51.300V55H50Z') + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M50 60V50C50 47 48.3 46 48.3 44S51.700 41 51.7 39S48.300 36 48.3 34S51.700 31 51.7 29S50 26 50 24V11" fill="none" stroke="#070919" stroke-width="1.3" stroke-linecap="round"/><path d="M50 60V50C50 47 48.3 46 48.3 44S51.700 41 51.7 39S48.300 36 48.3 34S51.700 31 51.7 29S50 26 50 24V11" fill="none" stroke="#ff5f98" stroke-width=".75" stroke-linecap="round"/><circle cx="50" cy="60" r="1.7" fill="#ff5f98" stroke="#070919" stroke-width=".4"/></g></g>' +
      '<circle cx="50" cy="50" r="3.2" fill="#3fc4f2" stroke="#070919" stroke-width=".5"/><path d="M47.900 48.6A2.600 2.6 0 0 1 51 47.6" stroke="#fff" stroke-opacity=".8" stroke-width=".45" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="1.1" fill="#11143a"/>';
  }

  // ---- the plates (188 x 108) ----
  function rr(x, y, w, h, r) { return 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z'; }
  function marks(ix, iy, r, gap) {   // gap = clear space round each shape, on the printed plate
    var X = [94, 137, 188 - ix, 188 - ix, 188 - ix, 137, 94, 51, ix, ix, ix, 51], Y = [iy, iy, 27, 54, 81, 108 - iy, 108 - iy, 108 - iy, 81, 54, 27, iy], s = '', i;
    if (gap) for (i = 0; i < 12; i++) s += '<circle cx="' + X[i] + '" cy="' + Y[i] + '" r="' + gap + '" fill="#f1ecd9"/>';
    for (i = 0; i < 12; i++) s += mark(i, X[i], Y[i], i % 3 ? r : r * 1.18); return s;
  }
  var GRAD = '<linearGradient id="nwK" x2=".5" y2="1"><stop offset="0" stop-color="#262a5a"/><stop offset=".55" stop-color="#121535"/><stop offset="1" stop-color="#080a1d"/></linearGradient>';
  function laminate() {   // cream laminate with a black print, a dark window with a neon line round it
    return svg('0 0 188 108', '<defs>' + W.defs('nw') + GRAD + '<pattern id="nwP" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="scale(.86)">' + PRINT('#15172c') + '</pattern><linearGradient id="nwE" x2=".3" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>' +
      '<path d="' + rr(0, 0, 188, 108, 12) + '" fill="#f3eedb"/><path d="' + rr(0, 0, 188, 108, 12) + '" fill="url(#nwP)"/><path d="' + rr(0, 0, 188, 108, 12) + '" fill="url(#nwE)" fill-opacity=".45"/><path d="' + rr(.4, .4, 187.2, 107.2, 11.6) + '" fill="none" stroke="#fff" stroke-width=".8"/><path d="' + rr(1.2, 1.2, 185.6, 105.6, 10.8) + '" fill="none" stroke="#000" stroke-opacity=".25" stroke-width=".5"/>' +
      '<path d="' + rr(16.5, 16.5, 155, 75, 8) + '" fill="#0a0c20" stroke="#fff" stroke-opacity=".8" stroke-width=".6"/><path d="' + rr(18, 18, 152, 72, 6.5) + '" fill="url(#nwK)"/>' + tube(rr(20.5, 20.5, 147, 67, 5), .9) + bolt(W.zigzag(26, 162, 54, 44, 8), 1.4) + marks(8.6, 8.6, 5.2, 7.7));
  }
  function slab() {   // dark glass with a neon tube round the edge
    return svg('0 0 188 108', '<defs>' + W.defs('nw') + GRAD + '<pattern id="nwP" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="scale(.62)">' + PRINT('#aeb4ff', .11) + '</pattern><linearGradient id="nwS" x2=".45" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".17"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + rr(0, 0, 188, 108, 12) + '" fill="url(#nwK)"/><path d="' + rr(0, 0, 188, 108, 12) + '" fill="url(#nwP)"/><path d="M12 0H120L58 108H12A12 12 0 0 1 0 96V12A12 12 0 0 1 12 0Z" fill="url(#nwS)"/><path d="' + rr(.4, .4, 187.2, 107.2, 11.6) + '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".5"/>' +
      tube(rr(3.4, 3.4, 181.2, 101.2, 9), 1.1) + bolt(W.zigzag(20, 168, 48, 52, 8), 1.6) + marks(14, 13.5, 4.3));
  }

  // ---- digital: one line bent into each figure, drawn as a pink tube outside and a bright one inside ----
  var LINE = ['M12 4C6.500 4 4 8 4 13V25C4 30 6.5 34 12 34S20 30 20 25V13C20 8 17.5 4 12 4Z', 'M6 10L13.500 4V34', 'M4 12.5C4 7 7 4 12 4S20 7 20 12C20 19 4 25 4 34H20', 'M4 4H19.500L11.500 15.5C17 15.5 20 19.5 20 24.5C20 30.5 16.5 34 11.5 34C7.500 34 5 32 4 29', 'M15.500 34V4L3.500 25H20.500',
    'M19 4H6.500L5 17.5C7 15.7 9 15 11.5 15C16.500 15 20 18.5 20 24.3C20 30.3 16.5 34 11.5 34C7.500 34 5 32 4 29', 'M16.500 4L6 19C4.700 21 4 22.7 4 25C4 30.5 7.2 34 12 34S20 30.5 20 25S16.800 16.2 12 16.2C9 16.2 7 17.4 5.5 19.7', 'M4 4H20L9.500 34', 'M12 17.5C7.700 17.5 5 14.8 5 10.7S7.700 4 12 4S19 6.6 19 10.7S16.300 17.5 12 17.5C7 17.5 4 20.8 4 25.7S7 34 12 34S20 30.6 20 25.7S17 17.5 12 17.5Z', ''];
  function digit(n) {
    var o = '<path d="' + LINE[n === 9 ? 6 : n] + '" fill="none" stroke-linecap="round" stroke-linejoin="round" ';
    function st(c, w, op) { return o + 'stroke="' + c + '" stroke-width="' + w + '" stroke-opacity="' + (op || 1) + '"/>'; }
    var g = '<g class="nwh">' + st('#ff4f93', 14, .06) + st('#ff4f93', 11, .1) + st('#ff4f93', 8.8, .2) + '</g>' + st('#ff4f93', 6.9) + st('#ffc4da', 6.3) + st('#ff4f93', 5.9) + st('#10122e', 5.2) + st('#22d6d6', 4.3, .28) + st('#22d6d6', 2.7) + st('#eafffd', 1.7);
    return n === 9 ? '<g transform="rotate(180 12 19)">' + g + '</g>' : g;
  }
  var SECS = W.zigzag(4, 136, 48.5, 5, 30);
  function face() {
    function dot(y) { return '<g transform="translate(59.5 ' + y + ')"><circle r="4.6" fill="#ffcf4d" fill-opacity=".16"/><circle r="2.3" fill="#ffcf4d"/><circle r="1.3" fill="#fffbe6"/></g>'; }
    return '<div class="nwd"><svg aria-hidden="true" viewBox="0 -2 140 56"><g class="nww">' + [2, 29, 66, 93].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 0)"></g>'; }).join('') + dot(13) + dot(25) + '<text class="nwap" data-ap="1" x="121" y="37.4"></text></g>' +
      W.off(SECS, .8) + '<g id="nwsec">' + W.neon(SECS, '#ffcf4d', '#fffbe6', .8, 'pathLength="60" stroke-dasharray="0 200"') + '</g></svg><div class="nwdt" data-date="1"></div></div>';
  }
  // the zigzag fills with light through each minute
  function tick(d) { var L = document.querySelectorAll('#nwsec path'), i, v = f(Math.max(.01, d.getSeconds() * 60 / 59)) + ' 200'; for (i = 0; i < L.length; i++) L[i].setAttribute('stroke-dasharray', v); }

  var ON = 'html.clock-ev ';
  var CORE = '@font-face { font-family: "NP Outfit"; font-weight: 600 800; src: url(' + W.FONT + ') format("woff2"); font-display: block; }\n' +
    '.nwl, .nwbolt { opacity: 0; }\n' + ON + '.nws.evp { animation: nwhop 1s cubic-bezier(.3,1.5,.5,1); } ' + ON + '.nws.evp .nwl { animation: nwlit 1.7s ease-out; }\n' +
    '@keyframes nwhop { 0% { transform: none; } 30% { transform: scale(1.45) rotate(120deg); } 100% { transform: rotate(360deg); } }\n@keyframes nwlit { 0% { opacity: 0; } 8%, 45% { opacity: 1; } 100% { opacity: 0; } }\n' +
    // the ring stutters out as the hour tune starts and strikes again on the last chord
    'html.ev-hour .nwon { animation: nwout var(--ev-dur, 11s) linear both; }\n@keyframes nwout { 0% { opacity: 1; } 1% { opacity: .2; } 2% { opacity: .8; } 3.5% { opacity: .06; } 70% { opacity: .06; } 71% { opacity: .9; } 72.5% { opacity: .25; } 74%, 100% { opacity: 1; } }\n' +
    'html.ev-half .nwon { animation: nwdip 1.6s linear; } html.ev-quarter .nwon { animation: nwdip 1s linear; } @keyframes nwdip { 0%, 100% { opacity: 1; } 8% { opacity: .2; } 16% { opacity: .9; } 24% { opacity: .3; } 40% { opacity: 1; } }\n' +
    '.nwbolt path { stroke-dasharray: 100 100; stroke-dashoffset: 100; } .nwbolt.evp { animation: nwbf 2.6s linear; } .nwbolt.evp path { animation: nwbd .45s ease-out both; }\n@keyframes nwbf { 0%, 24% { opacity: 1; } 28% { opacity: .35; } 32%, 60% { opacity: 1; } 100% { opacity: 0; } }\n@keyframes nwbd { to { stroke-dashoffset: 0; } }\n' +
    'html.light .nws.evp { animation: none; }\n';
  var L = 'html.face-newwave ';
  var HANDS = L + '#dial { inset: 1.5%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; } ' + L + '#analog { inset: 1.5%; width: 97%; height: 97%; } ' + L + '#glass { display: none; }\n' +
    L + '#aweather, ' + L + '#digital { color: #fff; font-family: ' + SANS + '; text-shadow: 0 .05em .3em #070919; } ' + L + '#aweather { max-width: 40%; } ' + L + '#aweather .wsub { font-size: .9em; } ' + L + '#digital .dap { color: #ff9dc0; } ' + L + '#digital .ddt { color: #8ff0ee; opacity: 1; }\n';
  var FB = ['flip', 'digital'].map(function (k) { return 'html.face-newwave-' + k + ' #aweather'; }).join(', ');
  var PLATE = FB + ' { color: #fff; font-family: ' + SANS + '; font-weight: 600; font-size: ' + A(.032) + '; max-width: 66%; text-shadow: 0 .05em .3em #070919; }\n';
  var F = 'html.face-newwave-flip ', CARD = [['pink', '#3a0a20'], ['yellow', '#33240a'], ['cyan', '#06283a'], ['mint', '#0a3018']];
  function dotted(c) { return 'radial-gradient(circle, ' + c + ' 26%, #0000 30%) 0 0 / ' + A(.013) + ' ' + A(.013); }
  function card(sel, c, ink) {
    var C = W.COL[c];
    return F + sel + ' { color: ' + ink + '; }\n' + F + sel + ' .u, ' + F + sel + ' .fu { background: linear-gradient(' + C[1] + ', ' + C[0] + ' 45%); }\n' + F + sel + ' .l, ' + F + sel + ' .fb { background: linear-gradient(#0000, #0002), ' + dotted(C[2] + '66') + ', ' + C[0] + '; }\n';
  }
  var FLIP = F + '.fl { transform: scale(.78); } html.face-newwave-flip.has-wx #timeface { bottom: 9%; } html.face-newwave-flip.face-plate #aweather { bottom: 25%; }\n' +
    F + '.fc { font-family: ' + SANS + '; font-weight: 800; font-size: ' + A(.225) + '; font-variant-numeric: lining-nums tabular-nums; filter: drop-shadow(' + A(.003) + ' ' + A(.007) + ' ' + A(.004) + ' #000b); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { box-shadow: inset 0 ' + A(.002) + ' 0 #fffc; border-radius: ' + A(.012) + ' ' + A(.012) + ' 0 0; }\n' + F + '.fc .l, ' + F + '.fc .fb { box-shadow: inset 0 ' + A(-.002) + ' 0 #0004; border-radius: 0 0 ' + A(.012) + ' ' + A(.012) + '; }\n' +
    F + '.fc::after { background: #0a0c20; height: ' + A(.0042) + '; }\n' + F + '.fc.fapc { font-weight: 800; font-size: ' + A(.05) + '; }\n' +
    CARDS() + F + '.nwl > :last-child { opacity: 0; }\n' + F + '.fcol i { width: ' + A(.026) + '; height: ' + A(.026) + '; background: #f6f1dc; box-shadow: 0 0 ' + A(.012) + ' #f6f1dc88; } ' + F + '.fcol i + i { border-radius: 0; transform: rotate(45deg) scale(.86); }\nhtml.lite.face-newwave-flip .fc { filter: none; }\n';
  function CARDS() { return [1, 2, 4, 5].map(function (n, i) { return card('.fc:nth-child(' + n + ')', CARD[i][0], CARD[i][1]); }).join('') + card('.fc.fapc', 'cream', '#23264a'); }
  var DIG = 'html.face-newwave-digital .nwbolt > g { opacity: .55; } .nwd { width: 66%; text-align: center; } .nwd svg { display: block; width: 100%; overflow: visible; } html.face-newwave-digital.has-wx #timeface { bottom: 10%; } html.has-wx .nwd { width: 57%; } html.face-newwave-digital.face-plate #aweather { bottom: 23.5%; }\n' +
    '.nwap { font: 800 8.5px ' + SANS + '; fill: #ffcf4d; } .nwdt { margin-top: ' + A(.008) + '; font: 700 ' + A(.034) + '/1.2 ' + SANS + '; letter-spacing: .05em; color: #fff; text-transform: uppercase; text-shadow: 0 0 .5em #22d6d6aa; }\n#timeface.h1 .nww { transform: translate(-13px, 0); }\n';

  // The chime: an original synth tune, F minor lifting to A flat major. Every melody note lights the next shape round the clock.
  function chimes(C) {
    var b = .5;   // 120 beats a minute
    function pad(s, t, N, len, vol) { N.forEach(function (n) { s.note(t, 'strings', n, len, vol); }); }
    function bass(s, t, n, k) { for (var i = 0; i < k; i++) s.note(t + i * b / 2, 'synth', n + (i % 2 ? '3' : '2'), .16, i % 2 ? .07 : .12); }
    function beat(s, t, k, v) { for (var i = 0; i < k; i++) s.hit(t + i * b, i % 2 ? 'gate' : 'kick', i % 2 ? v * .62 : v, .3); }
    return {
      hour: function () {
        var s = new C.Seq(), i, z = .5;
        [['F', ['F3', 'Ab3', 'C4']], ['Db', ['F3', 'Ab3', 'Db4']], ['Eb', ['G3', 'Bb3', 'Eb4']]].forEach(function (c, k) { pad(s, z + k * 4 * b, c[1], 4 * b, .05); bass(s, z + k * 4 * b, c[0], 8); });
        beat(s, z + 4 * b, 8, .24);
        // four notes a bar, the third held back
        ['C5', 'Eb5', 'F5', 'C5', 'Ab5', 'F5', 'Eb5', 'Db5', 'Bb4', 'Eb5', 'G5', 'Bb5'].forEach(function (n, k) { var t = z + (Math.floor(k / 4) * 4 + [0, .75, 1.5, 2.5][k % 4]) * b; s.note(t, 'synth', n, k % 4 === 3 ? .6 : .34, .15, (k + 1) % 12); s.note(t, 'bell', n, .9, .035); });
        var e = z + 12 * b; pad(s, e, ['Ab2', 'Eb3', 'C4', 'Eb4'], 2.7, .06); s.hit(e, 'kick', .26, .3); s.hit(e, 'gate', .14, .3); s.note(e, 'synth', 'Ab2', 1.2, .13, '#nwbolt'); s.cue(e, 'all');
        ['Ab4', 'C5', 'Eb5', 'Ab5', 'C6'].forEach(function (n, k) { s.note(e + k * b / 4, 'synth', n, .9, .09); });
        return s.done(e + 2.9);
      },
      half: function () {
        var s = new C.Seq(); pad(s, 0, ['F3', 'Ab3', 'Db4'], 2 * b * 2, .05); pad(s, 4 * b, ['Ab3', 'C4', 'Eb4'], 1.8, .05); bass(s, 0, 'Db', 8); s.note(4 * b, 'synth', 'Ab2', .9, .12);
        [['Ab5', 0, 1], ['F5', .75, 2], ['Eb5', 1.5, 3], ['Bb4', 2.5, 4], ['C5', 4, 6]].forEach(function (x) { s.note(x[1] * b, 'synth', x[0], x[1] === 4 ? 1.2 : .36, .15, x[2]); });
        s.cue(4 * b, '#nwbolt'); return s.done(4.2);
      },
      quarter: function () { var s = new C.Seq(); [['Ab5', 0], ['Eb5', .75], ['C5', 1.5]].forEach(function (x, i) { s.note(x[1] * b, 'synth', x[0], i === 2 ? .9 : .3, .14, i ? null : 'pos'); }); return s.done(2); },
      strike: { gap: 1, fn: function (s, t) { s.note(t, 'synth', 'Ab3', .7, .16, 'hour'); s.note(t, 'bell', 'Ab4', 1.4, .06); s.note(t, 'synth', 'Ab2', .5, .1); } }
    };
  }
  NPFace.register('newwave', { analog: analog, dial: dial, css: CORE + HANDS, chimes: chimes });
  NPFace.register('newwave-flip', { dial: laminate, css: CORE + PLATE + FLIP, chimes: chimes });
  NPFace.register('newwave-digital', { dial: slab, face: face, digit: digit, tick: tick, css: CORE + PLATE + DIG, chimes: chimes });
})();
