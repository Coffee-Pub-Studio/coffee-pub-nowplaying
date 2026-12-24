// Clock faces: Sliding Tiles. Three clocks made from a sliding number puzzle: ivory tiles in a petrol blue enamel tray.
//   slide         = hands over a picture puzzle (one album cover or photo, from the Clock Art settings, or a drawn picture), with
//                   the hours on twelve tiles in a groove round it. The puzzle is mixed up as each minute starts and slides itself
//                   back together by the end of it.
//   slide-flip    = the figures are big tiles that slide up into their slots.
//   slide-digital = a board of small tiles; the light ones slide about to make the figures.
// The chime is a tune that starts out of order and sorts itself out, with a click for every tile; the picture puzzle solves in
// time with it. Needs scenes/slidetiles.js.
(function () {
  'use strict';
  var S = window.NPSlide, f = S.f, pol = NPFace.kit.pol;
  var A = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  function svg(vb, s) { return '<svg viewBox="' + vb + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  var html = document.documentElement;

  // ---- the picture puzzle ----
  var MOVES = 14, PIC = '', PUZ = null, HOLD = -1, DONE = 0;
  // The picture for people without covers or photos: evening hills over water, in the theme's colours.
  var OWN = S.uri(400, 400, '<defs><linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#1f5566"/><stop offset=".6" stop-color="#d98a62"/><stop offset="1" stop-color="#f3cf94"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop offset="0" stop-color="#e2a06f"/><stop offset="1" stop-color="#143c49"/></linearGradient><radialGradient id="c"><stop offset="0" stop-color="#fff3d2"/><stop offset=".3" stop-color="#ffdca0"/><stop offset="1" stop-color="#ffca85" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="400" height="260" fill="url(#a)"/><circle cx="262" cy="176" r="92" fill="url(#c)"/><circle cx="262" cy="176" r="27" fill="#fff0cb"/><path d="M0 206L48 172L92 196L150 138L204 190L246 170L300 202L352 160L400 188V262H0Z" fill="#8a6a72"/><path d="M0 232L60 204L128 234L196 208L262 236L330 206L400 230V262H0Z" fill="#4a4f62"/><rect y="256" width="400" height="144" fill="url(#b)"/>' +
    '<path d="M222 268H302M206 284H288M238 300H322M214 320H276M250 342H306M226 368H270" stroke="#ffe6b4" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/><path d="M0 400V330C40 312 84 322 118 344S176 388 190 400Z" fill="#0c2831"/><path d="M52 336C50 290 54 250 60 214M60 214C40 232 34 262 36 292M60 214C78 232 86 258 84 288M59 240C46 256 42 280 44 306M59 240C72 256 78 280 76 304" fill="none" stroke="#0c2831" stroke-width="9" stroke-linecap="round"/>');
  function rng(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Mixing up: MOVES random slides from the solved puzzle, never straight back. walk[k] = where every piece is after k slides.
  function mix(n, seed) {
    var R = rng(seed), at = [], hole = n * n - 1, prev = -1, walk, i, k, o, s;
    for (i = 0; i < n * n; i++) at.push(i);
    walk = [at.slice()];
    for (k = 0; k < MOVES; k++) {
      o = []; if (hole % n) o.push(hole - 1); if (hole % n < n - 1) o.push(hole + 1); if (hole >= n) o.push(hole - n); if (hole < n * n - n) o.push(hole + n);
      o = o.filter(function (x) { return x !== prev; }); s = o[(R() * o.length) | 0];
      i = at.indexOf(s); at[i] = hole; at[n * n - 1] = s; prev = hole; hole = s; walk.push(at.slice());
    }
    return walk;
  }
  function picture() {
    var k = '', i; for (i = 0; i < MOVES; i++) k += '<b class="stk" id="stk' + i + '" data-k="' + i + '"></b>';
    return '<div class="stp"><div class="stg"></div><i class="stv"></i>' + k + '</div>';
  }
  function build(n) {
    var g = document.querySelector('#dial .stg'), i, s = '', w = 100 / n; if (!g) return null;
    for (i = 0; i < n * n; i++) s += '<i style="width:' + w + '%;height:' + w + '%"><u style="background-size:' + n * 100 + '% ' + n * 100 + '%;background-position:' + (i % n) * 100 / (n - 1) + '% ' + Math.floor(i / n) * 100 / (n - 1) + '%"></u></i>';
    g.innerHTML = s; PUZ = { g: g, n: n, el: g.children, walk: null, min: -1, left: -1 }; paint(false); return PUZ;
  }
  function paint(ease) {
    if (!PUZ) return; var u = PUZ.g.querySelectorAll('u'), i, v = PIC || OWN;
    if (ease && !html.classList.contains('lite')) { PUZ.g.style.transition = 'opacity .7s'; PUZ.g.style.opacity = 0; setTimeout(function () { paint(false); if (PUZ) PUZ.g.style.opacity = 1; }, 720); return; }
    for (i = 0; i < u.length; i++) u[i].style.backgroundImage = v;
  }
  // left = slides still to go; 0 = solved, and the last piece drops in.
  function show(left) {
    var P = PUZ, at = P.walk[left], n = P.n, i; if (P.left === left) return; P.left = left;
    for (i = 0; i < n * n; i++) P.el[i].style.transform = 'translate(' + (at[i] % n) * 100 + '%,' + Math.floor(at[i] / n) * 100 + '%)';
    P.el[n * n - 1].classList.toggle('stin', left === 0);
  }
  function tick(d) {
    var g = document.querySelector('#dial .stg'), m = Math.floor(d.getTime() / 60000), s = d.getSeconds(); if (!g) return;
    if (!PUZ || PUZ.g !== g) { if (!build(PUZ ? PUZ.n : 4)) return; }
    if (PUZ.min !== m) { PUZ.min = m; PUZ.left = -1; PUZ.walk = mix(PUZ.n, m); if (HOLD !== m) DONE = 0; }
    if (html.classList.contains('light')) return show(0);
    if (HOLD === m) return;   // the chime is solving it, or has: it stays that way until the next minute
    show(Math.max(0, MOVES - Math.floor(s / 4)));
  }
  function covers(urls, o) {
    var n = 4, u = o.big || urls[0] || '', v = u ? 'url("' + String(u).replace(/["\\\n]/g, encodeURIComponent) + '"), ' + OWN : '';
    if (!PUZ || !PUZ.g.isConnected) { PIC = v; build(n); return; }
    if (v === PIC) return; PIC = v; paint(o.ease);
  }
  // Every click of the chime slides the next piece (the notes cue the empty marks #stk0..13).
  document.addEventListener('animationstart', function (e) {
    if (e.animationName !== 'stcue' || !PUZ || !PUZ.walk || html.classList.contains('light')) return;
    var k = +e.target.getAttribute('data-k'); if (k === 0) { DONE = 0; } HOLD = PUZ.min; DONE = Math.max(DONE, k + 1); show(MOVES - DONE);
  });

  // ---- hands ----
  function key(i) {   // an hour tile: a piece of the ring, 25 degrees wide
    function seg(r1, r2, h) { var a = pol(r2, i * 30 - h), b = pol(r2, i * 30 + h), c = pol(r1, i * 30 + h * 1.0), d = pol(r1, i * 30 - h * 1.0); return 'M' + f(a[0]) + ' ' + f(a[1]) + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + f(b[0]) + ' ' + f(b[1]) + 'L' + f(c[0]) + ' ' + f(c[1]) + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + f(d[0]) + ' ' + f(d[1]) + 'Z'; }
    var p = pol(39.9, i * 30), D = 'stroke-linejoin="round"', o = i === 0, d = seg(35.4, 44.5, 12.1);
    return '<g class="sth" data-h="' + i + '"><path d="' + d + '" transform="translate(.15 .55)" fill="#000" fill-opacity=".5" stroke="#000" stroke-opacity=".5" stroke-width="1" ' + D + '/><path d="' + d + '" fill="url(#st' + (o ? 'C' : 'I') + ')" stroke="url(#st' + (o ? 'C' : 'I') + ')" stroke-width="1" ' + D + '/><path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".2" ' + D + '/>' +
      '<path d="' + seg(36, 43.9, 11.2) + '" fill="url(#st' + (o ? 'D' : 'J') + ')"/>' + S.num(i || 12, p[0], p[1], 5.4, 4.6) + '</g>';
  }
  function dial() {
    return svg('0 0 100 100', '<defs>' + S.defs('st') + '</defs><circle cx="50" cy="50" r="49.5" fill="url(#stE)"/><circle cx="50" cy="50" r="49.2" fill="none" stroke="#bfe3ea" stroke-opacity=".45" stroke-width=".35"/><circle cx="50" cy="50" r="46.3" fill="url(#stF)"/><circle cx="50" cy="50" r="46.300" fill="none" stroke="#02090c" stroke-opacity=".8" stroke-width=".5"/><circle cx="50" cy="50" r="46.700" fill="none" stroke="#9fd0da" stroke-opacity=".3" stroke-width=".25"/>') +
      picture() + svg('0 0 100 100', '<circle cx="50" cy="50" r="32.900" fill="none" stroke="url(#stE)" stroke-width="1.8"/><circle cx="50" cy="50" r="33.800" fill="none" stroke="#bfe3ea" stroke-opacity=".3" stroke-width=".2"/><circle cx="50" cy="50" r="31.900" fill="none" stroke="#02090c" stroke-opacity=".75" stroke-width=".5"/>');
  }
  function analog() {
    var s = '<defs>' + S.defs('st') + '</defs>', i;
    for (i = 0; i < 12; i++) s += key(i);
    function hand(id, w, y) { return '<g id="' + id + '" class="hand"><rect x="' + (50 - w / 2) + '" y="' + y + '" width="' + w + '" height="' + (56 - y) + '" rx="' + w * .3 + '" fill="#f6eeda" stroke="#0a1b21" stroke-width="1" paint-order="stroke"/><rect x="' + (50 + w * .06) + '" y="' + (y + .5) + '" width="' + w * .36 + '" height="' + (55 - y) + '" rx="' + w * .2 + '" fill="#c8b78f" fill-opacity=".75"/></g>'; }
    return s + '<g class="hlow">' + hand('hhour', 4.2, 29) + hand('hmin', 2.8, 20.4) + '</g><g class="hhigh"><g id="hsec" class="hand"><path d="M50 60V19" stroke="#0a1b21" stroke-width="1.5" stroke-linecap="round"/><path d="M50 60V19" stroke="#f0694a" stroke-width=".85" stroke-linecap="round"/></g></g>' +
      S.tile('st', 46.8, 46.8, 6.4, 6.4, 'coral') + '<circle cx="50" cy="50" r=".8" fill="#5d1f12"/>';
  }

  // ---- the plates (188 x 108): a tray with twelve small tiles round its edge ----
  function rr(x, y, w, h, r, a) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" ' + a + '/>'; }
  function tray(well) {
    var X = [94, 135, 178.6, 178.6, 178.6, 135, 94, 53, 9.4, 9.4, 9.4, 53], Y = [9.4, 9.4, 27, 54, 81, 98.6, 98.6, 98.6, 81, 54, 27, 9.4], s = '', i, w = 11.4;
    for (i = 0; i < 12; i++) s += rr(X[i] - w / 2 - .9, Y[i] - w / 2 - .9, w + 1.8, w + 1.8, 2.3, 'fill="#07181e" stroke="#9fd0da" stroke-opacity=".28" stroke-width=".35"') + '<g class="stm" data-h="' + i + '">' + S.tile('st', X[i] - w / 2, Y[i] - w / 2, w, w, i ? '' : 'coral') + S.num(i || 12, X[i], Y[i], 5.6, 4.6) + '</g>';
    return svg('0 0 188 108', '<defs>' + S.defs('st') + '</defs>' + rr(0, 0, 188, 108, 10, 'fill="url(#stE)"') + rr(.4, .4, 187.2, 107.2, 9.6, 'fill="none" stroke="#bfe3ea" stroke-opacity=".5" stroke-width=".5"') + rr(17.5, 17.5, 153, 73, 4.5, 'fill="url(#stF)" stroke="#02090c" stroke-opacity=".7" stroke-width=".7"') + rr(16.900, 16.9, 154.2, 74.2, 5, 'fill="none" stroke="#9fd0da" stroke-opacity=".28" stroke-width=".35"') + (well || '') + s);
  }

  // ---- flip: the core's cards only carry the figures; a tile in each slides up and pushes the old one out ----
  var BIG = {};
  function big(v) {   // no figure = the puzzle's empty place
    if (v === '') return 'none';
    if (BIG[v]) return BIG[v]; var ap = v === 'AM' || v === 'PM', w = ap ? 150 : 165, h = ap ? 108 : 236;
    return (BIG[v] = S.uri(w, h + 6, '<defs>' + S.defs('b') + '</defs>' + S.tile('b', 3, 1, w - 6, h - 4, ap ? 'coral' : '') + (ap ? '<text x="' + w / 2 + '" y="' + (h * .5 + 19) + '" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="54" fill="#fff6e6">' + v + '</text>' : S.num(v, w / 2, h / 2 - 1, 138, 4.7))));
  }
  function tickFlip() {
    var L = document.querySelectorAll('#timeface .fc'), i, c, v, t;
    for (i = 0; i < L.length; i++) {
      c = L[i]; v = c.querySelector('.u span').textContent; if (c._v === v) continue;
      t = document.createElement('i'); t.className = 'stc'; t.style.backgroundImage = big(v); c.appendChild(t);
      if (c._v != null && !html.classList.contains('light')) { t.classList.add('stup'); out(c._t); } else if (c._t) c._t.remove();
      c._v = v; c._t = t;
    }
  }
  function out(o) { if (!o) return; o.classList.remove('stup'); o.classList.add('stout'); setTimeout(function () { o.remove(); }, 1100); }

  // ---- digital: 19 x 7 small tiles; the light ones make the figures, 3 x 5 each ----
  var DOTS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
  var COL = [1, 5, 11, 15], BRD = null;
  function face() {
    var c = '', i; for (i = 0; i < 133; i++) c += '<i></i>';
    return '<div class="std"><div class="stb">' + c + '<div class="stl"></div></div><p class="stf"><span data-date="1"></span><b data-ap="1"></b></p></div>';
  }
  function cells(d) { var o = [], h = d.getHours() % 12 || 12, m = d.getMinutes(), x = h > 9 ? 0 : -2, v = [h > 9 ? 1 : -1, h % 10, Math.floor(m / 10), m % 10]; v.forEach(function (n, q) { var a = [], k; if (n >= 0) for (k = 0; k < 15; k++) if (DOTS[n][k] === '1') a.push([COL[q] + x + k % 3, 1 + Math.floor(k / 3)]); o.push(a); }); return o; }
  function put(e, c) { e._c = c; e.style.transform = 'translate(' + c[0] * 100 + '%,' + c[1] * 100 + '%)'; }
  function piece(q, c, cls) { var e = document.createElement('i'); e.innerHTML = '<u class="' + (cls || '') + '"></u>'; e._q = q; put(e, c); BRD.l.appendChild(e); return e; }
  // Each light tile that has to move slides to the nearest free place in its figure, along the rows and columns.
  function tickDigital(d) {
    var l = document.querySelector('#timeface .stl'); if (!l) return;
    var k = d.getHours() * 60 + d.getMinutes(), want;
    if (!BRD || BRD.l !== l) { BRD = { l: l, k: -1, p: [[], [], [], []] }; BRD.dot = [2, 4].map(function (y) { return piece(4, [9, y], 'stco'); }); }
    if (BRD.k === k) return; var first = BRD.k < 0; BRD.k = k; want = cells(d);
    BRD.dot.forEach(function (e) { put(e, [(d.getHours() % 12 || 12) > 9 ? 9 : 7, e._c[1]]); });   // a one-figure hour sits in the middle too
    want.forEach(function (w, q) {
      var have = BRD.p[q], keep = [], free = w.slice();
      have = have.filter(function (e) { for (var i = 0; i < free.length; i++) if (free[i][0] === e._c[0] && free[i][1] === e._c[1]) { free.splice(i, 1); keep.push(e); return false; } return true; });
      free.forEach(function (c, i) {
        var b = -1, bd = 99, e; have.forEach(function (h, j) { var x = Math.abs(h._c[0] - c[0]) + Math.abs(h._c[1] - c[1]); if (x < bd) { bd = x; b = j; } });
        if (b >= 0) { e = have.splice(b, 1)[0]; move(e, c, i); } else { e = piece(q, c, ''); if (!first) { e.firstChild.classList.add('stnew'); } }
        keep.push(e);
      });
      have.forEach(function (e) { e.firstChild.className = 'stgone'; setTimeout(function () { e.remove(); }, 900); });
      BRD.p[q] = keep;
    });
  }
  function move(e, c, i) {
    if (html.classList.contains('light') || (e._c[0] === c[0] || e._c[1] === c[1])) { put(e, c); return; }
    put(e, [c[0], e._c[1]]); setTimeout(function () { if (e.isConnected) put(e, c); }, 620);   // across, then up or down
  }

  // ---- chime: the notes of a scale out of order, nearly in order, in order; a wooden click for every tile ----
  function chimes(C) {
    var N = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'];
    function run(s, t, L, gap, vol) { L.forEach(function (k, i) { s.note(t + i * gap, 'marimba', N[k], .9, vol * (i % 4 ? .85 : 1), (k + 1) % 12); }); }
    function low(s, t, L, len) { L.forEach(function (n, i) { s.note(t, 'marimba', n, len, i ? .11 : .2); }); }
    function click(s, t, k) { s.hit(t, 'stick', .16, .05); s.cue(t, '#stk' + k); }
    function home(s, t) { ['C3', 'G3', 'E4', 'C5'].forEach(function (n, i) { s.note(t + i * .03, 'marimba', n, 1.8, .2); }); ['C5', 'E5', 'G5'].forEach(function (n, i) { s.note(t + .06 + i * .09, 'vib', n, 2.8, .09); }); }
    return {
      hour: function () {
        var s = new C.Seq(), g = .24, i, t = 12 * g + .24, u = 24 * g + .48;
        [['A2', 'G3'], ['D3', 'A3'], ['G2', 'F3']].forEach(function (c, i) { low(s, i * 4 * g, c, 1); }); run(s, 0, [7, 2, 4, 5, 10, 1, 9, 0, 6, 11, 8, 3], g, .24);
        [['C3', 'G3'], ['F2', 'C4'], ['G2', 'F3']].forEach(function (c, i) { low(s, t + i * 4 * g, c, 1); }); run(s, t, [0, 2, 1, 4, 3, 5, 7, 6, 8, 10, 9, 11], g, .25);
        for (i = 0; i < 6; i++) { click(s, i * 2 * g, i); click(s, t + i * 2 * g, 6 + i); }
        low(s, u, ['C3', 'E3'], 1.2); run(s, u, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], .15, .26);
        click(s, u + .6, 12); var e = u + 12 * .15 + .12; click(s, e, 13); home(s, e); s.cue(e + .1, 'all');
        return s.done(e + 2.6);
      },
      half: function () {
        var s = new C.Seq(), g = .22, i, u = 6 * g + .2; low(s, 0, ['G2', 'F3'], 1); run(s, 0, [6, 3, 8, 4, 1, 5], g, .24); low(s, u, ['C3', 'G3'], 1); run(s, u, [0, 2, 4, 5, 6, 7], .15, .25);
        for (i = 0; i < 12; i++) click(s, i < 6 ? i * g : u + (i - 6) * .15, i); var e = u + .95; click(s, e, 12); click(s, e + .12, 13); home(s, e); return s.done(e + 2.2);
      },
      quarter: function () { var s = new C.Seq(); s.hit(0, 'stick', .16, .05); s.note(0, 'marimba', 'G4', .9, .25, 'pos'); s.hit(.22, 'stick', .12, .05); s.note(.22, 'marimba', 'E5', .9, .22); s.note(.5, 'marimba', 'C5', 1.6, .26); s.note(.5, 'vib', 'C5', 2.2, .08); return s.done(2); },
      strike: { gap: 1.05, fn: function (s, t) { s.hit(t, 'stick', .18, .05); s.note(t, 'marimba', 'C3', 1.6, .3, 'hour'); s.note(t, 'marimba', 'G3', 1.4, .16); s.note(t + .02, 'vib', 'C4', 2, .1); } }
    };
  }

  var F = 'html.face-slide-flip ', D = 'html.face-slide-digital ', R = 'html.face-slide ', FACE = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  var CORE = '@keyframes stcue { to { opacity: 0; } } .stk { position: absolute; width: 1px; height: 1px; opacity: 0; } .stk.evp { animation: stcue .3s linear; }\n' +
    '.stm { transform-box: fill-box; transform-origin: center; } .stm.evp { animation: stnudge .6s cubic-bezier(.3,1.4,.5,1); } @keyframes stnudge { 0%, 100% { transform: none; } 30% { transform: scale(1.24) rotate(-7deg); } 60% { transform: scale(1.1) rotate(4deg); } }\n' +
    'html.face-slide-flip #aweather, html.face-slide-digital #aweather { color: #f3ead5; font-weight: 600; font-size: ' + A(.03) + '; max-width: 74%; }\n';
  var ROUND = R + '#dial { inset: 2%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; } ' + R + '#glass { display: none; }\n' +
    '.stp { position: absolute; inset: 17.6%; border-radius: 50%; overflow: hidden; background: #06151a; } .stg { position: absolute; inset: 0; }\n' +
    '.stg i { position: absolute; left: 0; top: 0; padding: ' + A(.0016) + '; box-sizing: border-box; transition: transform .7s cubic-bezier(.6,0,.3,1); } .stg i:last-child { opacity: 0; transition: opacity .5s; } .stg i.stin { opacity: 1; transition: opacity .9s .5s; }\n' +
    '.stg u { display: block; width: 100%; height: 100%; border-radius: ' + A(.011) + '; background-repeat: no-repeat; box-shadow: inset 0 ' + A(.0022) + ' ' + A(.001) + ' rgba(255,255,255,.4), inset 0 ' + A(-.003) + ' ' + A(.002) + ' rgba(0,0,0,.45); }\n' +
    '.stv { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, rgba(5,20,26,.44), rgba(5,20,26,.5) 70%, rgba(5,20,26,.72)); box-shadow: inset 0 ' + A(.012) + ' ' + A(.03) + ' rgba(0,0,0,.6); }\n' + 'html.ev-hour .stv { animation: stlift var(--ev-dur, 9s) ease-in-out; } @keyframes stlift { 0%, 100% { opacity: 1; } 12%, 80% { opacity: .45; } }\n' +
    // the hour tiles slide in their groove: over to a neighbour and back
    R + '.sth { transform-origin: 50px 50px; } ' + R + '.sth.evp { animation: stslip .42s cubic-bezier(.3,1.3,.5,1); } @keyframes stslip { 0%, 100% { transform: none; } 35% { transform: rotate(4.200deg); } }\n' +
    'html.face-slide.face-analog #aweather { top: 25.500%; color: #fff; text-shadow: 0 0 .3em #04161c, 0 .06em .6em #04161c, 0 0 1.2em #04161c; } html.face-slide.face-analog #digital { top: 60.500%; color: #fff; text-shadow: 0 0 .3em #04161c, 0 .06em .6em #04161c, 0 0 1.2em #04161c; }\n' +
    R + '#analog .hlow, ' + R + '#analog .hhigh { filter: drop-shadow(.3px .7px .5px rgba(0,0,0,.55)); } html.lite.face-slide #analog .hlow, html.lite.face-slide #analog .hhigh { filter: none; }\n';
  var FLIP = F + '#timeface { bottom: 0; } html.face-slide-flip.has-wx #timeface { bottom: 8%; } html.face-slide-flip.face-plate #aweather { bottom: 22%; }\n' +
    F + '.fl { gap: ' + A(.01) + '; } ' + F + '.fc { width: ' + A(.143) + '; height: ' + A(.212) + '; overflow: hidden; filter: none; border-radius: ' + A(.022) + '; background: #051318; box-shadow: inset 0 ' + A(.004) + ' ' + A(.012) + ' #000, 0 0 0 ' + A(.0014) + ' rgba(159,208,218,.25); }\n' +
    'html.face-slide-flip.has-wx .fl { transform: scale(.93); }\n' + F + '.fc .h, ' + F + '.fc::after { display: none; }\n' +
    '.stc { position: absolute; inset: 2%; background: center / 100% 100% no-repeat; } .stup { animation: stup .9s cubic-bezier(.6,0,.25,1); } .stout { transform: translateY(-106%); animation: stout .9s cubic-bezier(.6,0,.25,1); } @keyframes stup { from { transform: translateY(106%); } } @keyframes stout { from { transform: none; } }\n' +
    F + '.fc.fapc { width: ' + A(.064) + '; height: ' + A(.047) + '; border-radius: ' + A(.011) + '; }\n' + F + '.fcol { gap: ' + A(.045) + '; } ' + F + '.fcol i { width: ' + A(.02) + '; height: ' + A(.02) + '; border-radius: ' + A(.004) + '; background: linear-gradient(150deg, #f58a6b, #c74a2e); box-shadow: inset 0 0 0 ' + A(.001) + ' rgba(255,255,255,.4), 0 ' + A(.002) + ' ' + A(.004) + ' rgba(0,0,0,.6); }\n';
  var W = .0392;   // a board tile, as a share of the clock's width
  var DIG = D + '#timeface { bottom: 0; } html.face-slide-digital.has-wx #timeface { bottom: 8%; } html.face-slide-digital.face-plate #aweather { bottom: 21.500%; }\n' +
    '.std { width: ' + A(W * 19) + '; } .stb { position: relative; display: flex; flex-wrap: wrap; width: 100%; height: ' + A(W * 7) + '; } .stb > i { width: ' + A(W) + '; height: ' + A(W) + '; background: linear-gradient(150deg, #22505e, #143945) content-box; box-sizing: border-box; padding: ' + A(.0012) + '; border-radius: ' + A(.006) + '; }\n' +
    '.stl { position: absolute; inset: 0; } .stl i { position: absolute; left: 0; top: 0; width: ' + A(W) + '; height: ' + A(W) + '; transition: transform .6s cubic-bezier(.6,0,.3,1); padding: ' + A(.001) + '; box-sizing: border-box; }\n' +
    '.stl u { display: block; width: 100%; height: 100%; border-radius: ' + A(.006) + '; background: linear-gradient(150deg, #fffaec, #efe5cd 50%, #d3c4a1); box-shadow: inset 0 ' + A(.0014) + ' 0 rgba(255,255,255,.8), inset 0 ' + A(-.002) + ' ' + A(.001) + ' rgba(110,86,40,.45), 0 ' + A(.002) + ' ' + A(.004) + ' rgba(0,0,0,.6); } .stl u.stco { background: linear-gradient(150deg, #f58a6b, #dd5a3c 50%, #a83a23); }\n' +
    '.stnew { animation: stnew .5s .5s ease-out both; } .stgone { opacity: 0; transform: scale(.4); transition: opacity .4s, transform .4s; } @keyframes stnew { from { opacity: 0; transform: scale(.4); } }\n' +
    'html.clock-ev.ev-hour .stl u { animation: stwave 1.2s ease-in-out infinite; } html.ev-hour .stl i:nth-child(3n) u { animation-delay: .2s; } html.ev-hour .stl i:nth-child(3n+1) u { animation-delay: .4s; } @keyframes stwave { 50% { transform: scale(.86); } } html.light .stl u { animation: none !important; }\n' +
    '.stf { display: flex; justify-content: space-between; align-items: baseline; margin: ' + A(.008) + ' ' + A(.006) + ' 0; font: 600 ' + A(.0275) + '/1.2 ' + FACE + '; color: #f3ead5; } .stf b { font-weight: 800; color: #ff8a68; letter-spacing: .04em; }\n' + 'html.face-slide-digital.has-wx .std { transform: scale(.88); }\n';

  NPFace.register('slide', { dial: dial, analog: analog, tick: tick, covers: covers, css: CORE + ROUND, chimes: chimes });
  NPFace.register('slide-flip', { dial: function () { return tray(); }, tick: tickFlip, css: CORE + FLIP, chimes: chimes });
  NPFace.register('slide-digital', { dial: function () { return tray(); }, face: face, tick: tickDigital, css: CORE + DIG, chimes: chimes });
})();
