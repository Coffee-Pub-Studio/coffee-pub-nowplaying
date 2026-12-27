// Clock faces: Spell Book. The covers and pages of a wizard's book. Twelve gold marks, one for each hour, name the spell that is
// loose in the library behind (public/scenes/spellkit.js), and this hour's mark is lit.
//   'spellbook'          a round leather cover with a brass key for the hours, a wand for the minutes and a spark for the seconds
//   'spellbook-flip'     the book lies open: hours on the left page, minutes on the right
//   'spellbook-digital'  the figures are written in moonlight on a night sky let into the cover
// Hour: the marks light up one by one, the key turns, pages fly over, and the next spell bursts out of the clock into the room.
// Half: a book takes off from the clock and flies round the room. Quarter: a tap of the wand throws a spark across the dial.
// Built-in clocks; see public/faces/engine.js for the contract. Pictures: tools/spellbook-art.
(function () {
  'use strict';
  window.NPSpellKit.fonts();
  var ART = window.NPSpellKit.art, TAU = Math.PI * 2, OPEN = 6.1, RUN = null;
  function f(n) { return Math.round(n * 100) / 100; } function N(n) { return 'calc(var(--art) * ' + n + ')'; }
  function pol(r, d) { d *= Math.PI / 180; return [50 + r * Math.sin(d), 50 - r * Math.cos(d)]; }
  var FONT = '"NP Gotisch", "Palatino Linotype", Georgia, serif', TEXT = '"NP Almendra", "Palatino Linotype", Georgia, serif';
  var DEFS = '<defs><radialGradient id="sbG"><stop offset="0" stop-color="#cfe6ff" stop-opacity=".95"/><stop offset=".3" stop-color="#7ab6ff" stop-opacity=".5"/><stop offset="1" stop-color="#4a8cff" stop-opacity="0"/></radialGradient><linearGradient id="sbO" x2="1" y2="1"><stop offset="0" stop-color="#ffe39a"/><stop offset=".5" stop-color="#c98a2c"/><stop offset="1" stop-color="#5a3508"/></linearGradient></defs>';
  // A mark: the gold one is part of the picture; this is the light that fills it.
  function mark(h, x, y, k) { return '<g class="sbm" data-h="' + h + '" transform="translate(' + f(x) + ' ' + f(y) + ')"><g class="sbl"><circle r="' + f(k * 23) + '" fill="url(#sbG)"/><g transform="scale(' + k + ')">' + NPSpells.svg(h, '#eef6ff', '#2a4c86', 1.3) + '</g></g></g>'; }
  // The magic circle that opens on the hour.
  function circle(cx, cy, k) {
    var s = '', i, a, t = '', p, q; function P(r, d) { d *= Math.PI / 180; return f(r * Math.sin(d)) + ' ' + f(-r * Math.cos(d)); }
    for (i = 0; i < 72; i++) t += 'M' + P(i % 6 ? 57 : 55, i * 5) + 'L' + P(59, i * 5); for (i = 0; i < 12; i++) s += '<g transform="translate(' + P(64, i * 30).replace(' ', ',') + ') scale(.26)">' + NPSpells.svg(i, '#d9ecff', '', 1.4) + '</g>';
    p = ''; for (i = 0; i < 12; i++) p += '<circle cx="' + P(62, i * 30 + 15).split(' ')[0] + '" cy="' + P(62, i * 30 + 15).split(' ')[1] + '" r="1"/>'; q = ''; [0, 30, 60].forEach(function (o) { q += 'M' + [0, 1, 2, 3].map(function (j) { return P(68.6, o + j * 90); }).join('L') + 'Z'; });
    return '<g class="sbc" transform="translate(' + cx + ' ' + cy + ') scale(' + k + ')" fill="none" stroke="#bfe0ff"><g class="sbc0"><g class="sbc1"><circle r="59.6" stroke-width=".7"/><circle r="68.6" stroke-width=".9"/><path d="' + t + '" stroke-width=".5"/><g fill="#d9ecff" stroke="none">' + s + p + '</g></g><g class="sbc2"><path d="' + q + '" stroke-width=".45" opacity=".8"/><circle r="71" stroke-width=".35"/></g></g></g>';
  }
  function lines() { var s = ''; for (var i = 0; i < 9; i++) s += '<i style="width:' + (i % 4 === 3 ? 48 : 74 + (i * 7) % 12) + '%"></i>'; return s; }

  function dial() {
    return '<div class="sbd"><svg class="sbback" viewBox="0 0 100 100">' + circle(50, 50, .92) + '</svg><img alt="" src="' + ART('dial') + '"><svg viewBox="0 0 100 100">' + DEFS + '<g transform="translate(50 65.5)"><circle r="6.1" fill="url(#sbO)"/><circle r="5.3" fill="#0a1432"/><path class="sbmoon" fill="#f4efdc"/><g fill="#0a1432" opacity=".2"><circle cx="-1.4" cy="-1.5" r="1.2"/><circle cx="1.2" cy="-.3" r=".9"/><circle cx="-.5" cy="1.7" r="1.35"/><circle cx="2.2" cy="1.8" r=".6"/><circle cx="-2.7" cy=".6" r=".6"/></g><circle r="5.3" fill="none" stroke="#3a2208" stroke-width=".35"/><g fill="#e8f0ff"><circle cx="-4" cy="-2.2" r=".18"/><circle cx="3.9" cy="2.4" r=".16"/><circle cx="3.4" cy="-3" r=".2"/></g></g></svg></div>';
  }
  function analog() {
    var s = '', i, p; for (i = 0; i < 12; i++) { p = pol(43, i * 30); s += mark(i, p[0], p[1], .35); }   // here, not on the dial, so that the chime lights them
    return DEFS + s + '<g class="hlow"><g id="hhour" class="hand"><image href="' + ART('key') + '" x="41" y="21" width="18" height="56"/></g><g id="hmin" class="hand"><image href="' + ART('wand') + '" x="45" y="9.5" width="10" height="60"/><circle class="sbtip" cx="50" cy="12" r="4.6" fill="url(#sbG)"/><circle cx="50" cy="12" r=".8" fill="#fff"/></g></g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><g fill="#cfe6ff">' + [1, 2, 3, 4, 5, 6, 7].map(function (i) { var p = pol(38, -i * 2.3); return '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(.62 - i * .065) + '" opacity="' + f(.75 - i * .09) + '"/>'; }).join('') + '</g><circle cx="50" cy="12" r="3.2" fill="url(#sbG)"/><path d="M50 9.6L50.5 11.5L52.4 12L50.5 12.5L50 14.4L49.5 12.5L47.6 12L49.5 11.5Z" fill="#fff"/></g></g>';
  }
  var AT = { flip: [[0, -4.72], [3.3, -4.72], [6.6, -4.72], [8.72, 0], [6.6, 4.72], [3.3, 4.72], [0, 4.72], [-3.3, 4.72], [-6.6, 4.72], [-8.72, 0], [-6.6, -4.72], [-3.3, -4.72]], digital: [[0, -4.62], [3.1, -4.62], [6.2, -4.62], [8.62, 0], [6.2, 4.62], [3.1, 4.62], [0, 4.62], [-3.1, 4.62], [-6.2, 4.62], [-8.62, 0], [-6.2, -4.62], [-3.1, -4.62]] };
  function plate(kind) { return function () { return '<div class="sbp sb-' + kind + '"><svg class="sbback" viewBox="0 0 188 108">' + circle(94, 54, 1.28) + '</svg><img alt="" src="' + ART(kind) + '"><svg viewBox="0 0 188 108">' + DEFS + AT[kind].map(function (p, h) { return mark(h, 94 + p[0] * 10, 54 + p[1] * 10, kind === 'flip' ? .36 : .35); }).join('') + '</svg></div>'; }; }

  // ---- figures written in light, one stroke after another ----
  var D = ['M0 1C-7 1 -9 9 -9 18C-9 27 -7 35 0 35C7 35 9 27 9 18C9 9 7 1 0 1Z', 'M-6 8L1.5 1V35', 'M-8 9C-8 3 -4 1 0 1C5 1 8 4 8 9C8 16 -4 24 -9 35H9', 'M-8 4C-5 1.5 -2 1 0 1C5 1 8 4 8 8.5C8 14 4 17 -1 17C5 17 9 20 9 26C9 32 5 35 0 35C-4 35 -7 34 -9 31', 'M4 35V1L-10 25H10', 'M7 1H-6L-7.5 16C-5 14 -2.5 13.2 0 13.2C6 13.2 9 18 9 24C9 31 5 35 -1 35C-4.5 35 -7 34 -9 31', 'M6 2.5C4 1.4 2 1 0 1C-6 2 -9 11 -9 22C-9 31 -5 35 0 35C5.5 35 9 31 9 24.5C9 18 5.5 14 0 14C-4.5 14 -8 17.5 -9 22', 'M-9 1H9C3 11 -1 22 -3 35', 'M0 16.5C-5 15 -7.5 12.5 -7.5 8.5C-7.5 4 -4.5 1 0 1C4.5 1 7.5 4 7.5 8.5C7.5 12.5 5 15 0 16.5C-6 18 -9 21.5 -9 26C-9 31.5 -5.5 35 0 35C5.5 35 9 31.5 9 26C9 21.5 6 18 0 16.5Z', 'M-6 33.5C-4 34.6 -2 35 0 35C6 34 9 25 9 14C9 5 5 1 0 1C-5.5 1 -9 5 -9 11.5C-9 18 -5.5 22 0 22C4.5 22 8 18.5 9 14'];
  function digit(n) { return '<g class="sbn" transform="translate(2.2 0) skewX(-7)">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<path class="sbn' + i + '" transform="translate(' + [0, 0, 0, 0, -.9, 0, .9][i] + ' ' + [0, 0, 0, 0, .9, 0, -.9][i] + ')" pathLength="1" d="' + D[n] + '"/>'; }).join('') + '</g>'; }
  function face() {
    return '<svg class="sbdg" viewBox="0 0 188 108" aria-hidden="true">' + DEFS + '<g class="sbw">' + [42, 69, 105, 132].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 24)"></g>'; }).join('') + '<g class="sbcol">' + [34, 49].map(function (y) { return '<circle cx="87" cy="' + y + '" r="5" fill="url(#sbG)"/><path transform="translate(87 ' + y + ')" d="M0 -3.2L.8 -.8L3.2 0L.8 .8L0 3.2L-.8 .8L-3.2 0L-.8 -.8Z" fill="#fff"/>'; }).join('') + '</g><text x="147" y="59" data-ap="1" class="sbap"></text></g>' +
      '<path d="M44 67H144" stroke="#7fa8e6" stroke-opacity=".3" stroke-width=".7"/><path class="sbhr" d="M44 67H44" stroke="#cfe6ff" stroke-width="1" stroke-linecap="round"/><g class="sbsp"><circle r="4" fill="url(#sbG)"/><path d="M0 -2.6L.6 -.6L2.6 0L.6 .6L0 2.6L-.6 .6L-2.6 0L-.6 -.6Z" fill="#fff"/></g><text x="94" y="77.5" text-anchor="middle" class="sbdt"><tspan data-date="1"></tspan></text></svg>';
  }

  function moonPath(p, r) { var k = Math.cos(p * TAU), w = p <= .5; return 'M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 ' + (w ? 1 : 0) + ' 0 ' + r + 'A' + f(Math.abs(k) * r) + ' ' + r + ' 0 0 ' + (w ? (k > 0 ? 0 : 1) : (k < 0 ? 0 : 1)) + ' 0 ' + -r + 'Z'; }
  function tick(d) {
    var c = document.getElementById('clockface'); if (!c) return; var h = window.NPLibrary ? NPLibrary.spell() : d.getHours() % 12, e, x;
    if (c._sb !== h || !c.querySelector('.sbm.on')) { c._sb = h; c.querySelectorAll('.sbm').forEach(function (m) { m.classList.toggle('on', +m.dataset.h === h); }); }
    if ((e = c.querySelector('.sbmoon'))) e.setAttribute('d', moonPath(window.NPSpellKit.phase(d), 4.5));
    if ((e = c.querySelector('.sbhr'))) { x = 44 + 100 * (d.getMinutes() * 60 + d.getSeconds()) / 3600; e.setAttribute('d', 'M44 67H' + f(x)); c.querySelector('.sbsp').setAttribute('transform', 'translate(' + f(x) + ' 67)'); }
    if ((e = c.querySelector('.fl'))) { e.classList.toggle('sb1', (d.getHours() % 12 || 12) < 10); x = e.parentNode.querySelector('.sbcap'); if (!x) { x = document.createElement('div'); x.className = 'sbcap'; e.parentNode.appendChild(x); } if (x._h !== h) { x._h = h; x.innerHTML = '<small>The spell of</small>' + NPSpells.list[h].n; } }
  }

  // ---- what moves on a chime ----
  function run(tier) {
    window.NPSpellFace.stop(); if (document.documentElement.classList.contains('light')) return; var host = document.getElementById('clockface'), T = []; if (!host) return; RUN = { T: T, els: [] };
    function at(t, fn) { T.push(setTimeout(fn, t * 1000)); }
    if (tier === 'hour') {
      if (host.querySelector('.sb-flip')) [3.7, 4.3, 4.9].forEach(function (t) { at(t, function () { var l = document.createElement('div'); l.className = 'sbleaf'; l.innerHTML = '<b>' + lines() + '</b><b>' + lines() + '</b>'; host.appendChild(l); RUN.els.push(l); setTimeout(function () { l.remove(); }, 1150); }); });
      if (host.querySelector('.sb-digital')) at(OPEN, function () { host.querySelectorAll('.sbn').forEach(function (g) { var p = g.parentNode; p.innerHTML = p.innerHTML; }); });
      at(OPEN, function () { if (window.NPLibrary) NPLibrary.burst(); });
    }
    if (tier === 'half') at(.35, function () { if (window.NPLibrary) NPLibrary.fly(true); });
    if (tier === 'quarter') { var s = document.createElement('i'); s.className = 'sbstar' + (window.NPSpellFace.pos === 9 ? ' sbleft' : ''); host.appendChild(s); RUN.els.push(s); }
  }

  var A = 'html[class*="face-spellbook"] ', R = 'html.face-spellbook ', F = 'html.face-spellbook-flip ', G = 'html.face-spellbook-digital ', SH = 'filter: drop-shadow(0 ' + N(.014) + ' ' + N(.022) + ' rgba(2,2,12,.8));';
  var CORE = A + '#clockface { overflow: visible; } ' + A + '#glass { display: none; } ' + A + '#dial { inset: 0; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' +
    '.sbd, .sbp { position: absolute; inset: 0; } .sbd > *, .sbp > * { position: absolute; } .sbd svg, .sbp svg { inset: 0; width: 100%; height: 100%; overflow: visible; } .sbd img, .sbp img { ' + SH + ' } html.lite .sbd img, html.lite .sbp img { filter: none; }\n' +
    '.sbl { opacity: 0; } .sbm.on .sbl { opacity: 1; } .sbm.evp .sbl { animation: sbp 1.6s ease-out; } @keyframes sbp { 0% { opacity: 0; } 12% { opacity: 1; } 100% { opacity: 0; } } html.ev-hour .sbm.evp .sbl { animation: sbq 9s linear; } @keyframes sbq { 0% { opacity: 0; } 2%, 80% { opacity: 1; } 100% { opacity: 0; } } .sbm.on.evp .sbl { animation: none; }\n' +
    '.sbc { opacity: 0; } html.ev-hour:not(.light) .sbc { opacity: 1; } html.ev-hour .sbc0 { animation: sbo var(--ev-dur, 15s) ease-in-out both; } @keyframes sbo { 0%, 24% { opacity: 0; transform: scale(.7); } 40% { opacity: 1; transform: scale(1); } 80% { opacity: .85; transform: scale(1.03); } 100% { opacity: 0; transform: scale(1.12); } } html.ev-hour .sbc1 { animation: sbr 40s linear infinite; } html.ev-hour .sbc2 { animation: sbr 30s linear infinite reverse; } @keyframes sbr { to { transform: rotate(360deg); } }\n' +
    '.sbstar { position: absolute; z-index: 6; left: 50%; top: 50%; width: ' + N(.12) + '; height: ' + N(.12) + '; margin: ' + N(-.06) + '; background: radial-gradient(closest-side, #fff 0 8%, #a8d2ffcc 18%, #5fa0ff44 45%, #0000); animation: sbs 2.4s ease-in-out both; pointer-events: none; } .sbleft { animation-name: sbt; } @keyframes sbs { 0% { opacity: 0; transform: scale(.2); } 18% { opacity: 1; transform: scale(1.1); } 55% { opacity: 1; transform: translateX(' + N(.43) + ') scale(1.5); } 100% { opacity: 0; transform: translateX(' + N(.62) + ') scale(.4); } } @keyframes sbt { 0% { opacity: 0; transform: scale(.2); } 18% { opacity: 1; transform: scale(1.1); } 55% { opacity: 1; transform: translateX(' + N(-.43) + ') scale(1.5); } 100% { opacity: 0; transform: translateX(' + N(-.62) + ') scale(.4); } }\n';
  var HAND = R + '#analog { inset: 0; width: 100%; height: 100%; } .sbd img { left: -2%; top: -2%; width: 104%; height: 104%; border-radius: 50%; }\n' +
    R + '#aweather { font-family: ' + TEXT + '; color: #ffe9b8; text-shadow: 0 0 .35em #1a0603, 0 0 .5em #1a0603, 0 0 .8em #1a0603; top: 33.5%; font-size: ' + N(.022) + '; max-width: 36%; } ' + R + '#aweather .wt { font-family: ' + FONT + '; font-weight: 600; letter-spacing: 0; } ' + R + '#digital { display: none; }\n' +
    '@keyframes sbk { 50% { opacity: .55; } } html.ev-hour .hlow #hhour image { filter: drop-shadow(0 0 1.2px #bfe0ff); }\n';
  var WIDE = '.sbp { top: 50%; bottom: auto; aspect-ratio: 188 / 108; transform: translateY(-50%); } .sbp img { left: -2.128%; top: -3.704%; width: 104.255%; height: 107.41%; }\n';
  var LEAF = 'linear-gradient(90deg, #b0936a, #e2cfae 14%, #ead9ba 40%, #dcc7a2)';
  var FLIP = F + '#timeface, html.face-spellbook-flip.has-wx #timeface { inset: 0; bottom: 0; } ' + F + '.fl { transform: none; position: absolute; inset: 0; display: block; } ' + F + '.fc { position: absolute; top: 19%; width: ' + N(.152) + '; height: ' + N(.222) + '; font: 700 ' + N(.215) + '/1 ' + FONT + '; color: #4a130c; font-variant-numeric: lining-nums; text-shadow: none; filter: drop-shadow(0 ' + N(.003) + ' ' + N(.004) + ' rgba(70,35,8,.55)); } ' + F + '.fc .h span { line-height: ' + N(.206) + '; }\n' +
    F + '.fc:nth-child(1) { left: 12.4%; } ' + F + '.fc:nth-child(2) { left: 28.6%; } ' + F + '.fc:nth-child(4) { left: 56.2%; } ' + F + '.fc:nth-child(5) { left: 72.4%; } ' + F + '.fcol { position: absolute; left: 50%; top: 24%; padding: 0; gap: ' + N(.066) + '; transform: translateX(-50%); } ' + F + '.fcol i { width: ' + N(.024) + '; height: ' + N(.024) + '; background: radial-gradient(circle at 35% 30%, #fff0c0, #d99a34 45%, #6a430f); }\n' +
    F + '.fc .h { background: linear-gradient(#f3e3bd, #ead5a6 49.6%, #dcc28d 50.4%, #ecd9ae); background-size: 100% 200%; } ' + F + '.fc .u, ' + F + '.fc .fu { border-radius: ' + N(.006) + ' ' + N(.006) + ' 0 0; box-shadow: inset 0 0 0 ' + N(.0014) + ' #9a6a2e99; } ' + F + '.fc .l, ' + F + '.fc .fb { background-position: 0 100%; border-radius: 0 0 ' + N(.006) + ' ' + N(.006) + '; box-shadow: inset 0 0 0 ' + N(.0014) + ' #9a6a2e99; } ' + F + '.fc::after { background: #8a5c2688; height: ' + N(.002) + '; }\n' +
    F + '.fc.fapc { left: 56.6%; top: 64%; width: ' + N(.072) + '; height: ' + N(.064) + '; font-size: ' + N(.034) + '; letter-spacing: 0; color: #1c3f86; font-family: ' + TEXT + '; } ' + F + '.fc.fapc::after { display: none; } ' + F + '.sb1 .fc:nth-child(1) { visibility: hidden; } ' + F + '.sb1 .fc:nth-child(2) { left: 20.5%; } ' + F + '.fc.fapc .h span { line-height: ' + N(.062) + '; }\n' +
    F + '.sbcap { text-shadow: none; position: absolute; left: 64.2%; width: 22.5%; top: 69.6%; transform: translateY(-50%); text-align: center; white-space: nowrap; font: 700 ' + N(.0236) + '/1.05 ' + TEXT + '; color: #4a130c; } ' + F + '.sbcap small { display: block; font-size: .68em; font-weight: 400; margin-bottom: .2em; }\n' +
    F + '#aweather { left: 28.2%; bottom: auto; top: 70.8%; text-align: center; transform: translate(-50%, -50%); flex-direction: column; align-items: center; gap: .1em; max-width: 32%; white-space: normal; font-family: ' + TEXT + '; font-size: ' + N(.0262) + '; line-height: 1.05; color: #4a130c; text-shadow: none; } ' + F + '#aweather span:not(.wic):not(.wun) { display: block; } ' + F + '#aweather .wsep { display: none !important; } ' + F + '#aweather .wt { font: 700 1.5em/1.1 ' + FONT + '; }\n' +
    '.sbleaf { position: absolute; z-index: 5; left: 50.1%; width: 41.2%; top: 11.6%; height: 76.8%; transform-origin: 0 50%; transform-style: preserve-3d; animation: sbf 1.1s cubic-bezier(.45,.05,.5,1) both; pointer-events: none; } @keyframes sbf { from { transform: perspective(' + N(1.6) + ') rotateY(0); } to { transform: perspective(' + N(1.6) + ') rotateY(-180deg); } } .sbleaf b { position: absolute; inset: 0; background: ' + LEAF + '; -webkit-backface-visibility: hidden; backface-visibility: hidden; padding: 9% 12%; display: flex; flex-direction: column; justify-content: space-around; } .sbleaf b + b { transform: rotateY(180deg); background: linear-gradient(270deg, #b0936a, #e2cfae 14%, #ead9ba 40%, #dcc7a2); } .sbleaf i { display: block; height: 3px; border-radius: 2px; background: #5a2a16; opacity: .5; }\n';
  var DIG = G + '#timeface, html.face-spellbook-digital.has-wx #timeface { inset: 0; bottom: 0; } .sbdg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .sbdg text { font-family: ' + TEXT + '; } .sbdg .sbap { font: 700 10px ' + TEXT + '; fill: #cfe6ff; } .sbdg .sbdt { font-size: 6.6px; fill: #ffe2a6; }\n' +
    '.sbn path { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 1.2; animation: sbw 1.1s ease-in-out both; } .sbn0 { stroke: #3f8cff; stroke-width: 13; opacity: .10; } .sbn1 { stroke: #4f98ff; stroke-width: 9.5; opacity: .14; } .sbn2 { stroke: #6fb0ff; stroke-width: 6.8; opacity: .26; } .sbn3 { stroke: #a9d2ff; stroke-width: 4.8; opacity: .55; } .sbn4, .sbn5, .sbn6 { stroke: #fbfdff; stroke-width: 2; } @keyframes sbw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } } html.light .sbn path { animation: none; }\n' +
    'html:not(.lite).face-spellbook-digital .sbcol { animation: sbk 2s ease-in-out infinite; } #timeface.h1 .sbw { transform: translateX(-13px); } ' + G + '#aweather { bottom: 20%; font-family: ' + TEXT + '; font-size: ' + N(.03) + '; color: #dbe9ff; max-width: 74%; text-shadow: 0 0 .4em #081230; } ' + F + '#aweather .wun, ' + G + '#aweather .wun { margin-left: .12em; }\n';

  // ---- the tune: original, F with a sharpened fourth, for harp, bells and strings ----
  function chimes(C) {
    var E = .225;
    function tune(s, T, v, vol, at, len) { T.forEach(function (n) { s.note(at + n[1] * E, v, n[0], n[2] * E * (len || 1), vol); }); }
    function harp(s, at, notes, gap, vol) { notes.forEach(function (n, i) { s.note(at + i * gap, 'kantele', n, 1.7, vol); }); }
    var SC = ['F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'];
    var MEL = [['A5', 0, 3], ['B5', 3, 1], ['C6', 4, 2], ['A5', 6, 2], ['G5', 8, 3], ['B5', 11, 1], ['D5', 12, 4], ['F5', 16, 3], ['E5', 19, 1], ['D5', 20, 2], ['A5', 22, 2], ['G5', 24, 2], ['E5', 26, 2], ['F5', 28, 8]];
    var BAR = [['F3', 'C4', 'F4', 'A4'], ['G3', 'D4', 'F4', 'B4'], ['D3', 'A3', 'D4', 'F4'], ['C3', 'G3', 'C4', 'E4'], ['F2', 'C3', 'A3', 'C4']];
    return {
      hour: function (info) {
        var s = new C.Seq(), h = info.hour % 12 || 12, i, b, t; ['F3', 'C4'].forEach(function (n) { s.note(0, 'strings', n, 3.2, .045); });
        for (i = 1; i <= h; i++) { s.note(.15 + (i - 1) * .25, 'glock', SC[i - 1], 1.2, .10, i % 12); s.note(.15 + (i - 1) * .25, 'kantele', SC[i - 1], 1.2, .12); }
        s.hit(3.35, 'card', .4); s.hit(3.52, 'clink', .10); s.note(3.52, 'timp', 'F2', .8, .16); [3.75, 4.35, 4.95].forEach(function (x) { s.note(x, 'rustle', 1, .75, .32); });
        ['G3', 'D4', 'F4', 'B4'].forEach(function (n, i) { s.note(3.7, 'strings', n, 2.4, .035 + i * .006); s.note(3.8 + i * .5, 'rim', n, 2.2, .05); }); harp(s, 5.2, ['G4', 'A4', 'B4', 'D5', 'F5', 'G5', 'B5', 'D6'], .11, .10);
        s.cue(OPEN, 'all'); s.note(OPEN, 'timp', 'F2', 1.6, .30); s.note(OPEN, 'bell', 'F4', 4, .13); s.hit(OPEN, 'crash', .035, 2.4); s.shake(OPEN + .05, 14, .09, .035);
        for (b = 0; b < 5; b++) { t = OPEN + b * 8 * E; var B = BAR[b]; if (b < 4) [B[0], B[1], B[2], B[3], 'x', B[3], B[2], B[1]].forEach(function (n, i) { if (n !== 'x') s.note(t + i * E, 'kantele', n, 1.2, .10); }); else harp(s, t - 8 * E + 4 * E, ['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5'], .13, .09); if (b < 4) [B[0], B[1], B[3]].forEach(function (n) { s.note(t, 'strings', n, 8 * E, .05); }); }
        tune(s, MEL, 'glock', .13, OPEN, 1.5); tune(s, MEL, 'soft', .07, OPEN); return s.done(15);
      },
      half: function () {
        var s = new C.Seq(), i; for (i = 0; i < 6; i++) s.note(.2 + i * .42, 'rustle', 1, .4, .30 - i * .03); harp(s, .3, ['F4', 'A4', 'B4', 'C5', 'E5', 'G5', 'B5', 'C6'], .10, .12); tune(s, [['A5', 0, 3], ['B5', 3, 1], ['C6', 4, 2], ['A5', 6, 2], ['G5', 8, 3], ['E5', 11, 1], ['F5', 12, 6]], 'glock', .13, 1.4, 1.5);
        harp(s, 1.4, ['F3', 'C4', 'F4', 'A4', 'C5', 'A4', 'F4', 'C4', 'C3', 'G3', 'C4', 'E4', 'F3', 'A3', 'C4', 'F4'], E, .09); s.note(1.4, 'strings', 'F3', 4, .04); s.note(1.4, 'strings', 'A3', 4, .035); s.cue(1.4, 'all'); return s.done(7);
      },
      quarter: function (info) { var s = new C.Seq(); window.NPSpellFace.pos = info.pos; s.hit(.05, 'stick', .16); harp(s, .3, ['C5', 'F5', 'A5', 'B5', 'E6'], .12, .11); s.note(1.3, 'glock', 'C6', 1.6, .13, 'pos'); s.note(1.3, 'rim', 'F4', 1.6, .05); s.shake(1.3, 6, .09, .03); return s.done(3); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'bell', 'F4', 2.2, .17, 'hour'); s.note(t, 'kantele', 'F3', 2, .10); s.note(t + .06, 'glock', 'C6', 1.2, .05); } }
    };
  }
  // The show starts with the chime's class, so that it keeps time with the sound, and never runs when animations are off.
  new MutationObserver(function (rec) {
    var root = document.documentElement, m = /\bev-(hour|half|quarter)\b/.exec(root.className);
    if (!m) { if (RUN) window.NPSpellFace.stop(); return; }
    if (/\bface-spellbook/.test(root.className) && rec.some(function (x) { return !/\bev-(hour|half|quarter)\b/.test(x.oldValue || ''); })) run(m[1]);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  window.NPSpellFace = { pos: 3, run: run, stop: function () { if (RUN) { RUN.T.forEach(clearTimeout); RUN.els.forEach(function (e) { e.remove(); }); } RUN = null; } };
  NPFace.register('spellbook', { analog: analog, dial: dial, tick: tick, css: CORE + HAND, chimes: chimes, digital: false });
  NPFace.register('spellbook-flip', { dial: plate('flip'), tick: tick, css: CORE + WIDE + FLIP, chimes: chimes });
  NPFace.register('spellbook-digital', { dial: plate('digital'), face: face, digit: digit, tick: tick, css: CORE + WIDE + DIG, chimes: chimes });
})();
