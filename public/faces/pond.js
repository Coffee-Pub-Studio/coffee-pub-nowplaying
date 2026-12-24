// Clock faces: Skating Pond Flip and Skating Pond Digital, the companions of the Skating Pond dial (id 'pond', which is drawn in
// faces/funnies.js and is unchanged). Flip is the red wall of the warming hut, with twelve pairs of mittens pegged out for the
// hours; they dance to the chime. Digital looks down on the ice inside the dial's paper rim: a skater goes round a figure of
// eight once a minute, then cuts the new figure into the ice with her blades. Both play the dial's own waltz.
// Pictures: themes/art/pond-hut, pond-mittens and pond-ice.webp, painted by tools/pond-art.html. Skaters: scenes/pondkit.js.
// Lettering: 'NP Hand', from scenes/comickit.js. Built-in faces; see public/faces/engine.js for the contract.
(function () {
  'use strict';
  var N = window.NPPond, INK = N.INK, RED = '#b8392f', CREAM = '#f3e8cd', HAND = "'NP Hand','Segoe Print','Comic Sans MS',cursive", V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), ART = '/themes/art/pond-';
  function f(n) { return n.toFixed(2); }
  function a(n) { return 'calc(var(--art) * ' + n + ')'; }
  function svg(cls, inner) { return '<svg class="' + cls + '" viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + inner + '</svg>'; }
  function flakes(top, h) { var s = '', i, r = 7; function R() { r = (r * 16807) % 2147483647; return r / 2147483647; } for (i = 0; i < 26; i++) s += '<circle class="ppf" cx="' + f(8 + R() * 172) + '" cy="' + top + '" r="' + f(.4 + R() * .6) + '" fill="#fff" style="--x:' + f((R() - .5) * 14) + 'px;--y:' + h + 'px;animation-duration:' + f(3.4 + R() * 3) + 's;animation-delay:' + f(R() * 5) + 's"/>'; return s; }

  // ---- Flip: the wall of the hut ----
  // Where hour h hangs: along the line under the eave, down the sides, and along the lower line.
  var PEG = [[94, 13.6], [128, 13.2], [160, 12.4], [172.4, 45], [160, 77.6], [128, 78.6], [94, 79], [60, 78.6], [28, 77.6], [15.6, 45], [28, 12.4], [60, 13.2]];
  function mitts() {
    return PEG.map(function (p, h) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="ppz"><g class="ppm" data-h="' + h + '"><svg x="-8.4" y="-2.2" width="16.8" height="16.8" viewBox="' + h * 200 + ' 0 200 200"><image href="' + ART + 'mittens' + V + '" width="2400" height="200"/></svg></g></g></g>'; }).join('');
  }
  function cord(d) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.15" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#e9dcc0" stroke-width=".55" stroke-linecap="round"/>'; }
  function flipPlate() {
    var top = 'M8 11.2Q94 16.400 180 11.200', low = 'M8 76.400Q94 81.800 180 76.400';
    return svg('ppl', '<image href="' + ART + 'hut' + V + '" width="188" height="108" preserveAspectRatio="none"/>' + cord(top) + cord(low) +
      [[8, 11.2], [180, 11.2], [8, 76.4], [180, 76.4], [15.6, 43], [172.4, 43]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.1" fill="#8f9ba5" stroke="' + INK + '" stroke-width=".45"/>'; }).join('') + '<g class="pps">' + mitts() + '</g>' + flakes(9, 92));
  }

  // ---- Digital: the ice in the dial's paper rim ----
  var EDGE = [[94, 5.4], [134, 5.4], [174, 5.4], [182.8, 54], [174, 102.6], [134, 102.6], [94, 102.6], [54, 102.6], [14, 102.6], [5.2, 54], [14, 5.4], [54, 5.4]];
  function icePlate() {
    return svg('ppl', '<defs><clipPath id="ppc"><rect x="10" y="10" width="168" height="88" rx="5"/></clipPath></defs><rect x=".9" y=".9" width="186.2" height="106.2" rx="9" fill="' + '#efe2c2' + '" stroke="' + INK + '" stroke-width="1.8"/><rect x="2.500" y="2.500" width="183" height="103" rx="7.600" fill="none" stroke="#c8322b" stroke-width=".55"/>' +
      '<image href="' + ART + 'ice' + V + '" x="10" y="10" width="168" height="88" clip-path="url(#ppc)" preserveAspectRatio="none"/><rect x="10" y="10" width="168" height="88" rx="5" fill="none" stroke="' + INK + '" stroke-width="1.1"/>' +
      EDGE.map(function (p, h) { return h % 3 ? '<circle class="ppd" data-h="' + h + '" cx="' + p[0] + '" cy="' + p[1] + '" r="1.25" fill="' + INK + '"/>' : '<text class="ppd" data-h="' + h + '" x="' + p[0] + '" y="' + (p[1] + 2.5) + '" text-anchor="middle" font-family="' + HAND + '" font-size="7.4" fill="#c8322b">' + (h || 12) + '</text>'; }).join('') +
      // three friends who come out on the hour
      '<g class="ppk" transform="translate(94 60)">' + [[3, 0], [1, -2.9], [2, -5.6]].map(function (q) { return '<g class="ppx" style="--d:' + q[1] + 's"><g class="ppy"><g class="ppt"><g transform="scale(1.3)">' + N.svg(N.PEOPLE[q[0]], 'side', .38) + '</g></g></g></g>'; }).join('') + '</g>' + flakes(12, 80));
  }
  // The figures: the line a blade would follow, in a 24 x 39 box.
  var LINE = ['M15 3.600C6 1.500 3 12 3 20S6 36 12 36S21 28 21 19S18 4 10 4.500', 'M4.500 11C9 10 12.500 7 14 3V36', 'M4 12C3 6 7 3 12 3C18 3 21 7 20 12C18 21 10 27 6 33C3.500 37 2.500 31.500 6.500 31.600C11 31.800 14 37 21 33.500', 'M4 8C6 4 9 3 12 3C17 3 20 6 19.500 11C19 16 14.500 18.300 9.500 18.200C16 18 21 21.500 20.500 27C20 33 16 36 11 36C7 36 4 34 3 30', 'M14 3C11 12 7 19 2.500 25.500H21.500M16 13V36',
    'M19.500 3.500C15 5 10 4.500 6.500 3.500L5 17C7.500 14.700 10 14 12.500 14C17.500 14 20.500 18.500 20.500 24.500C20.500 31.500 16.500 36 11 36C7 36 4 34 3 30.500', 'M18 3.600C10 5 3.500 14 3.500 24C3.500 31 7 36 12 36C17 36 20.500 32 20.500 26.500C20.500 21 17 17.500 12.500 17.500C8.500 17.500 5 20.500 4 25', 'M3 5C7 2.500 9 5.500 13 5C16 4.600 18 4 20.500 3C15 13 10.500 23 9 36',
    'M12 18.200C6.500 16 5 13 5 10C5 6 8 3 12 3S19 6 19 10C19 14 15 17 12 18.200C7 20.200 3.500 23 3.500 28C3.500 33 7 36 12 36S20.500 33 20.500 28C20.500 23 16 20 12 18.200', 'M20 14.500C19 18.500 15.500 21 11.500 21C7 21 3.500 17.500 3.500 12S7 3 12 3C17.500 3 20.500 7.500 20.500 15C20.500 25 15 34 6 36'];
  var AT = [[33, 17.5], [61, 17.5], [101, 17.5], [129, 17.5]], Z = 1, SK = 1.02, CUT = 1.7, SX = 94, SY = 87;
  var RUN = [0];   // how far round the figure of eight she is after each second, so the line she leaves ends at her feet
  function eight(s) { var q = s / 60 * 2 * Math.PI; return [SX + 58 * Math.sin(q), SY + 3.9 * Math.sin(2 * q)]; }
  (function () { for (var i = 1, p = eight(0), q; i <= 60; i++) { q = eight(i); RUN[i] = RUN[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } })();
  function digit(n) {
    if (!document.documentElement.classList.contains('lite')) Promise.resolve().then(cut);
    function st(col, w, x) { return '<path class="ppn" pathLength="1" d="' + LINE[n] + '" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="' + col + '" stroke-width="' + w + '"' + (x || '') + '/>'; }
    return '<g class="ppg">' + st('#0f3348', 6.4, ' stroke-opacity=".42" transform="translate(.7 1)"') + st(INK, 5.6) + st('#fdfbf4', 4.2) + st('#8fb7c6', .8) + '</g>';
  }
  function iceFace() {
    var d = '', i, p; for (i = 0; i <= 60; i++) { p = eight(i); d += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); }
    return svg('ppi', '<path d="' + d + '" fill="none" stroke="#e8f5f7" stroke-opacity=".3" stroke-width=".7"/><path class="ppo" d="' + d + '" fill="none" stroke="#fbfdfb" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g class="ppw">' + AT.map(function (q, i) { return '<g transform="translate(' + q[0] + ' ' + q[1] + ')scale(' + Z + ')"><g data-d="' + i + '"></g></g>'; }).join('') +
      [28, 44].map(function (y) { return '<circle cx="93" cy="' + y + '" r="2.900" fill="' + INK + '"/><circle cx="93" cy="' + y + '" r="2.150" fill="#d9a03a"/>'; }).join('') + '<text class="ppa" data-ap="1" x="158" y="53.500"></text></g><text class="ppe" data-date="1" x="94" y="66"></text>' +
      '<g class="ppr"><ellipse cx="0" cy=".2" rx="3" ry=".5" fill="#0f3348" fill-opacity=".35"/><g class="ppv">' + [['side', .16], ['side', .42], ['front', .3], ['back', .3]].map(function (v, i) { return '<g data-v="' + i + '">' + N.svg(N.PEOPLE[0], v[0], v[1]) + '</g>'; }).join('') + '</g></g>');
  }
  // The skater. BUSY while she is cutting figures, which runs frame by frame; the rest of the minute she only needs one slide a second.
  var BUSY = 0, LAST = [0, 0], first = true;
  function show(r, x, y, dx, dy, z, k) {
    var v = r.querySelector('.ppv'), w = Math.abs(dx) > Math.abs(dy) * .7 ? k % 2 : dy > 0 ? 2 : 3, c = v.children, i; for (i = 0; i < 4; i++) c[i].style.display = i === w ? '' : 'none';
    v.setAttribute('transform', 'scale(' + (w < 2 && dx < 0 ? -1 : 1) + ' 1)'); r.style.transform = 'translate(' + f(x) + 'px,' + f(y) + 'px) scale(' + z + ')'; LAST = [x, y];
  }
  function cut() {   // new figures have just been put up: cut them one after another
    var root = document.getElementById('timeface'), r = root && root.querySelector('.ppr'), G = root ? [].slice.call(root.querySelectorAll('.ppg:not(.ppq)')) : []; if (!r || !G.length) return;
    G.forEach(function (g, i) { g.classList.add('ppq'); if (!first) { g.classList.add('ppu'); g.style.setProperty('--dl', f(.8 + i * (CUT + .4)) + 's'); } });
    if (first || document.hidden) { first = false; return; }
    var jobs = G.map(function (g) { var p = g.querySelector('.ppn'), t = g.closest('[transform]').transform.baseVal.getItem(0).matrix; return { p: p, L: p.getTotalLength(), x: t.e, y: t.f }; });
    var t0 = performance.now(), me = ++BUSY, from = LAST.slice(), end = .8 + jobs.length * (CUT + .4), shift = root.classList.contains('h1') ? -14 : 0;
    r.style.transition = 'none';
    (function step() {
      if (me !== BUSY || !r.isConnected) return; var t = (performance.now() - t0) / 1000, u, i, j, a, b, q;
      function pt(j, u) { q = j.p.getPointAtLength(Math.max(0, Math.min(1, u)) * j.L); return [j.x + shift + q.x * Z, j.y + q.y * Z]; }
      function ease(u) { return u * u * (3 - 2 * u); }
      if (t >= end + 1.2) { BUSY = 0; r.style.transition = ''; return; }
      if (t < .8 || t >= end - .4) {   // over to the first figure, and back to the figure of eight
        u = ease(Math.min(1, t < .8 ? t / .8 : (t - end + .4) / 1.6)); a = t < .8 ? from : pt(jobs[jobs.length - 1], 1); b = t < .8 ? pt(jobs[0], 0) : eight(new Date().getSeconds() + 1);
        show(r, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, b[0] - a[0], (b[1] - a[1]) * .3, SK, Math.floor(t * 2));
      } else {
        i = Math.min(jobs.length - 1, Math.floor((t - .8) / (CUT + .4))); j = jobs[i]; u = (t - .8 - i * (CUT + .4)) / CUT;
        if (u <= 1) { a = pt(j, u); b = pt(j, u + .03); show(r, a[0], a[1], b[0] - a[0], b[1] - a[1], SK, Math.floor(t * 3)); }
        else { a = pt(j, 1); b = pt(jobs[i + 1] || j, 0); u = ease((u - 1) * CUT / .4); show(r, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, b[0] - a[0], 0, SK, 1); }
      }
      requestAnimationFrame(step);
    })();
  }
  function tick(d) {
    var r = document.querySelector('#timeface .ppr'), o = document.querySelector('#timeface .ppo'), s = d.getSeconds(), p, q; if (!r) return;
    o.style.strokeDashoffset = f(RUN[60] - RUN[s]); o.classList.toggle('pp0', s === 0);
    if (!BUSY) { p = eight(s); q = eight(s + 1); show(r, p[0], p[1], q[0] - p[0], 0, SK, Math.floor(s / 2)); }
  }

  var P = 'html.face-pond-flip ', D = 'html.face-pond-digital ';
  function both(s) { return s.replace(/@@/g, P) + s.replace(/@@/g, D); }
  var CSS = both('@@#clockface { background: none !important; box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; overflow: visible; }\n@@#dial { filter: drop-shadow(0 ' + a(.008) + ' ' + a(.013) + ' rgba(18,30,46,.55)); }\n' +
      '@@#aweather { font-family: ' + HAND + '; font-weight: 400; text-shadow: none; line-height: 1.15; }\n@@.ppf { opacity: 0; }\n') +
    'html.lite.face-pond-flip #dial, html.lite.face-pond-digital #dial { filter: none; }\n' +
    'html.face-pond-flip.ev-hour .ppf, html.face-pond-digital.ev-hour .ppf { animation: ppfall 5s linear infinite; }\n@keyframes ppfall { 0% { transform: none; opacity: 0; } 12%, 78% { opacity: .95; } 100% { transform: translate(var(--x), var(--y)); opacity: 0; } }\n' +
    // Flip: painted boards on the wall
    P + '#timeface { bottom: ' + a(.045) + '; }\n' + P + '.fl { transform: scale(.79); }\nhtml.face-pond-flip.face-time.has-wx #timeface { bottom: ' + a(.085) + '; }\nhtml.face-pond-flip.has-wx .fl { transform: scale(.7); }\n' +
    P + '.fc { font-family: ' + HAND + '; font-weight: 400; font-size: ' + a(.262) + '; color: #2f4f6e; -webkit-text-stroke: ' + a(.0085) + ' currentColor; filter: drop-shadow(0 ' + a(.007) + ' ' + a(.006) + ' rgba(30,6,6,.6)); }\n' + P + '.fcol ~ .fc { color: ' + RED + '; }\n' +
    P + '.fc .h { box-sizing: border-box; border: ' + a(.0055) + ' solid ' + INK + '; } ' + P + '.fc .h span { line-height: ' + a(.236) + '; left: ' + a(-.01) + '; right: ' + a(-.01) + '; }\n' +
    P + '.fc .u, ' + P + '.fc .fu { border-bottom: 0; border-radius: ' + a(.014) + ' ' + a(.014) + ' 0 0; background: linear-gradient(170deg, #fbf4e1, ' + CREAM + '); } ' + P + '.fc .u span, ' + P + '.fc .fu span { height: calc(200% + ' + a(.0055) + '); }\n' +
    P + '.fc .l, ' + P + '.fc .fb { border-top: 0; border-radius: 0 0 ' + a(.014) + ' ' + a(.014) + '; background: linear-gradient(175deg, #efe1c0, #e5d3aa); } ' + P + '.fc .l span, ' + P + '.fc .fb span { height: calc(200% + ' + a(.0055) + '); bottom: ' + a(-.0055) + '; }\n' +
    P + '.fc::after { background: ' + INK + '; height: ' + a(.0035) + '; margin-top: ' + a(-.0018) + '; }\n' +
    P + '.fc.fapc { font-size: ' + a(.066) + '; letter-spacing: 0; color: ' + INK + '; -webkit-text-stroke: 0; } ' + P + '.fc.fapc .h span { line-height: ' + a(.09) + '; } ' + P + '.fc.fapc .u, ' + P + '.fc.fapc .fu, ' + P + '.fc.fapc .l, ' + P + '.fc.fapc .fb { background: #dba84a; } ' + P + '.fc.fapc::after { display: none; }\n' +
    P + '.fcol { gap: ' + a(.045) + '; padding: 0 ' + a(.002) + '; } ' + P + '.fcol i { box-sizing: border-box; width: ' + a(.034) + '; height: ' + a(.034) + '; background: #fdfbf4; border: ' + a(.0055) + ' solid ' + INK + '; box-shadow: none; }\n' +
    P + '#aweather { bottom: ' + a(.196) + '; max-width: ' + a(.62) + '; font-size: ' + a(.03) + '; color: ' + INK + '; background: #fbf4e1; border: ' + a(.0038) + ' solid ' + INK + '; border-radius: ' + a(.005) + '; padding: 0 ' + a(.013) + '; }\nhtml.lite.face-pond-flip .fc { filter: none; }\n' +
    '.ppm, .ppz { transform-origin: 0 0; } .pps { filter: drop-shadow(.4px 1px .5px rgba(30,6,6,.5)); } html.lite .pps { filter: none; }\n' +
    P + '.ppm.evp { animation: ppdance .95s ease-in-out 1; }\n@keyframes ppdance { 0%, 100% { transform: none; } 18% { transform: rotate(17deg) scale(1.1); } 42% { transform: rotate(-15deg) scale(1.12); } 64% { transform: rotate(9deg) scale(1.05); } 84% { transform: rotate(-4deg); } }\n' +
    'html.face-pond-flip.ev-hour .ppz { animation: ppsway 1.2s ease-in-out infinite alternate; } html.face-pond-flip.ev-hour .pps > g:nth-child(2n) .ppz { animation-delay: -1.2s; }\n@keyframes ppsway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }\n' +
    'html.lite.face-pond-flip .ppz, html.lite .ppm.evp { animation: none !important; }\n' +
    // Digital
    D + '#timeface, html.face-pond-digital.has-wx #timeface { inset: ' + a(.03) + '; }\n#timeface.h1 .ppw { transform: translate(-14px, 0); }\n' +
    '.ppa { font: 400 9.500px ' + HAND + '; fill: #fdfbf4; stroke: ' + INK + '; stroke-width: 1.8px; paint-order: stroke; stroke-linejoin: round; } .ppe { font: 400 8px ' + HAND + '; fill: #fdfbf4; stroke: #17384c; stroke-width: 1.7px; stroke-opacity: .75; paint-order: stroke; stroke-linejoin: round; text-anchor: middle; } html.has-wx .ppe { transform: translate(0, -1.800px); }\n' +
    D + '#aweather { bottom: ' + a(.183) + '; font-size: ' + a(.033) + '; color: #fdfbf4; text-shadow: 0 0 ' + a(.006) + ' #17384c, 0 ' + a(.002) + ' ' + a(.004) + ' #17384c; }\n' +
    '.ppr { transition: transform 1s linear; } .ppo { stroke-dasharray: ' + f(RUN[60]) + '; transition: stroke-dashoffset 1s linear; } .ppo.pp0 { transition: none; } html.lite .ppr, html.lite .ppo { transition: none; }\n' +
    '.ppu .ppn { stroke-dasharray: 1 2; animation: ppcut ' + CUT + 's linear var(--dl, 0s) backwards; }\n@keyframes ppcut { 0% { stroke-dashoffset: 1; opacity: 0; } .5% { opacity: 1; } 100% { stroke-dashoffset: 0; } }\nhtml.lite .ppn { animation: none !important; }\n' +
    D + '[data-d] { animation: none; }\n' +
    '.ppd { transform-box: fill-box; transform-origin: 50% 50%; } .ppd.evp { animation: ppdot .8s ease-out 1; }\n@keyframes ppdot { 0%, 100% { transform: none; } 30% { transform: scale(1.75); } }\n' +
    '.ppk { opacity: 0; transition: opacity .8s; } html.face-pond-digital.ev-hour:not(.lite) .ppk { opacity: 1; }\n' +
    'html.face-pond-digital.ev-hour .ppx { animation: ppkx 4.2s cubic-bezier(.37,0,.63,1) var(--d) infinite alternate; } html.face-pond-digital.ev-hour .ppy { animation: ppky 4.2s cubic-bezier(.37,0,.63,1) calc(var(--d) - 6.3s) infinite alternate; } html.face-pond-digital.ev-hour .ppt { animation: ppkt 8.4s linear var(--d) infinite; }\n' +
    '@keyframes ppkx { from { transform: translate(-70px, 0); } to { transform: translate(70px, 0); } }\n@keyframes ppky { from { transform: translate(0, -28px) scale(.72); } to { transform: translate(0, 26px) scale(1.15); } }\n@keyframes ppkt { 0%, 49.99% { transform: none; } 50%, 100% { transform: scaleX(-1); } }\n';

  function go() {
    var tune = function (C) { var F = NPFace.get('pond').chimes(C); F.ownCount = true; return F; };
    NPFace.register('pond-flip', { dial: flipPlate, css: CSS, chimes: tune });
    NPFace.register('pond-digital', { dial: icePlate, face: iceFace, digit: digit, tick: tick, css: CSS, chimes: tune });
  }
  if (NPFace.get('pond')) return go();
  // The waltz lives with the dial.
  var s = document.createElement('script'); s.src = '/faces/funnies.js?v=' + encodeURIComponent(window.NP_BUILD || ''); s.onload = go; document.head.appendChild(s);
})();
