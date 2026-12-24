// Clock faces: Soft Corners. A satin body with soft corners and twelve little lit openings for the hours, each one a
// room of light like the background. The window of the current hour stays lit; a chime lights one window a note.
// Three clocks share the windows and the chime: 'softrooms' (hands), 'softrooms-flip', 'softrooms-digital'.
(function () {
  // M PLUS Rounded 1c ExtraBold (SIL Open Font License), Latin letters and figures only.
  var FONT = 'data:font/woff2;base64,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';
  var HUE = ['#ffd592', '#ffb884', '#ff9a78', '#f58383', '#e585a0', '#c08fc0', '#98a2dc', '#78b6e4', '#6accd8', '#7cd6ba', '#acdc9e', '#e6dc94'];
  function f(n) { return Math.round(n * 100) / 100; }
  function sq(a, r, x) { return '<rect x="' + f(-a) + '" y="' + f(-a) + '" width="' + f(a * 2) + '" height="' + f(a * 2) + '" rx="' + f(r) + '" ' + x + '/>'; }
  function mix(h, k, w) { var n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(v + ((w ? 255 : 0) - v) * k); }); return 'rgb(' + c + ')'; }
  function dim(h, k) { var n = parseInt(h.slice(1), 16), p = [42, 30, 52]; return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (v, i) { return Math.round(v + (p[i] - v) * k); }) + ')'; }   // unlit: sinks to plum, not black
  // One window: a recess, then three steps of light. .sfl is the same light at full strength, faded in by the chime.
  function win(h, x, y, s) {
    var a = s / 2, c = HUE[h];
    function steps(k) { return sq(a * .84, a * .5, 'fill="' + (k ? mix(c, .3) : dim(c, .78)) + '"') + sq(a * .6, a * .36, 'fill="' + (k ? mix(c, .06) : dim(c, .6)) + '"') + sq(a * .34, a * .2, 'fill="' + (k ? mix(c, .55, 1) : dim(c, .36)) + '"'); }
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')" data-h="' + h + '" class="sfh">' +
      '<circle class="sfg" r="' + f(s * 1.75) + '" fill="url(#sfG' + h + ')"/>' +
      sq(a, a * .62, 'fill="#0d0d15"') + '<path d="M' + f(-a * .55) + ' ' + f(a + .12) + 'H' + f(a * .55) + '" stroke="#fff" stroke-opacity=".26" stroke-width=".28" stroke-linecap="round"/>' +
      steps(0) + '<g class="sfl">' + steps(1) + '</g></g>';
  }
  function glows() {
    return HUE.map(function (c, h) { return '<radialGradient id="sfG' + h + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".8"/><stop offset=".45" stop-color="' + c + '" stop-opacity=".26"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }).join('');
  }
  function defs() {
    return '<defs>' +
      '<linearGradient id="sfB" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#514d5e"/><stop offset=".45" stop-color="#37343f"/><stop offset="1" stop-color="#22202b"/></linearGradient>' +
      '<linearGradient id="sfW" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#191823"/><stop offset="1" stop-color="#2b2935"/></linearGradient>' +
      '<linearGradient id="sfE" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".35" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>' +
      '<linearGradient id="sfU" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".6" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".34"/></linearGradient></defs>';
  }
  function rect(i, W, H, r, x) { return '<rect x="' + i + '" y="' + i + '" width="' + f(W - 2 * i) + '" height="' + f(H - 2 * i) + '" rx="' + r + '" ' + x + '/>'; }
  // The body: a satin block with a rounded shoulder, and a well stepped down into it. rings = the steps, which carry a
  // ripple of light on the hour (#sfr0-2).
  function body(W, H, R, well, wr, step) {
    var s = rect(0, W, H, R, 'fill="url(#sfB)"') + rect(.3, W, H, R - .3, 'fill="none" stroke="url(#sfE)" stroke-width=".6"') + rect(1.7, W, H, R - 1.5, 'fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="2.2"'), i;
    for (i = 0; i < 3; i++) s += rect(well + i * step, W, H, f(wr - i * step * .8), 'fill="url(#sfW)" stroke="url(#sfU)" stroke-width=".45"') + rect(f(well + i * step + .5), W, H, f(wr - i * step * .8 - .4), 'id="sfr' + i + '" class="sfr" fill="none" stroke="' + ['#ff9a78', '#ffc58e', '#fff0cf'][i] + '" stroke-width="1"');
    return s;
  }
  function svg(vb, s) { return '<svg viewBox="' + vb + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">' + defs() + s + '</svg>'; }

  // ---- hands ----
  var WELL = 17.6, WR = 15;
  function edge(deg, a, r) {   // where a ray from the centre meets a soft-cornered square (half width a)
    var t = deg * Math.PI / 180, dx = Math.sin(t), dy = -Math.cos(t), lo = 0, hi = a * 1.5, i;
    for (i = 0; i < 24; i++) { var m = (lo + hi) / 2, x = Math.max(Math.abs(dx * m) - a + r, 0), y = Math.max(Math.abs(dy * m) - a + r, 0); if (Math.hypot(x, y) < r) lo = m; else hi = m; }
    return [50 + dx * lo, 50 + dy * lo];
  }
  function dial() {
    var s = body(100, 100, 25, WELL, WR, 1.5), i, p;
    for (i = 0; i < 60; i++) { p = edge(i * 6, 28, 12); s += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + (i % 5 ? .22 : .42) + '" fill="#fff" fill-opacity="' + (i % 5 ? .38 : .75) + '"/>'; }
    return svg('0 0 100 100', s);
  }
  function hand(id, tip, w, tail, slot) {
    var x = 50 - w / 2, g = '<g id="' + id + '" class="hand">';
    return g + '<rect x="' + f(x) + '" y="' + tip + '" width="' + w + '" height="' + (tail - tip) + '" rx="' + w / 2 + '" fill="url(#sfH)"/>' +
      '<rect x="' + f(x + .25) + '" y="' + (tip + .25) + '" width="' + f(w - .5) + '" height="' + (tail - tip - .5) + '" rx="' + (w / 2 - .25) + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".3"/>' +
      '<rect x="' + f(50 - slot / 2) + '" y="' + f(tip + w * .42) + '" width="' + slot + '" height="' + f((46 - tip) * .55) + '" rx="' + slot / 2 + '" fill="url(#sfS)"/></g>';
  }
  function analog() {   // the windows are here, not on the dial, because a chime looks for hour marks among the hands
    var w = '', i, p; for (i = 0; i < 12; i++) { p = edge(i * 30, 40.6, 15); w += win(i, p[0], p[1], i % 3 ? 8.2 : 10.6); }
    return '<defs>' + glows() + '<linearGradient id="sfH"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#f3e7d6"/><stop offset="1" stop-color="#cdbba8"/></linearGradient>' +
      '<linearGradient id="sfS" x2="0" y2="1"><stop offset="0" stop-color="#f0805f"/><stop offset="1" stop-color="#ffc48c"/></linearGradient>' +
      '<linearGradient id="sfC" x2=".3" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#cfbda9"/></linearGradient></defs>' + w +
      '<g class="hlow">' + hand('hhour', 27.5, 5.6, 56, 1.9) + hand('hmin', 18.6, 3.9, 57, 1.2) + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M50 57V20.5" stroke="#ff8a66" stroke-width=".9" stroke-linecap="round"/><rect x="48.5" y="56" width="3" height="6.4" rx="1.5" fill="#ff8a66"/></g></g>' +
      '<rect x="46.1" y="46.1" width="7.8" height="7.8" rx="2.9" fill="url(#sfC)" stroke="#fff" stroke-opacity=".6" stroke-width=".25"/><rect x="48.2" y="48.2" width="3.6" height="3.6" rx="1.35" fill="#ff8a66"/>';
  }

  // ---- the plate for the flip and digital clocks (188 x 112.8, the box's own shape) ----
  var AT = [[94, 10.4], [135, 10.4], [172.3, 15.7], [177.6, 56.4], [172.3, 97.1], [135, 102.4], [94, 102.4], [53, 102.4], [15.7, 97.1], [10.4, 56.4], [15.7, 15.7], [53, 10.4]];
  function plate() { return svg('0 0 188 112.8', '<defs>' + glows() + '</defs>' + body(188, 112.8, 27, 19.4, 14, 1.5) + AT.map(function (p, i) { return win(i, p[0], p[1], i % 3 ? 9.2 : 12); }).join('')); }

  // ---- digital: figures cut into the body as deep channels, with the light at the bottom ----
  var S6 = 'M19 5H11Q5 5 5 11V31Q5 37 11 37H15Q21 37 21 31V27Q21 21 15 21H5', LINE = ['M11 5H15Q21 5 21 11V31Q21 37 15 37H11Q5 37 5 31V11Q5 5 11 5Z', 'M8 5H14.5V37',
    'M5 5H15Q21 5 21 11V15Q21 21 15 21H11Q5 21 5 27V37H21', 'M5 5H15Q21 5 21 11V15Q21 21 15 21H10M15 21Q21 21 21 27V31Q21 37 15 37H5', 'M5 5V18Q5 24 11 24H21M21 5V37',
    'M21 5H5V21H15Q21 21 21 27V31Q21 37 15 37H5', S6, 'M5 5H21V10Q21 14 18.5 18Q14 26 14 37',
    'M11 5H15Q21 5 21 11V15Q21 21 15 21H11Q5 21 5 15V11Q5 5 11 5ZM11 21H15Q21 21 21 27V31Q21 37 15 37H11Q5 37 5 31V27Q5 21 11 21Z', S6];
  var BAND = [[8.6, '#0c0c14'], [7.4, 'url(#sfD0)'], [4.7, 'url(#sfD1)'], [2.1, '#fff1d6']];
  function digit(n) {
    var g = BAND.map(function (b, i) { return '<path d="' + LINE[n] + '" fill="none" stroke="' + b[1] + '" stroke-width="' + b[0] + '" stroke-linecap="round" stroke-linejoin="round"' + (i ? ' class="sfd"' : '') + '/>'; }).join('');
    return n === 9 ? '<g transform="rotate(180 13 21)">' + g + '</g>' : g;
  }
  function face() {
    function grad(id, a, b) { return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="40"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
    function dot(y) { return '<g transform="translate(65 ' + y + ')">' + sq(3, 1.8, 'fill="#0c0c14"') + '<g class="sfo">' + sq(2.5, 1.5, 'fill="#c0566a"') + sq(1.7, 1, 'fill="#ff9a78"') + sq(.8, .5, 'fill="#fff1d6"') + '</g></g>'; }
    return '<div class="sfdg"><svg aria-hidden="true" viewBox="0 0 130 42" overflow="visible"><defs>' + grad('sfD0', '#a8475f', '#6b4a7c') + grad('sfD1', '#ffb27f', '#ee7f78') + '</defs><g class="sfdw">' +
      [2, 31, 73, 102].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 0)"></g>'; }).join('') + dot(14) + dot(28) + '</g></svg><div class="sfdt"><span data-ap="1"></span><i></i><span data-date="1"></span></div></div>';
  }
  // The window of the current hour stays lit; on the digital clock the windows also count the minute, five seconds each.
  function tick(d) {
    var n = document.querySelectorAll('#clockface .sfh'), h = d.getHours() % 12, k = d.getSeconds() / 5, dg = !!document.querySelector('.sfdg'), i;
    for (i = 0; i < n.length; i++) { var x = +n[i].getAttribute('data-h'); n[i].classList.toggle('now', dg ? x <= k : x === h); }
  }

  var CORE = '@font-face { font-family: "NP Rounded"; font-weight: 800; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    '.sfg, .sfl, .sfr { opacity: 0; } .sfl { transition: opacity .8s; } .sfh.now .sfl { opacity: 1; } .sfg { transition: opacity .8s; } .sfh.now .sfg { opacity: .55; }\n' +
    'html.clock-ev .sfh .sfl, html.clock-ev .sfh .sfg { transition: none; } html.clock-ev .sfh.evp .sfl { animation: sflit 3.4s ease-out; } html.clock-ev .sfh.evp .sfg { animation: sflit 3s ease-out; } html.clock-ev .sfr.evp { animation: sfrip 2.4s ease-out; }\n' +
    '@keyframes sflit { 0% { opacity: 0; } 9% { opacity: 1; } 50% { opacity: .8; } 100% { opacity: 0; } }\n@keyframes sfrip { 0% { opacity: 0; } 18% { opacity: .85; } 100% { opacity: 0; } }\n' +
    '@media (prefers-reduced-motion: reduce) { .sfo { animation: none !important; } }\n';
  var ALL = ['softrooms', 'softrooms-flip', 'softrooms-digital'].map(function (k) { return 'html.face-' + k; });
  function each(L, s) { return L.map(function (p) { return p + ' ' + s; }).join(', '); }
  var P = ALL.slice(1);
  var BASE = each(ALL, '#clockface') + ' { background: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; box-shadow: 0 calc(var(--art) * .03) calc(var(--art) * .08) rgba(8,6,18,.5), 0 calc(var(--art) * .006) calc(var(--art) * .015) rgba(8,6,18,.4) !important; }\n' +
    each(ALL, '#glass') + ' { display: none; }\n' + each([ALL[0].replace('html', 'html:root.shape-circle')].concat(ALL.slice(1).map(function (k) { return k.replace('html', 'html:root.face-plate.shape-rect'); })), '#dial') + ' { inset: 0; border-radius: 0; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' + each(ALL, '#aweather') + ', ' + each(ALL, '#digital') + ' { color: #f7eee2; }\n' +
    'html.face-softrooms #clockface { border-radius: 25% !important; } html.face-softrooms #analog { inset: 0; width: 100%; height: 100%; } html.face-softrooms #aweather { top: 27%; max-width: 46%; } html.face-softrooms #digital { top: 62%; }\n' +
    each(P, '#clockface') + ' { border-radius: calc(var(--art) * .1436) !important; }\n' + each(P, '#aweather') + ' { bottom: 24.5%; font-weight: 600; font-size: calc(var(--art) * .027); }\n';
  var F = 'html.face-softrooms-flip ', R = 'calc(var(--art) * .042)';
  var FLIP = 'html.face-softrooms-flip.has-wx #timeface { bottom: 9%; }\n' + F + '.fl { transform: scale(.8); gap: calc(var(--art) * .013); }\n' +
    F + '.fc { font-family: "NP Rounded", "Arial Rounded MT Bold", sans-serif; font-weight: 800; font-size: calc(var(--art) * .2); color: #2b2733; filter: drop-shadow(0 calc(var(--art) * .008) calc(var(--art) * .012) rgba(0,0,0,.5)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#fff8ec, #efe2d0); border-radius: ' + R + ' ' + R + ' 0 0; box-shadow: inset 0 calc(var(--art) * .003) 0 #fff; }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#f7ebda, #dccab6); border-radius: 0 0 ' + R + ' ' + R + '; box-shadow: inset 0 calc(var(--art) * -.004) calc(var(--art) * .004) #b9a48f88; }\n' +
    F + '.fc::after { background: #8b7a6c; opacity: .55; height: calc(var(--art) * .0026); }\n' +
    F + '.fc.fapc { font-size: calc(var(--art) * .042); width: calc(var(--art) * .1); color: #fff8ec; --k: 1; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: #ee8466; box-shadow: inset 0 calc(var(--art) * .002) 0 #ffc3a6; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: #dc6f58; box-shadow: none; } ' + F + '.fc.fapc::after { background: #7d3a35; }\n' +
    F + '.fcol { gap: calc(var(--art) * .045); } ' + F + '.fcol i { width: calc(var(--art) * .026); height: calc(var(--art) * .026); border-radius: 32%; background: #ff9a78; box-shadow: 0 0 calc(var(--art) * .02) #ff9a7888; }\nhtml.lite.face-softrooms-flip .fc { filter: none; }\n';
  var DIG = 'html.face-softrooms-digital.has-wx #timeface { bottom: 9%; } .sfdg { width: 55%; text-align: center; } .sfdg svg { display: block; width: 100%; overflow: visible; }\n' +
    '.sfd { animation: sfon 1.1s ease-out; } @keyframes sfon { 0% { opacity: 0; } 100% { opacity: 1; } } .sfo { animation: sfco 2s ease-in-out infinite; } @keyframes sfco { 50% { opacity: .3; } }\n' +
    '.sfdt { display: flex; gap: .6em; align-items: center; justify-content: center; font: 800 calc(var(--art) * .031)/1.2 "NP Rounded", "Arial Rounded MT Bold", sans-serif; color: #ffe9cf; margin-top: calc(var(--art) * .016); } .sfdt i { width: .3em; height: .3em; border-radius: 32%; background: #ff9a78; }\n' +
    '#timeface.h1 .sfdw { transform: translate(-15px, 0); }\nhtml.lite .sfd, html.lite .sfo, html.light .sfo { animation: none; }\n';

  // The chime: an original lullaby in three-time on a felt-soft vibraphone, one note a window, over low held chords.
  function chimes(C) {
    function pad(s, t, a, len, vol) { a.forEach(function (n) { s.note(t, 'soft', n, len, vol); }); }
    function ripple(s, t) { for (var i = 0; i < 3; i++) s.cue(t + i * .16, '#sfr' + i); }
    return {
      hour: function () {
        var s = new C.Seq(), b = .44, T = ['F4', 'C5', 'A4', 'E5', 'D5', 'A4', 'Bb4', 'F5', 'D5', 'G5', 'E5', 'C5'];
        [['F3', 'C4'], ['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['C3', 'G3', 'Bb3']].forEach(function (c, i) { pad(s, i * 3 * b, c, 2.2, .13); ripple(s, i * 3 * b); });
        T.forEach(function (n, i) { s.note(i * b, 'vib', n, 2, .2, i); });
        pad(s, 12 * b + .1, ['F3', 'C4', 'A4'], 4.4, .12); ['F4', 'A4', 'C5', 'E5', 'G5'].forEach(function (n, i) { s.note(12 * b + .1 + i * .11, 'vib', n, 3.6, .13, i ? null : 'all'); }); ripple(s, 12 * b + .2);
        return s.done(9.4);
      },
      half: function () { var s = new C.Seq(); pad(s, 0, ['Bb2', 'F3', 'D4'], 2, .12); pad(s, 1.32, ['F3', 'C4'], 3, .12); [['D5', 0], ['F5', 2], ['D5', 4], ['C5', 6], ['A4', 8], ['F4', 10]].forEach(function (x, i) { s.note(i * .44, 'vib', x[0], 2, .2, x[1]); }); ripple(s, 1.32); return s.done(4.6); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'vib', 'C5', 1.8, .2, 'pos'); s.note(.4, 'vib', 'F5', 2.2, .18); s.note(.4, 'soft', 'F3', 1.8, .11); return s.done(2.4); },
      strike: { gap: 1.25, fn: function (s, t) { s.note(t, 'vib', 'F4', 2, .2, 'hour'); s.note(t, 'soft', 'F3', 1.4, .14); } }
    };
  }
  NPFace.register('softrooms', { analog: analog, dial: dial, tick: tick, css: CORE + BASE, chimes: chimes });
  NPFace.register('softrooms-flip', { dial: plate, tick: tick, css: CORE + BASE + FLIP, chimes: chimes });
  NPFace.register('softrooms-digital', { dial: plate, face: face, digit: digit, tick: tick, css: CORE + BASE + DIG, chimes: chimes });
})();
