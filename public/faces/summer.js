// Clock faces: Summer, Summer Flip and Summer Digital. A sand clock inside rope and driftwood, with twelve pieces of sea glass
// for the hours and surfboards for hands. The tide comes in a little through each hour; on the hour a crab sidles round the
// edge, the glass lights up as he passes, and a wave washes over the sand and takes the tide back out. Digital's figures are
// drawn in the sand, and a small crab leaves a track along the seconds; the wave wipes the figures, which are then drawn again.
// The pictures are themes/art/summer-*.webp, painted by tools/summer-art.py. Built-in faces; see engine.js for the contract.
(function () {
  'use strict';
  var ART = '/themes/art/summer-', V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), INK = '#12404e';
  function f(n) { return Math.round(n * 100) / 100; }
  function url(n) { return ART + n + V; }
  function N(n) { return 'calc(var(--art) * ' + n + ')'; }
  function svg(w, h, s) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  function img(n, x, y, w, h) { return '<image href="' + url(n) + '" x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" preserveAspectRatio="none"/>'; }
  var BEAT = .5, T0 = .4, WAVE = 6.4, WLEN = 5;   // seconds into the hour's song: a beat, the first note, the wave

  // ---- what all three share ----
  var KIND = ['aqua', 'amber', 'green', 'blue', 'rose', 'white'], GLOW = { aqua: '#8ff2ec', amber: '#ffc45e', green: '#86eab0', blue: '#7fc0ff', rose: '#ffb0a8', white: '#ffffff' };
  // The hour's sea glass at x,y, s units across. A cue lights it from inside.
  function glass(h, x, y, s) {
    var k = KIND[h % 6];
    return '<g data-h="' + h + '" class="smg" transform="translate(' + f(x) + ' ' + f(y) + ')"><circle class="smgl" r="' + f(s * 1.35) + '" fill="url(#smG' + k + ')"/><g class="smgp"><g transform="scale(' + (h > 5 ? '1.04 .96' : '1') + ')">' + img('glass-' + k, -s * .96, -s * .96, s * 2, s * 2) + '</g></g></g>';
  }
  function glows() { return '<defs>' + KIND.map(function (k) { return '<radialGradient id="smG' + k + '"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="' + GLOW[k] + '" stop-opacity=".85"/><stop offset="1" stop-color="' + GLOW[k] + '" stop-opacity="0"/></radialGradient>'; }).join('') + '</defs>'; }
  // The crab, w units wide, standing at 0,0; two poses side by side make him walk.
  function crab(w, cls) { var h = w * .75; return '<svg class="' + (cls || '') + '" x="' + f(-w / 2) + '" y="' + f(-h * .56) + '" width="' + f(w) + '" height="' + f(h) + '" viewBox="0 0 280 210"><image class="smleg" href="' + url('crab') + '" width="560" height="210"/></svg>'; }
  // The sea: water with foam along its edge. .smv holds it at the tide, .sms is the hour's wave, .sml the lapping.
  function sea() { return '<div class="smw"><div class="smd"></div><div class="smv"><div class="sms"><div class="sml"><div class="smq"></div><div class="smf"></div></div></div></div></div>'; }
  function tide(d) {
    var e = document.querySelectorAll('.smv'), m = d.getMinutes() + d.getSeconds() / 60, i;
    for (i = 0; i < e.length; i++) e[i].style.setProperty('--t', (m / 60).toFixed(3));
  }

  // ---- hands ----
  function dial() { return svg(100, 100, img('dial', 0, 0, 100, 100)) + sea(); }
  function board(id, tip, end, w, band) {   // a surfboard: pointed nose, a stringer down the middle, two coral bands
    var L = end - tip, d = 'M50 ' + tip + 'C' + f(50 + w * .55) + ' ' + f(tip + L * .08) + ' ' + f(50 + w) + ' ' + f(tip + L * .32) + ' ' + f(50 + w) + ' ' + f(tip + L * .56) + 'C' + f(50 + w) + ' ' + f(tip + L * .8) + ' ' + f(50 + w * .72) + ' ' + f(end - .6) + ' ' + f(50 + w * .4) + ' ' + end + 'H' + f(50 - w * .4) + 'C' + f(50 - w * .72) + ' ' + f(end - .6) + ' ' + f(50 - w) + ' ' + f(tip + L * .8) + ' ' + f(50 - w) + ' ' + f(tip + L * .56) + 'C' + f(50 - w) + ' ' + f(tip + L * .32) + ' ' + f(50 - w * .55) + ' ' + f(tip + L * .08) + ' 50 ' + tip + 'Z';
    return '<g id="' + id + '" class="hand"><clipPath id="smC' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="url(#smB)"/><g clip-path="url(#smC' + id + ')"><path d="M40 ' + band + 'h20v2h-20zM40 ' + (band + 2.7) + 'h20v.7h-20z" fill="#f07850"/><path d="M50 0V100" stroke="#f6e7c8" stroke-width=".42"/><path d="' + d + '" fill="none" stroke="#7fd0cf" stroke-opacity=".55" stroke-width=".9" transform="translate(.35 .3)"/></g><path d="' + d + '" fill="none" stroke="#fff6e0" stroke-width=".34"/></g>';
  }
  function analog() {
    var s = '<defs><linearGradient id="smB" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#1d6d7c"/><stop offset=".48" stop-color="#114e5e"/><stop offset=".52" stop-color="#0d4150"/><stop offset="1" stop-color="#08303d"/></linearGradient></defs>' + glows(), i, a;
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; s += glass(i, 50 + 29.8 * Math.sin(a), 50 - 29.8 * Math.cos(a), i % 3 ? 5.6 : 7.4); }
    return s + '<g transform="translate(50 50)"><g class="smo"><g transform="translate(0 -37.4)">' + crab(15) + '</g></g></g>' +
      '<g class="hlow">' + board('hhour', 31, 57, 3, 38) + board('hmin', 22, 58.5, 2.15, 30) + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M50 22L50.32 50V61H49.68V50Z" fill="#e9552f"/><circle cx="50" cy="59.5" r="1.5" fill="#ffc94f" stroke="#e9552f" stroke-width=".6"/></g></g><g class="smh">' + img('dollar', 45.6, 45.6, 9.1, 9.1) + '</g>';
  }

  // ---- the plate of the Flip and Digital clocks, 188 x 108 ----
  var SPOT = [[94, 17], [125, 17], [156, 17], [170.5, 54], [156, 91], [125, 91], [94, 91], [63, 91], [32, 91], [17.5, 54], [32, 17], [63, 17]];
  function plate() { return svg(188, 108, img('plate', 0, 0, 188, 108)); }
  function marks() { return svg(188, 108, glows() + SPOT.map(function (p, i) { return glass(i, p[0], p[1], i % 3 ? 5.6 : 7); }).join('') + '<g class="smr">' + crab(17) + '</g>'); }

  // ---- Digital: figures drawn in the sand. A figure's cell is 24 x 40. ----
  function cell(n) { return '<svg class="smn" width="24" height="40" viewBox="' + n * 24 + ' 0 24 40"><image href="' + url('figures') + '" width="264" height="40" preserveAspectRatio="none"/></svg>'; }
  var S0 = 40, S1 = 1.75, SY = 65.5;   // the track of the seconds: where it starts, a step, its line
  function face() {
    var t = '', i; for (i = 0; i < 60; i++) t += '<path class="smk" d="M' + f(S0 + i * S1) + ' ' + f(SY - 1.7) + 'l.5 -.9M' + f(S0 + i * S1 + .5) + ' ' + f(SY + 1.5) + 'l.5 .9M' + f(S0 + i * S1 + .2) + ' ' + f(SY - .1) + 'h.5"/>';
    return svg(188, 108, '<g class="smfw"><g class="smz">' + [37, 58.5, 90.5, 112].map(function (x, i) { return '<g transform="translate(' + x + ' 20.5)" data-d="' + i + '"></g>'; }).join('') + '<g transform="translate(74.5 20.5)">' + cell(10) + '</g><text class="sma" data-ap="1" x="138" y="57"></text></g><g class="smts">' + t + '</g><text class="smx" data-date="1" x="94" y="76"></text></g>') +
      sea() + marks() + svg(188, 108, '<g class="smp"><g transform="translate(0 ' + SY + ')">' + crab(11.5) + '</g></g>');
  }
  function tick(d) {
    tide(d); var s = d.getSeconds(), k = document.querySelectorAll('.smk'), c = document.querySelector('.smp'), i;
    for (i = 0; i < k.length; i++) k[i].style.opacity = i < s ? 1 : 0;
    if (c) c.setAttribute('transform', 'translate(' + f(S0 + s * S1 + 3) + ' 0)');
  }

  // ---- looks ----
  function shared(id) {
    var H = 'html.face-' + id + ' ', E = 'html.face-' + id + '.ev-hour ', L = 'html.lite.face-' + id + ' ', G = 'html.light.face-' + id + ' ';
    return H + '#clockface { background: none !important; box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; overflow: visible; }\n' + H + '#glass { display: none; }\n' +
      H + '#aweather, ' + H + '#digital { color: ' + INK + '; text-shadow: 0 0 .3em #fbeccb, 0 0 .5em #fbeccb; }\n' + H + '#aweather .wic { text-shadow: none; filter: drop-shadow(0 0 .05em ' + INK + ') drop-shadow(0 0 .05em ' + INK + '); }\n' +
      // the sea
      H + '.smw { position: absolute; overflow: hidden; pointer-events: none; }\n' + H + '.smw div { position: absolute; }\n' +
      H + '.smv, ' + H + '.sms, ' + H + '.sml { inset: 0; }\n' + H + '.smv { --t: 0; transform: translateY(calc(var(--lo) - var(--up) * var(--t))); transition: transform 2s linear; }\n' +
      H + '.smq { left: 0; right: 0; top: 0; height: 160%; background: linear-gradient(rgba(150,226,214,.42), rgba(52,172,180,.74) 16%, rgba(20,124,146,.84) 60%); }\n' +
      H + '.smq::after { content: ""; position: absolute; inset: 3% 0 0; background: url(' + url('caustic') + ') 0 0 / ' + N(.3) + ' auto; opacity: .5; }\n' +
      H + '.smf { left: 0; width: 300%; top: ' + N(-.0125) + '; height: ' + N(.105) + '; background: url(' + url('foam') + ') 0 0 / ' + N(.9) + ' 100% repeat-x; filter: drop-shadow(0 ' + N(-.003) + ' ' + N(.003) + ' rgba(90,56,24,.45)); }\n' +
      H + '.sml { animation: smlap 7s ease-in-out infinite alternate; }\n@keyframes smlap { from { transform: translateY(' + N(.004) + '); } to { transform: translateY(' + N(-.011) + '); } }\n' +
      H + '.smf { animation: smdrift 90s linear infinite; }\n@keyframes smdrift { to { transform: translateX(' + N(-.9) + '); } }\n' +
      H + '.smd { inset: 0; opacity: 0; background: linear-gradient(rgba(96,60,28,.5), rgba(96,60,28,.62)); }\n' +
      E + '.sms { animation: smwave ' + WLEN + 's ' + WAVE + 's both; }\n@keyframes smwave { 0% { transform: none; animation-timing-function: cubic-bezier(.3,0,.3,1); } 9% { transform: translateY(5%); animation-timing-function: cubic-bezier(.25,.3,.3,1); } 48% { transform: translateY(-96%); animation-timing-function: cubic-bezier(.5,0,.5,1); } 100% { transform: none; } }\n' +
      E + '.smd { animation: smwet 7s ' + (WAVE + WLEN * .46) + 's linear forwards; }\n@keyframes smwet { 0% { opacity: 0; } 2% { opacity: 1; } 30% { opacity: .9; } 100% { opacity: 0; } }\n' +
      // sea glass
      H + '.smgl { opacity: 0; }\n' + H + '.smg.evp .smgl { animation: smglow 1.9s ease-out; }\n' + H + '.smg.evp .smgp { animation: smhop .8s ease-out; }\n@keyframes smglow { 0% { opacity: 0; transform: scale(.5); } 14% { opacity: 1; transform: none; } 100% { opacity: 0; transform: scale(1.12); } }\n@keyframes smhop { 0%, 100% { transform: none; } 22% { transform: scale(1.24) rotate(8deg); } 55% { transform: scale(.97) rotate(-3deg); } }\n' +
      // the crab
      H + '.smleg { animation: smwalk .22s linear infinite paused; }\nhtml.clock-ev.face-' + id + ' .smleg { animation-play-state: running; }\n@keyframes smwalk { 0%, 49.9% { transform: none; } 50%, 100% { transform: translateX(-280px); } }\n' +
      H + '.smo, ' + H + '.smr { opacity: 0; }\n' +
      L + '.smf, ' + L + '.sml { animation: none; } ' + L + '.smf { filter: none; }\n' + G + '.smo, ' + G + '.smr { display: none; } ' + G + '.sms, ' + G + '.smd { animation: none !important; }\n@media (prefers-reduced-motion: reduce) { ' + H + '.smf, ' + H + '.sml { animation: none; } }\n';
  }
  var RUN = 12 * BEAT + .5;
  var W = 'html.face-summer ', P = 'html.face-summer-flip ', D = 'html.face-summer-digital ';
  var DIAL = W + '#dial, ' + W + '#analog { inset: 0; width: 100%; height: 100%; } ' + W + '#dial { background: none; box-shadow: none; overflow: visible; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' + W + '#dial > svg { filter: drop-shadow(0 ' + N(.012) + ' ' + N(.02) + ' rgba(20,6,20,.6)); }\nhtml.lite.face-summer #dial > svg { filter: none; }\n' +
    W + '.smw { inset: 15.2%; border-radius: 50%; --lo: 92%; --up: 11%; box-shadow: inset ' + N(.004) + ' ' + N(.006) + ' ' + N(.012) + ' rgba(60,34,10,.45); }\n' +
    W + '#analog .hlow { filter: drop-shadow(.4px .9px .5px rgba(50,26,6,.55)); } ' + W + '#analog .hhigh { filter: drop-shadow(.5px 1.1px .5px rgba(50,26,6,.45)); }\nhtml.lite.face-summer #analog .hlow, html.lite.face-summer #analog .hhigh { filter: none; }\n' +
    'html.face-summer.face-analog #aweather { top: 28.5%; max-width: 36%; } html.face-summer.face-analog #aweather .wsub { font-size: .84em; font-weight: 600; } html.face-summer.face-analog #digital { top: 59.5%; font-weight: 700; }\n' +
    'html.face-summer.ev-hour .smo { animation: smround ' + RUN + 's ' + (T0 - .25) + 's linear both; }\n@keyframes smround { 0% { opacity: 1; transform: rotate(-15deg) scale(.86); } 3% { transform: rotate(-4deg); } 96% { opacity: 1; transform: rotate(356deg); } 100% { opacity: 0; transform: rotate(371deg) scale(.86); } }\n' +
    'html.face-summer.ev-half .smo { animation: smhalf ' + (7 * BEAT) + 's ' + (T0 - .25) + 's linear both; }\n@keyframes smhalf { 0% { opacity: 1; transform: rotate(-15deg) scale(.86); } 4% { transform: rotate(-3deg); } 94% { opacity: 1; transform: rotate(190deg); } 100% { opacity: 0; transform: rotate(202deg) scale(.86); } }\n';
  var ROAD = 'path("M94 7.4H176A4 4 0 0 1 180.6 12V96A4 4 0 0 1 176 100.6H12A4 4 0 0 1 7.4 96V12A4 4 0 0 1 12 7.4Z")';
  function plateCss(H) {
    var E = H.slice(0, -1);
    return H + '#dial { inset: 1.5%; border-radius: 0; background: none; box-shadow: none; overflow: visible; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' + H + '#dial > svg:first-child { filter: drop-shadow(0 ' + N(.01) + ' ' + N(.016) + ' rgba(20,6,20,.6)); }\n' + H.replace('html', 'html.lite') + '#dial > svg:first-child { filter: none; }\n' +
      H + '.smw { inset: 10.4% 6% 10.6%; border-radius: ' + N(.01) + '; --lo: 96%; --up: 6.5%; }\n' + H + '#aweather { font-size: ' + N(.029) + '; font-weight: 600; bottom: 23.6%; max-width: 74%; }\n' +
      H + '.smr { offset-path: ' + ROAD + '; offset-rotate: auto; }\n' + E + '.ev-hour .smr { animation: smroad ' + RUN + 's ' + (T0 - .25) + 's linear both; }\n' + E + '.ev-half .smr { animation: smroadh ' + (7 * BEAT) + 's ' + (T0 - .25) + 's linear both; }\n@supports not (offset-path: path("M0 0H1")) { .smr { display: none; } }\n' +
      '@keyframes smroad { 0% { opacity: 0; offset-distance: 0%; } 3%, 97% { opacity: 1; } 100% { opacity: 0; offset-distance: 100%; } }\n@keyframes smroadh { 0% { opacity: 0; offset-distance: 0%; } 4%, 95% { opacity: 1; } 100% { opacity: 0; offset-distance: 53%; } }\n';
  }
  var R1 = N(.012), FLIP = 'html.face-summer-flip.face-time #timeface { bottom: 0; } html.face-summer-flip.face-time.has-wx #timeface { bottom: 8%; } ' + P + '.fl { transform: scale(.8); }\n' +
    P + '.fc { font-weight: 800; font-size: ' + N(.205) + '; color: #fff3d6; filter: drop-shadow(0 ' + N(.006) + ' ' + N(.006) + ' rgba(60,30,6,.6)); }\n' +
    P + '.fc .h { background: #157480 url(' + url('card') + ') 0 0 / 100% 200% no-repeat; box-shadow: none; } ' + P + '.fc .l, ' + P + '.fc .fb { background-position: 0 100%; box-shadow: inset 0 ' + N(.02) + ' ' + N(.02) + ' rgba(2,28,34,.4); }\n' + P + '.fc .h span { text-shadow: 0 ' + N(.003) + ' ' + N(.004) + ' rgba(2,28,34,.7); }\n' +
    P + '.fc .u, ' + P + '.fc .fu { border-radius: ' + R1 + ' ' + R1 + ' 0 0; } ' + P + '.fc .l, ' + P + '.fc .fb { border-radius: 0 0 ' + R1 + ' ' + R1 + '; }\n' + P + '.fc::after { background: #04262d; height: ' + N(.004) + '; }\n' +
    P + '.fc.fapc { font-size: ' + N(.046) + '; color: #fff8ea; } ' + P + '.fc.fapc .h { background: linear-gradient(#ec7450, #d9552f); } ' + P + '.fc.fapc::after { height: ' + N(.002) + '; opacity: .4; }\n' +
    P + '.fcol i { width: ' + N(.05) + '; height: ' + N(.05) + '; border-radius: 0; background: url(' + url('dollar') + ') center / 100% no-repeat; box-shadow: none; } ' + P + '.fcol { gap: ' + N(.03) + '; padding: 0; }\nhtml.lite.face-summer-flip .fc { filter: none; }\n';
  var DIG = 'html.face-summer-digital.face-time #timeface { inset: 1.5%; display: block; }\n.smn { animation: smdraw .9s ease-out; } @keyframes smdraw { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } } html.lite .smn { animation: none; }\n' +
    '.sma, .smx { font-weight: 800; fill: #5b351a; } .sma { font-size: 8.4px; } .smx { font-size: 6.2px; font-weight: 700; letter-spacing: .02em; text-anchor: middle; }\n.smk { fill: none; stroke: #6d441f; stroke-width: .62; stroke-linecap: round; stroke-opacity: .85; }\n#timeface.h1 .smz { transform: translateX(-10.5px); }\n' +
    'html.face-summer-digital.ev-hour .smp { animation: smswim ' + WLEN + 's ' + WAVE + 's both; }\n@keyframes smswim { 0%, 22% { opacity: 1; } 34%, 62% { opacity: 0; } 76%, 100% { opacity: 1; } }\n' +
    // the wave takes the figures with it, and they are drawn again
    'html.face-summer-digital.ev-hour .smz, html.face-summer-digital.ev-hour .smts { animation: smgone ' + WLEN + 's ' + WAVE + 's both; }\n@keyframes smgone { 0%, 34% { opacity: 1; clip-path: inset(-5%); } 44% { opacity: 0; clip-path: inset(-5%); } 72% { opacity: 1; clip-path: inset(-5% 105% -5% -5%); } 100% { opacity: 1; clip-path: inset(-5%); } }\n' +
    'html.face-summer-digital:not(.has-wx) .smfw { transform: translateY(3px); } html.face-summer-digital:not(.has-wx) .smp { translate: 0 3px; }\nhtml.face-summer-digital .smp .smleg { animation-play-state: running; animation-duration: 1s; } html.lite .smp .smleg { animation: none; } html.light.face-summer-digital .smz, html.light.face-summer-digital .smts, html.light.face-summer-digital .smp { animation: none; }\n';

  // The chime: a steel drum's tune over a strummed ukulele, then a wave. Original.
  var TUNE = [['G4', 0, .5], ['C5', .5, .5], ['E5', 1, 1], ['D5', 2, .5], ['C5', 2.5, 1], ['A4', 3.5, .5], ['C5', 4, .5], ['F5', 4.5, .5], ['A5', 5, 1], ['G5', 6, .5], ['F5', 6.5, 1], ['D5', 7.5, .5], ['G4', 8, .5], ['B4', 8.5, .5], ['D5', 9, 1], ['F5', 10, .5], ['E5', 10.5, 1], ['D5', 11.5, .5], ['E5', 12, .5], ['C5', 12.5, .5], ['G4', 13, 1], ['C5', 14, 2.4]],
    UKE = { C: ['G4', 'C4', 'E4', 'C5'], F: ['A4', 'C4', 'F4', 'A4'], G: ['G4', 'D4', 'F4', 'B4'] };
  function strum(s, t, ch, vol, up) { (up ? UKE[ch].slice().reverse() : UKE[ch]).forEach(function (n, i) { s.note(t + i * .018, 'uke', n, .55, vol); }); }
  function chimes(C) {
    return {
      hour: function () {
        var s = new C.Seq(), i; for (i = 0; i < 12; i++) s.cue(T0 + i * BEAT, i);
        ['C', 'F', 'G', 'C'].forEach(function (ch, b) { [[0, .055], [1, .045], [1.5, .035, 1], [2.5, .04, 1], [3, .045]].forEach(function (p) { if (b < 3 || p[0] < 2) strum(s, T0 + (b * 4 + p[0]) * BEAT, ch, p[1], p[2]); }); s.note(T0 + b * 4 * BEAT, 'bass', { C: 'C3', F: 'F2', G: 'G2' }[ch], .9, .2); s.note(T0 + (b * 4 + 2.5) * BEAT, 'bass', { C: 'G2', F: 'C3', G: 'D3' }[ch], .6, .14); });
        TUNE.forEach(function (n) { s.note(T0 + n[1] * BEAT, 'pan', n[0], n[2] * BEAT * 1.5, .15); });
        s.hit(WAVE, 'surf', .3, WLEN); [['G4', 0], ['C5', .22], ['E5', .44], ['G5', .66], ['C6', 1.1]].forEach(function (n) { s.note(WAVE + 3.2 + n[1], 'pan', n[0], 2, .1); }); strum(s, WAVE + 4.3, 'C', .05);
        return s.done(13);
      },
      half: function () { var s = new C.Seq(), i; for (i = 0; i < 7; i++) s.cue(T0 + i * BEAT * .95, i); strum(s, T0, 'C', .055); strum(s, T0 + 2 * BEAT, 'F', .05); strum(s, T0 + 4 * BEAT, 'C', .055); s.note(T0, 'bass', 'C3', .9, .18); s.note(T0 + 4 * BEAT, 'bass', 'C3', 1.2, .18); [['G4', 0, .5], ['C5', .5, .5], ['E5', 1, 1], ['A5', 2, .5], ['G5', 2.5, 1], ['E5', 3.5, .5], ['C5', 4, 2]].forEach(function (n) { s.note(T0 + n[1] * BEAT, 'pan', n[0], n[2] * BEAT * 1.5, .15); }); return s.done(4.2); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'pan', 'G4', .6, .14); s.note(.25, 'pan', 'C5', 1.3, .15, 'pos'); strum(s, .25, 'C', .035); return s.done(2); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'pan', 'C4', 1.6, .2, 'hour'); s.note(t, 'bass', 'C3', 1, .14); strum(s, t, 'C', .025); } }
    };
  }
  NPFace.register('summer', { analog: analog, dial: dial, tick: tide, css: shared('summer') + DIAL, chimes: chimes });
  NPFace.register('summer-flip', { dial: function () { return plate() + sea() + marks(); }, tick: tide, css: shared('summer-flip') + plateCss(P) + FLIP, chimes: chimes });
  NPFace.register('summer-digital', { dial: plate, face: face, digit: cell, tick: tick, css: shared('summer-digital') + plateCss(D) + DIG, chimes: chimes });
})();
