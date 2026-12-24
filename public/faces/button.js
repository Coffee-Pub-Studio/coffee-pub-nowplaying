// Clock faces: Button Dial. 'button' is a cream dial with coloured buttons for the hours; a bright marimba tune that pops the buttons.
// From Thomas's Neighborhood Notes theme pack. 'button-flip' and 'button-digital' (below) play the same chime on cream linen
// with twelve real buttons sewn on: figures on the cards that shops sell buttons on, and figures made of buttons over a tape
// measure that slides out of its case a mark a second. Their pictures (themes/art/button-*.webp) are painted by
// tools/button-art.py. Built-in faces; see public/faces/engine.js for the contract.
(function () {
  var COLORS = ['#cf7955', '#6b9e9b', '#e4ae55', '#759a74'];
  var CSS = 'html.face-button #dial { inset: 2%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    '/* Each button pops with its note. */\n' +
    '#analog .btnmark { transform-box: fill-box; transform-origin: center; }\n' +
    '#analog .btnmark.evp { animation: btnpop 0.8s ease-out 1; }\n' +
    '@keyframes btnpop { 0% { transform: scale(1); opacity: 1; } 35% { transform: scale(1.8); opacity: 0.55; } 100% { transform: scale(1); opacity: 1; } }\n' +
    'html.face-button #aweather, html.face-button #digital { color: #36453e; text-shadow: none; }\n';
  function chimes(C) {
    var Seq = C.Seq;
    return {
      hour: function () {
        var s = new Seq();
        ['D5', 'F#5', 'A5', 'E5', 'G5', 'B5', 'A5', 'D6'].forEach(function (nt, i) { s.note(i * 0.43, 'marimba', nt, 0.9, 0.18, (i * 2) % 12); });
        s.note(3.67, 'vib', 'D5', 2.0, 0.18, 'all');
        s.note(3.67, 'vib', 'F#5', 2.0, 0.13);
        return s.done(5.9);
      },
      half: function () {
        var s = new Seq();
        s.note(0, 'marimba', 'F#5', 1.0, 0.19, 6);
        s.note(0.36, 'marimba', 'A5', 1.1, 0.19, 9);
        s.note(0.72, 'vib', 'D6', 1.7, 0.2, 'all');
        return s.done(2.5);
      },
      quarter: function () {
        var s = new Seq();
        s.note(0, 'glock', 'A5', 0.7, 0.16, 'pos');
        s.note(0.3, 'glock', 'D6', 1.1, 0.15, 'pos');
        return s.done(1.5);
      },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'bell', 'D4', 1.3, 0.2, 'hour'); } }
    };
  }
  NPFace.register('button', {
    dial: function () {
      return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">' +
        '<circle cx="50" cy="50" r="47.5" fill="#f7eccc" stroke="#404a46" stroke-width="1.9"/>' +
        '<circle cx="50" cy="50" r="44" fill="none" stroke="#d1bfa1" stroke-width="0.8" stroke-dasharray="2 3"/></svg>';
    },
    analog: function (K) {
      var s = K.minuteTicks(42, 44, '#53605a', 0.48, 0.35);
      for (var i = 0; i < 12; i++) {
        var p = K.pol(37, i * 30), big = i % 3 === 0;
        s += '<circle class="btnmark" data-h="' + i + '" cx="' + K.f1(p[0]) + '" cy="' + K.f1(p[1]) + '" r="' + (big ? 3.1 : 2.2) +
          '" fill="' + COLORS[i % 4] + '" stroke="#39433e" stroke-width="' + (big ? 0.45 : 0.4) + '"/>';
      }
      return s + K.handsSteel();
    },
    css: CSS,
    chimes: chimes
  });

  // ---------------------------------------------------------------- Flip and Digital
  var V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), f = NPFace.kit.f, SLATE = '#404a46', INK = '#2e3a36';
  function url(n) { return '/themes/art/button-' + n + V; }
  function A(n) { return 'calc(var(--art) * ' + n + ')'; }
  function svg(s) { return '<svg viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  // The dial's dashed ring, squared off, clockwise from the top middle. A needle runs along it on the hour.
  var IN = 6.2, RR = 8, X2 = 188 - IN, Y2 = 108 - IN, ARC = RR * Math.PI / 2;
  var RING = 'M94 ' + IN + 'H' + (X2 - RR) + 'a8 8 0 0 1 8 8V' + (Y2 - RR) + 'a8 8 0 0 1 -8 8H' + (IN + RR) + 'a8 8 0 0 1 -8 -8V' + (IN + RR) + 'a8 8 0 0 1 8 -8Z';
  var TOP = 94 - IN - RR, SIDE = Y2 - IN - 2 * RR, LAP = 4 * TOP + 2 * SIDE + 4 * ARC;
  var PX = [94, 134, 173, 173, 173, 134, 94, 54, 15, 15, 15, 54], PY = [15, 15, 15, 54, 93, 93, 93, 93, 93, 54, 15, 15];
  // How far round (0-100) the needle is when it passes 12, 2, 4, 6, 8, 10 and 12 o'clock: the marks of the tune's first notes.
  var PASS = [0, TOP + ARC / 2, TOP + ARC * 1.5 + SIDE, LAP / 2, LAP / 2 + TOP + ARC / 2, LAP / 2 + TOP + ARC * 1.5 + SIDE, LAP].map(function (d) { return d / LAP * 100; });

  function mark(i) {   // one sewn button, cut from the sheet of twelve
    var r = i % 3 ? 4.5 : 5.7;
    return '<g transform="translate(' + PX[i] + ' ' + PY[i] + ')"><ellipse cx=".5" cy="1" rx="' + f(r * 1.16) + '" ry="' + f(r * 1.13) + '" fill="url(#bnS)"/><g class="bnm" data-h="' + i + '"><svg x="' + -r + '" y="' + -r + '" width="' + r * 2 + '" height="' + r * 2 + '" viewBox="' + i % 4 + ' ' + Math.floor(i / 4) + ' 1 1"><image href="' + url('sewn') + '" width="4" height="3" preserveAspectRatio="none"/></svg></g></g>';
  }
  function plate() {
    var s = '', i; for (i = 0; i < 12; i++) s += mark(i);
    return svg('<defs><pattern id="bnL" width="34" height="34" patternUnits="userSpaceOnUse"><image href="' + url('linen') + '" width="34" height="34"/></pattern><radialGradient id="bnS"><stop offset=".6" stop-color="#3a2c14" stop-opacity=".55"/><stop offset="1" stop-color="#3a2c14" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="bnR" x2=".5" y2="1"><stop offset="0" stop-color="#5b6862"/><stop offset="1" stop-color="#333c38"/></linearGradient><radialGradient id="bnV" cx=".45" cy=".38" r=".75"><stop offset=".5" stop-color="#6b4c1c" stop-opacity="0"/><stop offset="1" stop-color="#6b4c1c" stop-opacity=".24"/></radialGradient>' +
      '<mask id="bnK" maskUnits="userSpaceOnUse" x="0" y="0" width="188" height="108"><path class="bnq" d="' + RING + '" fill="none" stroke="#fff" stroke-width="4" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="100"/></mask></defs>' +
      '<rect width="188" height="108" rx="13" fill="url(#bnR)"/><rect x="2.8" y="2.8" width="182.4" height="102.4" rx="10.600" fill="#f7eccc"/><rect x="2.8" y="2.8" width="182.4" height="102.4" rx="10.600" fill="url(#bnL)"/><rect x="2.8" y="2.8" width="182.4" height="102.4" rx="10.600" fill="url(#bnV)"/><rect x="3.2" y="3.2" width="181.6" height="101.6" rx="10.200" fill="none" stroke="#1d2421" stroke-opacity=".3" stroke-width=".8"/>' +
      '<path d="' + RING + '" fill="none" stroke="#cdb793" stroke-width="1.1" stroke-dasharray="3 ' + f(LAP / 100 - 3) + '"/>' +
      '<g class="bnt"><g mask="url(#bnK)"><path d="' + RING + '" fill="none" stroke="#8d3418" stroke-opacity=".5" stroke-width="1.3" stroke-dasharray="3 ' + f(LAP / 100 - 3) + '" transform="translate(.2 .45)"/><path d="' + RING + '" fill="none" stroke="#ef7455" stroke-width="1.3" stroke-dasharray="3 ' + f(LAP / 100 - 3) + '"/></g></g>' + s +
      '<g class="bnn"><path d="M-9 0C-6 -1.600 -3 1.600 0 0" fill="none" stroke="#ef7455" stroke-width=".7"/><path d="M-1 -.65L10 -.35L13 0L10 .35L-1 .65Q-2 0 -1 -.65Z" fill="#e4e9ea" stroke="#525c5e" stroke-width=".25"/><path d="M-.6 0H1.400" stroke="#333c3e" stroke-width=".4" stroke-linecap="round"/></g>');
  }

  // Digital: each figure is a cell, 26 x 40, of one picture.
  function digit(n) { return '<svg width="26" height="40" viewBox="' + n * 26 + ' 0 26 40"><image href="' + url('figures') + '" width="260" height="40" preserveAspectRatio="none"/></svg>'; }
  function dot(y, i) { return '<g transform="translate(57 ' + y + ')"><ellipse cx=".4" cy=".8" rx="4.300" ry="4.200" fill="url(#bnS)"/><svg x="-3.700" y="-3.700" width="7.400" height="7.400" viewBox="' + i % 4 + ' ' + Math.floor(i / 4) + ' 1 1"><image href="' + url('sewn') + '" width="4" height="3" preserveAspectRatio="none"/></svg></g>'; }
  function face() {
    return svg('<g class="bnd"><g class="bnw"><g transform="translate(27.500 22.300)">' + [0, 26, 62, 88].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 0)"></g>'; }).join('') + dot(13.5, 0) + dot(26.5, 9) + '<text class="bna" data-ap="1" x="115.500" y="36.500"></text></g></g></g><text class="bne" data-date="1" x="94" y="83.800" text-anchor="middle"></text>') +
      '<div class="bnc"><div class="bnx"><div class="bnp"><img src="' + url('pull') + '" alt="" draggable="false"></div></div><img class="bnz" src="' + url('case') + '" alt="" draggable="false"></div>';
  }
  // The tape runs on a minute-long CSS animation, which costs next to nothing; tick() only keeps it on time.
  function tick(d) {
    var e = document.querySelector('#clockface .bnp'), now, want, off; if (!e) return;
    if (document.documentElement.classList.contains('light')) { e.style.transform = 'translateX(' + f((d.getSeconds() - 60) / 62 * 100) + '%)'; return; }
    e.style.transform = ''; now = performance.now(); if (!e._t0) { e._t0 = now; e._d = 1e9; }
    want = (now - e._t0) / 1000 - d.getSeconds() - (Date.now() % 1000) / 1000; off = Math.abs(want - e._d) % 60;
    if (e._d === 1e9 || Math.min(off, 60 - off) > 1.1) { e._d = want; e.style.animationDelay = want.toFixed(2) + 's'; }
  }

  // The needle and its thread: a lap in time with the first seven notes (0.43 s apart), then the thread holds and fades.
  var LONG = 6.5, keys = '', run = '';
  PASS.forEach(function (d, i) { var at = f(i * .43 / LONG * 100) + '% '; keys += at + '{ stroke-dashoffset: ' + f(100 - d) + '; } '; run += at + '{ offset-distance: ' + f(d) + '%; opacity: 1; } '; });
  var P = ['html.face-button-flip ', 'html.face-button-digital '];
  function each(s) { return P.map(function (p) { return p + s; }).join(', '); }
  var PLATE = each('.bnm.evp') + ' { animation: bnflip .8s ease-in-out 1; }\n' +
    '@keyframes bnflip { 0%, 100% { transform: scale(1); } 24% { transform: scale(1.25,.07); } 48% { transform: scale(1.45); } 74% { transform: scale(1.2,.07); } }\n' +
    '.bnt, .bnn { opacity: 0; } .bnn { offset-path: path("' + RING + '"); offset-rotate: auto; filter: drop-shadow(.3px .9px .4px rgba(40,26,6,.5)); }\n' +
    'html.ev-hour .bnt { animation: bnfade ' + LONG + 's linear both; } html.ev-hour .bnq { animation: bnsew ' + LONG + 's linear both; } html.ev-hour .bnn { animation: bnrun ' + LONG + 's linear both; }\n' +
    '@keyframes bnfade { 0%, 80% { opacity: 1; } 100% { opacity: 0; } } @keyframes bnsew { ' + keys + '100% { stroke-dashoffset: 0; } } @keyframes bnrun { ' + run + '46% { offset-distance: 100%; opacity: 0; } 100% { offset-distance: 100%; opacity: 0; } }\n' +
    // the half hour sews half way
    'html.ev-half .bnt { animation: bnfade 2.8s linear both; } html.ev-half .bnq { animation: bnsewh 2.8s ease-in-out both; } html.ev-half .bnn { animation: bnrunh 2.8s ease-in-out both; }\n' +
    '@keyframes bnsewh { 0% { stroke-dashoffset: 100; } 40%, 100% { stroke-dashoffset: 50; } } @keyframes bnrunh { 0% { offset-distance: 0%; opacity: 1; } 40% { offset-distance: 50%; opacity: 1; } 52%, 100% { offset-distance: 50%; opacity: 0; } }\n' +
    'html.lite .bnn { filter: none; } html.light .bnm, html.light .bnt, html.light .bnn, html.light .bnq { animation: none !important; }\n' +
    each('#aweather') + ' { color: ' + INK + '; text-shadow: none; font-weight: 700; font-size: ' + A(.03) + '; max-width: 62%; bottom: 21.4%; }\n';
  var F = P[0], CARD = [1, 2, 4, 5];
  var FLIP = PLATE + F + '.fl { transform: scale(.8); } html.face-button-flip.has-wx #timeface { bottom: 9%; } html.face-button-flip.has-wx .fl { transform: scale(.77); }\n' +
    F + '.fc { font-size: ' + A(.2) + '; font-weight: 800; color: ' + INK + '; filter: drop-shadow(' + A(.002) + ' ' + A(.006) + ' ' + A(.006) + ' rgba(58,40,12,.5)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#fff2, #fff0 40%), url(' + url('cards') + '); background-size: 100% 100%, 400% 200%; }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#0003, #0000 34%), url(' + url('cards') + '); background-size: 100% 100%, 400% 200%; }\n' +
    CARD.map(function (n, i) { var c = F + '.fc:nth-child(' + n + ') ', x = f(i * 100 / 3) + '% '; return c + '.u, ' + c + '.fu { background-position: 0 0, ' + x + '0; } ' + c + '.l, ' + c + '.fb { background-position: 0 0, ' + x + '100%; }\n'; }).join('') +
    F + '.fc::after { background: ' + INK + '; opacity: .75; height: ' + A(.0026) + '; margin-top: ' + A(-.0013) + '; }\n' +
    F + '.fc.fapc { font-size: ' + A(.045) + '; letter-spacing: .02em; color: #fbf3df; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: linear-gradient(#56645e, ' + SLATE + '); } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#36403c, ' + SLATE + '); } ' + F + '.fc.fapc::after { background: #1d2421; }\n' +
    F + '.fcol i { width: ' + A(.036) + '; height: ' + A(.036) + '; background: url(' + url('sewn') + ') 0 0 / 400% 300%; border-radius: 50%; box-shadow: ' + A(.002) + ' ' + A(.004) + ' ' + A(.006) + ' rgba(58,40,12,.6); } ' + F + '.fcol i + i { background-position: 33.333% 100%; }\nhtml.lite.face-button-flip .fc { filter: none; }\n';
  var D = 'html.face-button-digital';
  var DIG = PLATE + D + ':root.face-plate #timeface { inset: ' + A(0) + '; } .bnd { transform-origin: 94px 21.500px; } ' + D + '.has-wx .bnd { transform: scale(.86); } #timeface.h1 .bnw { transform: translate(-13px, 0); }\n' +
    '.bna { font-size: 7.600px; font-weight: 800; fill: ' + INK + '; } .bne { font-size: 6.400px; font-weight: 700; letter-spacing: .5px; fill: ' + INK + '; } ' + D + '.has-wx .bne { transform: translate(0, -9.400px); font-size: 5.600px; }\n' +
    '.bnc { position: absolute; left: 15.5%; right: 15.5%; top: 61.4%; height: 7.4%; } ' + D + '.has-wx .bnc { top: 54.200%; } .bnz { position: absolute; left: 0; top: 50%; height: 150%; width: auto; transform: translateY(-50%); filter: drop-shadow(' + A(.002) + ' ' + A(.004) + ' ' + A(.004) + ' rgba(58,40,12,.55)); }\n' +
    '.bnx { position: absolute; left: ' + A(.03) + '; right: 0; top: 14%; bottom: 0; overflow: hidden; } .bnx::before { content: ""; position: absolute; left: 0; right: 0; top: 46%; border-top: ' + A(.003) + ' dashed #cdb793; } .bnp { position: absolute; left: 0; top: 0; bottom: 14%; width: 100%; animation: bnpull 60s linear infinite; } .bnp img { display: block; width: 100%; height: 100%; }\n' +
    // out a mark a second for 59 and a half seconds, then the spring takes it back
    '@keyframes bnpull { 0% { transform: translateX(-96.774%); } 99.2% { transform: translateX(-.806%); } 100% { transform: translateX(-96.774%); } } html.lite .bnp { animation-timing-function: steps(60); } html.lite .bnz { filter: none; } html.light .bnp { animation: none; }\n';
  NPFace.register('button-flip', { dial: plate, css: FLIP, chimes: chimes });
  NPFace.register('button-digital', { dial: plate, face: face, digit: digit, tick: tick, css: DIG, chimes: chimes });
})();
