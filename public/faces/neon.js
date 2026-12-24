// Clock faces: Neon Swirl, a clock of swirl glass marbles. Twelve handmade marbles go round the colour wheel, one for each
// hour, in a dish of dark marbled glass with a rim of twisted glass cane. Three clocks share the pieces and the chime:
// 'neon' (hands, and a marble that rolls round the rim once a minute), 'neon-flip' (cards of marbled glass) and 'neon-digital'
// (figures bent from glass cane, and a marble that rolls along under them).
// On the hour a marble is let go: it circles the dial faster and faster, touches each hour as it passes, and drops into the
// middle. The pictures (themes/art/neon-*.webp) are painted by tools/neon-art.html.
(function () {
  'use strict';
  var V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), pol = NPFace.kit.pol, f = NPFace.kit.f;
  function url(n) { return '/themes/art/neon-' + n + V; }
  function A(n) { return 'calc(var(--art) * ' + n + ')'; }
  function pic(n, x, y, w, h) { return '<image href="' + url(n) + '" x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" preserveAspectRatio="none"/>'; }
  // One marble: the glass turns, the light on it stays where it is.
  function ball(i, r) { var q = r * 1.03; return '<g class="nmr">' + pic('marble-' + i, -q, -q, q * 2, q * 2) + '</g>' + pic('gloss', -q, -q, q * 2, q * 2); }
  var GLOW = ['#ff4f9e', '#e45cf5', '#9a6bff', '#5f78ff', '#3db4ff', '#35ecee', '#45f7a0', '#9dff5c', '#ffee55', '#ffbe3d', '#ff8450', '#ff5a68'];
  function mark(i, x, y, r) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g class="nms" data-h="' + i + '"><g class="nmg"><radialGradient id="nmG' + i + '"><stop offset=".42" stop-color="' + GLOW[i] + '" stop-opacity=".85"/><stop offset=".62" stop-color="' + GLOW[i] + '" stop-opacity=".32"/><stop offset="1" stop-color="' + GLOW[i] + '" stop-opacity="0"/></radialGradient><circle r="' + f(r * 2.1) + '" fill="url(#nmG' + i + ')"/></g>' + ball(i, r) + '</g></g>';
  }
  function svg(vb, s) { return '<svg viewBox="' + vb + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  function img(n, c) { return '<img class="' + c + '" src="' + url(n) + '" alt="" draggable="false">'; }
  function loose(i) { return '<i class="nmb">' + img('marble-' + i, 'nmbs') + img('gloss', '') + '</i>'; }   // a marble on the move

  // ---------------------------------------------------------------- hands
  function dial() {
    return '<div class="nmw">' + img('whirl', 'nmwi') + '</div>' + img('dial', 'nmf') +
      '<div class="nmo nmsec"><div class="nmarm"><div class="nmback">' + loose(5) + '</div></div></div><div class="nmo nmrun"><div class="nmarm"><div class="nmback">' + loose(0) + '</div></div></div>';
  }
  function hand(id, w, tip, tail, c) {   // a drawn rod of white glass with a thread of colour in it
    var d = 'M50 ' + tip + 'C' + f(50 + w * .5) + ' ' + f(tip + 5) + ' ' + f(50 + w) + ' 40 ' + f(50 + w) + ' 48L' + f(50 + w * .55) + ' ' + tail + 'H' + f(50 - w * .55) + 'L' + f(50 - w) + ' 48C' + f(50 - w) + ' 40 ' + f(50 - w * .5) + ' ' + f(tip + 5) + ' 50 ' + tip + 'Z';
    return '<g id="' + id + '" class="hand"><path d="' + d + '" fill="url(#nmH)" stroke="#0a0420" stroke-width="1.5" stroke-linejoin="round" paint-order="stroke"/><path d="M50 ' + (tip + 5) + 'V43" stroke="' + c + '" stroke-width="' + f(w * .5) + '" stroke-linecap="round"/><path d="M' + f(50 - w * .5) + ' 46C' + f(50 - w * .5) + ' 40 ' + f(50 - w * .3) + ' ' + f(tip + 9) + ' ' + f(50 - w * .14) + ' ' + f(tip + 5) + '" fill="none" stroke="#fff" stroke-width=".4" stroke-linecap="round"/></g>';
  }
  function analog() {
    var s = '<defs><linearGradient id="nmH" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#eceaff"/><stop offset="1" stop-color="#b3a9e6"/></linearGradient></defs>', i, p;
    for (i = 0; i < 12; i++) { p = pol(34.6, i * 30); s += mark(i, p[0], p[1], i % 3 ? 4.6 : 5.4); }
    return s + '<g class="hlow">' + hand('hhour', 2.7, 25, 53, '#ff3d97') + hand('hmin', 1.9, 13.5, 53, '#12b9f5') + '</g><g id="hsec"></g><g transform="translate(50 50)"><circle r="4.3" fill="#0a0420"/>' + ball(9, 3.7) + '</g>';
  }

  // ---------------------------------------------------------------- plates (188 x 108)
  var PX = [94, 135, 176.6, 176.6, 176.6, 135, 94, 53, 11.4, 11.4, 11.4, 53], PY = [11.4, 11.4, 11.4, 54, 96.6, 96.6, 96.6, 96.6, 96.6, 54, 11.4, 11.4];
  function plate() {
    return '<div class="nmw nmwp">' + img('whirl', 'nmwi') + '</div>' + img('plate', 'nmf') + svg('0 0 188 108', PX.map(function (x, i) { return mark(i, x, PY[i], i % 3 ? 5 : 5.8); }).join(''));
  }
  // ---- digital: figures are cells of one picture, 26 x 40 each
  function digit(n) { return '<svg x="0" y="0" width="26" height="40" viewBox="' + n * 26 + ' 0 26 40">' + pic('figures', 0, 0, 260, 40) + '</svg>'; }
  function face() {
    function dot(y, i) { return '<g transform="translate(57 ' + y + ')"><circle cx=".3" cy=".6" r="3.5" fill="#05020f" fill-opacity=".6"/>' + ball(i, 3) + '</g>'; }
    return svg('0 0 188 108', '<g class="nmd"><g class="nmdw"><g transform="translate(27.5 23)">' + [0, 26, 62, 88].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 0)"></g>'; }).join('') + dot(13.5, 0) + dot(26.5, 4) + '<text class="nmap" data-ap="1" x="116" y="35.3"></text></g></g></g>' +
      '<text class="nmdt" data-date="1" x="94" y="82.4" text-anchor="middle"></text>') + '<div class="nmch"><div class="nmro"><div class="nmbx">' + loose(5) + '</div></div></div>';
  }

  // The seconds marbles run on a minute-long CSS animation, which costs next to nothing; tick() only keeps it on time.
  function tick(d) {
    var e = document.querySelector('#clockface .nmsec .nmarm, #clockface .nmro'), s, now, want, ch; if (!e) return;
    if (document.documentElement.classList.contains('light')) { e.style.transform = e.className === 'nmro' ? 'translateX(' + f(d.getSeconds() / 60 * 100) + '%)' : 'rotate(' + d.getSeconds() * 6 + 'deg)'; return; }
    e.style.transform = ''; now = performance.now(); if (!e._t0) { e._t0 = now; e._d = 1e9; }
    s = d.getSeconds() + (Date.now() % 1000) / 1000; want = (now - e._t0) / 1000 - s; ch = Math.abs(want - e._d) % 60;
    if (e._d === 1e9 || Math.min(ch, 60 - ch) > 1.1) { e._d = want; e.parentNode.style.setProperty('--nmd', want.toFixed(2) + 's'); }
  }

  // ---------------------------------------------------------------- the marble run: 24 notes, each a little sooner than the last
  var RUN = [], t0 = .5, gap = .56, k0; for (k0 = 0; k0 < 24; k0++) { RUN.push(t0); t0 += gap; gap *= .9495; }
  var DROP = t0 + .1, LONG = 12;
  function runKeys() {
    var a = '', b = '', c = '0% { transform: translateY(0); opacity: 0; } ', at = function (t) { return f(t / LONG * 100) + '% '; };
    function put(t, deg, rad, o) { a += at(t) + '{ transform: rotate(' + deg + 'deg); } '; b += at(t) + '{ transform: rotate(' + -deg + 'deg); } '; }
    put(0, -26, 0); RUN.forEach(function (t, i) { put(t, i * 30, 0); }); put(DROP, 720, 0); put(LONG, 720, 0);
    return '@keyframes nmarm { ' + a + '}\n@keyframes nmback { ' + b + '}\n' +
      // from just inside the hours to the middle, then down the hole
      '@keyframes nmin { 0% { top: 23.5%; opacity: 0; } ' + at(.3) + '{ top: 23.5%; opacity: 1; } ' + at(RUN[11]) + '{ top: 24.5%; } ' + at(RUN[18]) + '{ top: 33%; } ' + at(DROP) + '{ top: 50%; opacity: 1; } ' + at(DROP + .25) + '{ top: 50%; opacity: 0; } 100% { top: 50%; opacity: 0; } }\n';
  }

  // ---------------------------------------------------------------- styles
  var ALL = ['neon', 'neon-flip', 'neon-digital'].map(function (k) { return 'html.face-' + k; }), PL = ALL.slice(1);
  function each(L, s) { return L.map(function (p) { return p + ' ' + s; }).join(', '); }
  var CORE = '.nmf { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }\n' +
    '.nmw { position: absolute; inset: 8%; border-radius: 50%; overflow: hidden; background: #0c0420; } .nmwi { position: absolute; left: 0; top: 0; width: 100%; height: 100%; opacity: .9; }\n' +
    '.nmr { transform-box: fill-box; transform-origin: 50% 50%; } .nmg { opacity: 0; } .nmb { position: absolute; left: 0; top: 0; width: 100%; height: 100%; filter: drop-shadow(' + A(.002) + ' ' + A(.005) + ' ' + A(.004) + ' #000c); } .nmb img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }\n' +
    '.nmbs { animation: nmspin 5s linear infinite; } @keyframes nmspin { to { transform: rotate(360deg); } }\n' +
    // a note: the marble spins, lights and hops
    '#clockface .nms.evp { animation: nmhop .9s cubic-bezier(.3,.6,.3,1); } #clockface .nms.evp .nmr { animation: nmturn 1.1s cubic-bezier(.1,.6,.3,1); } #clockface .nms.evp .nmg { animation: nmlit 1.2s ease-out; }\n' +
    '@keyframes nmhop { 0%, 100% { transform: scale(1); } 22% { transform: scale(1.24); } 60% { transform: scale(.97); } } @keyframes nmturn { to { transform: rotate(360deg); } } @keyframes nmlit { 0%, 100% { opacity: 0; } 12% { opacity: 1; } }\n' +
    'html.ev-hour .nmwi { animation: nmwhirl ' + LONG + 's cubic-bezier(.45,0,.35,1); } html.ev-half .nmwi { animation: nmwhirl 5s cubic-bezier(.4,0,.3,1); } @keyframes nmwhirl { 0% { transform: rotate(0deg); opacity: .9; } 20%, 80% { opacity: 1; } 100% { transform: rotate(720deg); opacity: .9; } }\n' +
    'html.light #clockface .nms, html.light #clockface .nms *, html.light .nmwi, html.light .nmbs { animation: none !important; } html.lite .nmb { filter: none; } @media (prefers-reduced-motion: reduce) { .nmbs, .nmwi { animation: none !important; } }\n' +
    each(ALL, '#aweather') + ', html.face-neon #digital { color: #fff; text-shadow: 0 .05em .2em #08031a, 0 0 .6em #08031a; }\n';
  var HANDS = CORE + runKeys() + 'html:root.face-neon.shape-circle #dial { inset: 1%; background: none; box-shadow: none; border-radius: 50%; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; } html.face-neon #analog { inset: 1%; width: 98%; height: 98%; } html.face-neon #glass { display: none; }\n' +
    'html.face-neon.face-analog #aweather { top: 28%; max-width: 48%; font-size: ' + A(.022) + '; } html.face-neon.face-analog #digital { top: 61.5%; font-size: ' + A(.032) + '; } html.face-neon #digital .dap { color: #8af3ff; } html.face-neon #digital .ddt { opacity: .95; }\n' +
    'html.face-neon #analog .hlow { filter: drop-shadow(.4px .9px .7px rgba(0,0,0,.6)); }\n' +
    '.nmo, .nmarm { position: absolute; inset: 0; } .nmo { pointer-events: none; } .nmback { position: absolute; left: 50%; top: 6.4%; width: 4.5%; height: 4.5%; margin: -2.25% 0 0 -2.25%; }\n' +
    '.nmsec .nmarm { animation: nmsec 60s linear infinite; animation-delay: var(--nmd, 0s); } .nmsec .nmback { animation: nmsecb 60s linear infinite; animation-delay: var(--nmd, 0s); } @keyframes nmsec { to { transform: rotate(360deg); } } @keyframes nmsecb { to { transform: rotate(-360deg); } }\n' +
    'html.lite .nmsec .nmarm, html.lite .nmsec .nmback { animation-timing-function: steps(60); } html.light .nmsec .nmarm, html.light .nmsec .nmback { animation: none; }\n' +
    '.nmrun { opacity: 0; } .nmrun .nmback { width: 6%; height: 6%; margin: -3% 0 0 -3%; } html.ev-hour .nmrun { opacity: 1; } html.ev-hour .nmrun .nmarm { animation: nmarm ' + LONG + 's linear both; } html.ev-hour .nmrun .nmback { animation: nmback ' + LONG + 's linear both, nmin ' + LONG + 's ease-in-out both; } html.ev-hour .nmrun .nmbs { animation-duration: 1.1s; } html.light .nmrun { display: none; }\n';
  var PLATE = CORE + '.nmwp { left: 10.2%; top: 17.6%; right: 10.2%; bottom: 17.6%; border-radius: ' + A(.03) + '; inset: 17.6% 10.2%; } .nmwp .nmwi { width: 114%; height: auto; left: -7%; top: -72%; }\n' +
    each(PL, '#aweather') + ' { font-weight: 600; font-size: ' + A(.031) + '; max-width: 66%; }\n';
  var F = 'html.face-neon-flip ', CARD = [1, 2, 4, 5];
  var FLIP = PLATE + F + '.fl { transform: scale(.8); } html.face-neon-flip.has-wx #timeface { bottom: 9%; } html.face-neon-flip.face-plate #aweather { bottom: 23%; }\n' +
    F + '.fc { font-size: ' + A(.215) + '; color: #fff; -webkit-text-stroke: ' + A(.018) + ' #0b0424; paint-order: stroke fill; filter: drop-shadow(0 ' + A(.008) + ' ' + A(.009) + ' #000c); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#fff5, #fff0 26%), url(' + url('cards') + '); background-size: 100% 100%, 400% 200%; box-shadow: inset 0 ' + A(.002) + ' 0 #fffa; }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#0005, #0000 40%), url(' + url('cards') + '); background-size: 100% 100%, 400% 200%; box-shadow: inset 0 ' + A(-.002) + ' 0 #0006; }\n' +
    CARD.map(function (n, i) { var c = F + '.fc:nth-child(' + n + ') ', x = f(i * 100 / 3) + '% '; return c + '.u, ' + c + '.fu { background-position: 0 0, ' + x + '0; } ' + c + '.l, ' + c + '.fb { background-position: 0 0, ' + x + '100%; }\n'; }).join('') +
    F + '.fc::after { background: #0b0424; height: ' + A(.004) + '; }\n' + F + '.fc.fapc::after { background: #0b042480; height: ' + A(.002) + '; } ' + F + '.fc.fapc { font-size: ' + A(.05) + '; color: #fff; letter-spacing: 0; -webkit-text-stroke-width: ' + A(.009) + '; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background-position: 0 0, 22% 0; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background-position: 0 0, 22% 100%; }\n' +
    F + '.fcol i { width: ' + A(.034) + '; height: ' + A(.034) + '; background: url(' + url('gloss') + ') 50% / 106%, url(' + url('marble-0') + ') 50% / 103%; box-shadow: ' + A(.002) + ' ' + A(.005) + ' ' + A(.007) + ' #000c; } ' + F + '.fcol i + i { background-image: url(' + url('gloss') + '), url(' + url('marble-4') + '); }\nhtml.lite.face-neon-flip .fc { filter: none; }\n';
  var D = 'html.face-neon-digital';
  var DIG = PLATE + D + ':root.face-plate #timeface { inset: ' + A(.03) + '; bottom: ' + A(.03) + '; } .nmd { transform-origin: 94px 23px; } ' + D + '.has-wx .nmd { transform: scale(.88); } #timeface.h1 .nmdw { transform: translate(-13px, 0); }\n' +
    '.nmap { font: 800 8.4px inherit; font-size: 8.4px; font-weight: 800; fill: #fff; } .nmdt { font-size: 6.6px; font-weight: 700; letter-spacing: .35px; fill: #fff; stroke: #08031a; stroke-width: 1.6px; paint-order: stroke; } ' + D + '.has-wx .nmdt { transform: translate(0, -6.8px); font-size: 5.8px; }\n' +
    D + '.face-plate #aweather { bottom: 21%; }\n' +
    // the groove under the figures, and the marble that rolls along it
    '.nmch { position: absolute; left: 17.5%; right: 17.5%; top: 64.4%; height: 6%; border-radius: 99px; background: linear-gradient(#04010dee, #1d1140ee); box-shadow: inset 0 ' + A(.002) + ' ' + A(.004) + ' #000, 0 ' + A(.0012) + ' 0 #ffffff40; } ' + D + '.has-wx .nmch { top: 58.6%; }\n' +
    '.nmro { position: absolute; left: ' + A(.017) + '; right: ' + A(.017) + '; top: 0; bottom: 0; animation: nmroll 60s linear infinite; animation-delay: var(--nmd, 0s); } .nmbx { position: absolute; left: ' + A(-.016) + '; top: 50%; width: ' + A(.032) + '; height: ' + A(.032) + '; margin-top: ' + A(-.016) + '; }\n' +
    '@keyframes nmroll { 0% { transform: translateX(0); opacity: 0; } .8% { opacity: 1; } 99% { opacity: 1; } 100% { transform: translateX(100%); opacity: 0; } } html.lite .nmro { animation-timing-function: steps(60); } html.light .nmro { animation: none; }\n';

  // ---------------------------------------------------------------- chimes
  // An original tune for glass: a marble on its way round, its notes coming quicker and quicker until it drops.
  function chimes(C) {
    var TUNE = ['D5', 'A5', 'F#5', 'E5', 'B4', 'F#5', 'D5', 'C#5', 'G4', 'D5', 'B4', 'A4', 'E5', 'B5', 'G5', 'F#5', 'D5', 'A5', 'F#5', 'E5', 'C#5', 'E5', 'G5', 'A5'];
    var UNDER = [['D3', 'A3', 'F#4'], ['B2', 'F#3', 'D4'], ['G2', 'D3', 'B3'], ['E3', 'B3', 'G4'], ['D3', 'A3', 'F#4'], ['A2', 'E3', 'C#4']];
    function tap(s, t, n, len, vol, p) { s.note(t, 'glock', n, len, vol, p); s.note(t, 'soft', n, len * .7, vol * .4); s.hit(t, 'clink', vol * .3, .1); }
    function end(s, t, N, len) { N.forEach(function (n, i) { s.note(t + i * .055, i < 3 ? 'soft' : 'glock', n, len, i < 3 ? .12 : .1); }); s.note(t, 'rim', N[2], len, .05); s.cue(t, 'all'); }
    return {
      hour: function () {
        var s = new C.Seq(), i; s.hit(0, 'roll', .1, DROP);
        TUNE.forEach(function (n, i) { tap(s, RUN[i], n, 1.5, .15, i % 12); });
        for (i = 0; i < 6; i++) UNDER[i].forEach(function (n, k) { var len = (RUN[i * 4 + 4] || DROP) - RUN[i * 4]; s.note(RUN[i * 4], k ? 'rim' : 'soft', n, len + .5, k ? .035 : .16); });
        s.hit(DROP, 'clink', .09, .1); s.hit(DROP + .16, 'clink', .05, .1); end(s, DROP + .3, ['D3', 'A3', 'F#4', 'D5', 'E5', 'A5', 'D6'], 3);
        return s.done(LONG);
      },
      half: function () {
        var s = new C.Seq(), T = [.1, .62, 1.08, 1.48, 1.82, 2.1]; s.hit(0, 'roll', .08, 2.3); ['D5', 'A5', 'F#5', 'B5', 'A5', 'E5'].forEach(function (n, i) { tap(s, T[i], n, 1.4, .15, i * 2); }); UNDER[0].forEach(function (n, k) { s.note(.1, k ? 'rim' : 'soft', n, 2.2, k ? .035 : .15); });
        end(s, 2.5, ['G2', 'D3', 'B3', 'F#5', 'A5', 'D6'], 2.4); return s.done(5);
      },
      quarter: function () { var s = new C.Seq(); tap(s, 0, 'A5', 1.2, .15, 'pos'); tap(s, .3, 'F#5', 1.2, .14); tap(s, .52, 'D5', 1.8, .15, 'pos'); s.note(.52, 'soft', 'D4', 1.4, .1); return s.done(2.3); },
      strike: { gap: 1.05, fn: function (s, t) { tap(s, t, 'D5', 1.8, .16, 'hour'); s.note(t, 'soft', 'D3', 1.1, .15); s.note(t, 'rim', 'A4', .9, .03); } }
    };
  }
  NPFace.register('neon', { analog: analog, dial: dial, tick: tick, css: HANDS, chimes: chimes });
  NPFace.register('neon-flip', { dial: plate, css: FLIP, chimes: chimes });
  NPFace.register('neon-digital', { dial: plate, face: face, digit: digit, tick: tick, css: DIG, chimes: chimes });
})();
