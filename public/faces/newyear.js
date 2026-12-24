// Clock faces: New Year's Eve. Black lacquer and gold, Art Deco, with twelve fireworks for the hours. On the hour the crystal
// ball comes down its mast to Auld Lang Syne. In the last minute of December 31 the ball comes down for real, the last ten
// seconds are counted on the dial, and the new year lights up at midnight.
// Three clocks share the marks, the ball and the chime: 'newyear' (hands), 'newyear-flip', 'newyear-digital'. On those two the
// colon is a little mast, and the ball drops down it once a minute. Needs scenes/gala.js.
(function () {
  'use strict';
  var G = window.NPGala, f = G.f, FONT = G.font, HUE = ['#ffd36b', '#ff6f91', '#7cc4ff', '#ffe9bd', '#b48bff', '#6fe8b4', '#ffd36b', '#ff9a5c', '#7cc4ff', '#ffe9bd', '#ff6f91', '#b48bff'];

  // An hour mark: a gold burst, and the sparks that fly out of it when a chime cue hits.
  function mark(h, x, y, r) {
    var s = '', i, n = 14; for (i = 0; i < n; i++) { var a = i / n * 6.2832 + .1, l = i % 2 ? 1 : .72; s += '<path d="M' + f(r * .5 * Math.sin(a)) + ' ' + f(-r * .5 * Math.cos(a)) + 'L' + f(r * 1.75 * l * Math.sin(a)) + ' ' + f(-r * 1.75 * l * Math.cos(a)) + '" stroke="' + (i % 2 ? HUE[h] : '#fff6de') + '" stroke-width="' + f(r * .13) + '"/><circle cx="' + f(r * 1.85 * l * Math.sin(a)) + '" cy="' + f(-r * 1.85 * l * Math.cos(a)) + '" r="' + f(r * .12) + '" fill="' + (i % 2 ? HUE[h] : '#fff6de') + '"/>'; }
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g class="ngm" data-h="' + h + '"><circle class="ngh" r="' + f(r * 2.1) + '" fill="url(#ngH' + h + ')"/><g class="ngk" stroke-linecap="round">' + s + '</g><g class="ngs">' + G.burst(r, 'ngG') + '</g></g></g>';
  }
  function defs() {
    return '<defs>' + G.gold('ngG') + G.gold('ngV', 0, 1) + HUE.map(function (c, h) { return '<radialGradient id="ngH' + h + '"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="' + c + '" stop-opacity=".6"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }).join('') +
      '<radialGradient id="ngL"><stop offset="0" stop-color="#ffe3a4" stop-opacity=".75"/><stop offset=".45" stop-color="#ffc862" stop-opacity=".25"/><stop offset="1" stop-color="#ffc862" stop-opacity="0"/></radialGradient></defs>';
  }
  function ball(r) { return '<circle r="' + f(r * 2.4) + '" fill="url(#ngL)"/>' + G.ballSvg(r); }

  // ---- hands ----
  function dial() {
    var s = '', i, K = NPFace.kit, a, b, c;
    for (i = 0; i < 48; i += 2) { a = K.pol(43.2, i * 7.5); b = K.pol(43.2, i * 7.5 + 7.5); s += '<path d="M50 50L' + f(a[0]) + ' ' + f(a[1]) + 'A43.2 43.2 0 0 1 ' + f(b[0]) + ' ' + f(b[1]) + 'Z" fill="url(#ngR)"/>'; }
    var fl = ''; for (i = 0; i < 144; i++) { a = K.pol(45.9, i * 2.5); b = K.pol(48.9, i * 2.5); c = Math.cos((i * 2.5 + 40) * Math.PI / 180); fl += '<path d="M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + '" stroke="' + (i % 2 ? '#3a2208' : '#fff4d2') + '" stroke-opacity="' + f(i % 2 ? .55 : .25 + .55 * Math.max(0, c)) + '" stroke-width=".55"/>'; }
    var st = ''; for (i = 0; i < 12; i++) st += '<g transform="rotate(' + (i * 30 + 15) + ' 50 50)" stroke="url(#ngV)" stroke-width=".34" stroke-linecap="round"><path d="M50 7.6V17.4" stroke="#e8c06a"/><path d="M48.5 7.9V14.4M51.5 7.9V14.4" stroke-width=".27"/><path d="M47 8.4V11.6M53 8.4V11.6" stroke-width=".22"/></g>';
    return '<svg aria-hidden="true" viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs>' + G.gold('ngG') + G.gold('ngV', 0, 1) +
      '<radialGradient id="ngE" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#232a5c"/><stop offset=".55" stop-color="#0f1231"/><stop offset="1" stop-color="#05060f"/></radialGradient><radialGradient id="ngR" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="43.2"><stop offset=".12" stop-color="#f3cf86" stop-opacity=".02"/><stop offset="1" stop-color="#f3cf86" stop-opacity=".17"/></radialGradient>' +
      '<linearGradient id="ngW" x2=".8" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity=".03"/><stop offset=".43" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<circle cx="50" cy="50" r="49.6" fill="#120b04"/><circle cx="50" cy="50" r="49.2" fill="url(#ngG)"/>' + fl + '<circle cx="50" cy="50" r="45.8" fill="#0a0708"/><circle cx="50" cy="50" r="45" fill="none" stroke="url(#ngG)" stroke-width=".75"/><circle cx="50" cy="50" r="43.6" fill="url(#ngE)"/>' + s +
      '<circle cx="50" cy="50" r="43.4" fill="none" stroke="#000" stroke-opacity=".6" stroke-width=".7"/>' + st + '<circle cx="50" cy="50" r="31.4" fill="none" stroke="url(#ngG)" stroke-width=".28"/><circle cx="50" cy="50" r="30.4" fill="none" stroke="url(#ngG)" stroke-opacity=".6" stroke-width=".16"/>' +
      '<circle cx="50" cy="50" r="43.4" fill="url(#ngW)"/></svg>';
  }
  // Stepped like a skyscraper: gold with a black enamel inlay.
  function hand(id, top, w, foot) {
    var a = w / 2, h = 50 - top, y1 = top + h * .16, y2 = top + h * .34, p = 'M50 ' + top + 'L' + f(50 + a * .34) + ' ' + f(top + 4.2) + 'V' + f(y1) + 'H' + f(50 + a * .66) + 'V' + f(y2) + 'H' + f(50 + a) + 'V' + (foot - 2) + 'L50 ' + foot + 'L' + f(50 - a) + ' ' + (foot - 2) + 'V' + f(y2) + 'H' + f(50 - a * .66) + 'V' + f(y1) + 'H' + f(50 - a * .34) + 'V' + f(top + 4.2) + 'Z';
    return '<g id="' + id + '" class="hand"><path d="' + p + '" fill="url(#ngJ)" stroke="#170d03" stroke-width=".45" stroke-linejoin="round"/><path d="M50 ' + f(y2 + 1.4) + 'V44" stroke="#0a0b1a" stroke-width="' + f(w * .42) + '" stroke-linecap="square"/><path d="M50 ' + f(y2 + 1.6) + 'V43.6" stroke="#ffe9b4" stroke-width="' + f(w * .1) + '"/></g>';
  }
  function analog() {
    var s = defs() + '<defs><linearGradient id="ngJ" x2="1"><stop offset="0" stop-color="#fff6d8"/><stop offset=".45" stop-color="#f0cc7c"/><stop offset=".55" stop-color="#b9862f"/><stop offset="1" stop-color="#e9c06a"/></linearGradient></defs>', i, K = NPFace.kit, p;
    for (i = 0; i < 60; i++) if (i % 5) { p = K.pol(44.3, i * 6); s += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r=".34" fill="#ffeec2"/>'; }
    for (i = 0; i < 12; i++) { p = K.pol(i % 3 ? 38 : 37.2, i * 30); s += mark(i, p[0], p[1], i % 3 ? 3.7 : 5); }
    // the hourly drop, and the one at the end of the year
    s += '<g id="ngdrop"><path d="M50 9V86" stroke="#e8c06a" stroke-width=".7"/><g class="ngfall">' + ball(6.4) + '</g></g>' +
      '<g class="nglast"><path d="M50 9V86" stroke="#e8c06a" stroke-width=".7"/><g class="ngslow">' + ball(7.4) + '</g></g>';
    return s + '<g class="nghands"><g class="hlow">' + hand('hhour', 25.5, 5.4, 57) + hand('hmin', 11.5, 4, 58) + '</g><g class="hhigh"><g id="hsec" class="hand"><path d="M50 61V9.5" stroke="#f4f7ff" stroke-width=".5" stroke-linecap="round"/><g transform="translate(50 62.6)">' + G.ballSvg(2.5) + '</g></g></g>' +
      '<circle cx="50" cy="50" r="3.1" fill="url(#ngG)" stroke="#170d03" stroke-width=".35"/><circle cx="50" cy="50" r="1.5" fill="#0a0b1a"/><circle cx="50" cy="50" r=".7" fill="#ffeec2"/></g>' +
      '<text class="ngnum" x="50" y="50" dy=".35em"></text>';
  }

  // ---- the plate for the flip and digital clocks (188 x 108): stepped corners, a sunrise of gold lines, twelve fireworks ----
  var AT = [[94, 11], [134, 11], [166, 18.5], [177, 54], [166, 89.5], [134, 97], [94, 97], [54, 97], [22, 89.5], [11, 54], [22, 18.5], [54, 11]];
  function step(o) {   // the outline, o units in
    var x0 = o, y0 = o, x1 = 188 - o, y1 = 108 - o, k = 4, P = []; [[x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1], [x0, y0, 1, 1]].forEach(function (c, n) { var a = [[3, 0], [3, 1], [2, 1], [2, 2], [1, 2], [1, 3], [0, 3]].map(function (q) { return [c[0] + c[2] * k * q[0], c[1] + c[3] * k * q[1]]; }); if (n % 2) a.reverse(); P = P.concat(a); });
    return 'M' + P.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'Z';
  }
  function plate() {
    var s = '', i, a, b; for (i = 0; i < 36; i += 2) { a = Math.PI * (i / 36), b = Math.PI * ((i + 1) / 36); s += '<path d="M94 112L' + f(94 - 170 * Math.cos(a)) + ' ' + f(112 - 170 * Math.sin(a)) + 'L' + f(94 - 170 * Math.cos(b)) + ' ' + f(112 - 170 * Math.sin(b)) + 'Z" fill="url(#ngQ)"/>'; }
    return '<svg class="ngpl" aria-hidden="true" viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">' + defs() +
      '<defs><radialGradient id="ngP" cx=".5" cy="1" r=".95"><stop offset="0" stop-color="#2a3068"/><stop offset=".5" stop-color="#101335"/><stop offset="1" stop-color="#05060f"/></radialGradient><radialGradient id="ngQ" gradientUnits="userSpaceOnUse" cx="94" cy="112" r="150"><stop offset=".1" stop-color="#f3cf86" stop-opacity=".2"/><stop offset="1" stop-color="#f3cf86" stop-opacity=".07"/></radialGradient><linearGradient id="ngW" x2=".8" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".36" stop-color="#fff" stop-opacity=".03"/><stop offset=".365" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="ngC"><path d="' + step(1) + '"/></clipPath></defs>' +
      '<path d="' + step(0) + '" fill="#120b04"/><g clip-path="url(#ngC)"><rect width="188" height="108" fill="url(#ngP)"/>' + s + '<rect width="188" height="108" fill="url(#ngW)"/></g>' +
      '<path d="' + step(.9) + '" fill="none" stroke="url(#ngG)" stroke-width="1.5"/><path d="' + step(3) + '" fill="none" stroke="url(#ngG)" stroke-width=".45"/><path d="' + step(4.2) + '" fill="none" stroke="url(#ngG)" stroke-opacity=".55" stroke-width=".22"/>' +
      AT.map(function (p, h) { return mark(h, p[0], p[1], h % 3 ? 3.7 : 5); }).join('') + '<text class="ngnum" x="94" y="54" dy=".35em"></text></svg>';
  }

  // ---- digital: gold figures with a line of light inside ----
  function digit(n) {
    var o = '<path d="' + G.line[n] + '" fill="none" stroke-linecap="square" stroke-linejoin="miter" ', s = o + 'stroke="#02030a" stroke-opacity=".6" stroke-width="7.6"/>' + o + 'stroke="url(#ngD)" stroke-width="6.8"/>' + o + 'stroke="#090b1d" stroke-width="5"/>' + o + 'class="ngf" stroke="#ffc557" stroke-width="3"/>' + o + 'class="ngf" stroke="#fff8e4" stroke-width="1.7"/>';
    return n === 9 ? '<g transform="rotate(180 11 19)">' + s + '</g>' : s;
  }
  function face() {
    return '<div class="ngd"><svg aria-hidden="true" viewBox="-1 -3 138 46"><defs><linearGradient id="ngD" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="16" y2="38"><stop offset="0" stop-color="#fff3cd"/><stop offset=".3" stop-color="#e8c06a"/><stop offset=".52" stop-color="#a87428"/><stop offset=".72" stop-color="#f6dc97"/><stop offset="1" stop-color="#b98635"/></linearGradient></defs>' +
      '<g class="ngw">' + [0, 27, 66, 93].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + (x + 1) + ' 0)"></g>'; }).join('') +
      '<path d="M58 0V35" stroke="#e8c06a" stroke-width="1"/><path d="M52.5 38.4V36.4H54.6V34.4H61.4V36.4H63.5V38.4Z" fill="url(#ngD)"/><g class="ngone">' + ball(4.6) + '</g>' +
      '<text class="ngap" data-ap="1" x="119" y="38"></text></g></svg><div class="ngt"><i></i><span data-date="1"></span><i></i></div></div>';
  }

  // ---- the last night of the year ----
  var last = null, shown = '';
  function tick(d) {
    last = G.phase(d); var s = d.getSeconds(), h = document.documentElement.classList, P = last, ten = P.left > 0 && P.left <= 10, fresh = P.since >= 0 && P.since < 30, t = ten ? String(P.left) : fresh ? String(P.year) : '';
    h.toggle('ng-count', P.left > 0); h.toggle('ng-ten', ten); h.toggle('ng-new', fresh);
    var q = function (x) { return document.querySelector(x); }, e = q('.ngslow'); if (e && P.left) e.style.transform = 'translate(50px,' + f(13 + 72 * (61 - P.left) / 60) + 'px)';
    if ((e = q('#timeface .ngone'))) { e.classList.toggle('back', !s); e.style.transform = 'translate(58px,' + f(4 + 26 * s / 59) + 'px)'; }
    if ((e = q('#timeface .fcol i'))) { e.classList.toggle('back', !s); e.style.setProperty('--s', f(s / 59)); }
    if ((e = q('.ngnum')) && (shown !== t || e.textContent !== t)) { e.textContent = t; shown = t; e.classList.remove('hit'); if (t) { void e.getBoundingClientRect(); e.classList.add('hit'); } }
  }

  var A = 'html.face-newyear', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, PL = [A + '-flip', A + '-digital'], ALL = [A].concat(PL);
  function on(list, s) { return list.map(function (p) { return s.split(',').map(function (x) { return p + ' ' + x.trim(); }).join(', '); }).join(', '); }
  var CORE =
    '.ngm { transform-origin: 0 0; } .ngk, .ngh { opacity: 0; } .ngs { filter: drop-shadow(0 .5px .5px rgba(0,0,0,.6)); }\n' +
    'html.clock-ev .ngm.evp .ngk { animation: ngk 1.3s cubic-bezier(.12,.7,.3,1); } html.clock-ev .ngm.evp .ngh { animation: ngh 1.1s ease-out; } html.clock-ev .ngm.evp .ngs { animation: ngs .7s ease-out; }\n' +
    '@keyframes ngk { 0% { opacity: 1; transform: scale(.2); } 55% { opacity: 1; transform: scale(1.12); } 100% { opacity: 0; transform: scale(1.28) translateY(.6px); } }\n@keyframes ngh { 0% { opacity: 0; } 10% { opacity: 1; } 100% { opacity: 0; } }\n@keyframes ngs { 0%, 100% { transform: none; } 18% { transform: scale(1.22); } }\n' +
    '.ngb2 { animation: ngb 2.6s ease-in-out infinite; } @keyframes ngb { 50% { opacity: 0; } }\n' +
    '.ngnum { font-family: ' + FONT + '; text-anchor: middle; fill: url(#ngV); stroke: #160c02; stroke-width: .7; paint-order: stroke; opacity: 0; }\n' +
    '.ngnum.hit { opacity: 1; transform-box: fill-box; transform-origin: 50% 50%; animation: ngpop .5s cubic-bezier(.2,1.6,.4,1); } @keyframes ngpop { from { opacity: .35; transform: scale(1.7); } }\n' +
    'html.ng-new .ngm .ngk { animation: ngk 1.6s cubic-bezier(.12,.7,.3,1) infinite; } html.ng-new .ngm .ngh { animation: ngh 1.6s ease-out infinite; }\n' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (h) { return 'html.ng-new .ngm[data-h="' + h + '"] .ngk, html.ng-new .ngm[data-h="' + h + '"] .ngh { animation-delay: ' + f((h * 5 % 12) * .13) + 's; }'; }).join('\n') + '\n' +
    'html.lite .ngs { filter: none; } html.lite .ngb2 { animation: none; opacity: 0; }\n';
  var HANDS = A + ' #glass { display: none; } ' + A + ' #dial { inset: 1.6%; background: none; box-shadow: 0 1.4vmin 3.4vmin rgba(2,3,12,.55); -webkit-backdrop-filter: none; backdrop-filter: none; } ' + A + ' #analog { inset: 1.6%; width: 96.8%; height: 96.8%; }\n' +
    A + ' .ngnum { font-size: 46px; } html.ng-new' + A.slice(4) + ' .ngnum { font-size: 23.5px; }\n' +
    '.nghands, ' + on(ALL, '#aweather, #digital') + ' { transition: opacity .6s; } html.ng-ten .nghands, html.ng-new .nghands { opacity: .1; } ' + on(['html.ng-count' + A.slice(4), 'html.ng-new' + A.slice(4)], '#aweather, #digital') + ' { opacity: 0; }\n' +
    '#ngdrop, .nglast { opacity: 0; } html.ng-count .nglast { opacity: 1; transition: opacity 1s; } html.ng-ten .nglast { opacity: .55; } .ngslow { transform: translate(50px,13px); transition: transform 1s linear; }\n' +
    // the ball leaves on the first note and lands on the last "syne" (13.3 s)
    '.ngfall { transform: translate(50px,13px); } html.clock-ev #ngdrop.evp { animation: ngshow 16.4s ease both; } html.clock-ev #ngdrop.evp .ngfall { animation: ngfall 13.3s linear both; }\n@keyframes ngshow { 0% { opacity: 0; } 5%, 90% { opacity: 1; } 100% { opacity: 0; } }\n@keyframes ngfall { 0%, 6% { transform: translate(50px,13px); } 100% { transform: translate(50px,85px); } }\n' +
    A + ' #aweather, ' + A + ' #digital { color: #ffefcb; text-shadow: 0 .06em .3em #04050f, 0 0 .5em #04050f; } ' + A + ' #aweather { top: 27%; }\n';
  var TIME = on(PL, '#dial') + ' { filter: drop-shadow(0 1.2vmin 2.4vmin rgba(2,3,12,.5)); } ' + on(['html.lite.face-newyear-flip', 'html.lite.face-newyear-digital'], '#dial') + ' { filter: none; }\n' + on(PL, '.ngnum') + ' { font-size: 78px; } html.ng-new.face-newyear-flip .ngnum, html.ng-new.face-newyear-digital .ngnum { font-size: 58px; }\n' +
    on(PL, '#timeface, #aweather') + ' { transition: opacity .5s; } ' + on(['html.ng-ten.face-newyear-flip', 'html.ng-ten.face-newyear-digital', 'html.ng-new.face-newyear-flip', 'html.ng-new.face-newyear-digital'], '#timeface, #aweather') + ' { opacity: 0; }\n' +
    on(PL, '#aweather') + ' { color: #ffefcb; bottom: 19.5%; font-size: ' + N(.031) + '; font-weight: 600; max-width: 66%; text-shadow: 0 0 .4em #05060f; }\n';
  var F = A + '-flip ', RAYS = G.uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150" preserveAspectRatio="none"><g fill="#f3cf86" fill-opacity=".1">' + [0, 2, 4, 6, 8, 10, 12, 14].map(function (i) { var a = Math.PI * i / 15, b = Math.PI * (i + 1) / 15; return '<path d="M50 150L' + f(50 - 200 * Math.cos(a)) + ' ' + f(150 - 200 * Math.sin(a)) + 'L' + f(50 - 200 * Math.cos(b)) + ' ' + f(150 - 200 * Math.sin(b)) + 'Z"/>'; }).join('') + '</g></svg>');
  var LEAF = G.goldStops.map(function (s) { return s[1] + ' ' + (24 + s[0] * 52) + '%'; }).join(', '), EDGE = 'inset 0 0 0 ' + N(.0022) + ' #d9ad58, inset 0 0 0 ' + N(.0052) + ' #0a0b18, inset 0 0 0 ' + N(.0064) + ' rgba(217,173,88,.7)';
  var FLIP = F + '.fl { transform: scale(.86); } ' + F.trim() + '.has-wx #timeface { bottom: 9%; }\n' + F + '.fc { font-family: ' + FONT + '; font-weight: 400; font-size: ' + N(.222) + '; filter: drop-shadow(0 ' + N(.008) + ' ' + N(.01) + ' rgba(0,0,0,.65)); }\n' +
    F + '.fc .h span { color: transparent; background: linear-gradient(168deg, ' + LEAF + '); -webkit-background-clip: text; background-clip: text; }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: ' + RAYS + ' 0 0/100% 200% no-repeat, linear-gradient(#1c2049, #131638); } ' + F + '.fc .l, ' + F + '.fc .fb { background: ' + RAYS + ' 0 100%/100% 200% no-repeat, linear-gradient(#0f1230, #080a1c); }\n' +
    F + '.fc .h::after { content: ""; position: absolute; left: 0; right: 0; height: 200%; border-radius: ' + N(.016) + '; box-shadow: ' + EDGE + '; } ' + F + '.fc .u::after, ' + F + '.fc .fu::after { top: 0; } ' + F + '.fc .l::after, ' + F + '.fc .fb::after { bottom: 0; }\n' +
    F + '.fc::after { background: #04050c; height: ' + N(.0042) + '; }\n' + F + '.fc.fapc { font-size: ' + N(.048) + '; } ' + F + '.fc.fapc::after { height: ' + N(.0016) + '; background: rgba(4,5,12,.6); }\n' +
    // the colon: the ball on its mast
    F + '.fcol { position: relative; display: block; width: ' + N(.052) + '; height: ' + N(.25) + '; padding: 0; } ' + F + '.fcol::before { content: ""; position: absolute; left: 47%; width: 6%; top: 4%; bottom: 8%; background: linear-gradient(90deg, #fff3cd, #a87428); }\n' +
    F + '.fcol::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 16%; background: linear-gradient(100deg, #fff3cd, #e8c06a 30%, #a87428 55%, #f6dc97 75%, #a87428); clip-path: polygon(36% 0, 64% 0, 64% 34%, 82% 34%, 82% 67%, 100% 67%, 100% 100%, 0 100%, 0 67%, 18% 67%, 18% 34%, 36% 34%); }\n' +
    F + '.fcol i { position: absolute; z-index: 1; left: 0; top: 0; width: ' + N(.052) + '; height: ' + N(.052) + '; background: url(' + G.ballUri(1) + ') center/contain; box-shadow: 0 0 ' + N(.022) + ' rgba(255,208,120,.75); transform: translateY(calc(var(--art) * .155 * var(--s, 0))); transition: transform 1s linear; } ' + F + '.fcol i.back { transition: transform .5s ease-out; } ' + F + '.fcol i + i { display: none; }\nhtml.lite.face-newyear-flip .fc { filter: none; }\n';
  var DIG = A + '-digital.has-wx #timeface { bottom: 8%; } .ngd { width: 74%; text-align: center; } .ngd svg { display: block; width: 100%; overflow: visible; } .ngap { font: 400 8.6px ' + FONT + '; fill: #ffe3a4; }\n' +
    '.ngone { transform: translate(58px,4px); transition: transform 1s linear; } .ngone.back { transition: transform .5s ease-out; } #timeface.h1 .ngw { transform: translate(-10px,0); }\n' +
    '.ngf { animation: ngon .8s ease-out; } @keyframes ngon { 0% { opacity: 0; } 35% { opacity: 1; } 50% { opacity: .3; } }\n' +
    '.ngt { display: flex; align-items: center; justify-content: center; gap: ' + N(.018) + '; margin-top: ' + N(.012) + '; font: 600 ' + N(.032) + '/1.2 Futura, "Century Gothic", system-ui, sans-serif; letter-spacing: .04em; color: #ffefcb; text-shadow: 0 0 .4em #05060f; white-space: nowrap; } .ngt i { width: ' + N(.06) + '; height: ' + N(.0075) + '; border: solid #d9ad58; border-width: ' + N(.0016) + ' 0; }\n' +
    'html.lite .ngf { animation: none; }\n';

  // ---- the chime: Auld Lang Syne (Scottish, traditional), as a small dance band would play it ----
  var VERSE = [['C4', -1, 1], ['F4', 0, 1.5], ['F4', 1.5, .5], ['F4', 2, 1], ['A4', 3, 1], ['G4', 4, 1.5], ['F4', 5.5, .5], ['G4', 6, 1], ['A4', 7, 1], ['F4', 8, 1.5], ['F4', 9.5, .5], ['A4', 10, 1], ['C5', 11, 1], ['D5', 12, 3], ['D5', 15, 1],
    ['C5', 16, 1.5], ['A4', 17.5, .5], ['A4', 18, 1], ['F4', 19, 1], ['G4', 20, 1.5], ['F4', 21.5, .5], ['G4', 22, 1], ['A4', 23, 1], ['F4', 24, 1.5], ['D4', 25.5, .5], ['D4', 26, 1], ['C4', 27, 1], ['F4', 28, 3]];
  var CHORUS = [['D5', -1, 1], ['C5', 0, 1.5], ['A4', 1.5, .5], ['A4', 2, 1], ['F4', 3, 1], ['G4', 4, 1.5], ['F4', 5.5, .5], ['G4', 6, 1], ['D5', 7, 1], ['C5', 8, 1.5], ['A4', 9.5, .5], ['A4', 10, 1], ['C5', 11, 1], ['D5', 12, 3], ['D5', 15, 1]].concat(VERSE.slice(15));
  var HARM = [['F2', 'A3', 'C4'], ['C2', 'Bb3', 'E4'], ['F2', 'A3', 'C4'], ['Bb2', 'D4', 'F4'], ['F2', 'A3', 'C4'], ['C2', 'Bb3', 'E4'], ['Bb2', 'D4', 'F4'], ['F2', 'A3', 'C4']];
  function chimes(C) {
    var B = .43;
    function done(s, len) { s.ev.forEach(function (e) { if (e.vol) e.vol *= 1.7; }); return s.done(len); }   // as loud as the other themes' chimes
    // One eight-bar strain from t0: the tune on vibraphone, soft chords, bass, brushes; every other tune note sets off a firework.
    function strain(s, t0, T, big, end) {
      T.forEach(function (n, i) { s.note(t0 + n[1] * B, 'vib', n[0], n[2] * B + 1, .19, i % 2 ? null : (i / 2 * 5) % 12); if (big) s.note(t0 + n[1] * B, 'glock', n[0].replace(/\d/, function (x) { return +x + 1; }), n[2] * B + .6, .05); });
      HARM.forEach(function (h, b) { var t = t0 + b * 4 * B, l = b === 7 ? 3.4 : 1.5; s.note(t, 'bass', h[0], l, .15); if (b < 7) s.note(t + 2 * B, 'bass', b % 2 ? h[0] : 'C3', .8, .1); s.note(t, 'soft', h[1], l + .4, .05); s.note(t, 'soft', h[2], l + .4, .05); if (b < 7 || !end) [1, 3].forEach(function (k) { s.hit(t + k * B, 'brush', .08, .22); }); });
    }
    function count(s, t, n) { for (var i = 0; i < n; i++) stroke(s, t + i * 1.15); }
    function stroke(s, t) { s.note(t, 'bell', 'F4', 2.2, .14, 'hour'); s.note(t, 'tower', 'F3', 2, .1); }
    return {
      ownCount: true,
      hour: function (info) {
        var s = new C.Seq(), i, t0;
        if (last && last.since >= 0) {   // midnight, New Year: corks and rockets, both strains, a bell for each of the twelve strokes
          s.hit(0, 'pop', .4); s.hit(.25, 'pop', .3); s.hit(.6, 'boom', .4); s.hit(.6, 'crash', .12, 3); s.cue(.05, 'all'); t0 = 1.9 + B;
          strain(s, t0, VERSE, 1); strain(s, t0 + 32 * B, CHORUS, 1, 1);
          for (i = 0; i < 12; i++) s.note(t0 + i * 4 * B, 'tower', i % 8 === 1 || i % 8 === 5 ? 'C4' : 'F3', 2.6, .1, 'all');
          [7, 15.5, 24, 29.5].forEach(function (t) { s.hit(t, 'boom', .26); }); s.cue(t0 + 60 * B, 'all'); ['F5', 'A5', 'C6', 'F6'].forEach(function (n, k) { s.note(t0 + 60 * B + k * .09, 'glock', n, 3, .09); });
          return done(s, t0 + 60 * B + 4);
        }
        s.hit(0, 'pop', .3); s.hit(.06, 'brush', .05, .9); s.cue(0, '#ngdrop'); t0 = 13.3 - 28 * B; strain(s, t0, CHORUS, 0, 1);
        ['F5', 'A5', 'C6'].forEach(function (n, k) { s.note(13.35 + k * .09, 'glock', n, 2.6, .08); }); s.cue(13.3, 'all'); var end = 16.4; if (info.count) count(s, end, info.hour); return done(s, end);
      },
      half: function () { var s = new C.Seq(); VERSE.slice(0, 14).forEach(function (n, i) { s.note(.05 + (n[1] + 1) * B, 'vib', n[0], n[2] * B + 1.1, .19, i % 2 ? null : (i / 2 * 2) % 12); }); [0, 4, 8, 12].forEach(function (b, i) { var h = HARM[i], t = .05 + (b + 1) * B; s.note(t, 'bass', h[0], 1.6, .13); s.note(t, 'soft', h[1], 1.8, .05); s.note(t, 'soft', h[2], 1.8, .05); }); return done(s, 8); },
      // two glasses touch: cheers
      quarter: function () { var s = new C.Seq(); s.note(0, 'glock', 'C6', 1.5, .13, 'pos'); s.note(.05, 'glock', 'F6', 1.4, .1); s.note(.45, 'vib', 'A4', 1.5, .14); s.note(.75, 'vib', 'C5', 2, .15, 'pos'); return done(s, 2.6); }
    };
  }
  NPFace.register('newyear', { analog: analog, dial: dial, tick: tick, css: CORE + HANDS, chimes: chimes });
  NPFace.register('newyear-flip', { dial: plate, tick: tick, css: CORE + TIME + FLIP, chimes: chimes });
  NPFace.register('newyear-digital', { dial: plate, face: face, digit: digit, tick: tick, css: CORE + TIME + DIG, chimes: chimes });
})();
