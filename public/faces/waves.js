// Clock faces: Waves, Waves Flip and Waves Digital. A seaside swimming pool, tiled in the same scallops as the Waves background:
// round a dark blue pool with a white edge, glazed tiles stand up in rows and the twelve hours are the brightest of them.
// On the hour a surf guitar plays: the hour tiles pop up on the beat, then a wave runs through all the tiles with a beach ball
// riding on it, and the last chord tosses the ball away. Flip's cards are white depth-marker tiles; Digital's figures are laid in
// glass mosaic, and the floats of a lane rope under them turn coral as the minute goes by.
// The tiles, figures and ball are pictures (themes/art/waves-*.webp, painted by tools/waves-art.py).
// Built-in faces; see engine.js for the contract.
(function () {
  'use strict';
  var V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), ART = '/themes/art/waves-', FONT = '"NP Josefin", "Century Gothic", sans-serif',
    // Josefin Sans Bold (SIL Open Font License 1.1, The Josefin Sans Project Authors), basic Latin.
    FILE = 'data:font/woff2;base64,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';
  function f(n) { return Math.round(n * 100) / 100; }
  function N(n) { return 'calc(var(--art) * ' + n + ')'; }
  function url(n) { return ART + n + V; }
  function svg(w, h, s) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  // The song's clock, in seconds: the first note, a beat, the wave's first and second lap, the last chord.
  var T0 = .4, BEAT = .44, LAP1 = T0 + 12 * BEAT, LAP = 8 * BEAT, TOSS = LAP1 + 2 * LAP, HALF1 = T0 + 4 * BEAT;

  // ---- what all three share ----
  function mark(h, x, y, s, img) {   // one hour's tile at x,y. .wvt pops up on a cue, .wvg is the sun on its glaze
    var o = 'style="transform-origin:' + f(x) + 'px ' + f(y) + 'px"';
    return '<g data-h="' + h + '" class="wvh"><g class="wvt" ' + o + '>' + img + '<circle class="wvg" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(s * .52) + '" fill="url(#wvG)"/></g></g>';
  }
  function cut(name, i, n, x, y, w, h) { return '<svg x="' + f(x) + '" y="' + f(y) + '" width="' + w + '" height="' + h + '" viewBox="' + i * w + ' 0 ' + w + ' ' + h + '" overflow="hidden"><image href="' + url(name) + '" width="' + n * w + '" height="' + h + '" preserveAspectRatio="none"/></svg>'; }
  var DEFS = '<defs><radialGradient id="wvG"><stop offset="0" stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".4" stop-color="#fff0b8" stop-opacity=".45"/><stop offset="1" stop-color="#ffe38a" stop-opacity="0"/></radialGradient></defs>';
  // The wave: the same tiles, bright and foaming, seen through a soft window that travels. The ball travels with it.
  function swell(lit, marks) {   // the wave goes under the hour tiles, the ball over them
    return '<div class="wvs"><i style="background-image:url(' + url(lit) + ')"></i></div>' + marks + '<div class="wvr"><b class="wvb"><i style="background-image:url(' + url('ball') + ')"></i><u style="background-image:url(' + url('ball-light') + ')"></u></b></div>';
  }

  // ---- the dial ----
  function dial() {
    var s = DEFS + '<image href="' + url('dial') + '" width="100" height="100"/>', m = '', i, a;
    for (i = 0; i < 60; i++) { a = i * Math.PI / 30; s += '<circle cx="' + f(50 + 43.55 * Math.sin(a)) + '" cy="' + f(50 - 43.55 * Math.cos(a)) + '" r="' + (i % 5 ? .34 : .72) + '" fill="' + (i % 5 ? '#bfe6ea' : i % 15 ? '#fff' : '#ff8a6e') + '"/>'; }
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; var x = 50 + 33 * Math.sin(a), y = 50 - 33 * Math.cos(a); m += mark(i, x, y, 21, cut('hours', i, 12, x - 10.5, y - 10.5, 21, 21)); }
    return svg(100, 100, s) + swell('dial-lit', svg(100, 100, m));
  }
  function analog() {
    function hand(id, tip, w) {   // white enamel with a blue line down it, round at the end
      var d = 'M' + f(50 - w * .62) + ' 57V50L' + f(50 - w) + ' ' + f(tip + w * 1.6) + 'A' + w + ' ' + w + ' 0 0 1 ' + f(50 + w) + ' ' + f(tip + w * 1.6) + 'L' + f(50 + w * .62) + ' 50V57A' + f(w * .62) + ' ' + f(w * .62) + ' 0 0 1 ' + f(50 - w * .62) + ' 57Z';
      return '<g id="' + id + '" class="hand"><path d="' + d + '" fill="url(#wvH)" stroke="#06203a" stroke-width=".55" stroke-linejoin="round"/><path d="M50 ' + f(tip + w * 1.7) + 'V44" stroke="#1763b0" stroke-width="' + f(w * .42) + '" stroke-linecap="round"/></g>';
    }
    return '<defs><linearGradient id="wvH" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f3f8f2"/><stop offset="1" stop-color="#c3d6d6"/></linearGradient></defs>' +
      '<g class="hlow">' + hand('hhour', 25, 1.9) + hand('hmin', 9.2, 1.45) + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M49.55 58.6V48L49.76 8.6A.24 .24 0 0 1 50.24 8.6L50.45 48V58.6A.45 .45 0 0 1 49.55 58.6Z" fill="#ff6f52" stroke="#5c1a10" stroke-width=".12"/><circle cx="50" cy="14.4" r="1.15" fill="#ff6f52" stroke="#fff" stroke-width=".4"/></g></g>' +
      '<g class="hbtn"><circle cx="50" cy="50" r="2" fill="#0b2c4a"/><image href="' + url('buoy') + '" x="45.7" y="45.7" width="8.6" height="8.6"/></g>';
  }

  // ---- the plate of the Flip and Digital clocks, 188 x 108 ----
  var SPOT = [[94, 14], [126, 14], [158, 14], [174, 54], [158, 94], [126, 94], [94, 94], [62, 94], [30, 94], [14, 54], [30, 14], [62, 14]];
  function plate() {
    return svg(188, 108, DEFS + '<image href="' + url('plate') + '" width="188" height="108" preserveAspectRatio="none"/>') + swell('plate-lit', svg(188, 108, SPOT.map(function (p, i) { return mark(i, p[0], p[1], 20, cut('tiles', i % 3 ? 1 : 0, 2, p[0] - 10, p[1] - 10, 20, 20)); }).join('')));
  }

  // ---- Digital ----
  var FLOATS = 24;
  function digit(n) { return '<g class="wvd">' + cut('figures', n, 10, 0, 0, 23, 36) + '</g>'; }
  function face() {
    var X = [0, 24.4, 58.4, 82.8], s = '', i;
    for (i = 0; i < FLOATS; i++) s += '<g class="wvf" transform="translate(' + f(38.6 + i * 4.8) + ' 64.6)"><rect x="-1.95" y="-1.75" width="3.9" height="3.5" rx="1.25" fill="' + (i % 2 ? '#f2f8f2' : '#3fa9d0') + '"/><rect class="wvo" x="-1.95" y="-1.75" width="3.9" height="3.5" rx="1.25" fill="#ff7355"/><rect x="-1.4" y="-1.25" width="2.8" height=".8" rx=".4" fill="#fff" fill-opacity=".6"/></g>';
    return '<svg class="wvdg" viewBox="0 0 188 108"><g class="wvw">' + X.map(function (x, i) { return '<g transform="translate(' + f(31.4 + x * .92) + ' 27.6) scale(.92)" data-d="' + i + '"></g>'; }).join('') +
      [38, 51].map(function (y) { return '<image href="' + url('buoy') + '" x="78.1" y="' + (y - 3.4) + '" width="6.8" height="6.8"/>'; }).join('') + '<text class="wva" data-ap="1" x="131.4" y="60.2"></text></g>' +
      '<g class="wvx"><path d="M34.5 64.6H153.5" stroke="#dff1f1" stroke-width=".7"/>' + s + '</g><text class="wvy" data-date="1" x="94" y="73.2"></text></svg>';
  }
  function tick(d) { var s = d.getSeconds(), q = document.querySelectorAll('.wvf'), i; for (i = 0; i < q.length; i++) q[i].classList.toggle('on', s >= (i + 1) * 60 / FLOATS); }

  // ---- looks ----
  function shared(id, round) {
    var H = 'html.face-' + id + ' ', E = 'html.face-' + id + '.ev-hour ', A = 'html.face-' + id + '.ev-half ', L = 'html.lite.face-' + id + ' ', K = round ? 'wvR' : 'wvP';   // all three clocks' styles are on the page together, so each kind has keyframes of its own
    function run(cls, name, fill) { return E + cls + ' { animation: ' + name + ' ' + LAP + 's linear ' + f(LAP1) + 's 2 ' + (fill || 'none') + '; } ' + A + cls + ' { animation: ' + name + ' ' + LAP + 's linear ' + f(HALF1) + 's 1 ' + (fill || 'none') + '; }\n'; }
    var css = '@font-face { font-family: "NP Josefin"; font-weight: 700; src: url(' + FILE + ') format("woff2"); font-display: block; }\n' +
      H + '#clockface { background: none !important; box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; overflow: visible; }\n' + H + '#glass { display: none; }\n' +
      H + '#aweather, ' + H + '#digital { color: #eefaf7; font-family: ' + FONT + '; font-weight: 700; text-shadow: 0 0 .25em #04182c, 0 .06em .14em #04182c; }\n' +
      H + '.wvg, ' + H + '.wvs, ' + H + '.wvr { opacity: 0; } ' + H + '.wvs, ' + H + '.wvr, ' + H + '.wvs i { position: absolute; pointer-events: none; }\n' +
      H + '.wvs i { background-repeat: no-repeat; background-size: 100% 100%; } ' + H + '.wvb { position: absolute; } ' + H + '.wvb i, ' + H + '.wvb u { position: absolute; inset: 0; background-size: 100% 100%; }\n' +
      H + '.wvh.evp .wvt { animation: wvpop 1.1s cubic-bezier(.3,.6,.4,1); }\n@keyframes wvpop { 0%, 100% { transform: none; } 12% { transform: scale(1.2); } 34% { transform: scale(.96); } 54% { transform: scale(1.05); } 76% { transform: scale(.99); } }\n' +
      H + '.wvh.evp .wvg { animation: wvsun 1.1s ease-out; }\n@keyframes wvsun { 0%, 100% { opacity: 0; } 12% { opacity: .8; } }\n';
    if (round) css += H + '.wvs, ' + H + '.wvs i, ' + H + '.wvr { inset: 0; }\n' + H + '.wvs { -webkit-mask-image: conic-gradient(from -96deg, transparent 0deg, rgba(0,0,0,.25) 20deg, #000 78deg, #000 98deg, transparent 116deg); mask-image: conic-gradient(from -96deg, transparent 0deg, rgba(0,0,0,.25) 20deg, #000 78deg, #000 98deg, transparent 116deg); }\n' +
      H + '.wvb { left: 43.6%; top: 5.6%; width: 12.8%; height: 12.8%; }\n' + run('.wvs', 'wvRturn') + run('.wvs i', 'wvRback') + run('.wvr', 'wvRturn') + run('.wvb u', 'wvRback') +
      '@keyframes wvRturn { 0% { opacity: 1; transform: rotate(0deg); } 100% { opacity: 1; transform: rotate(360deg); } }\n@keyframes wvRback { to { transform: rotate(-360deg); } }\n';
    else css += H + '.wvs { top: 0; bottom: 0; left: 0; width: 50%; -webkit-mask-image: linear-gradient(90deg, transparent, rgba(0,0,0,.3) 25%, #000 70%, #000 82%, transparent 97%); mask-image: linear-gradient(90deg, transparent, rgba(0,0,0,.3) 25%, #000 70%, #000 82%, transparent 97%); } ' + H + '.wvs i { top: 0; bottom: 0; left: 0; width: 200%; }\n' +
      H + '.wvr { inset: 0; } ' + H + '.wvb { left: -4.5%; bottom: 5.5%; width: 9%; aspect-ratio: 1; }\n' + run('.wvs', 'wvPrun') + run('.wvs i', 'wvPback') + run('.wvr', 'wvPball') +
      '@keyframes wvPrun { 0% { opacity: 1; transform: translateX(-100%); } 100% { opacity: 1; transform: translateX(200%); } }\n@keyframes wvPback { 0% { transform: translateX(50%); } 100% { transform: translateX(-100%); } }\n' +
      '@keyframes wvPball { 0%, 9% { opacity: 0; } 13%, 66% { opacity: 1; } 71%, 100% { opacity: 0; } 0% { transform: translateX(-10%); } 100% { transform: translateX(140%); } }\n';
    // The ball bounces once every two beats and rolls as it goes; on the round dial the last chord tosses it away.
    css += run('.wvb i', K + 'roll') + '@keyframes ' + K + 'roll { to { transform: rotate(' + (round ? 1080 : 720) + 'deg); } }\n' +
      E + '.wvb { animation: ' + K + 'hop ' + BEAT + 's cubic-bezier(.2,.6,.4,1) ' + f(LAP1) + 's ' + Math.round(2 * LAP / BEAT) + ' alternate' + (round ? ', ' + K + 'toss 1s cubic-bezier(.2,.7,.5,1) ' + f(TOSS) + 's' : '') + '; } ' + A + '.wvb { animation: ' + K + 'hop ' + BEAT + 's cubic-bezier(.2,.6,.4,1) ' + f(HALF1) + 's ' + Math.round(LAP / BEAT) + ' alternate; }\n@keyframes ' + K + 'hop { from { translate: 0 0; } to { translate: 0 ' + (round ? '-42%' : '-70%') + '; } }\n';
    if (round) css += E + '.wvr { animation: wvRturn ' + LAP + 's linear ' + f(LAP1) + 's 2, wvRshow 1s linear ' + f(TOSS) + 's; }\n@keyframes wvRshow { 0%, 100% { opacity: 1; } }\n' +
      '@keyframes wvRtoss { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(-150%) scale(2.1); } }\n';
    return css + L + '.wvs { display: none; }\nhtml.light.face-' + id + ' .wvr { display: none; }\n@media (prefers-reduced-motion: reduce) { ' + H + '.wvs, ' + H + '.wvr { display: none; } }\n';
  }

  // The chime: a sunny tune for a surf guitar in A, with a bass, a strummed guitar and brushes behind it. [note, beat, beats]. Original.
  var TUNE = [['A3', 0, 1], ['C#4', 1, .5], ['E4', 1.5, 1], ['F#4', 2.5, .5], ['E4', 3, 1], ['C#4', 4, 1.5], ['B3', 5.5, .5], ['A3', 6, 2],
      ['D4', 8, 1], ['F#4', 9, .5], ['A4', 9.5, 1], ['B4', 10.5, .5], ['A4', 11, 1], ['F#4', 12, 1.5], ['E4', 13.5, .5], ['D4', 14, 2],
      ['A4', 16, 1.5], ['F#4', 17.5, .5], ['E4', 18, 1], ['C#4', 19, 1], ['F#4', 20, 1.5], ['E4', 21.5, .5], ['C#4', 22, 1], ['A3', 23, 1],
      ['B3', 24, 1], ['C#4', 25, .5], ['D4', 25.5, 1], ['E4', 26.5, .5], ['G#4', 27, 1], ['A4', 28, 4]],
    A = ['A2', 'E3', ['A3', 'C#4', 'E4']], D = ['D3', 'A2', ['A3', 'D4', 'F#4']], F = ['F#2', 'C#3', ['A3', 'C#4', 'F#4']], E7 = ['E2', 'B2', ['G#3', 'D4', 'E4']], BARS = [A, A, D, D, A, F, E7];
  function band(s, t, c) {   // one bar behind the tune
    [0, 1, 2, 3].forEach(function (k) { s.note(t + k * BEAT, 'bass', c[k === 2 ? 1 : 0], .5, k % 2 ? .1 : .17); });
    [1, 3].forEach(function (k) { c[2].forEach(function (n, i) { s.note(t + k * BEAT + i * .014, 'guitar', n, .34, .045); }); s.hit(t + k * BEAT, 'brush', .07, .16); });
    s.hit(t, 'kick', .1); s.hit(t + 2 * BEAT, 'kick', .08); s.hit(t + 1.5 * BEAT, 'brush', .04, .12);
  }
  function last(s, t) { ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'].forEach(function (n, i) { s.note(t + i * .035, 'twang', n, i ? 2.4 : 3, i ? .075 : .13); }); s.note(t, 'bass', 'A1', 2.6, .18); s.hit(t, 'splash', .16, 1.5); s.cue(t, 'all'); }
  function chimes(C) {
    return {
      hour: function () {
        var s = new C.Seq(), i;
        TUNE.forEach(function (n) { s.note(T0 + n[1] * BEAT, 'twang', n[0], n[2] * BEAT, .22); });
        BARS.forEach(function (c, i) { band(s, T0 + i * 4 * BEAT, c); });
        for (i = 0; i < 12; i++) { s.cue(T0 + i * BEAT, i); s.cue(LAP1 + i * LAP / 12, i); s.cue(LAP1 + LAP + i * LAP / 12, i); }   // on the beat, then as the wave goes by
        last(s, TOSS); s.cue(TOSS + 1.2, 'hour');
        return s.done(TOSS + 3.6);
      },
      half: function () {
        var s = new C.Seq(), i;
        TUNE.slice(0, 7).forEach(function (n) { s.note(T0 + n[1] * BEAT, 'twang', n[0], n[2] * BEAT, .22); }); s.note(T0 + 6 * BEAT, 'twang', 'E4', 1.5 * BEAT, .18); s.note(T0 + 7.5 * BEAT, 'twang', 'G#4', .5 * BEAT, .18); s.note(T0 + 8 * BEAT, 'twang', 'A4', 2, .2);
        band(s, T0, A); band(s, T0 + 4 * BEAT, E7); s.note(T0 + 8 * BEAT, 'bass', 'A2', 1.8, .16); s.hit(T0 + 8 * BEAT, 'splash', .08, 1.2);
        for (i = 0; i < 12; i++) s.cue(HALF1 + i * LAP / 12, i);
        return s.done(6.2);
      },
      quarter: function () { var s = new C.Seq(); s.note(0, 'twang', 'E4', .2, .16); s.note(.22, 'twang', 'F#4', .2, .16); s.note(.44, 'twang', 'A4', 1.3, .19, 'pos'); s.note(.44, 'bass', 'A2', 1.2, .14); return s.done(2.4); },
      strike: { gap: 1.3, fn: function (s, t) { s.note(t, 'twang', 'A2', 1.8, .2, 'hour'); s.note(t + .02, 'twang', 'E3', 1.6, .1); s.note(t, 'bass', 'A1', 1.4, .14); } }
    };
  }

  var W = 'html.face-waves ', P = 'html.face-waves-flip ', G = 'html.face-waves-digital ';
  var DIAL = W + '#dial, ' + W + '#analog { inset: 0; width: 100%; height: 100%; } ' + W + '#dial { background: none; box-shadow: none; overflow: visible; border-radius: 0; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' + W + '#dial::before { content: ""; position: absolute; inset: .8%; border-radius: 50%; box-shadow: 0 ' + N(.014) + ' ' + N(.04) + ' rgba(2,12,24,.65); }\n' +
    W + '#analog .hlow, ' + W + '#analog .hhigh, ' + W + '#analog .hbtn { filter: drop-shadow(.3px .8px .5px rgba(2,14,28,.7)); }\nhtml.lite.face-waves #analog .hlow, html.lite.face-waves #analog .hhigh, html.lite.face-waves #analog .hbtn { filter: none; }\n' +
    'html.face-waves.face-analog #aweather { top: 32.5%; max-width: 36%; } html.face-waves.face-analog #aweather .wsub { font-size: .8em; } html.face-waves.face-analog #digital { top: 57.8%; } html.face-waves.face-analog #digital .ddt { letter-spacing: .1em; font-size: .52em; }\n';
  function plateCss(H) { return H + '#dial { inset: 1.5%; border-radius: 0; background: none; box-shadow: none; overflow: visible; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' + H + '#dial::before { content: ""; position: absolute; inset: .8%; border-radius: ' + N(.055) + '; box-shadow: 0 ' + N(.012) + ' ' + N(.034) + ' rgba(2,12,24,.65); }\n' + H + '#aweather { font-size: ' + N(.028) + '; bottom: 24.5%; max-width: 68%; }\n'; }
  var R1 = N(.013), CARD = 'url(' + url('card') + ')';
  var FLIP = 'html.face-waves-flip.face-time #timeface { bottom: 0; } html.face-waves-flip.face-time.has-wx #timeface { bottom: 6%; } ' + P + '.fl { transform: scale(.735); }\n' +
    P + '.fc { font-family: ' + FONT + '; font-weight: 700; font-size: ' + N(.215) + '; filter: drop-shadow(0 ' + N(.006) + ' ' + N(.007) + ' rgba(2,12,24,.7)); }\n' +
    P + '.fc .h { background: #eef5ef ' + CARD + ' 0 0 / 100% 200% no-repeat; } ' + P + '.fc .l, ' + P + '.fc .fb { background-position: 0 100%; box-shadow: inset 0 ' + N(.012) + ' ' + N(.012) + ' ' + N(-.008) + ' rgba(10,50,80,.35); }\n' +
    P + '.fc .u, ' + P + '.fc .fu { border-radius: ' + R1 + ' ' + R1 + ' 0 0; } ' + P + '.fc .l, ' + P + '.fc .fb { border-radius: 0 0 ' + R1 + ' ' + R1 + '; }\n' +
    P + '.fc .h span { color: #0f4a8c; text-shadow: 0 ' + N(.0015) + ' 0 rgba(255,255,255,.8); translate: 0 ' + N(.014) + '; }\n' +
    P + '.fc::after { background: #0b2f52; height: ' + N(.0035) + '; }\n' + P + '.fc.fapc { font-size: ' + N(.05) + '; letter-spacing: .02em; } ' + P + '.fc.fapc .h { background: linear-gradient(#ff8468, #ee5a3d) !important; box-shadow: none; } ' + P + '.fc.fapc .h span { color: #fff; text-shadow: 0 1px 2px rgba(90,20,8,.6); translate: 0 ' + N(.004) + '; } ' + P + '.fc.fapc::after { height: ' + N(.002) + '; opacity: .35; }\n' +
    P + '.fcol i { width: ' + N(.036) + '; height: ' + N(.036) + '; background: url(' + url('buoy') + ') 0 0 / 100% 100%; box-shadow: none; }\nhtml.lite.face-waves-flip .fc { filter: none; }\n';
  var DIG = 'html.face-waves-digital.face-time #timeface { inset: 1.5%; } ' + G + '#aweather { font-size: ' + N(.0255) + '; bottom: 24.7%; }\n.wvdg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n' +
    '.wvd { animation: wvrise .8s cubic-bezier(.2,.8,.3,1); } @keyframes wvrise { from { opacity: 0; scale: .92 .8; } to { opacity: 1; scale: 1; } } .wvd { transform-origin: 11.5px 36px; } html.lite .wvd { animation: none; }\n' +
    '.wva, .wvy { font-family: ' + FONT + '; font-weight: 700; fill: #eefaf7; } .wva { font-size: 9.5px; fill: #ff9a82; } .wvy { font-size: 6.4px; text-anchor: middle; }\n#timeface.h1 .wvw { transform: translate(-11.4px, 0); }\nhtml.face-waves-digital:not(.has-wx) .wvdg { translate: 0 2.4%; }\n' +
    '.wvo { opacity: 0; transition: opacity .6s; } .wvf.on .wvo { opacity: 1; }\n';
  NPFace.register('waves', { analog: analog, dial: dial, css: shared('waves', true) + DIAL, chimes: chimes });
  NPFace.register('waves-flip', { dial: plate, css: shared('waves-flip') + plateCss(P) + FLIP, chimes: chimes });
  NPFace.register('waves-digital', { dial: plate, face: face, digit: digit, tick: tick, css: shared('waves-digital') + plateCss(G) + DIG, chimes: chimes });
})();
