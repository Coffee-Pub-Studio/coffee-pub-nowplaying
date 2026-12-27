// Clock faces: Raven Post. Parchment, ink and wax, with an old raven keeping watch.
//   'ravenpost'          a sealed charter: a wax seal for every hour that has passed, two quills for hands, a raven for the seconds
//   'ravenpost-flip'     the pigeonholes of the rookery, a letter in each, and the place this hour's raven has come from
//   'ravenpost-digital'  a scroll the time is written on by hand, each new figure by a quill
// Hour: a horn from the tower, the seals are stamped one by one, then the ravens fly out with the post. Half: a raven drops a
// letter and it is sealed. Quarter: a flutter of wings and a feather drifts down.
// Pictures: public/themes/art/ravenpost-*.webp, made by tools/ravenpost-relief.py. The ravens and the lettering: scenes/ravenkit.js.
// Built-in faces; see public/faces/engine.js for the contract.
(function () {
  'use strict';
  window.NPRaven.fonts();
  var ART = window.NPRaven.art, TAU = Math.PI * 2, STAMP = 2.0, GAP = .36, FLOCK = 6.6;
  var FROM = ['Candlewick', 'Saltmere', 'Thornby', 'High Tarn', 'Marrowdale', 'Eastbarrow', 'Fenwater', 'Oakhollow', 'Larkfield', 'Stonebridge', 'Millrace', 'Kingsferry'], ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  var FIG = '"NP Raven Figures", "Old English Text MT", Georgia, serif', TEXT = '"NP Raven Text", "Palatino Linotype", Georgia, serif', INK = '#22110a', WAX = '#9c1420';
  function f(n) { return Math.round(n * 100) / 100; } function N(n) { return 'calc(var(--art) * ' + n + ')'; }
  function pol(r, d) { d *= Math.PI / 180; return [50 + r * Math.sin(d), 50 - r * Math.cos(d)]; }
  function bird(cls) { return '<div class="rpbird ' + cls + '"><img alt="" src="' + ART('raven-a') + '"><img alt="" src="' + ART('raven-b') + '"><img alt="" src="' + ART('raven-c') + '"></div>'; }
  function seal(h, x, y, z, turn) { return '<g class="rpseal" data-h="' + h + '" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + turn + ')"><circle r="' + f(z * .27) + '" fill="none" stroke="' + INK + '" stroke-opacity=".5" stroke-width=".28" stroke-dasharray="1 .7"/><image href="' + ART('seal') + '" x="' + f(-z / 2) + '" y="' + f(-z / 2) + '" width="' + z + '" height="' + z + '"/></g>'; }

  // ---- the charter ----
  function dial() {
    var s = '', i, p; for (i = 0; i < 12; i++) { p = pol(29.8, i * 30); s += '<text x="' + f(p[0]) + '" y="' + f(p[1] + (i % 3 ? 1.75 : 2.1)) + '" text-anchor="middle" font-size="' + (i % 3 ? 5.2 : 6.3) + '" fill="' + (i % 3 ? INK : '#8c1418') + '">' + ROMAN[i] + '</text>'; }
    return '<div class="rpd"><img class="rpsheet" alt="" src="' + ART('charter') + '"><svg viewBox="0 0 100 100">' + s + '</svg>' + bird('') + '</div>';
  }
  function quill(src, nib, len, w) { var k = len / 11; return '<image href="' + src + '" x="' + f(50 - 2.6 * k * w / 2 + .10 * k * w) + '" y="' + f(50 - nib - .15 * k) + '" width="' + f(2.6 * k * w) + '" height="' + f(len) + '" preserveAspectRatio="none"/>'; }
  function analog() {   // the seals are here, with the hands, because the core pulses the marks in this layer
    var i, p, s = ''; for (i = 0; i < 12; i++) { p = pol(40, i * 30); s += seal(i, p[0], p[1], i % 3 ? 9.6 : 10.8, (i * 47) % 40 - 20); }
    var fl = '<path d="M-7.2 -1.5L-6.6 0L-7.2 1.5L-3.2 .75Q0 1.25 2.6 .85Q4.2 1 5 .3L7.2 0L5 -.3Q4.2 -1 2.6 -.85Q0 -1.25 -3.2 -.75Z"/>', wg = 'M2.6 -.4C2.9 -2.4 2.5 -4.4 1.2 -6.4L.4 -9L-.1 -7.2L-1 -8.9L-1.1 -6.6L-2.1 -7.9L-1.9 -5.4L-2.6 -5.6C-2 -3.6 -1.9 -2 -1.6 -.4Z';
    return s + '<g class="hlow"><g id="hhour" class="hand">' + quill(ART('swan-quill'), 26.5, 42, 1.12) + '</g><g id="hmin" class="hand">' + quill(ART('raven-quill'), 43.6, 62, .92) + '</g></g><circle cx="50" cy="50" r="2.3" fill="#b9842e" stroke="#4a2a08" stroke-width=".35"/><circle cx="49.5" cy="49.4" r="1.1" fill="#f3d58c" fill-opacity=".8"/>' +
      '<g class="hhigh"><g id="hsec" class="hand"><g class="rpfly" transform="translate(50 -.6) scale(.86)" fill="#10121a">' + fl + '<path class="w1" d="' + wg + '"/><g transform="scale(1 -1)"><path class="w1" d="' + wg + '"/></g></g></g></g>';
  }

  // ---- the wide clocks ----
  function plate(kind) { return function () { return '<div class="rpp rp-' + kind + '"><img class="rpsheet" alt="" src="' + ART(kind === 'flip' ? 'rookery' : 'scroll') + '">' + bird('') + (kind === 'digital' ? '<img class="rppen" alt="" src="' + ART('raven-quill') + '">' : '<i class="rpnails"></i>') + '</div>'; }; }
  function digit(n) { return '<text class="rpn" y="38">' + n + '</text>'; }
  function face() {
    return '<svg class="rpdg" viewBox="0 0 188 108" aria-hidden="true"><g class="rpw">' + [36, 62, 95, 121].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 18)"></g>'; }).join('') + '<path class="rpcol" d="M78.5 33l2.8 3.2l-2.8 3.2l-2.8-3.2ZM78.5 46l2.8 3.2l-2.8 3.2l-2.8-3.2Z" fill="' + WAX + '"/><text x="137" y="29" data-ap="1" class="rpap"></text></g>' +
      '<path d="M26 67H132" stroke="' + INK + '" stroke-opacity=".28" stroke-width=".5" stroke-dasharray="1 1.4"/><path class="rpline" d="M26 67Q40 65.6 54 67T82 67T110 67T132 67" pathLength="100" fill="none" stroke="' + WAX + '" stroke-width="1.3" stroke-linecap="round"/><g stroke="' + INK + '" stroke-width=".5">' + [26, 52.5, 79, 105.5, 132].map(function (x) { return '<path d="M' + x + ' 65v4"/>'; }).join('') + '</g>' +
      '<text x="79" y="78" text-anchor="middle" class="rpdt"><tspan data-date="1"></tspan></text></svg>';
  }

  // ---- birds and letters over the clock, only while it chimes ----
  var FX = null, pos = 3;
  function letter(c, x, y, z, a, turn, sealed) { c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z * Math.max(.12, Math.abs(Math.cos(turn)))); c.shadowColor = 'rgba(20,8,0,.5)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.fillStyle = '#ecd6a4'; c.fillRect(-1, -.66, 2, 1.32); c.shadowColor = 'transparent'; c.fillStyle = '#dcc088'; c.beginPath(); c.moveTo(-1, -.66); c.lineTo(0, .12); c.lineTo(1, -.66); c.fill(); c.strokeStyle = '#7a5426'; c.lineWidth = .035; c.strokeRect(-1, -.66, 2, 1.32); c.beginPath(); c.moveTo(-1, -.66); c.lineTo(0, .12); c.lineTo(1, -.66); c.moveTo(-1, .66); c.lineTo(-.25, -.06); c.moveTo(1, .66); c.lineTo(.25, -.06); c.stroke(); if (sealed && SEAL.width) { var q = .92 * sealed; c.drawImage(SEAL, -q / 2, .12 - q / 2, q, q); } c.restore(); }
  var SEAL = new Image(), PLUME = new Image(); SEAL.src = ART('seal'); PLUME.src = ART('raven-quill');
  function caw(ms) { document.querySelectorAll('#clockface .rpbird').forEach(function (b) { b.classList.remove('look'); b.classList.add('caw'); setTimeout(function () { b.classList.remove('caw'); }, ms); }); }
  function run(tier) {
    var host = document.getElementById('clockface'), c0; if (!host) return; stop(); if (document.documentElement.classList.contains('light')) return; c0 = document.createElement('canvas'); c0.className = 'rpfx'; host.appendChild(c0);
    var w = c0.clientWidth, hh = c0.clientHeight, k = Math.min(1.5, window.devicePixelRatio || 1), c, U = host.clientWidth / 100, me = FX = {}, t0 = performance.now(), last = 0, end = { hour: 13, half: 6.4, quarter: 4.2 }[tier], R = Math.random, F = [], i, lite = document.documentElement.classList.contains('lite'), mx = w / 2, my = hh / 2; c0.width = w * k; c0.height = hh * k; c = c0.getContext('2d');
    caw(tier === 'hour' ? 900 : 600);
    if (tier === 'hour') { for (i = 0; i < (lite ? 6 : 11); i++) { var a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (.25 + R() * 1.15); F.push({ t: FLOCK + i * .24, a: a, z: 15 + R() * 9, p: R(), d: 2.6 + R() * .8 }); } setTimeout(function () { if (FX === me) { caw(700); if (NPRaven.flock) NPRaven.flock(5); } }, FLOCK * 1000); }
    (function step(n) {
      if (FX !== me || !c0.isConnected) return; var t = (n - t0) / 1000, q, e, x, y; if (t > end) { stop(); return; } requestAnimationFrame(step); if (n - last < 28) return; last = n; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, hh);
      F.forEach(function (b) { q = (t - b.t) / b.d; if (q < 0 || q > 1) return; e = q * q * .55 + q * .45; x = mx + Math.cos(b.a) * e * w * .62; y = my + U * 6 + Math.sin(b.a) * e * hh * .64 - Math.sin(q * 3.14) * U * 6; c.globalAlpha = Math.min(1, q * 7); NPRaven.draw(c, x, y, U * b.z * (.35 + .9 * e), NPRaven.flap(t * 1.05, b.p), Math.cos(b.a) < 0 ? -1 : 1, -.42 * (1 - e), 1); c.globalAlpha = 1; });
      if (tier === 'half') { q = t / 2.9; if (q < 1) { x = -w * .12 + q * w * 1.24; y = my - U * 20 + Math.sin(q * 3.14) * U * 5; NPRaven.draw(c, x, y, U * 27, NPRaven.flap(t, .1), 1, .05, q < .47); }
        if (t > 1.36) { q = Math.min(1, (t - 1.36) / 1.7); e = 1 - (1 - q) * (1 - q); var fade = Math.min(1, Math.max(0, (6.2 - t) * 2)); c.globalAlpha = fade; var st = Math.max(0, Math.min(1, (t - 3.15) / .16)); letter(c, mx + Math.sin(q * 9) * U * 9 * (1 - q), my - U * 14 + e * U * 16, U * (5 + 8 * e), Math.sin(q * 8) * .5 * (1 - q) - .05, (1 - q) * 5, st ? 1.9 - .9 * st : 0); c.globalAlpha = 1; } }
      if (tier === 'quarter') { q = t / 3.9; if (q < 1 && PLUME.width) { x = mx + (pos === 9 ? -1 : 1) * U * 24 + Math.sin(t * 2.6) * U * 11; y = -U * 8 + q * (hh * .9); c.save(); c.globalAlpha = Math.min(1, (1 - q) * 4); c.translate(x, y); c.rotate(1.35 + Math.cos(t * 2.6) * .55); c.drawImage(PLUME, -U * 3.6, -U * 15, U * 7.2, U * 30); c.restore(); } }
    })(t0);
  }
  function stop() { FX = null; document.querySelectorAll('#clockface .rpfx').forEach(function (e) { e.remove(); }); }

  // The core puts ev-hour, ev-half or ev-quarter on the page as the first note is heard, and only when animations are on.
  new MutationObserver(function (rec) {
    var re = /\bev-(hour|half|quarter)\b/, c = document.documentElement.className, m = re.exec(c); if (!m) { if (FX) stop(); return; }
    if (/\bface-ravenpost/.test(c) && rec.some(function (r) { return !re.test(r.oldValue || ''); })) run(m[1]);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });

  // ---- once a second ----
  function tick(d) {
    var h = d.getHours() % 12, m = d.getMinutes(), s = d.getSeconds(), all = document.querySelectorAll('#clockface .rpseal'), i, e, q = function (x) { return document.querySelector('#clockface ' + x); };
    for (i = 0; i < all.length; i++) { e = +all[i].dataset.h || 12; all[i].classList.toggle('on', e <= (h || 12)); }
    if ((e = q('.rpbird'))) { i = (m * 60 + s) % 23; e.classList.toggle('look', i > 6 && i < 11 || i === 17); }
    if ((e = q('.rpline'))) e.style.strokeDasharray = f(Math.max(.5, (m * 60 + s) / 36)) + ' 200';
    if ((e = q('.fl'))) { var b = e.parentNode.querySelector('.rpcap'); if (!b) { b = document.createElement('div'); b.className = 'rpcap'; e.parentNode.appendChild(b); } if (b._h !== h) { b._h = h; b.innerHTML = 'This hour’s raven is from <b>' + FROM[h] + '</b>'; } }
    if ((e = q('.rppen'))) { var v = q('[data-d="0"]') ? [0, 1, 2, 3].map(function (n) { return q('[data-d="' + n + '"]').textContent; }) : []; if (e._v) for (i = 0; i < 4; i++) if (v[i] !== e._v[i]) { write(e, i); break; } e._v = v; }
  }
  function write(pen, i) { // the quill comes down, writes the figures that changed and lifts away
    var c = document.documentElement.classList; if (c.contains('lite') || c.contains('light') || !pen.animate) return; var X = [36, 62, 95, 121], P = [{ transform: at(X[i] + 26, 6, 48), opacity: 0 }, { transform: at(X[i] - 9, 34, 38), opacity: 1, offset: .16 }], j, n = 0, T = 4 - i; for (j = i; j < 4; j++) [[-7, 28], [5, 26], [-3, 42], [7, 56]].forEach(function (z) { n++; P.push({ transform: at(X[j] + z[0], z[1], 36 + (n % 2) * 7), opacity: 1, offset: .16 + .72 * n / (T * 4) }); }); P.push({ transform: at(160, 0, 50), opacity: 0 });
    pen.animate(P, { duration: 1100 + 700 * T, easing: 'linear' });
  }
  function at(x, y, a) { return 'translate(' + N(x / 188) + ',' + N(y / 188) + ') rotate(' + (a + 180 - 20) + 'deg)'; }

  var A = 'html[class*="face-ravenpost"] ', R = 'html.face-ravenpost ', F = 'html.face-ravenpost-flip ', D = 'html.face-ravenpost-digital ', SH = 'drop-shadow(0 ' + N(.012) + ' ' + N(.016) + ' rgba(14,10,24,.62))';
  var CORE = A + '#clockface { overflow: visible; } ' + A + '#glass { display: none; } ' + A + '#dial, html:root.has-wx.shape-rect[class*="face-ravenpost"] #dial, html:root.shape-rect[class*="face-ravenpost"] #dial { inset: 0; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' +
    '.rpd, .rpp { position: absolute; } .rpd > *, .rpp > * { position: absolute; } .rpd svg { inset: 0; width: 100%; height: 100%; overflow: visible; } .rpd text { font-family: ' + TEXT + '; font-weight: 700; } .rpsheet { filter: ' + SH + '; } html.lite .rpsheet, html.lite .rpbird { filter: none; } .rpfx { position: absolute; left: -30%; top: -30%; width: 160%; height: 160%; pointer-events: none; z-index: 5; }\n' +
    '.rpbird { aspect-ratio: 520 / 540; filter: drop-shadow(' + N(.004) + ' ' + N(.008) + ' ' + N(.008) + ' rgba(14,8,10,.55)); } .rpbird img { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; } .rpbird img:first-child { opacity: 1; } .rpbird.look img { opacity: 0; } .rpbird.look img:nth-child(2) { opacity: 1; } .rpbird.caw img { opacity: 0; } .rpbird.caw img:nth-child(3) { opacity: 1; } .rpbird.caw { animation: rpcaw .45s ease-in-out 2; } @keyframes rpcaw { 50% { transform: translateY(-3%) rotate(3deg); } }\n';
  var HAND = R + '.rpd, ' + R + '#analog { inset: 7% 3.5% 0; width: 93%; height: 93%; } .rpd .rpsheet { left: -4%; top: -4%; width: 108%; height: 108%; } .rpd .rpbird { left: 12.6%; top: -11.6%; width: 20%; }\n' +
    '.rpseal image { opacity: 0; } .rpseal.on image { opacity: 1; } html.ev-hour .rpseal.on image { opacity: 0; } html.ev-hour .rpseal.on.evp image { animation: rps .34s cubic-bezier(.3,0,.6,1) both; } @keyframes rps { 0% { opacity: 0; transform: scale(2.3); } 55% { opacity: 1; transform: scale(.92); } 100% { opacity: 1; transform: none; } } html:not(.ev-hour) .rpseal.evp image { animation: rpn .8s ease-out; } @keyframes rpn { 30% { transform: scale(1.22); } }\n' +
    'html:not(.lite) .rpfly path[class] { animation: rpw .5s steps(4) infinite alternate; } .rpfly .w1 { transform-box: fill-box; transform-origin: 50% 100%; } @keyframes rpw { from { transform: scaleY(1); } to { transform: scaleY(.45); } }\n' +
    R + '#aweather, ' + R + '#digital { font-family: ' + TEXT + '; color: ' + INK + '; } ' + R + '#aweather .wt { font-family: ' + FIG + '; font-weight: 600; } ' + R + '#aweather { top: 33.6%; font-size: ' + N(.0240) + '; max-width: 30%; } ' + A + '#aweather, ' + A + '#digital { text-shadow: none; }' + R + '#aweather, ' + R + '#digital { padding: .3em .8em; background: radial-gradient(closest-side, #dcbc8c 40%, rgba(220,188,140,0)); } ' + R + '#digital { display: none; }\n';
  var WIDE = '.rpp { left: 0; right: 0; top: 50%; aspect-ratio: 188 / 108; transform: translateY(-50%); } .rpp .rpsheet { left: -4.255%; top: -7.41%; width: 108.51%; height: 114.82%; }\n';
  var FLIP = '.rp-flip .rpbird { left: 81.2%; top: 16.6%; width: 15.6%; }\n' + 'html:root.has-wx.face-ravenpost-flip #timeface, ' + F + '#timeface { bottom: 0; } ' + F + '.fl { position: absolute; left: 0; right: 0; top: 50%; aspect-ratio: 188 / 108; transform: translateY(-50%); display: block; } ' + F + '.fl > * { position: absolute; } ' + F + '.fc { width: ' + N(26 / 188) + '; height: ' + N(37.4 / 188) + '; top: ' + N(32.4 / 188) + '; font: 600 ' + N(.182) + '/1 ' + FIG + '; color: ' + INK + '; filter: drop-shadow(0 ' + N(.004) + ' ' + N(.007) + ' rgba(0,0,0,.8)); } ' + F + '.fc .h span { line-height: ' + N(.186) + '; }\n' +
    [17.9, 50.2, 0, 91.7, 124, 156.2].map(function (x, i) { return i === 2 ? '' : F + '.fl > :nth-child(' + (i + 1) + ') { left: ' + N(x / 188) + '; }'; }).join(' ') + '\n' + F + '.fc .h { background: url(' + ART('card') + ') 0 0 / 100% 200% no-repeat; border-radius: 0; box-shadow: none; } ' + F + '.fc .l, ' + F + '.fc .fb { background-position: 0 100%; } ' + F + '.fc::after { left: 5%; right: 5%; background: rgba(74,40,12,.55); height: ' + N(.0016) + '; }\n' +
    F + '.fc.fapc { width: ' + N(18.4 / 188) + '; height: ' + N(17.4 / 188) + '; top: ' + N(53.2 / 188) + '; font-size: ' + N(.052) + '; color: ' + WAX + '; letter-spacing: 0; } ' + F + '.fc.fapc .h span { line-height: ' + N(.092) + '; } ' + F + '.fcol { left: ' + N(81.6 / 188) + '; top: ' + N(41 / 188) + '; gap: ' + N(.055) + '; } ' + F + '.fcol i { width: ' + N(.024) + '; height: ' + N(.024) + '; background: radial-gradient(circle at 35% 30%, #ffe9b0, #c08a30 55%, #5c3a0c); box-shadow: 0 ' + N(.004) + ' ' + N(.006) + ' rgba(0,0,0,.8); }\n' +
    '.rpcap { position: absolute; left: 0; right: 0; top: 50%; margin-top: ' + N(34.4 / 188) + '; text-align: center; font: 400 ' + N(.030) + '/1.1 ' + TEXT + '; color: ' + INK + '; white-space: nowrap; } html.has-wx .rpcap { margin-top: ' + N(32.8 / 188) + '; } .rpcap b { font-weight: 700; color: ' + WAX + '; }\n' +
    F + '#aweather { font: 400 ' + N(.026) + '/1.1 ' + TEXT + '; color: ' + INK + '; bottom: auto; top: 50%; margin-top: ' + N(40.4 / 188) + '; }\n';
  var DIG = '.rp-digital .rpbird { right: 10.4%; top: 38%; width: 22.5%; } .rppen { left: 0; top: 0; width: ' + N(.062) + '; height: ' + N(.262) + '; transform-origin: 50% 1%; opacity: 0; z-index: 4; filter: drop-shadow(' + N(.006) + ' ' + N(.01) + ' ' + N(.006) + ' rgba(20,8,0,.45)); }\n' +
    'html:root.has-wx.face-ravenpost-digital #timeface, ' + D + '#timeface { bottom: 0; } .rpdg { position: absolute; left: 0; top: 50%; width: 100%; aspect-ratio: 188 / 108; transform: translateY(-50%); overflow: visible; } .rpdg text { font-family: ' + TEXT + '; } .rpdg .rpn { font: 600 58px ' + FIG + '; text-anchor: middle; fill: ' + INK + '; clip-path: inset(-20% 0 -20% 0); } html:not(.lite) .rpdg .rpn { animation: rpwr .8s .5s ease-in-out both; } @keyframes rpwr { from { clip-path: inset(-20% 100% -20% 0); fill: #5a2a1c; } to { clip-path: inset(-20% 0 -20% 0); fill: ' + INK + '; } } .rpdg .rpap { font: 600 12px ' + FIG + '; fill: ' + WAX + '; } .rpdg .rpdt { font-size: 7.4px; fill: ' + INK + '; } #timeface.h1 .rpw { transform: translateX(-12px); }\n' +
    D + '#aweather { font: 400 ' + N(.031) + '/1.1 ' + TEXT + '; color: ' + INK + '; bottom: auto; top: 50%; margin-top: ' + N(29.6 / 188) + '; left: 42%; }\n';

  // ---- the tune: original, a slow waltz in D mixolydian for flute and lute, with a horn from the tower ----
  function chimes(C) {
    var B = .44, SONG = [['D5', 0, 2], ['C5', 2, .5], ['B4', 2.5, .5], ['A4', 3, 2], ['G4', 5, 1], ['F#4', 6, 1], ['G4', 7, 1], ['A4', 8, 1], ['B4', 9, 3], ['C5', 12, 2], ['B4', 14, .5], ['A4', 14.5, .5], ['G4', 15, 1], ['A4', 16, 1], ['E4', 17, 1], ['F#4', 18, 1.5], ['G4', 19.5, .5], ['E4', 20, 1], ['D4', 21, 3]], CH = [['D3', 'A3', 'F#4'], ['A2', 'E3', 'C4'], ['D3', 'A3', 'F#4'], ['G2', 'D3', 'B3'], ['C3', 'G3', 'E4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C4'], ['D3', 'A3', 'F#4']];
    function tune(s, T, v, vol, at) { T.forEach(function (n) { s.note(at + n[1] * B, v, n[0], n[2] * B * (v === 'guitar' ? 1.5 : .96), vol); }); }
    function lute(s, at, n, vol) { for (var b = 0; b < n; b++) CH[b].forEach(function (x, i) { s.note(at + (b * 3 + i) * B, 'guitar', x, 1.3, vol * (i ? .7 : 1)); }); }
    function stamp(s, t, cue) { s.note(t + .16, 'timp', 'A1', .3, .20); s.hit(t + .16, 'stick', .13); if (cue != null) s.cue(t, cue); }
    return {
      hour: function (info) {
        var s = new C.Seq(), i, h = info.hour % 12 || 12, T0 = .9; s.note(0, 'horn', 'D4', .55, .15); s.note(.55, 'horn', 'A4', 1.3, .17); s.note(0, 'rustle', 1, .5, .06);
        for (i = 1; i <= h; i++) stamp(s, STAMP - .3 + (i - 1) * GAP, i % 12); tune(s, SONG, 'flute', .16, T0); lute(s, T0, 8, .14); for (i = 4; i < 8; i++) CH[i].slice(1).forEach(function (n) { s.note(T0 + i * 3 * B, 'strings', n, 3 * B, .045); });
        for (i = 0; i < 9; i++) s.note(FLOCK + i * .26, 'rustle', 1, .4, .05 + .04 * Math.sin(i / 8 * 3.14)); s.note(T0 + 21 * B, 'horn', 'D4', 1.6, .10); s.note(T0 + 21 * B, 'horn', 'A3', 1.6, .08); s.note(T0 + 21 * B, 'timp', 'D2', 1.4, .16); pos = info.pos; return s.done(12.6);
      },
      half: function (info) { var s = new C.Seq(), i; for (i = 0; i < 5; i++) s.note(i * .3, 'rustle', 1, .35, .07); tune(s, SONG.slice(0, 8), 'flute', .15, .3); lute(s, .3, 4, .13); stamp(s, 3.05); s.cue(3.2, 'all'); return s.done(6); },
      quarter: function (info) { var s = new C.Seq(); s.note(0, 'rustle', 1, .4, .09); s.note(.22, 'rustle', 1, .4, .07); tune(s, [['D5', 0, 1], ['C5', 1, .5], ['B4', 1.5, .5], ['A4', 2, 3]], 'flute', .14, .4); s.note(.4, 'guitar', 'D3', 1.4, .13); s.note(.4 + B, 'guitar', 'A3', 1.3, .09); s.note(.4 + 2 * B, 'guitar', 'F#4', 1.6, .1); s.cue(.5, 'pos'); pos = info.pos; return s.done(3.8); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'horn', 'D4', .8, .13); s.note(t, 'tower', 'D3', 2, .1, 'hour'); } }
    };
  }
  NPFace.register('ravenpost', { analog: analog, dial: dial, tick: tick, css: CORE + HAND, chimes: chimes, digital: false });
  NPFace.register('ravenpost-flip', { dial: plate('flip'), tick: tick, css: CORE + WIDE + FLIP, chimes: chimes });
  NPFace.register('ravenpost-digital', { dial: plate('digital'), face: face, digit: digit, tick: tick, css: CORE + WIDE + DIG, chimes: chimes });
})();
