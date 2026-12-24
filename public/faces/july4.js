// Clock faces: 4th of July. A small-town parade: a calfskin drumhead ringed with sixty pleats of cotton bunting, one a minute,
// and twelve painted stars for the hours. The chime is Yankee Doodle on fife and drum: a sparkler runs round the stars and lights
// one on every beat, then they march to the chorus while the bunting turns like a pinwheel.
// Three clocks share the stars and the chime: 'july4' (hands), 'july4-flip' (cards on the side of a marching drum, with sticks that
// play it) and 'july4-digital' (the time written with a sparkler, and another that burns down each minute).
// Drawing kit and lettering: public/scenes/parade.js.
(function () {
  'use strict';
  var P = window.NPParade, f = P.f, TAG = P.font, SVG = 'aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"';

  function defs(k) {
    return '<defs>' + P.brass(k + 'B') + P.brass(k + 'V', 0, 1) + '<radialGradient id="' + k + 'G"><stop offset="0" stop-color="#fff6dc" stop-opacity=".95"/><stop offset=".25" stop-color="#ffc861" stop-opacity=".6"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + k + 'E" x2="1"><stop offset="0" stop-color="#e2424c"/><stop offset=".49" stop-color="#c4222e"/><stop offset=".51" stop-color="#8d121d"/><stop offset="1" stop-color="#a81a26"/></linearGradient></defs>';
  }
  // An hour mark: a carved star, and the sparks that fly off it when a chime cue lights it.
  function mark(k, h, x, y, r) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g class="jlm" data-h="' + h + '"><circle class="jlg" r="' + f(r * 2.3) + '" fill="url(#' + k + 'G)"/><g class="jlk">' + P.sparks([[0, 0]], 91 + h * 37, 30, r * 2.5, 'jlz') + '</g><g class="jls">' + P.star(r) + '</g><g class="jll">' + P.star(r, 'brass') + '</g></g></g>';
  }
  function flame(k, r, seed) { return '<circle r="' + f(r * 1.25) + '" fill="url(#' + k + 'G)"/>' + P.sparks([[0, 0]], seed, 54, r * 1.25, 'jlt') + '<circle r="' + f(r * .14) + '" fill="#fffdf4"/>'; }

  // ---- hands ----
  function dial() {
    return '<svg viewBox="0 0 100 100" ' + SVG + '>' + defs('jd') + '<defs><radialGradient id="jdH" cx=".44" cy=".38" r=".68"><stop offset="0" stop-color="#fffaea"/><stop offset=".6" stop-color="#f1e4c6"/><stop offset="1" stop-color="#cdb58a"/></radialGradient><radialGradient id="jdN" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#2b4488"/><stop offset=".6" stop-color="#1a2d64"/><stop offset="1" stop-color="#0d1738"/></radialGradient>' +
      '<radialGradient id="jdS" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".85" stop-color="#0c0716" stop-opacity=".6"/><stop offset=".9" stop-color="#0c0716" stop-opacity="0"/><stop offset=".965" stop-color="#0c0716" stop-opacity="0"/><stop offset="1" stop-color="#0c0716" stop-opacity=".4"/></radialGradient>' +
      '<radialGradient id="jdI" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="#4a3210" stop-opacity="0"/><stop offset="1" stop-color="#4a3210" stop-opacity=".42"/></radialGradient><filter id="jdF" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .28  0 0 0 0 .1  0 0 0 .9 -.36"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>' +
      '<g transform="translate(50 50)"><g class="jlpin">' + P.pleats(41, 48.9, 0, 360, 60) + '<circle r="50" fill="url(#jdS)"/></g>' +
      '<circle r="42.7" fill="#1b0f06"/><circle r="42.4" fill="url(#jdB)"/><circle r="41.2" fill="#0a1026"/><circle r="40.9" fill="url(#jdN)"/><circle r="31.3" fill="#1b0f06"/><circle r="31.1" fill="url(#jdB)"/><circle r="30.2" fill="#3a2608"/>' +
      '<circle r="29.9" fill="url(#jdH)"/><circle r="29.9" fill="#000" filter="url(#jdF)" opacity=".3"/><circle r="29.9" fill="url(#jdI)"/></g></svg>';
  }
  function hand(id, tip, w, tail) {   // red enamel in a brass edge, with a ridge down the middle
    var a = w / 2, d = 'M50 ' + tip + 'L' + f(50 + a) + ' ' + f(tip + w * 1.5) + 'L' + f(50 + a * .5) + ' 50V' + tail + 'H' + f(50 - a * .5) + 'V50L' + f(50 - a) + ' ' + f(tip + w * 1.5) + 'Z';
    return '<g id="' + id + '" class="hand"><path d="' + d + '" fill="#1b0f06" stroke="#1b0f06" stroke-width="1.5" stroke-linejoin="round"/><path d="' + d + '" fill="url(#jaE)" stroke="#f0cf86" stroke-width=".8" stroke-linejoin="round"/></g>';
  }
  function analog() {
    var s = defs('ja'), i, q; for (i = 0; i < 12; i++) { q = P.at(36, i * 30); s += mark('ja', i, 50 + q[0], 50 + q[1], i % 3 ? 3.2 : 4.3); }
    return s + '<g id="jlrun"><g class="jlspin"><g transform="translate(50 14)">' + flame('ja', 7, 5) + '</g></g></g>' +
      '<g class="hlow">' + hand('hhour', 25.5, 5.2, 54.5) + hand('hmin', 11.5, 4, 55) + '</g><g class="hhigh"><g id="hsec" class="hand"><path d="M50 62V12" stroke="#1b0f06" stroke-width=".95" stroke-linecap="round"/><path d="M50 62V12" stroke="#f5d996" stroke-width=".55" stroke-linecap="round"/><g transform="translate(50 62.5)">' + P.star(2.5, 'brass') + '</g></g></g>' +
      '<circle cx="50" cy="50" r="3.2" fill="#1b0f06"/><circle cx="50" cy="50" r="2.9" fill="url(#jaB)"/><circle cx="50" cy="50" r="1.5" fill="#fff0c0" fill-opacity=".45"/>';
  }

  // ---- flip: the side of a marching drum ----
  // The drum is round: x across it goes with the sine, and its hoops sag by SAG in the middle.
  var SAG = 6, HW = 92;
  function sag(x) { var u = (x - 94) / HW; return SAG * Math.sqrt(Math.max(0, 1 - u * u)); }
  function band(y0, y1) { return 'M2 ' + y0 + 'A92 ' + SAG + ' 0 0 0 186 ' + y0 + 'V' + y1 + 'A92 ' + SAG + ' 0 0 1 2 ' + y1 + 'Z'; }
  function hoop(y) {
    return '<path d="' + band(y + 1, y + 16) + '" fill="#0a0712" fill-opacity=".5"/><path d="' + band(y, y + 14.5) + '" fill="#1b0f06"/><path d="' + band(y + .5, y + 14) + '" fill="url(#jpB)"/><path d="' + band(y + 1.7, y + 12.8) + '" fill="#4a0a12"/><path d="' + band(y + 2, y + 12.6) + '" fill="url(#jpR)"/><path d="' + band(y, y + 14.5) + '" fill="url(#jpC)"/>';
  }
  var DT = [[94, 0], [132, 1], [167, 2], [179.5, 3], [167, 4], [132, 5], [94, 6], [56, 7], [21, 8], [8.5, 9], [21, 10], [56, 11]];
  function drum() {
    var s = '', i, n = 7, x = function (u) { return 94 + 88 * Math.sin(u); }, ropes = '', ears = '';
    for (i = 0; i < n; i++) {   // the ropes: down to the lower hoop and back up, pulled together by leather ears
      var u = (i - (n - 1) / 2) * .31, a = x(u), l = x(u - .155), r = x(u + .155), w = Math.cos(u), y0 = 19 + sag(a), y1 = 88;
      [l, r].forEach(function (b) { ropes += 'M' + f(a) + ' ' + f(y0) + 'L' + f(b) + ' ' + f(y1 + sag(b)); });
      var e = .3, ya = y0 + (y1 - y0) * e, xl = a + (l - a) * e, xr = a + (r - a) * e;
      ears += '<path d="M' + f(xl - 1.4 * w) + ' ' + f(ya - 4) + 'Q' + f(a) + ' ' + f(ya - 2.6) + ' ' + f(xr + 1.4 * w) + ' ' + f(ya - 4) + 'L' + f(xr + .9 * w) + ' ' + f(ya + 3.5) + 'Q' + f(a) + ' ' + f(ya + 8) + ' ' + f(xl - .9 * w) + ' ' + f(ya + 3.5) + 'Z" fill="url(#jpL)" stroke="#2c1406" stroke-width=".5"/>';
    }
    return '<svg viewBox="0 0 188 108" ' + SVG + '>' + defs('jp') + '<defs><linearGradient id="jpN" x2="1"><stop offset="0" stop-color="#070d22"/><stop offset=".12" stop-color="#172a60"/><stop offset=".36" stop-color="#35529c"/><stop offset=".6" stop-color="#1f3573"/><stop offset=".88" stop-color="#101c44"/><stop offset="1" stop-color="#050917"/></linearGradient>' +
      '<linearGradient id="jpR" x2="0" y2="1"><stop offset="0" stop-color="#d23a43"/><stop offset=".3" stop-color="#b3202c"/><stop offset="1" stop-color="#7d0f1a"/></linearGradient><linearGradient id="jpC" x2="1"><stop offset="0" stop-color="#05030c" stop-opacity=".75"/><stop offset=".14" stop-color="#05030c" stop-opacity=".15"/><stop offset=".34" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#05030c" stop-opacity=".2"/><stop offset="1" stop-color="#05030c" stop-opacity=".8"/></linearGradient>' +
      '<linearGradient id="jpL" x2=".5" y2="1"><stop offset="0" stop-color="#c98a4e"/><stop offset="1" stop-color="#7a4520"/></linearGradient><linearGradient id="jpH" x2="0" y2="1"><stop offset="0" stop-color="#c9b288"/><stop offset="1" stop-color="#fbf2da"/></linearGradient></defs>' +
      '<path d="M2 7A92 6 0 0 1 186 7V93A92 6 0 0 1 2 93Z" fill="#1b0f06"/><ellipse cx="94" cy="7" rx="91" ry="5.8" fill="url(#jpH)"/><g class="jlst"><g class="jlst1">' + stick(66, 7) + '</g><g class="jlst2">' + stick(122, 7) + '</g></g><path d="M2.500 14A92 6 0 0 0 185.500 14V94A92 6 0 0 1 2.500 94Z" fill="url(#jpN)"/>' +
      '<g fill="none" stroke-linecap="round"><path d="' + ropes + '" stroke="#04081a" stroke-opacity=".6" stroke-width="2.3" transform="translate(.6 .9)"/><path d="' + ropes + '" stroke="#8d7c58" stroke-width="1.8"/><path d="' + ropes + '" stroke="#f4ead3" stroke-width="1.3" stroke-dasharray="1.1 .55" stroke-linecap="butt"/></g>' + ears + hoop(7) + hoop(85.5) +
      DT.map(function (q, h) { return h % 6 === 3 ? mark('jp', h, q[0], 54, 3.4) : mark('jp', h, q[0], (h > 3 && h < 9 ? 92.8 : 14.3) + sag(q[0]), h % 6 ? 3.7 : 4.6); }).join('') + '</svg>';
  }
  function stick(x, y) {   // a hickory drumstick, its bead on the drumhead
    var d = x < 94 ? -1 : 1;
    return '<g transform="translate(' + x + ' ' + y + ')rotate(' + d * 58 + ')"><path d="M-.8 -1L-1.7 -44Q0 -46 1.7 -44L.8 -1Z" fill="#c98f52" stroke="#4a2a10" stroke-width=".4"/><path d="M-.4 -4L-.8 -43" stroke="#f5d3a0" stroke-width=".6" stroke-linecap="round"/><ellipse cy="-1" rx="1.5" ry="2.2" fill="#dba768" stroke="#4a2a10" stroke-width=".4"/></g>';
  }

  // ---- digital: night glass in a border of bunting ----
  var AT = [[94, 17.5], [126, 17.5], [158, 17.5], [170.5, 54], [158, 90.5], [126, 90.5], [94, 90.5], [62, 90.5], [30, 90.5], [17.5, 54], [30, 17.5], [62, 17.5]];
  function rr(i, r) { return 'M' + f(i + r) + ' ' + i + 'H' + f(188 - i - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(188 - i) + ' ' + f(i + r) + 'V' + f(108 - i - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(188 - i - r) + ' ' + f(108 - i) + 'H' + f(i + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + i + ' ' + f(108 - i - r) + 'V' + f(i + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(i + r) + ' ' + i + 'Z'; }
  function ruffle() {   // the border: straight pleats along the sides, a fan of them round each corner
    var IN = 9.5, OUT = 1.2, R = 6, s = '', st = 4.2;
    function run(x, y, len, rot, first) {   // pleats side by side = a slice of a very large fan
      var n = Math.round(len / st), w = len / n, red = '', cr = '', lit = '', dk = '', i, h = IN - OUT;
      for (i = 0; i < n; i++) { var a = i * w, d = 'M' + f(a) + ' 0V' + f(-h) + 'q' + f(w / 2) + ' -1.1 ' + f(w) + ' 0V0Z'; if ((i + first) % 2) cr += d; else red += d; lit += 'M' + f(a + w * .14) + ' 0V' + f(-h) + 'h' + f(w * .28) + 'V0Z'; dk += 'M' + f(a + w * .5) + ' 0V' + f(-h - .4) + 'L' + f(a + w) + ' ' + f(-h) + 'V0Z'; }
      s += '<g transform="translate(' + x + ' ' + y + ')rotate(' + rot + ')"><path d="' + red + '" fill="' + P.RED + '"/><path d="' + cr + '" fill="' + P.CREAM + '"/><path d="' + lit + '" fill="#fff" fill-opacity=".2"/><path d="' + dk + '" fill="#1a0b1c" fill-opacity=".34"/></g>';
    }
    var W = 188 - 2 * (IN + R), H = 108 - 2 * (IN + R), a = IN + R;
    run(a, IN, W, 0, 0); run(188 - IN, a, H, 90, 0); run(188 - a, 108 - IN, W, 180, 0); run(IN, 108 - a, H, 270, 0);
    [[188 - a, a, 0], [188 - a, 108 - a, 90], [a, 108 - a, 180], [a, a, 270]].forEach(function (c) { s += '<g transform="translate(' + c[0] + ' ' + c[1] + ')">' + P.pleats(R, R + IN - OUT, c[2], c[2] + 90, 5) + '</g>'; });
    return s;
  }
  function night() {
    var R = P.rng(1776), s = '', i; for (i = 0; i < 90; i++) s += '<circle cx="' + f(13 + R() * 162) + '" cy="' + f(13 + R() * 82) + '" r="' + f(.12 + R() * R() * .32) + '" fill="#dfe8ff" fill-opacity="' + f(.2 + R() * .55) + '"/>';
    return '<svg viewBox="0 0 188 108" ' + SVG + '>' + defs('jn') + '<defs><radialGradient id="jnN" cx=".5" cy=".46" r=".72"><stop offset="0" stop-color="#22366f"/><stop offset=".55" stop-color="#111d46"/><stop offset="1" stop-color="#070c22"/></radialGradient><linearGradient id="jnW" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".34" stop-color="#fff" stop-opacity=".02"/><stop offset=".345" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      ruffle() + '<path d="' + rr(8.300, 7) + '" fill="#0c0716" fill-opacity=".55"/><path d="' + rr(8.800, 6.500) + '" fill="url(#jnB)"/><path d="' + rr(10, 5.500) + '" fill="#1b0f06"/><path d="' + rr(10.300, 5.200) + '" fill="url(#jnN)"/>' + s + '<path d="' + rr(10.300, 5.200) + '" fill="url(#jnW)"/>' +
      AT.map(function (q, h) { return mark('jn', h, q[0], q[1], h % 3 ? 3 : 3.9); }).join('') + '</svg>';
  }
  // The figures as one stroke each, the way a hand would wave them, in a 22 x 38 box.
  var SIX = 'M17 1.500C8 6 1.500 15 1.500 25C1.500 32 5.500 36.500 11 36.500S20.500 32 20.500 26S16.500 15.500 11 15.500S2.500 19 1.500 25';
  var LINE = ['M13 1.500C5 0 1.500 9 1.500 19S5 36.500 11 36.500S20.500 29 20.500 19S17 1.500 10 1.500', 'M5 9C9 7 11.500 4.500 13 1.500V36.500', 'M2 10C2.500 4.500 6 1.500 11 1.500S19.500 5 19.500 10.500C19.500 19 9 27 1.500 36.500H21',
    'M2.500 6.500C4.500 3 7.500 1.500 11 1.500C16 1.500 19 4.800 19 9.500C19 14.500 15 17.500 9 17.800C16.500 17.800 20.500 21.500 20.500 27C20.500 33 16.500 36.500 11 36.500C6 36.500 2.700 34 1.500 30', 'M13.500 1.500L1.500 25.500H21M15.800 14V36.500',
    'M19 1.500H5.500L3.500 16.500C6 14.800 8.500 14 11 14C17 14 20.500 18.500 20.500 25C20.500 32 16.500 36.500 10.500 36.500C6 36.500 2.700 34 1.500 30.500', SIX, 'M1.500 1.500H20.500C13.500 12 9.500 24 8.500 36.500',
    'M11 17.500C5.500 16 3 13.200 3 9.500C3 4.500 6.500 1.500 11 1.500S19 4.500 19 9.500C19 13.200 16.500 16 11 17.500C4.500 19.500 1.500 22.800 1.500 27.500C1.500 33 5.500 36.500 11 36.500S20.500 33 20.500 27.500C20.500 22.800 17.500 19.500 11 17.500', SIX];
  var PTS = {};
  function points(n) {
    if (PTS[n]) return PTS[n]; var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = [], i; e.setAttribute('d', LINE[n]);
    var L = e.getTotalLength(); for (i = 0; i <= 60; i++) { var q = e.getPointAtLength(L * i / 60); a.push([q.x, q.y]); } return (PTS[n] = a);
  }
  function digit(n, K) {
    var o = '<path pathLength="100" d="' + LINE[n] + '" ', s = '<g class="jlw" fill="none" stroke-linecap="round" stroke-linejoin="round">' + o + 'stroke="#ff8a1e" stroke-opacity=".16" stroke-width="10"/>' + o + 'stroke="#ff9d2e" stroke-opacity=".3" stroke-width="6.400"/>' + o + 'stroke="#ffb84d" stroke-opacity=".85" stroke-width="3.600"/>' + o + 'stroke="#fff6dd" stroke-width="2"/></g><g class="jlq">' + P.sparks(points(n), 300 + n * 71, K.lite ? 80 : 200, 8.5, 'jlt') + '</g>';
    return n === 9 ? '<g transform="rotate(180 11 19)">' + s + '</g>' : s;
  }
  var X0 = 12, X1 = 124;   // the coated length of the sparkler
  function face() {
    var dot = function (y) { return '<g transform="translate(66 ' + y + ')"><circle r="4" fill="url(#jfG)"/>' + P.sparks([[0, 0]], y * 7, 26, 4, 'jlt') + '<circle r="1.250" fill="#fff6dd"/></g>'; };
    return '<div class="jld"><svg aria-hidden="true" viewBox="-4 -3 144 56">' + defs('jf') + '<g class="jlrow">' + [0, 28.500, 78.500, 107].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + (x + 1) + ' 0)"></g>'; }).join('') + dot(12) + dot(27) + '</g>' +
      '<path d="M2 48H' + X1 + '" stroke="#04081a" stroke-opacity=".6" stroke-width="1.600" transform="translate(0 .5)"/><path d="M2 48H' + X1 + '" stroke="#8f96a8" stroke-width=".7" stroke-linecap="round"/><path class="jlb" d="" stroke="#6f6a72" stroke-width="2.200" stroke-linecap="round"/><path class="jlb" d="" stroke="#b3aeb4" stroke-width=".6" stroke-dasharray="1.300 .9" transform="translate(0 -.500)"/><g class="jlh">' + flame('jf', 6.4, 77) + '</g></svg><div class="jlc"><span data-date="1"></span> <b data-ap="1"></b></div></div>';
  }

  // ---- every second ----
  function tick(d) {
    var h = String(d.getHours() % 12), s = d.getSeconds(), i, L = document.querySelectorAll('.jlm'), e;
    for (i = 0; i < L.length; i++) L[i].classList.toggle('on', L[i].getAttribute('data-h') === h);   // the hour we are in stays lit
    if ((e = document.querySelector('.jld'))) { var x = X1 - (X1 - X0) * s / 59; for (L = e.querySelectorAll('.jlb'), i = 0; i < L.length; i++) L[i].setAttribute('d', 'M' + X0 + ' 48H' + f(Math.max(X0 + .1, x))); e.querySelector('.jlh').setAttribute('transform', 'translate(' + f(x) + ' 48)'); }
  }

  // ---- styles ----
  var BEAT = 60 / 112, a = function (n) { return 'calc(var(--art) * ' + n + ')'; }, A = 'html.face-july4 ', F = 'html.face-july4-flip ', D = 'html.face-july4-digital ';
  var CORE = P.css + '.jls, .jll { filter: drop-shadow(.2px .55px .4px rgba(4,8,26,.7)); } .jlk, .jlg, .jll { opacity: 0; } .jlm.on .jll { opacity: 1; } .jlm.on .jlg { opacity: .5; }\n' +
    'html.clock-ev .jlm.evp .jls, html.clock-ev .jlm.evp .jll { animation: jlhop .5s ease-out; } html.clock-ev .jlm.evp .jlk { animation: jlk .9s ease-out; } html.clock-ev .jlm.evp .jlg { animation: jlg 1s ease-out; }\n' +
    '@keyframes jlhop { 30% { transform: scale(1.34) rotate(-9deg); } 100% { transform: none; } }\n@keyframes jlk { 0% { opacity: 1; transform: scale(.25); } 60% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.12); } }\n@keyframes jlg { 0% { opacity: 0; } 14% { opacity: 1; } 100% { opacity: 0; } }\n' +
    '.jlt0 { animation: jlt .34s steps(1) infinite; } .jlt1 { animation: jlt .46s -.2s steps(1) infinite; } .jlt2 { animation: jlt .58s -.1s steps(1) infinite; } @keyframes jlt { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }\n' +
    'html.lite .jls, html.lite .jll { filter: none; } html.lite .jlt, html.light .jlt { animation: none; } @media (prefers-reduced-motion: reduce) { .jlt { animation: none; } }\n';
  var HANDS = A + '#glass { display: none; } ' + A + '#dial { inset: 1.4%; background: none; box-shadow: 0 1.4vmin 3.4vmin rgba(2,4,16,.55); -webkit-backdrop-filter: none; backdrop-filter: none; } ' + A + '#analog { inset: 1.4%; width: 97.2%; height: 97.2%; }\n' +
    A + '#aweather, ' + A + '#digital { color: ' + P.INK + '; text-shadow: none; } ' + A + '#aweather { top: 24.5%; max-width: 32%; font-size: 1.4vmin; } ' + A + '#digital { top: 59%; font-size: 2.1vmin; }\n' +
    A + '.hlow { filter: drop-shadow(.4px .8px .6px rgba(10,8,30,.5)); } ' + A + '.hhigh { filter: drop-shadow(.4px .9px .6px rgba(10,8,30,.45)); } html.lite.face-july4 .hlow, html.lite.face-july4 .hhigh { filter: none; }\n' +
    '#jlrun { opacity: 0; } #jlrun:not(.evp) .jlt { animation: none; } .jlspin { transform-origin: 50px 50px; } html.clock-ev #jlrun.evp { animation: jlshow ' + f(12.6 * BEAT) + 's linear; } html.clock-ev #jlrun.evp .jlspin { animation: jlspin ' + f(12 * BEAT) + 's linear both; }\n@keyframes jlshow { 0%, 100% { opacity: 0; } 2%, 95% { opacity: 1; } }\n@keyframes jlspin { to { transform: rotate(360deg); } }\n' +
    'html.clock-ev.ev-hour .jlpin { animation: jlpin var(--ev-dur) ease-in-out; } html.clock-ev.ev-half .jlpin { animation: jlpin2 var(--ev-dur) ease-in-out; } @keyframes jlpin { to { transform: rotate(360deg); } } @keyframes jlpin2 { to { transform: rotate(60deg); } } html.light .jlpin { animation: none !important; }\n';
  var WX = 'html.face-july4-flip #aweather, html.face-july4-digital #aweather { text-shadow: none; font-weight: 600; font-size: ' + a(.028) + '; }\n';
  // The cards: pasteboard with a broadside's ink, a red rule at the head and foot.
  var RULE = P.uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 100"><g fill="none" stroke="#b3202c"><path d="M5 6.500H61M5 93.500H61" stroke-width="1.800"/><path d="M5 9.600H61M5 90.400H61" stroke-width=".6"/></g></svg>');
  function half(u, l, sel, img) { return F + sel + ' .' + u + ' { background: ' + img + ' 50% ' + (u === 'l' || u === 'fb' ? 100 : 0) + '% / 100% 200% no-repeat, ' + l + '; }\n'; }
  var UP = 'linear-gradient(#fff9e9, #f1e4c8)', DN = 'linear-gradient(#d8c8a4, #efe2c4 40%)';
  var FLIP = F + '.fl { transform: scale(.86); } html.face-july4-flip #timeface { top: 4%; } html.face-july4-flip.has-wx #timeface { top: 0; bottom: 5.500%; }\n' +
    F + '#aweather { bottom: 24.200%; max-width: 62%; padding: ' + a(.0035) + ' ' + a(.014) + '; border-radius: ' + a(.004) + '; background: linear-gradient(#fbf2da, #e4d3ac); color: ' + P.INK + '; box-shadow: 0 0 0 ' + a(.0015) + ' #6b4414, 0 0 0 ' + a(.004) + ' #d9a94e, 0 ' + a(.006) + ' ' + a(.01) + ' rgba(4,8,26,.6); font-size: ' + a(.025) + '; }\n' +
    F + '.fc { font-family: ' + TAG + '; font-weight: 400; font-size: ' + a(.215) + '; color: ' + P.INK + '; filter: drop-shadow(0 ' + a(.008) + ' ' + a(.009) + ' rgba(3,6,22,.7)); } ' + F + '.fc .h span { text-shadow: none; }\n' +
    half('u', UP, '.fc', RULE) + half('fu', UP, '.fc', RULE) + half('l', DN, '.fc', RULE) + half('fb', DN, '.fc', RULE) + F + '.fc::after { background: #3a2a12; height: ' + a(.003) + '; margin-top: ' + a(-.0015) + '; }\n' +
    F + '.fc.fapc { font-size: ' + a(.046) + '; color: #fbf2da; letter-spacing: .02em; } ' + ['u', 'fu', 'l', 'fb'].map(function (x) { return F + '.fc.fapc .' + x; }).join(', ') + ' { background: linear-gradient(#c42a36, #98141f); } ' + F + '.fc.fapc::after { background: rgba(40,2,8,.6); }\n' +
    F + '.fcol { gap: ' + a(.034) + '; } ' + F + '.fcol i { width: ' + a(.044) + '; height: ' + a(.044) + '; border-radius: 0; box-shadow: none; background: ' + P.uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-11.500 -11.500 23 23">' + P.star(10, 'brass') + '</svg>') + ' center/contain no-repeat; }\nhtml.lite.face-july4-flip .fc { filter: none; }\n' +
    // the sticks come out for the chime and play on the beat
    '.jlst { opacity: 0; } html.clock-ev.face-july4-flip .jlst { opacity: 1; transition: opacity .25s; } html.clock-ev .jlst1, html.clock-ev .jlst2 { transform-origin: 26px -21px; animation: jltap ' + f(BEAT) + 's cubic-bezier(.5,0,.8,.6) infinite; } html.clock-ev .jlst2 { transform-origin: 162px -21px; animation-name: jltap2; animation-delay: ' + f(-BEAT / 2) + 's; }\n@keyframes jltap { 0%, 100% { transform: none; } 45% { transform: rotate(-13deg); } }\n@keyframes jltap2 { 0%, 100% { transform: none; } 45% { transform: rotate(13deg); } }\n';
  var DIG = D + '#timeface { top: 3%; } html.face-july4-digital.has-wx #timeface { top: 0; bottom: 8%; } ' + D + '#aweather { bottom: 22.800%; max-width: 60%; color: #f4ead3; text-shadow: 0 0 .4em #04081a; }\n' +
    '.jld { width: 66%; text-align: center; } html.has-wx .jld { width: 61%; } .jld svg { display: block; width: 100%; overflow: visible; } #timeface.h1 .jlrow { transform: translate(-14px,0); }\n' +
    '.jlc { font: 400 ' + a(.03) + '/1.15 ' + TAG + '; letter-spacing: .02em; color: ' + P.CREAM + '; margin-top: ' + a(.002) + '; white-space: nowrap; } .jlc b { font-weight: 400; color: #ffc766; margin-left: .3em; }\n' +
    '.jlw path { stroke-dasharray: 100 200; animation: jlw 1s ease-in-out; } @keyframes jlw { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } } .jlq { animation: jlq 1.300s ease-out; } @keyframes jlq { 0%, 30% { opacity: 0; } }\nhtml.lite .jlw path, html.lite .jlq { animation: none; }\n';

  // ---- the chime: Yankee Doodle (traditional, eighteenth century), as a fife and drum corps would march to it ----
  // [note, eighths]. Two bars to a line.
  var E8 = BEAT / 2, VERSE = [['G5', 1], ['G5', 1], ['A5', 1], ['B5', 1], ['G5', 1], ['B5', 1], ['A5', 2], ['G5', 1], ['G5', 1], ['A5', 1], ['B5', 1], ['G5', 2], ['F#5', 2],
    ['G5', 1], ['G5', 1], ['A5', 1], ['B5', 1], ['C6', 1], ['B5', 1], ['A5', 1], ['G5', 1], ['F#5', 1], ['D5', 1], ['E5', 1], ['F#5', 1], ['G5', 2], ['G5', 2]];
  var CHORUS = [['E5', 1.5], ['F#5', .5], ['E5', 1], ['D5', 1], ['E5', 1], ['F#5', 1], ['G5', 2], ['D5', 1.5], ['E5', .5], ['D5', 1], ['C5', 1], ['B4', 2], ['D5', 2],
    ['E5', 1.5], ['F#5', .5], ['E5', 1], ['D5', 1], ['E5', 1], ['F#5', 1], ['G5', 1], ['E5', 1], ['D5', 1], ['G5', 1], ['F#5', 1], ['A5', 1], ['G5', 2], ['G5', 2]];
  // The second fife, a third or a sixth under the tune, note for note.
  var ALTO = [['B4', 1], ['B4', 1], ['D5', 1], ['D5', 1], ['B4', 1], ['D5', 1], ['F#5', 2], ['B4', 1], ['B4', 1], ['D5', 1], ['D5', 1], ['B4', 2], ['D5', 2],
    ['B4', 1], ['B4', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['F#4', 1], ['G4', 1], ['A4', 1], ['B4', 2], ['B4', 2]];
  var LOWV = ['G2', 'D3', 'G2', 'D3', 'G2', 'C3', 'D3', 'G2'], LOWC = ['C3', 'G2', 'G2', 'G2', 'C3', 'C3', 'D3', 'G2'];
  function chimes(C) {
    var B = E8 * 2;
    function done(s, len) { s.ev.forEach(function (e) { if (e.vol) e.vol *= 1.35; }); return s.done(len); }   // as loud as the other themes' chimes
    function fife(s, t, line, vol) { line.forEach(function (n) { var L = n[1] * E8; s.note(t, 'flute', n[0], Math.max(.07, L * .78 - .04), vol); t += L; }); return t; }
    function snare(s, t, v) { s.hit(t, 'snare', v, .15); }
    function roll(s, t, len, v) { var n = Math.round(len / .052); for (var i = 0; i < n; i++) snare(s, t + i * len / n, v * (.45 + .55 * i / n)); }
    // One bar (two beats) of the street beat: a flam on each beat, taps between, a ruff into the next bar.
    function bar(s, t, v, ruff) { [[0, 1], [.5, .42], [.75, .42], [1, .85], [1.5, .5]].forEach(function (x) { snare(s, t + x[0] * B, v * x[1]); }); snare(s, t - .03, v * .4); if (ruff) roll(s, t + 1.5 * B, .5 * B, v * .5); s.hit(t, 'kick', v * 2.6); s.hit(t + B, 'kick', v * 1.5); }
    function low(s, t, list, vol) { list.forEach(function (n, i) { s.note(t + i * 2 * B, 'bass', n, .75, vol); s.note(t + (i * 2 + 1) * B, 'bass', n, .45, vol * .6); }); }
    function strain(s, t, line, bass, v, alto) { fife(s, t, line, v); if (alto) fife(s, t, alto, v * .6); low(s, t, bass, .15); for (var i = 0; i < 8; i++) bar(s, t + i * 2 * B, .085, i % 4 === 3); return t + 16 * B; }
    // The last chord: both fifes, the bells of the town and a cannon across the lake.
    function finish(s, t, big) { snare(s, t, .14); s.hit(t, 'kick', .3); ['G4', 'D5', 'G5', 'B5'].forEach(function (n, i) { s.note(t + i * .045, 'glock', n, 2, .07); }); if (big) { s.hit(t, 'crash', .08, 1.8); s.hit(t + .35, 'boom', .22); s.note(t, 'bell', 'G4', 2.6, .1); } s.cue(t, 'all'); }
    return {
      hour: function () {
        var s = new C.Seq(), t = 0, i; roll(s, 0, B * 1.4, .06); for (i = 0; i < 4; i++) snare(s, B * (2 + i * .5), i ? .05 : .09); snare(s, B * 4, .1); s.hit(B * 4, 'kick', .2); snare(s, B * 5, .1); s.hit(B * 5, 'kick', .2); roll(s, B * 5.5, B * .5, .06);
        t = 6 * B; s.cue(t, '#jlrun'); for (i = 0; i < 12; i++) s.cue(t + i * B, i); s.cue(t + 12 * B, 'all'); t = strain(s, t, VERSE, LOWV, .13, ALTO);
        for (i = 0; i < 15; i++) [0, 1, 2, 3, 4, 5].forEach(function (h) { s.cue(t + i * B, h * 2 + i % 2); });   // left, right, left, right
        t = strain(s, t, CHORUS, LOWC, .13); finish(s, t, true); return done(s, t + 2.2);
      },
      half: function () { var s = new C.Seq(), i; roll(s, 0, B * .9, .06); for (i = 0; i < 12; i++) s.cue(B + i * B, i); s.cue(B, '#jlrun'); var t = strain(s, B, VERSE, LOWV, .13); finish(s, t); return done(s, t + 1.4); },
      quarter: function () { var s = new C.Seq(); roll(s, 0, B * .5, .06); s.cue(B * .5, 'pos'); fife(s, B * .5, [['G5', 1], ['G5', 1], ['A5', 1], ['B5', 1], ['G5', 2]], .13); s.cue(B * 1.5, 'pos'); [0, 1, 2].forEach(function (i) { snare(s, B * (.5 + i), .08); s.hit(B * (.5 + i), 'kick', .16); }); s.cue(B * 2.5, 'pos'); s.note(B * 2.5, 'glock', 'G5', 1.4, .08); return done(s, 2.2); },
      // the bell in the meeting house, with the big drum under it
      strike: { gap: 1.07, fn: function (s, t) { s.note(t, 'tower', 'G4', 2.2, .17, 'hour'); s.note(t, 'bell', 'G3', 1.8, .07); s.hit(t, 'kick', .16); } }
    };
  }
  NPFace.register('july4', { analog: analog, dial: dial, tick: tick, css: CORE + HANDS, chimes: chimes });
  NPFace.register('july4-flip', { dial: drum, tick: tick, css: CORE + WX + FLIP, chimes: chimes });
  NPFace.register('july4-digital', { dial: night, face: face, digit: digit, tick: tick, css: CORE + WX + DIG, chimes: chimes });
})();
