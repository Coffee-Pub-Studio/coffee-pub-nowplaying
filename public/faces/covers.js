// Clock faces: Cover Mosaic's Flip and Digital clocks, beside the round Album Covers clock (drawn by index.html). Same parts:
// a wall of the person's own covers behind glass, white pill markers and an amber accent.
//   covers-flip    = four album covers in front of the wall. A new figure turns up a new cover; the card in front of a
//                    one-figure hour is just a cover.
//   covers-digital = the wall itself, dimmed; its covers light up one by one through each minute.
// The covers, how many and how often they change are the Album Covers clock's own settings (they arrive through covers()).
// With fewer than six covers, plain drawn sleeves fill the gaps, and they stand in for a cover that is loading or missing.
// The chime is the Album Covers chime (scenes/chimes.js).
(function () {
  'use strict';
  var A = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }

  // ---- figures: one rounded stroke each, like the clock's hands (box 26 x 40) ----
  var SIX = 'M17.5 4L5.8 20.8M22.2 26.8A9.2 9.2 0 1 1 3.8 26.8A9.2 9.2 0 1 1 22.2 26.8Z';
  var LINE = ['M13 4A9 9 0 0 0 4 13V27A9 9 0 0 0 22 27V13A9 9 0 0 0 13 4Z', 'M7 10L15 4V36', 'M4.5 13A8.6 8.6 0 0 1 21.5 13C21.5 21 5 26 4.5 36H22', 'M5 4H21L12.5 16.5A9.7 9.7 0 1 1 4 30',
    'M17.5 36V4L4 27H23', 'M20.5 4H7L5.5 18.5A9.5 9.5 0 1 1 4.5 31', SIX, 'M4 4H22L10.5 36', 'M20.3 11.3A7.3 7.3 0 1 1 5.7 11.3A7.3 7.3 0 1 1 20.3 11.3ZM22.2 27A9.2 9 0 1 1 3.8 27A9.2 9 0 1 1 22.2 27Z', SIX];
  function digit(n) {
    var o = '<path fill="none" stroke-linecap="round" stroke-linejoin="round" d="' + LINE[n] + '" ', s = o + 'stroke="#000" stroke-opacity=".18" stroke-width="11"/>' + o + 'stroke="#000" stroke-opacity=".62" stroke-width="7.7"/>' + o + 'stroke="#fff" stroke-width="6.5"/>';
    return n === 9 ? '<g transform="rotate(180 13 20)">' + s + '</g>' : s;
  }

  // ---- plain sleeves, for people with few covers or none ----
  var SLEEVES = [
    ['#c9553d', '<circle cx="50" cy="50" r="30" fill="#f0d9a8"/><circle cx="50" cy="50" r="17" fill="#c9553d"/>'],
    ['#26445e', '<path d="M0 66Q25 50 50 66T100 66V100H0Z" fill="#6fa3b0"/><path d="M0 80Q25 64 50 80T100 80V100H0Z" fill="#dfe6d8"/><circle cx="70" cy="30" r="11" fill="#e8b25a"/>'],
    ['#e2b04a', '<path d="M0 100V58L42 100ZM0 40V18L82 100H60ZM0 0H18L100 82V100Z" fill="#7c3f2c"/>'],
    ['#2f5b4c', '<path d="M50 14A36 36 0 0 1 50 86Z" fill="#e6dcc0"/><path d="M50 14A36 36 0 0 0 50 86Z" fill="#d9794f"/>'],
    ['#5a3a63', '<path d="M18 82V46M34 82V24M50 82V56M66 82V34M82 82V62" stroke="#e9b9a0" stroke-width="9" stroke-linecap="round"/>'],
    ['#e4dac4', '<path d="M100 0A100 100 0 0 0 0 100H22A78 78 0 0 1 100 22Z" fill="#c9553d"/><path d="M100 34A66 66 0 0 0 34 100H56A44 44 0 0 1 100 56Z" fill="#26445e"/><path d="M100 68A32 32 0 0 0 68 100H100Z" fill="#e2b04a"/>'],
    ['#1f2230', '<circle cx="50" cy="50" r="38" fill="none" stroke="#7f93c9" stroke-width="2"/><circle cx="50" cy="50" r="29" fill="none" stroke="#a9b7de" stroke-width="2"/><circle cx="50" cy="50" r="20" fill="none" stroke="#d5dbef" stroke-width="2"/><circle cx="50" cy="50" r="10" fill="#e2b04a"/>'],
    ['#8a9c78', '<path d="M8 72L36 28L56 58L68 42L92 72Z" fill="#f0ead6"/><path d="M8 72H92V80H8Z" fill="#3a4a3c"/>']
  ].map(function (x) { return uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="' + x[0] + '"/>' + x[1] + '<path d="M0 0H100V100H0Z" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.5"/><path d="M0 0H3V100H0Z" fill="#fff" fill-opacity=".14"/></svg>'); });

  // ---- the plate ----
  function mark(i, x, y, side) {
    var q = i % 3 === 0, w = q ? 3.1 : 2.1, h = q ? 10 : 7.4;   // side: -1 left, 1 right, 0 top or bottom
    var b = side ? [side < 0 ? x : x - h, y - w / 2, h, w] : [x - w / 2, y > 54 ? y - h : y, w, h];
    return '<rect class="cvm" data-h="' + i + '" x="' + b[0].toFixed(2) + '" y="' + b[1].toFixed(2) + '" width="' + b[2] + '" height="' + b[3] + '" rx="' + w / 2 + '" fill="#fff" stroke="#000" stroke-opacity=".6" stroke-width=".4"/>';
  }
  function dial() {
    var t = '', s = '', i, e = 3.6;
    for (i = 0; i < 19; i++) if ((i + 1) % 5) { t += 'M' + (16.6 + i * 8.6).toFixed(1) + ' 4.2v2.3M' + (16.6 + i * 8.6).toFixed(1) + ' 103.8v-2.3'; }
    for (i = 0; i < 15; i++) if ((i - 2) % 5) { t += 'M4.2 ' + (16.2 + i * 5.4).toFixed(1) + 'h2.3M183.8 ' + (16.2 + i * 5.4).toFixed(1) + 'h-2.3'; }
    [[94, 0], [137, 0], [27, 1], [54, 1], [81, 1], [137, 2], [94, 2], [51, 2], [81, 3], [54, 3], [27, 3], [51, 0]].forEach(function (p, k) {
      s += p[1] === 0 ? mark(k, p[0], e, 0) : p[1] === 2 ? mark(k, p[0], 108 - e, 0) : p[1] === 1 ? mark(k, 188 - e, p[0], 1) : mark(k, e, p[0], -1);
    });
    return '<div class="cvw"><div class="cvg" data-tiles="1"></div><div class="cvs"></div></div>' +
      '<svg class="cvk" viewBox="0 0 188 108" aria-hidden="true"><path d="' + t + '" stroke="#fff" stroke-opacity=".8" stroke-width=".5" stroke-linecap="round"/>' + s + '</svg>';
  }

  // ---- the covers ----
  var LIST = [], NEXT = 0, CARDS = [], ORDER = [], MINUTE = -1;
  var GRIDS = { 1: [1, 1], 9: [5, 3], 25: [7, 4] };
  function bg(url, i) { return (url ? 'url("' + String(url).replace(/["\\\n]/g, encodeURIComponent) + '"), ' : '') + SLEEVES[i % SLEEVES.length]; }
  // The covers as CSS backgrounds, filled up to six with plain sleeves so a short list doesn't repeat itself.
  function shelf(urls) { var L = (urls || []).map(bg), k = 0; while (L.length < 6) L.push(SLEEVES[k++]); return L.length === 6 && !(urls || []).length ? SLEEVES.slice() : L; }
  // Which cover goes in a cell: each one once, or with too few to go round, stepped along on every row so none touch themselves.
  function pick(c, r, cols, cells) {
    var n = LIST.length, k = cols; if (n >= cells) return r * cols + c;
    while (k > 2 && (k % n < 2 || k % n === n - 1)) k--;
    return (c + r * k) % n;
  }
  function covers(urls, o) {
    var wall = document.querySelector('#dial .cvg'); if (!wall) return;
    LIST = shelf(urls);
    var g = GRIDS[o.tiles] || GRIDS[9], n = g[0] * g[1], i, u;
    var same = wall.children.length === n;
    if (!same) { wall.innerHTML = new Array(n + 1).join('<i><b></b></i>'); wall.style.gridTemplate = 'repeat(' + g[1] + ',1fr) / repeat(' + g[0] + ',1fr)'; MINUTE = -1; }
    for (i = 0; i < n; i++) { u = n === 1 && o.big ? bg(o.big, 0) : LIST[pick(i % g[0], Math.floor(i / g[0]), g[0], n)]; swap(wall.children[i], u, o.ease && same, i); }
    NEXT = LIST.length > n ? n : 0;   // the cards start with covers the wall isn't showing
    CARDS.forEach(function (c, k) { if (c.el.isConnected) turn(c, c.d, o.ease, k * 160); });
  }
  // A cell crossfades to its new cover once that has loaded, a little after its neighbour.
  function swap(cell, u, ease, i) {
    var top = cell.firstChild; if (cell._u === u) return; cell._u = u;
    if (!ease) { cell.style.backgroundImage = u; top.style.transition = 'none'; top.style.opacity = 0; return; }
    var m = /^url\("([^"]+)"\)/.exec(u), im = new Image();
    im.onload = im.onerror = function () {
      if (cell._u !== u) return;
      top.style.transition = 'none'; top.style.opacity = 0; top.style.backgroundImage = u; void top.offsetWidth;
      top.style.transition = 'opacity 1.6s ease-in-out ' + (i % 7) * 0.12 + 's'; top.style.opacity = 1;
      setTimeout(function () { if (cell._u !== u) return; cell.style.backgroundImage = u; top.style.transition = 'none'; top.style.opacity = 0; }, 2700);
    };
    im.src = m[1];
  }

  // ---- flip: each card is a cover with the figure on it ----
  var NUM = {};
  function num(d) {
    if (d === '') return '';
    return (NUM[d] = NUM[d] || uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 165 218" preserveAspectRatio="none"><g transform="translate(30.5 29) scale(4)">' + digit(+d) + '</g></svg>')) + ', linear-gradient(rgba(0,0,0,.36), rgba(0,0,0,.36)), ';
  }
  function paint(c, half, d, u) { var x = c.el.querySelector(half); x.style.backgroundImage = num(d) + u; x.classList.toggle('cvn', d === ''); }
  function turn(c, d, animate, wait) {
    var old = c.u, od = c.d, u = LIST[NEXT++ % LIST.length]; c.d = d; c.u = u;
    function halves() { paint(c, '.fu', od, old); paint(c, '.fb', d, u); paint(c, '.u', d, u); }
    clearTimeout(c.t);
    if (!animate || old == null) { paint(c, '.u', d, u); paint(c, '.l', d, u); return; }
    if (wait == null) halves();   // the core is already turning this card
    c.t = setTimeout(function () {
      if (wait != null) { halves(); c.el.classList.remove('go'); void c.el.offsetWidth; c.el.classList.add('go'); }
      c.t = setTimeout(function () { paint(c, '.l', c.d, c.u); if (wait != null) c.el.classList.remove('go'); }, 620);
    }, wait || 0);
  }
  function tickFlip() {
    var L = document.querySelectorAll('#timeface .fc:not(.fapc)'), i, d;
    if (!LIST.length) LIST = shelf([]);
    if (!CARDS.length || CARDS[0].el !== L[0]) CARDS = [].map.call(L, function (e) { return { el: e, d: null, u: null }; });
    for (i = 0; i < CARDS.length; i++) { d = CARDS[i].el.querySelector('.u span').textContent; if (d !== CARDS[i].d) turn(CARDS[i], d, CARDS[i].d != null); }
  }

  // ---- digital ----
  function face() {
    function dot(y) { return '<circle cx="66" cy="' + y + '" r="3.7" fill="#000" fill-opacity=".6"/><circle cx="66" cy="' + y + '" r="3.1" fill="#ffb020"/>'; }
    return '<div class="cvd"><svg viewBox="-3 -3 150 46" aria-hidden="true"><g class="cvt">' + [0, 30, 76, 106].map(function (x, i) { return '<g transform="translate(' + x + ' 0)"><g data-d="' + i + '"></g></g>'; }).join('') + dot(12.5) + dot(27.5) +
      '<text class="cvap" data-ap="1" x="136" y="39.3"></text></g></svg><div class="cvdt" data-date="1"></div></div>';
  }
  // The covers light up one by one, in a new order every minute.
  function tickDigital(d) {
    var W = document.querySelector('#dial .cvg'), n = W ? W.children.length : 0, i, j, t, lit; if (!n) return;
    if (d.getMinutes() !== MINUTE || ORDER.length !== n) {
      MINUTE = d.getMinutes(); ORDER = []; for (i = 0; i < n; i++) ORDER.push(i);
      for (i = n - 1; i > 0; i--) { j = (Math.random() * (i + 1)) | 0; t = ORDER[i]; ORDER[i] = ORDER[j]; ORDER[j] = t; }
    }
    lit = n === 1 ? 1 : Math.round(d.getSeconds() / 59 * n);
    for (i = 0; i < n; i++) W.children[ORDER[i]].classList.toggle('on', i < lit);
  }

  var F = 'html.face-covers-flip ', D = 'html.face-covers-digital ', SANS = '-apple-system, system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  var WALL = '.cvw { position: absolute; inset: 0; border-radius: ' + A(.045) + '; overflow: hidden; background: #0b0b0d; box-shadow: 0 0 0 .35vmin rgba(255,255,255,.16); }\n' +
    '.cvg { position: absolute; inset: 0; display: grid; } .cvg i { position: relative; overflow: hidden; } .cvg i, .cvg b { background-size: cover; background-position: center; } .cvg b { position: absolute; inset: 0; opacity: 0; }\n' +
    '.cvs { position: absolute; inset: 0; border-radius: inherit; background: var(--covers-overlay, radial-gradient(circle at 50% 46%, rgba(0,0,0,.26), rgba(0,0,0,.5) 60%, rgba(0,0,0,.74))); box-shadow: inset 0 0 2.4vmin rgba(0,0,0,.6); }\n' +
    '.cvk { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 .25vmin .5vmin rgba(0,0,0,.75)); } html.lite .cvk { filter: none; }\n' +
    '.cvm.evp { animation: cvlit 1.1s ease-out; } @keyframes cvlit { 0%, 100% { fill: #fff; } 18% { fill: #ffc04a; } }\n' +
    '.cvg.tglow { animation: cvglow 1.6s ease-out; } @keyframes cvglow { 0%, 100% { filter: brightness(1); } 25% { filter: brightness(1.45) saturate(1.2); } }\n' +
    'html.face-covers-flip #aweather, html.face-covers-digital #aweather { color: #fff; font-weight: 600; max-width: 78%; font-size: ' + A(.032) + '; text-shadow: 0 0 .25em #000, 0 0 .6em #000, 0 .06em .9em #000; }\n';
  var FLIP = F + '.cvg { filter: brightness(.5) saturate(.75); } ' + F + '.cvg.tglow { animation-name: cvglowf; } @keyframes cvglowf { 0%, 100% { filter: brightness(.5) saturate(.75); } 25% { filter: brightness(1.2); } }\n' +
    F + '#timeface { bottom: 0; } ' + F + '.fl { gap: ' + A(.012) + '; transform: scale(.95); } html.face-covers-flip.has-wx #timeface { bottom: 10%; } html.face-covers-flip.face-plate #aweather { bottom: 17%; }\n' +
    F + '.fc { width: ' + A(.165) + '; height: ' + A(.218) + '; color: transparent; filter: drop-shadow(0 ' + A(.008) + ' ' + A(.012) + ' rgba(0,0,0,.7)); } html.lite.face-covers-flip .fc { filter: none; }\n' +
    F + '.fc:not(.fapc) .h { background-color: #17161a; background-repeat: no-repeat; background-size: 100% 200%, 100% 100%, auto 200%, auto 200%; background-position: 0 0, 0 0, 50% 0, 50% 0; } ' + F + '.fc:not(.fapc) .l, ' + F + '.fc:not(.fapc) .fb { background-position: 0 100%, 0 0, 50% 100%, 50% 100%; }\n' +
    F + '.fc:not(.fapc) .h.cvn { background-size: auto 200%; background-position: 50% 0; } ' + F + '.fc:not(.fapc) .l.cvn, ' + F + '.fc:not(.fapc) .fb.cvn { background-position: 50% 100%; }\n' +
    F + '.fc .u, ' + F + '.fc .fu { border-radius: ' + A(.01) + ' ' + A(.01) + ' 0 0; box-shadow: inset 0 0 0 1px rgba(255,255,255,.2), inset 0 ' + A(.002) + ' 0 rgba(255,255,255,.35); } ' + F + '.fc .l, ' + F + '.fc .fb { border-radius: 0 0 ' + A(.01) + ' ' + A(.01) + '; box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }\n' +
    F + '.fc::after { height: ' + A(.003) + '; margin-top: ' + A(-.0015) + '; background: rgba(0,0,0,.75); }\n' +
    F + '.fc.fapc { width: ' + A(.07) + '; height: ' + A(.06) + '; font: 800 ' + A(.031) + ' ' + SANS + '; color: #2a1a00; } ' + F + '.fc.fapc .h span { line-height: ' + A(.06) + '; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: #ffc24d; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: #ffb020; } ' + F + '.fc.fapc::after { background: rgba(80,45,0,.4); }\n' +
    F + '.fcol { gap: ' + A(.04) + '; } ' + F + '.fcol i { width: ' + A(.022) + '; height: ' + A(.022) + '; background: #ffb020; box-shadow: 0 0 0 ' + A(.003) + ' rgba(0,0,0,.6); }\n';
  var DIG = D + '.cvg i { filter: brightness(.5) saturate(.75); transition: filter 1.2s ease; } ' + D + '.cvg i.on { filter: none; }\n' +
    D + '#timeface { bottom: 0; } .cvd { width: 74%; text-align: center; } .cvd svg { display: block; width: 100%; overflow: visible; filter: drop-shadow(0 ' + A(.006) + ' ' + A(.01) + ' rgba(0,0,0,.6)); } html.lite .cvd svg { filter: none; }\n' +
    '.cvap { font: 800 9px ' + SANS + '; fill: #ffb020; stroke: #000; stroke-opacity: .65; stroke-width: 1.5; paint-order: stroke; stroke-linejoin: round; } .cvdt { margin-top: ' + A(.012) + '; font: 700 ' + A(.036) + '/1.2 ' + SANS + '; color: #fff; text-shadow: 0 0 .25em #000, 0 0 .6em #000, 0 .06em .9em #000; }\n' +
    '#timeface.h1 .cvt { transform: translateX(-15px); } html.face-covers-digital.has-wx #timeface { bottom: 9%; } html.face-covers-digital.has-wx .cvd { width: 68%; } html.face-covers-digital.face-plate #aweather { bottom: 17%; }\n';

  NPFace.register('covers-flip', { dial: dial, tick: tickFlip, covers: covers, css: WALL + FLIP });
  NPFace.register('covers-digital', { dial: dial, face: face, digit: digit, tick: tickDigital, covers: covers, css: WALL + DIG });
})();
