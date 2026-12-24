// Clock face: Forest. A slice of a log with its bark and growth rings. A woodland garland marks the hours, and an owl
// sleeps in a hollow at 6. On the hour dusk falls over the wood, fireflies come out and the owl wakes and hoots.
// Built-in face; see public/faces/engine.js for the contract. Plants come from the kit in public/scenes/woodland.js.
(function () {
  var W = window.NPForest, K = NPFace.kit, pol = K.pol, f = W.f, LOG = '/themes/art/forest-log.webp?v=' + encodeURIComponent(window.NP_BUILD || '');
  // What grows at each hour (6 is the owl), and how big.
  var MARK = ['toad', 'nuts', 'ane7', 'cone', 'bers', 'ane7', '', 'ane7', 'bers', 'cone', 'ane7', 'nuts'];
  var SIZE = { toad: 1.12, nuts: .92, ane7: .74, cone: .98, bers: .9 };

  // ---- the owl: drawn 100 units wide around 0,0, looking out of the hollow ----
  function plume(x, y, w, h, fill, bar) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><path d="M' + f(-w) + ' ' + f(-h * .3) + 'Q' + f(-w) + ' ' + f(h * .55) + ' 0 ' + f(h) + 'Q' + f(w) + ' ' + f(h * .55) + ' ' + f(w) + ' ' + f(-h * .3) + 'Z" fill="' + fill + '" stroke="#3f2712" stroke-opacity=".45" stroke-width=".7"/><path d="M0 ' + f(-h * .2) + 'V' + f(h * .82) + '" stroke="' + bar + '" stroke-width="1.7" stroke-linecap="round"/><path d="M' + f(-w * .6) + ' ' + f(h * .3) + 'Q0 ' + f(h * .55) + ' ' + f(w * .6) + ' ' + f(h * .3) + '" stroke="' + bar + '" stroke-width="1.1" fill="none" opacity=".7"/></g>';
  }
  function owl() {
    var s = '', r, i, R = W.rng(88), eye, disc = '', crown = '', h;
    for (r = 5; r >= -2; r--) for (i = -5; i <= 5; i++) { var x = (i + (r % 2) * .5) * 9.4, y = 12 + r * 8.2; if (Math.abs(x) < 47 - r * 1) s += plume(x, y, 5.6, 11, Math.abs(x) > 31 ? ['#7a5230', '#6b4526'][(i + r) & 1] : ['#e3c79a', '#d6b583'][(i + r + 10) & 1], Math.abs(x) > 31 ? '#c79c66' : '#6a4423'); }
    s = '<g class="fob"><path d="M-46 70Q-52 20 -34 -2Q0 -14 34 -2Q52 20 46 70Z" fill="#5e3c20"/>' + s + '</g>';
    for (r = 0; r < 5; r++) for (i = -6; i <= 6; i++) { var cx = (i + (r % 2) * .5) * 6.6, cy = -50 + r * 6 + cx * cx * .0085; if (Math.abs(cx) < 26 + r * 4.4) crown += plume(cx, cy, 3.9, 7.4, ['#8a5f38', '#7a5230', '#966a40'][(i + r + 12) % 3], '#4c2f16'); }
    for (i = 0; i < 44; i++) { var a = i * 360 / 44 * Math.PI / 180, z = 14.2 + R() * 1.2, e = 21 + R() * 2; disc += 'M' + f(z * Math.cos(a)) + ' ' + f(z * Math.sin(a)) + 'L' + f(e * Math.cos(a + .09)) + ' ' + f(e * Math.sin(a + .09)); }
    eye = function (k) {
      return '<g transform="translate(' + k * 17.5 + ' -17)"><circle r="23" fill="#4f3218"/><circle r="21.6" fill="url(#foDisc)"/><path d="' + disc + '" stroke="#8d673f" stroke-width=".75" opacity=".75"/>' +
        '<circle r="13" fill="#24140a"/><g clip-path="url(#foEye)"><circle r="12" fill="url(#foIris)"/><circle class="fop" r="6.6" fill="#0d0805"/><circle cx="-3.6" cy="-4" r="2.5" fill="#fff"/><circle cx="3.4" cy="3.6" r="1.1" fill="#fff" opacity=".6"/>' +
        '<g class="fol fol' + (k < 0 ? 'l' : 'r') + '"><rect x="-14" y="-15" width="28" height="29" fill="url(#foLid)"/><path d="M-13 9Q0 17.5 13 9" stroke="#2c190b" stroke-width="2.4" fill="none"/></g></g>' +
        '<circle r="12.4" fill="none" stroke="#24140a" stroke-width="1.8"/><path class="foz foz' + (k < 0 ? 'l' : 'r') + '" d="M-9.5 3.5Q0 10.5 9.5 3.5M-6.5 6.2L-8.2 9M0 8L0 11.2M6.5 6.2L8.2 9" stroke="#2c190b" stroke-width="1.7" stroke-linecap="round" fill="none"/></g>';
    };
    h = '<path d="M-41 -24Q-46 -52 -36 -61Q-29 -49 -14 -51Q0 -54 14 -51Q29 -49 36 -61Q46 -52 41 -24Q46 6 22 14Q0 21 -22 14Q-46 6 -41 -24Z" fill="#7a5230" stroke="#3f2712" stroke-width="1.2"/>' + crown +
      '<path d="M-40 -28Q-44 -50 -36.5 -59Q-30 -48 -17 -45Q-30 -42 -40 -28Z" fill="#5e3c20"/><path d="M40 -28Q44 -50 36.5 -59Q30 -48 17 -45Q30 -42 40 -28Z" fill="#5e3c20"/>' + eye(-1) + eye(1) +
      '<path d="M-37 -31Q-20 -44 -4 -27L0 -14L4 -27Q20 -44 37 -31Q18 -37 6 -17L0 1L-6 -17Q-18 -37 -37 -31Z" fill="#f1deb8" stroke="#a37f50" stroke-width=".7"/>' +
      '<path class="fobk" d="M-5 -12Q0 -18 5 -12Q4.6 -2 0 4.5Q-4.6 -2 -5 -12Z" fill="url(#foBeak)" stroke="#2c1c0c" stroke-width=".9"/>';
    return s + '<g class="foh">' + h + '</g>';
  }
  function hollow() {
    var c = pol(36.7, 180), s = '', i;
    // the knot's own rings, then the dark hole, the owl, and the lip in front of it
    for (i = 3; i >= 1; i--) s += '<circle r="' + f(7.9 + i * .3) + '" fill="none" stroke="#8a5628" stroke-opacity="' + f(.6 - i * .14) + '" stroke-width=".2"/>';
    return '<g transform="translate(' + f(c[0]) + ' ' + f(c[1]) + ')" data-h="6">' + s + '<circle r="8" fill="url(#foLip)"/><circle r="7.2" fill="url(#foHole)"/>' +
      '<g clip-path="url(#foClip)"><g id="fowl" class="fow"><g transform="translate(0 1.9)scale(.128)">' + owl() + '</g></g><circle r="7.2" fill="url(#foIn)"/></g>' +
      '<circle r="7.2" fill="none" stroke="#1b0f07" stroke-width=".3"/><path d="M-6.7 -3.9A7.75 7.75 0 0 1 3.9 -6.7" fill="none" stroke="#d9a768" stroke-opacity=".55" stroke-width=".22" stroke-linecap="round"/>' +
      W.use('fo', 'fb', -5.4, 5.7, 196, .4) + W.use('fo', 'fa', 5.4, 5.7, -16, .4) + W.use('fo', 'pin', -5, 6, 168, .36) + W.use('fo', 'pin', 5, 6, 12, .36) + '</g>';
  }

  // ---- fixed parts, under the hands and the text ----
  function dial() {
    var pts = [], a, p, ti = '', i, q;
    for (a = 0; a < 720; a++) { p = pol(38.6 + .9 * Math.sin(a / 2 * Math.PI / 180 * 6 + .9), a / 2); pts.push({ x: p[0], y: p[1], a: a / 2, h: a / 2 }); }
    for (i = 0; i < 60; i++) { p = pol(i % 5 ? 45.1 : 44.5, i * 6); q = pol(46.5, i * 6); ti += '<path d="M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(q[0]) + ' ' + f(q[1]) + '" stroke="#4a2a12" stroke-width="' + (i % 5 ? .26 : .75) + '" stroke-opacity="' + (i % 5 ? .8 : 1) + '" stroke-linecap="round"/>'; }
    // The slab picture reaches past the 0-100 box to the edge of the clock (113.6 wide).
    return '<img alt="" src="' + LOG + '" style="position:absolute;left:-6.8%;top:-6.8%;width:113.6%;height:113.6%"><svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true"><defs>' + W.defs('fd') +
      '<radialGradient id="fdDusk"><stop offset="0" stop-color="#5877a6"/><stop offset=".6" stop-color="#39557f"/><stop offset="1" stop-color="#22375a"/></radialGradient></defs>' + ti +
      '<g class="fogs">' + W.garland(pts, { id: 'fd', seed: 515, step: 13, leaf: 6.1, w: .34, twist: .16, skip: function (p) { return Math.abs(p.h - 180) < 14; } }) + '</g><circle class="fodusk" cx="50" cy="50" r="47.7" fill="url(#fdDusk)"/></svg>';
  }

  // Hands: two barred owl feathers.
  function feather(id, top, w, base) {
    var L = base - top, s = '', i, y, k, v = 'M50 ' + top + 'C' + f(50 + w * 1.05) + ' ' + f(top + L * .16) + ' ' + f(50 + w * 1.15) + ' ' + f(top + L * .62) + ' ' + f(50 + w * .35) + ' ' + f(base) + 'L50 ' + f(base + 1) + 'L' + f(50 - w * .35) + ' ' + f(base) + 'C' + f(50 - w * 1.1) + ' ' + f(top + L * .62) + ' ' + f(50 - w) + ' ' + f(top + L * .16) + ' 50 ' + top + 'Z', bars = '', barbs = '';
    for (y = top + L * .13; y < base - 1; y += w * 1.12) bars += 'M50 ' + f(y + w * .55) + 'L' + f(50 - w * 1.3) + ' ' + f(y - w * .1) + 'M50 ' + f(y + w * .55) + 'L' + f(50 + w * 1.3) + ' ' + f(y - w * .1);
    for (y = top + 1; y < base; y += .55) barbs += 'M50 ' + f(y + w * .6) + 'L' + f(50 - w * 1.2) + ' ' + f(y) + 'M50 ' + f(y + w * .6) + 'L' + f(50 + w * 1.2) + ' ' + f(y);
    return '<g id="' + id + '" class="hand"><path d="M50 ' + top + 'L50 58" stroke="#f0dcb4" stroke-width="1.25" stroke-linecap="round"/><clipPath id="' + id + 'c"><path d="' + v + '"/></clipPath><path d="' + v + '" fill="url(#foFea)" stroke="#fbe9c4" stroke-width=".55" stroke-linejoin="round"/><g clip-path="url(#' + id + 'c)"><path d="' + bars + '" stroke="#c99a5e" stroke-width="' + f(w * .3) + '" opacity=".8"/><path d="' + barbs + '" stroke="#120a05" stroke-width=".1" opacity=".55"/></g><path d="M50 ' + f(top + .6) + 'L50 57.5" stroke="#1d1008" stroke-width=".75" stroke-linecap="round"/><path d="M49.85 ' + f(top + 3) + 'L49.85 57" stroke="#d9b583" stroke-width=".18"/></g>';
  }
  function fireflies() {   // hidden until the hour
    var R = W.rng(2718), s = '', i, p;
    for (i = 0; i < 22; i++) { p = pol(6 + R() * 36, i * 137.5); s += '<g transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ')"><g class="foff" style="--x:' + f((R() - .5) * 16) + 'px;--y:' + f(-4 - R() * 10) + 'px;animation-duration:' + f(2.6 + R() * 2.2) + 's;animation-delay:' + f(R() * 2.5) + 's"><circle r="2.3" fill="url(#foGlow)"/><circle r=".34" fill="#fdffd8"/></g></g>'; }
    return '<g class="foffs">' + s + '</g>';
  }
  function analog() {
    var s = '<defs>' + W.defs('fo') + W.lin('foFea', ['#5a3a20', '#3a2413', '#2a190c', '#4a2f19']) + W.lin('foLid', ['#a87b4b', '#d0a673'], 1) + W.lin('foBeak', ['#d8b563', '#8d6420', '#4d3410'], 1) + W.rad('foDisc', ['#f7e8c9', '#ecd3a6', '#c69a64'], 0, 0, 22) + W.rad('foIris', ['#ffdf6b', '#f5a81e', '#b45f0a'], 0, 0, 12) +
      '<radialGradient id="foLip"><stop offset=".84" stop-color="#3a1f0e"/><stop offset=".93" stop-color="#8a5628"/><stop offset="1" stop-color="#b98146"/></radialGradient><radialGradient id="foHole"><stop offset="0" stop-color="#22130a"/><stop offset="1" stop-color="#080402"/></radialGradient>' +
      '<radialGradient id="foIn"><stop offset=".62" stop-color="#0a0502" stop-opacity="0"/><stop offset="1" stop-color="#0a0502" stop-opacity=".88"/></radialGradient><radialGradient id="foGlow"><stop offset="0" stop-color="#f4ff9a" stop-opacity=".95"/><stop offset=".35" stop-color="#d8ee58" stop-opacity=".4"/><stop offset="1" stop-color="#c6e040" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="foClip"><circle r="7.2"/></clipPath><clipPath id="foEye"><circle r="12.4"/></clipPath></defs>', i, p, m;
    s += '<g class="fos">';
    for (i = 0; i < 12; i++) { m = MARK[i]; if (!m) continue; p = pol(38.4, i * 30);
      s += '<g transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ')rotate(' + (m === 'cone' || m === 'ane7' ? i * 30 : 0) + ')scale(' + SIZE[m] + ')"><g class="fom fom-' + m + '" data-h="' + i + '"><circle class="foh2" r="8.5" fill="url(#foGlow)"/><g class="fot">' + W.use('fo', m, 0, 0, 0, 1) + '</g></g></g>'; }
    s += '</g>' + hollow() + fireflies();
    return s + '<g class="hlow">' + feather('hhour', 22.5, 3.5, 45.5) + feather('hmin', 7.5, 2.7, 45) + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M50 60.5L50 7.5" stroke="#b3281a" stroke-width=".5" stroke-linecap="round"/><g transform="translate(50 61.4)scale(1.75)"><circle r="1" fill="url(#fober)" stroke="#6d150d" stroke-width=".1"/><ellipse cx="-.34" cy="-.42" rx=".26" ry=".17" fill="#fff" opacity=".75"/></g></g></g>' +
      '<g transform="translate(50 50)scale(.66)">' + W.use('fo', 'cone', 0, 0, 0, 1) + '</g>';
  }

  var H = 'html.face-forest ', E = 'html.face-forest.ev-hour ';
  var CSS =
    H + '#dial { inset: 6%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; border-radius: 0; overflow: visible; }\n' +
    H + '#dial .fogs { filter: drop-shadow(.25px .5px .35px rgba(60,30,8,.55)); }\n' + H + '#analog .fos { filter: drop-shadow(.3px .6px .5px rgba(50,24,6,.55)); }\n' +
    'html.lite.face-forest #dial .fogs, html.lite.face-forest #analog .fos { filter: none; }\n' +
    H + '#aweather, ' + H + '#digital { color: #3a1f0c; text-shadow: 0 0 .5em rgba(255,236,196,.75); transition: color 1.2s, text-shadow 1.2s; }\n' +
    E + '#aweather, ' + E + '#digital { color: #f6e7c3; text-shadow: 0 0 .5em rgba(0,0,0,.6); }\n' +
    H + '.fom, ' + H + '.fot, ' + H + '.fow, ' + H + '.foff, ' + H + '.foh, ' + H + '.fol, ' + H + '.foh2 { transform-origin: 0 0; }\n' +
    H + '.foh2 { opacity: 0; }\n' + H + '.foff { opacity: 0; }\n' + H + '.fodusk { opacity: 0; mix-blend-mode: multiply; }\n' +
    // Asleep: lids down, slow breathing. Awake during the hour; one eye opens on the half.
    H + '.fol { transition: transform .35s ease-out; }\n' + H + '.foz { transition: opacity .15s; }\n' + H + '.fow.br { animation: fobreathe 2.4s ease-in-out; }\n' +
    E + '.fol, html.face-forest.ev-half .foll { transform: translateY(-31px); }\n' + E + '.foz { opacity: 0; }\nhtml.face-forest.ev-half .fozl { opacity: 0; }\n' +
    E + '.foh { animation: folook 6s ease-in-out .8s infinite; }\n' +
    'html.face-forest.clock-ev .fow.evp { animation: fohoot .75s ease-out; }\n' +
    E + '.fodusk { animation: fodusk var(--ev-dur, 12s) ease-in-out both; }\n' +
    E + '.foff { animation: fofly 4s ease-in-out infinite; }\n' +
    'html.face-forest.clock-ev .fom.evp .fot { animation: fonod 1.3s cubic-bezier(.2,.8,.3,1); }\n' +
    'html.face-forest.clock-ev .fom.evp .foh2 { animation: foglow 1.9s ease-out; }\n' +
    '@keyframes fobreathe { 50% { transform: translateY(.22px) scale(1.012,.99); } }\n' +
    '@keyframes folook { 0%, 100% { transform: none; } 18%, 34% { transform: rotate(-13deg) translateX(-3px); } 52%, 70% { transform: rotate(13deg) translateX(3px); } }\n' +
    '@keyframes fohoot { 25% { transform: scale(1.13,1.07) translateY(-.35px); } 60% { transform: scale(.98); } }\n' +
    '@keyframes fodusk { 0%, 100% { opacity: 0; } 10%, 90% { opacity: 1; } }\n' +
    '@keyframes fofly { 0%, 100% { transform: translate(0,0); opacity: 0; } 30% { opacity: 1; } 50% { opacity: .35; } 72% { opacity: 1; } 99% { transform: translate(var(--x),var(--y)); opacity: 0; } }\n' +
    '@keyframes fonod { 25% { transform: scale(1.34) rotate(-9deg); } 55% { transform: scale(1.08) rotate(6deg); } }\n' +
    '@keyframes foglow { 15% { opacity: 1; } 100% { opacity: 0; } }\n' +
    'html.lite.face-forest .foff, html.lite.face-forest .fow { animation: none !important; }\n';

  // An original lullaby in A minor on wooden bars. The owl hoots before it and after it, and hoots the hour count.
  function chimes(C) {
    function hoo(s, t, len, vol, f0) { s.note(t, 'hoot', f0 || 392, len, vol, '#fowl'); }
    function call(s, t) { hoo(s, t, .34, .2); hoo(s, t + .72, .15, .13); hoo(s, t + .94, .15, .15); hoo(s, t + 1.18, .75, .22); }
    var B = .36, TUNE = [['A4', 0, 2], ['C5', 2, 1], ['E5', 3, 2], ['D5', 5, 1], ['C5', 6, 1], ['D5', 7, 1], ['E5', 8, 1], ['A4', 9, 3], ['G4', 12, 2], ['B4', 14, 1], ['D5', 15, 2], ['C5', 17, 1], ['B4', 18, 1], ['C5', 19, 1], ['E4', 20, 1], ['A4', 21, 3]];
    var LOW = [['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['F2', 'C3', 'A3'], ['A2', 'E3', 'C4'], ['E2', 'B2', 'G3'], ['G2', 'D3', 'B3'], ['E2', 'B2', 'G#3'], ['A2', 'E3', 'C4']], WALK = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11];
    return {
      hour: function () {
        var s = new C.Seq(), t0 = 2.7;
        call(s, .35);
        LOW.forEach(function (c, i) { s.note(t0 + i * 3 * B, 'soft', c[0], 1.5, .17); s.note(t0 + (i * 3 + 1) * B, 'marimba', c[1], .7, .07); s.note(t0 + (i * 3 + 2) * B, 'marimba', c[2], .7, .07); });
        TUNE.forEach(function (n, i) { s.note(t0 + n[1] * B, 'marimba', n[0], .75 + n[2] * .25, .2, WALK[i % 11]); s.note(t0 + n[1] * B, 'vib', n[0], .5 + n[2] * .3, .05); });
        s.note(t0 + 24 * B, 'vib', 'A4', 2.2, .13, 'all'); s.note(t0 + 24 * B + .05, 'vib', 'E5', 2.2, .1); s.note(t0 + 24 * B, 'soft', 'A2', 2.2, .15);
        call(s, t0 + 24 * B + 1);
        return s.done(14.6);
      },
      half: function () { var s = new C.Seq(); [['E5', 3], ['D5', 4], ['C5', 5], ['A4', 7]].forEach(function (n, i) { s.note(i * B, 'marimba', n[0], 1, .2, n[1]); }); s.note(4 * B, 'vib', 'A4', 1.6, .13, 'all'); hoo(s, 4 * B + .5, .6, .16); return s.done(4); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'marimba', 'E5', .8, .2, 'pos'); s.note(B, 'marimba', 'A5', 1.2, .18, 'pos'); return s.done(1.8); },
      strike: { gap: 1.25, fn: function (s, t) { hoo(s, t, .5, .22); s.note(t, 'marimba', 'A3', .9, .13, 'hour'); } }
    };
  }
  // The sleeping owl breathes now and then rather than all the time, so the page can rest in between.
  function tick(d, K) { var o = document.getElementById('fowl'); if (o) o.classList.toggle('br', !K.lite && d.getSeconds() % 8 < 3); }
  NPFace.register('forest', { analog: analog, dial: dial, tick: tick, css: CSS, chimes: chimes });
})();
