// Clock faces: Tabletop Quest. A red dragon coiled round old iron, twelve rubies for the hours, and the party's map behind.
//   'tabletop'          sword and dagger hands, an arrow for the seconds, a twelve-sided die that has rolled the hour
//   'tabletop-flip'     parchment cards on black oak, with the room the party is exploring
//   'tabletop-digital'  figures burning in carved stone, and a vial that fills as the hour goes by
// Hour: rubies count up, the die is thrown and lands on the hour, the dragon breathes fire round the rim, and its shadow crosses
// the table. Half: a twenty-sided die is rolled; a 20 pays out in gold, a 1 makes the dragon snort. Quarter: an arrow hits the rim.
// Built-in faces; see public/faces/engine.js for the contract. Dice, lettering and pictures: public/scenes/tabletopkit.js.
(function () {
  'use strict';
  window.NPTable.fonts();
  var ART = window.NPTable.art, TAU = Math.PI * 2, THROW = 3.3, LAND = 5.1, FIRE = 9.6, HROLL = 1.9;
  function f(n) { return Math.round(n * 100) / 100; } function N(n) { return 'calc(var(--art) * ' + n + ')'; }
  function pol(r, d) { d *= Math.PI / 180; return [50 + r * Math.sin(d), 50 - r * Math.cos(d)]; }
  var FONT = '"NP Metamorphous", "Palatino Linotype", Georgia, serif', TEXT = '"NP Fell", "Palatino Linotype", Georgia, serif';
  var DEFS = '<defs><radialGradient id="dqG"><stop offset="0" stop-color="#ffd7a0"/><stop offset=".16" stop-color="#ff6a3a" stop-opacity=".85"/><stop offset=".45" stop-color="#ff2a18" stop-opacity=".28"/><stop offset="1" stop-color="#ff2010" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="dqB"><stop offset="0" stop-color="#5d646c"/><stop offset=".28" stop-color="#c9d1d8"/><stop offset=".49" stop-color="#f7fafc"/><stop offset=".51" stop-color="#8b949c"/><stop offset=".8" stop-color="#b9c1c8"/><stop offset="1" stop-color="#4a5057"/></linearGradient>' +
    '<linearGradient id="dqO"><stop offset="0" stop-color="#5a3508"/><stop offset=".35" stop-color="#ffe39a"/><stop offset=".6" stop-color="#c98a2c"/><stop offset="1" stop-color="#4c2b06"/></linearGradient><linearGradient id="dqL"><stop offset="0" stop-color="#1a0a06"/><stop offset=".4" stop-color="#7a2a1c"/><stop offset="1" stop-color="#1c0b07"/></linearGradient></defs>';
  // A cut ruby in a gold claw, dark until its hour.
  function gem(h, x, y, r) {
    var i, a, p = [], q = [], s = ''; for (i = 0; i < 8; i++) { a = (i + .5) / 8 * TAU; p.push([Math.cos(a) * r, Math.sin(a) * r]); q.push([Math.cos(a) * r * .56, Math.sin(a) * r * .56]); }
    for (i = 0; i < 8; i++) { var j = (i + 1) % 8, l = .5 - .5 * Math.sin((i + 1) / 8 * TAU + .7); s += '<path d="M' + [p[i], p[j], q[j], q[i]].map(function (z) { return f(z[0]) + ' ' + f(z[1]); }).join('L') + 'Z" fill="rgb(' + Math.round(60 + 130 * l) + ',' + Math.round(6 + 22 * l) + ',' + Math.round(14 + 26 * l) + ')"/>'; }
    s += '<path d="M' + q.map(function (z) { return f(z[0]) + ' ' + f(z[1]); }).join('L') + 'Z" fill="#7d0f1e"/>';
    return '<g class="dqgem" data-h="' + h + '" transform="translate(' + f(x) + ' ' + f(y) + ')"><circle r="' + f(r * 1.32) + '" fill="#6b4312"/><circle r="' + f(r * 1.24) + '" fill="none" stroke="#e9bb62" stroke-width="' + f(r * .2) + '"/>' + s + '<g class="dqon"><circle r="' + f(r * 4.4) + '" fill="url(#dqG)"/><circle r="' + f(r * .62) + '" fill="#ffe2b0"/></g></g>';
  }

  // ---- hands ----
  function dial() {
    var s = '', i, a, b, p, R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (i = 0; i < 60; i++) if (i % 5) { a = pol(30.6, i * 6); b = pol(32, i * 6); s += '<path d="M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + '" stroke="#d9a94f" stroke-opacity=".7" stroke-width=".32"/>'; }
    for (i = 1; i <= 12; i++) { p = pol(25, i * 30); s += '<text x="' + f(p[0]) + '" y="' + f(p[1] + 1.8) + '" text-anchor="middle" font-size="' + (i % 3 ? 4.4 : 5.6) + '" fill="#f0c874">' + i + '</text>'; }
    for (i = 0; i < 12; i++) { p = pol(31.2, i * 30); s += gem(i, p[0], p[1], i % 3 ? 1.35 : 1.75); }
    var star = '', q = []; for (i = 0; i < 24; i++) { p = pol(i % 2 ? 8 : i % 6 ? 13 : 19, i * 15); q.push(f(p[0]) + ' ' + f(p[1])); } star = '<path d="M' + q.join('L') + 'Z" fill="#c98a2c" fill-opacity=".07" stroke="#d9a94f" stroke-opacity=".28" stroke-width=".28"/><g fill="none" stroke="#d9a94f" stroke-opacity=".3" stroke-width=".25"><circle cx="50" cy="50" r="20.8"/><circle cx="50" cy="50" r="29.2"/></g>';
    return '<div class="dqd"><i class="dqface"></i><svg viewBox="0 0 100 100">' + DEFS + star + s + '</svg><canvas class="dqdie" width="300" height="300"></canvas><img alt="" src="' + ART('ring') + '"><i class="dqeye"></i></div>';
  }
  function analog() {
    function grip(w, y0, y1, g) { var s = '<path d="M' + (50 - g) + ' ' + y0 + 'Q50 ' + (y0 - 1.1) + ' ' + (50 + g) + ' ' + y0 + 'L' + (50 + g) + ' ' + (y0 + 1.1) + 'Q50 ' + (y0 + 2) + ' ' + (50 - g) + ' ' + (y0 + 1.1) + 'Z" fill="url(#dqO)" stroke="#2a1604" stroke-width=".25"/><circle cx="' + (50 - g) + '" cy="' + (y0 + .55) + '" r="1" fill="url(#dqO)" stroke="#2a1604" stroke-width=".2"/><circle cx="' + (50 + g) + '" cy="' + (y0 + .55) + '" r="1" fill="url(#dqO)" stroke="#2a1604" stroke-width=".2"/><rect x="' + (50 - w) + '" y="' + (y0 + 1.6) + '" width="' + 2 * w + '" height="' + (y1 - y0 - 1.6) + '" rx=".5" fill="url(#dqL)" stroke="#120503" stroke-width=".2"/>'; for (var y = y0 + 2.6; y < y1 - .4; y += 1.1) s += '<path d="M' + (50 - w) + ' ' + f(y) + 'l' + 2 * w + ' .7" stroke="#e0a94a" stroke-width=".3"/>'; return s + '<circle cx="50" cy="' + (y1 + .9) + '" r="1.5" fill="url(#dqO)" stroke="#2a1604" stroke-width=".25"/><circle cx="50" cy="' + (y1 + .9) + '" r=".7" fill="#c4142a"/>'; }
    var hr = '<path class="dqbl" d="M50 30.4L52.6 35.6L52 53H48L47.4 35.6Z" fill="url(#dqB)" stroke="#23272b" stroke-width=".3"/><path d="M50 36V50" stroke="#59616a" stroke-width=".7"/>' + grip(1.15, 53, 60.5, 5),
      mn = '<path class="dqbl" d="M50 20.4L51.5 24.2V54H48.5V24.2Z" fill="url(#dqB)" stroke="#23272b" stroke-width=".28"/><path d="M50 27V48" stroke="#59616a" stroke-width=".5"/>' + grip(.95, 54, 63.5, 5.6),
      sc = '<path d="M50 66V20" stroke="#d9c49a" stroke-width=".5"/><path d="M50 18.2L51.15 22.4L50 21.6L48.85 22.4Z" fill="#e8edf0" stroke="#2b2f33" stroke-width=".15"/><path d="M50 60L51.7 62V67.5L50 65.6L48.3 67.5V62Z" fill="#b8261c" stroke="#3a0905" stroke-width=".15"/>';
    return DEFS + '<g class="hlow"><g id="hhour" class="hand">' + hr + '</g><g id="hmin" class="hand">' + mn + '</g></g><g class="hhigh"><g id="hsec" class="hand">' + sc + '</g></g><circle cx="50" cy="50" r="2" fill="url(#dqO)" stroke="#2a1604" stroke-width=".3"/>';
  }

  // ---- the wide clocks ----
  function plate(kind) { return function () {
    var s = '', i, P = [[94, 13.9], [124, 13.9], [154, 13.9], [174, 54], [154, 94.3], [124, 94.3], [94, 94.3], [64, 94.3], [34, 94.3], [14, 54], [34, 13.9], [64, 13.9]]; P[10] = [30, 21.4]; P[11] = [71, 13.9]; P[2] = [158, 21.4]; P[4] = [158, 86.6]; P[8] = [30, 86.6]; P[1] = [126, 21.4]; P[0] = [94, 21.4]; P[11] = [62, 21.4]; P[5] = [126, 86.6]; P[6] = [94, 86.6]; P[7] = [62, 86.6]; P[3] = [166, 54]; P[9] = [22, 54];
    for (i = 0; i < 12; i++) s += gem(i, P[i][0], P[i][1], 1.6);
    return '<div class="dqp dq-' + kind + '"><i class="dqface"></i><svg viewBox="0 0 188 108">' + DEFS + s + '</svg><img alt="" src="' + ART('plate') + '"><i class="dqeye"></i></div>'; }; }
  function digit(n) { return '<text class="dqn dqn0" y="33">' + n + '</text><text class="dqn dqn1" y="33">' + n + '</text>'; }
  function face() {
    function dot(y) { return '<path d="M87.5 ' + (y - 3) + 'l3 3l-3 3l-3-3Z" fill="#ffb04a" stroke="#2a1206" stroke-width=".6"/>'; }
    return '<svg class="dqdg" viewBox="0 0 188 108" aria-hidden="true"><defs><linearGradient id="dqM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ffa437"/><stop offset="1" stop-color="#e0401a"/></linearGradient><linearGradient id="dqV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a7a"/><stop offset=".35" stop-color="#d81f2c"/><stop offset="1" stop-color="#5c0511"/></linearGradient></defs><g class="dqw">' + [40, 67, 107, 134].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 23)"></g>'; }).join('') + '<g class="dqcol">' + dot(38) + dot(50) + '</g><text x="149" y="53" data-ap="1" class="dqap"></text></g>' +
      '<rect x="44" y="65" width="94" height="6" rx="3" fill="#0b0605" stroke="#c98a2c" stroke-width=".7"/><rect class="dqvial" x="45" y="66" width="92" height="4" rx="2" fill="url(#dqV)"/><path d="M47 66.9H135" stroke="#fff" stroke-opacity=".38" stroke-width=".5"/><rect x="138" y="65.4" width="4.4" height="5.2" rx="1" fill="#8a5a30" stroke="#2a1604" stroke-width=".4"/>' +
      '<text x="94" y="79" text-anchor="middle" class="dqdt"><tspan data-date="1"></tspan></text></svg>';
  }

  // ---- the die that shows the hour ----
  var die = { h: null, from: 0, big: 0 };
  function drawDie(t) { var c0 = document.querySelector('#clockface .dqdie'); if (!c0) return; var c = c0.getContext('2d'), u = t == null ? 1 : t, h = die.h || 12, z = 1 + 1.1 * Math.sin(Math.PI * Math.min(1, u)); c.clearRect(0, 0, 300, 300); var g = c.createRadialGradient(154, 164, 20, 154, 164, 74 * z); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 300, 300); NPDice.draw(c, 12, 150, 150 - (z - 1) * 18, 62 * z, NPDice.tumble(NPDice.rest(12, h, .0), [.8, .5, .25], 3, u), 'ruby'); }
  // ---- effects: one canvas over the clock, awake only while something is happening ----
  var FX = null, SPR = {};
  function spr(col) { if (SPR[col]) return SPR[col]; var c0 = document.createElement('canvas'); c0.width = c0.height = 64; var c = c0.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(' + col + ',1)'); g.addColorStop(.4, 'rgba(' + col + ',.42)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (SPR[col] = c0); }
  function rim(u, wide) { // where the flame runs: from the dragon's mouth clockwise, u 0..1, in dial units
    if (!wide) { var a = -18 + 300 * u, p = pol(42.5, a); return [p[0], p[1], a + 90]; }
    var L = [[62, 11], [170, 11], [177, 20], [177, 90], [168, 96], [30, 96]], T = 0, i, d; for (i = 1; i < L.length; i++) T += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); u *= T; for (i = 1; i < L.length; i++) { d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (u <= d || i === L.length - 1) { var k = u / d; return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k, Math.atan2(L[i][0] - L[i - 1][0], -(L[i][1] - L[i - 1][1])) * 57.3]; } u -= d; }
  }
  function run(tier) {
    var host = document.getElementById('clockface'), c0; if (!host) return; window.NPTabletopFace.stop(); if (document.documentElement.classList.contains('light')) return;
    var wide = !!host.querySelector('.dqp'); c0 = document.createElement('canvas'); c0.className = 'dqfx' + (wide ? ' dqwide' : ''); host.appendChild(c0);
    var W = wide ? 188 : 100, H = wide ? 108 : 100, w = c0.clientWidth, px = Math.min(900, w * Math.min(1.5, window.devicePixelRatio || 1)); c0.width = px; c0.height = px * H / W * 1; var c = c0.getContext('2d'), K = px / W, t0 = performance.now(), P = [], lite = document.documentElement.classList.contains('lite'), me = FX = {}, last = 0, roll = NPTabletopFace.roll, pos = NPTabletopFace.pos, end = { hour: 15, half: 7.4, quarter: 4.4 }[tier], hit = false;
    function puff(x, y, vx, vy, l, r, kind) { P.push({ x: x, y: y, vx: vx, vy: vy, a: 0, l: l, r: r, k: kind }); }
    (function step(n) {
      if (FX !== me || !c0.isConnected) return; var t = (n - t0) / 1000; if (t > end) { window.NPTabletopFace.stop(); return; } requestAnimationFrame(step); if (n - last < 30) return; var dt = Math.min(.06, (n - last) / 1000 || .03), i, p, q, a, u, m; last = n;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c0.width, c0.height); c.scale(K, K); var mouth = wide ? [61, 12.5] : [37.6, 13.4];
      if (tier === 'hour') {
        if (!wide && t > THROW - .1 && t < LAND + .2) drawDie(Math.max(0, (t - THROW) / (LAND - THROW)));
        if (wide && t > THROW && t < 7.4) { u = (t - THROW) / (LAND - THROW); c.globalAlpha = Math.min(1, (t - THROW) * 6) * Math.min(1, (7.4 - t) * 2); q = u < 1 ? Math.abs(Math.cos(u * u * 7.85)) * (1 - u) * 18 : 0; NPDice.draw(c, 12, 94 - (1 - Math.min(1, u)) * 74, 54 - q, 21, NPDice.tumble(NPDice.rest(12, die.h || 12, 0), [.25, 1, .1], 2.4, u), 'ruby'); c.globalAlpha = 1; }
        if (t > FIRE && t < FIRE + 2.9) { u = Math.min(1, (t - FIRE) / 1.7); for (i = 0; i < (lite ? 4 : 9); i++) { q = Math.pow(Math.random(), .8) * u; m = rim(q, wide); a = (m[2] - 90) * Math.PI / 180; puff(m[0] + (Math.random() - .5) * 4, m[1] + (Math.random() - .5) * 4, Math.cos(a) * 13 + (Math.random() - .5) * 5, Math.sin(a) * 13 - 4 * Math.random(), .45 + Math.random() * .5, (wide ? 5 : 4.6) * (.6 + Math.random() * .7), 0); } puff(mouth[0], mouth[1], 26, wide ? 0 : -3, .4, 3.4, 0); }
      }
      if (tier === 'half') {
        u = t / HROLL; var kx = wide ? 94 : 50, ky = wide ? 54 : 50, R = wide ? 24 : 19, x = kx + (1 - Math.min(1, u)) * (wide ? 74 : 44), b = u < 1 ? Math.abs(Math.cos(u * u * 9.4)) * (1 - u) * 16 : 0, al = Math.min(1, t * 6) * Math.min(1, Math.max(0, (6.9 - t) * 2)); c.globalAlpha = al * .6; m = c.createRadialGradient(x + 3, ky + R * .5, 2, x + 3, ky + R * .5, R * 1.25); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(0, 0, W, H); c.globalAlpha = al;
        NPDice.draw(c, 20, x, ky - b, R, NPDice.tumble(NPDice.rest(20, roll, 0), [.25, 1, .1], 2.6, u), roll === 20 ? 'gold' : 'ruby'); c.globalAlpha = 1;
        if (u >= 1 && !hit) { hit = true; if (roll === 20) for (i = 0; i < (lite ? 26 : 54); i++) puff(kx, ky, (Math.random() - .5) * 74, -26 - Math.random() * 46, 2.6, 1.5 + Math.random(), 1); }
        if (roll === 1 && t > HROLL + .4 && t < HROLL + 1.7) for (i = 0; i < 2; i++) puff(mouth[0], mouth[1], 9 + Math.random() * 7, -3 - Math.random() * 5, 1.5, 4, 2);
      }
      if (tier === 'quarter') { // an arrow from the far side
        var L = pos === 9, tx = wide ? (L ? 24.6 : 163.4) : (L ? 18.8 : 81.2), ty = wide ? 54 : 50, sg = L ? -1 : 1, fl = Math.min(1, t / .5), ax = tx - sg * (1 - fl) * W * .9, sh = t > .5 ? Math.sin((t - .5) * 46) * Math.exp(-(t - .5) * 5) * .10 : 0; c.save(); c.globalAlpha = Math.min(1, t * 9) * Math.min(1, Math.max(0, (4.1 - t) * 2)); c.translate(ax, ty); c.scale(sg, 1); c.rotate(-.07 + sh); c.lineCap = 'round'; c.strokeStyle = '#3a2310'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-32, 0); c.lineTo(-1, 0); c.stroke(); c.strokeStyle = '#d3a463'; c.lineWidth = .9; c.stroke(); c.fillStyle = '#dfe5ea'; c.beginPath(); c.moveTo(1.6, 0); c.lineTo(-4, -1.9); c.lineTo(-2.8, 0); c.lineTo(-4, 1.9); c.fill(); [-1, 1].forEach(function (k) { c.fillStyle = k < 0 ? '#d23a28' : '#8c1a10'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-25, k * 2.6); c.lineTo(-33, k * 2.6); c.lineTo(-31, 0); c.fill(); }); c.restore();
        if (t > .5 && !hit) { hit = true; for (i = 0; i < 16; i++) puff(tx, ty, -sg * Math.random() * 26, (Math.random() - .5) * 34, .7, 1.1, 3); } }
      c.globalCompositeOperation = 'source-over';
      for (i = P.length - 1; i >= 0; i--) { p = P[i]; p.a += dt; if (p.a > p.l) { P.splice(i, 1); continue; } q = p.a / p.l; if (p.k === 1 || p.k === 3) p.vy += 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.k === 0) { c.globalCompositeOperation = 'lighter'; m = p.r * (.7 + q * 1.1); c.globalAlpha = (1 - q) * .8; c.drawImage(spr(q < .25 ? '255,226,140' : q < .55 ? '255,140,40' : '214,44,14'), p.x - m, p.y - m, 2 * m, 2 * m); c.globalCompositeOperation = 'source-over'; }
        else if (p.k === 1) { c.globalAlpha = Math.min(1, (1 - q) * 3); m = Math.abs(Math.cos(p.a * 11 + p.r * 9)); c.fillStyle = m > .5 ? '#ffe08a' : '#c98a2c'; c.beginPath(); c.ellipse(p.x, p.y, p.r * Math.max(.15, m), p.r, 0, 0, TAU); c.fill(); c.strokeStyle = '#7a4a10'; c.lineWidth = .25; c.stroke(); }
        else if (p.k === 2) { m = p.r * (.5 + q * 1.5); c.globalAlpha = (1 - q) * .45; c.drawImage(spr('190,180,170'), p.x - m, p.y - m, 2 * m, 2 * m); }
        else { c.globalAlpha = 1 - q; c.fillStyle = '#ffca70'; c.fillRect(p.x, p.y, .6, .6); } }
      c.globalAlpha = 1;
    })(t0);
    if (tier === 'hour' && window.NPTabletop) setTimeout(function () { if (FX === me) NPTabletop.shadow(); }, (FIRE + 1.2) * 1000);
  }

  // ---- once a second ----
  function tick(d) {
    var h = d.getHours() % 12, q = function (s) { return document.querySelector('#clockface ' + s); }, all = document.querySelectorAll('#clockface .dqgem'), i, e, room = window.NPTable.rooms[h];
    for (i = 0; i < all.length; i++) all[i].classList.toggle('on', i === h);
    if (die.h !== (h || 12) || (q('.dqdie') && !q('.dqdie')._d)) { die.h = h || 12; if (q('.dqdie')) { q('.dqdie')._d = 1; drawDie(); if (document.fonts) document.fonts.load('700 30px "NP Metamorphous"').then(function () { if (!FX) drawDie(); }); } }
    if ((e = q('.dqvial'))) e.setAttribute('width', f(Math.max(4, 92 * (d.getMinutes() * 60 + d.getSeconds()) / 3600)));
    if ((e = q('.fl'))) { var b = e.parentNode.querySelector('.dqcap'); if (!b) { b = document.createElement('div'); b.className = 'dqcap'; e.parentNode.insertBefore(b, e.nextSibling); } if (b._t !== room) { b._t = room; b.innerHTML = 'Now exploring <b>' + room + '</b>'; } }
  }

  var A = 'html[class*="face-tabletop"] ', R = 'html.face-tabletop ', F = 'html.face-tabletop-flip ', D = 'html.face-tabletop-digital ';
  var CORE = A + '#clockface { overflow: visible; } ' + A + '#glass { display: none; } ' + A + '#dial { inset: 0; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' +
    '.dqd, .dqp { position: absolute; inset: 0; } .dqd > *, .dqp > * { position: absolute; } .dqd svg, .dqp svg { inset: 0; width: 100%; height: 100%; } .dqd text { font-family: ' + FONT + '; } .dqd img { left: -4%; top: -4%; width: 108%; height: 108%; filter: drop-shadow(0 ' + N(.014) + ' ' + N(.02) + ' rgba(10,3,0,.7)); } html.lite .dqd img, html.lite .dqp img { filter: none; } .dqfx { inset: 0; width: 100%; height: 100%; pointer-events: none; position: absolute; z-index: 5; } .dqfx.dqwide { inset: auto; left: 0; top: 50%; height: auto; aspect-ratio: 188 / 108; transform: translateY(-50%); }\n' +
    '.dqon { opacity: 0; } .dqgem.on .dqon { opacity: 1; } .dqgem.evp .dqon { animation: dqp 1.6s ease-out; } @keyframes dqp { 0% { opacity: 0; } 10% { opacity: 1; } 100% { opacity: 0; } } html.ev-hour .dqgem.evp .dqon { animation: dqs 12s linear; } @keyframes dqs { 0% { opacity: 0; } 1%, 90% { opacity: 1; } 100% { opacity: 0; } }\n' +
    '.dqeye { border-radius: 50%; background: radial-gradient(circle, rgba(255,190,40,.95) 0, rgba(255,140,10,.55) 22%, rgba(255,90,0,.16) 50%, rgba(255,80,0,0) 70%); mix-blend-mode: screen; opacity: .55; } .clock-ev .dqeye { animation: dqe var(--ev-dur, 12s) ease-in-out; } @keyframes dqe { 0%, 100% { opacity: .55; transform: none; } 6%, 80% { opacity: 1; transform: scale(1.9); } }\n';
  var HAND = R + '#analog { inset: 0; width: 100%; height: 100%; } .dqd .dqface { inset: 11%; border-radius: 50%; background: radial-gradient(circle at 50% 42%, #3a2a22 0%, #241813 46%, #120a08 100%); box-shadow: inset 0 ' + N(.02) + ' ' + N(.05) + ' #000; } .dqd .dqeye { left: 21.8%; top: 10.3%; width: 9%; height: 9%; } .dqd .dqdie { left: 37.5%; top: 52.6%; width: 25%; height: 25%; }\n' +
    R + '#aweather, ' + R + '#digital { font-family: ' + TEXT + '; color: #f3d596; text-shadow: 0 0 .4em #120a08, 0 0 .4em #120a08; } ' + R + '#aweather { top: 32%; font-size: ' + N(.0195) + '; max-width: 38%; } ' + R + '#digital { display: none; } ' + R + '#aweather .wt { font-family: ' + FONT + '; letter-spacing: 0; }\n' +
    'html.ev-hour .dqbl { animation: dqh 12s ease-in-out; } @keyframes dqh { 0%, 60% { fill: url(#dqB); } 72%, 90% { fill: #ffb45e; } 100% { fill: url(#dqB); } }\n';
  var WIDE = '.dqp { top: 50%; bottom: auto; aspect-ratio: 188 / 108; transform: translateY(-50%); } .dqp img { left: -4.255%; top: -7.41%; width: 108.51%; height: 114.82%; filter: drop-shadow(0 ' + N(.014) + ' ' + N(.02) + ' rgba(10,3,0,.7)); } .dqp .dqface { inset: 13.5% 7.8%; border-radius: ' + N(.02) + '; } .dqp .dqeye { left: 25.4%; top: 3.4%; width: 4.6%; height: 8%; }\n' +
    F + '#aweather, ' + D + '#aweather { font-family: ' + TEXT + '; color: #f3d596; bottom: 22.4%; font-weight: 400; font-size: ' + N(.027) + '; max-width: 70%; }\n';
  var PAPER = 'radial-gradient(ellipse at 30% 20%, #f7e7bf, #e3c88f 70%, #cfae70)';
  var FLIP = '.dq-flip .dqface { background: repeating-linear-gradient(91deg, #0000 0 ' + N(.009) + ', #0000003d ' + N(.009) + ' ' + N(.0105) + ', #a86a340f ' + N(.0105) + ' ' + N(.021) + '), linear-gradient(#0000 49.4%, #000c 49.6% 50.2%, #0000 50.4%), linear-gradient(#3b2414, #24150b); box-shadow: inset 0 0 ' + N(.05) + ' #000; }\n' +
    F + '#timeface { flex-direction: column; gap: ' + N(.018) + '; bottom: 0; } html.face-tabletop-flip.has-wx #timeface { bottom: 6%; } ' + F + '.fl { transform: none; gap: ' + N(.012) + '; } ' + F + '.fc { width: ' + N(.142) + '; height: ' + N(.19) + '; font: 400 ' + N(.158) + '/1 ' + FONT + '; color: #3a130b; filter: drop-shadow(0 ' + N(.007) + ' ' + N(.008) + ' rgba(0,0,0,.75)); } ' + F + '.fc .h span { line-height: ' + N(.186) + '; }\n' +
    F + '.fc .h { background: ' + PAPER + '; background-size: 100% 200%; } ' + F + '.fc .u, ' + F + '.fc .fu { border-radius: ' + N(.008) + ' ' + N(.008) + ' 0 0; box-shadow: inset 0 0 0 ' + N(.0015) + ' #7a4a1ecc, inset 0 0 0 ' + N(.005) + ' #f7e7bf, inset 0 0 0 ' + N(.0062) + ' #a8322499; } ' + F + '.fc .l, ' + F + '.fc .fb { background-position: 0 100%; border-radius: 0 0 ' + N(.008) + ' ' + N(.008) + '; box-shadow: inset 0 0 0 ' + N(.0015) + ' #7a4a1ecc, inset 0 0 0 ' + N(.005) + ' #ddc084, inset 0 0 0 ' + N(.0062) + ' #a8322499; }\n' +
    F + '.fc::after { background: #4a2a10; height: ' + N(.0028) + '; } ' + F + '.fc.fapc { width: ' + N(.078) + '; height: ' + N(.07) + '; font-size: ' + N(.03) + '; } ' + F + '.fc.fapc .h span { line-height: ' + N(.07) + '; } ' + F + '.fcol { gap: ' + N(.04) + '; } ' + F + '.fcol i { width: ' + N(.018) + '; height: ' + N(.018) + '; border-radius: 0; transform: rotate(45deg); background: linear-gradient(135deg, #ffe39a, #b87a24 60%, #6a430f); }\n' +
    '.dqcap { font: 400 ' + N(.033) + '/1 ' + TEXT + '; color: #d8b878; white-space: nowrap; } .dqcap b { font-weight: 400; color: #ffe2a0; }\n';
  var DIG = '.dq-digital .dqface { background: radial-gradient(ellipse at 50% 40%, #ff7a2a14, #0000 60%), linear-gradient(90deg, #0000 33%, #0006 33.2% 33.6%, #0000 33.8% 66%, #0006 66.2% 66.6%, #0000 66.8%), linear-gradient(#0000 49.4%, #0007 49.7% 50.3%, #ffffff0a 50.5%, #0000 51.5%), linear-gradient(160deg, #4b4644, #2a2625 55%, #1b1817); box-shadow: inset 0 0 ' + N(.06) + ' #000; }\n' +
    D + '#timeface, html.face-tabletop-digital.has-wx #timeface { bottom: 0; } .dqdg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .dqdg text { font-family: ' + TEXT + '; } .dqdg .dqn { font: 700 33px ' + FONT + '; text-anchor: middle; } .dqdg .dqn0 { fill: #ff5a18; stroke: #ff5a18; stroke-width: 4; stroke-opacity: .16; fill-opacity: .2; stroke-linejoin: round; } .dqdg .dqn1 { fill: url(#dqM); stroke: #1a0a04; stroke-width: .7; } .dqdg .dqap { font-size: 9px; fill: #ffc46b; } .dqdg .dqdt { font-size: 6px; fill: #f3d596; } .dqw { transform: translate(1.5px, 2px) scale(.95); } #timeface.h1 .dqw { transform: translate(-10px, 2px) scale(.98); }\n' +
    'html:not(.lite).face-tabletop-digital .dqcol { animation: dqc 2s steps(1) infinite; } @keyframes dqc { 50% { opacity: .5; } } html.face-tabletop-digital.has-wx .dqdg { transform: translateY(-1.5%); }\n';

  // ---- the tune: original, a marching song in six-eight, D dorian ----
  function chimes(C) {
    var E = .2;
    var A1 = [['D4', 0, 2], ['E4', 2, 1], ['F4', 3, 2], ['G4', 5, 1], ['A4', 6, 3], ['D5', 9, 3], ['C5', 12, 2], ['A4', 14, 1], ['G4', 15, 2], ['F4', 17, 1], ['G4', 18, 5]], A2 = [['D4', 24, 2], ['E4', 26, 1], ['F4', 27, 2], ['G4', 29, 1], ['A4', 30, 3], ['C5', 33, 3], ['B4', 36, 2], ['A4', 38, 1], ['G4', 39, 1], ['F4', 40, 1], ['E4', 41, 1], ['D4', 42, 2], ['A4', 44, 1], ['D5', 45, 3]], ROOT = ['D3', 'F3', 'C3', 'G2', 'D3', 'A2', 'G2', 'D3'], FIFTH = ['A3', 'C4', 'G3', 'D3', 'A3', 'E3', 'D3', 'A3'];
    function tune(s, T, v, vol, at) { T.forEach(function (n) { s.note((at || 0) + n[1] * E, v, n[0], n[2] * E * (v === 'guitar' ? 1.6 : .95), vol); }); }
    function stroke(s, t) { s.note(t, 'timp', 'D2', 1.1, .28); s.note(t, 'tower', 'D3', 2, .1, 'hour'); }
    return {
      hour: function (info) {
        var s = new C.Seq(), b, i, h = info.hour % 12 || 12; tune(s, A1, 'flute', .15); tune(s, A1, 'guitar', .13);
        for (b = 0; b < 8; b++) { var t = b * 6 * E; s.note(t, 'guitar', ROOT[b], 1, .15); s.note(t + 2 * E, 'guitar', FIFTH[b], .8, .08); s.note(t + 3 * E, 'guitar', FIFTH[b], .8, .10); s.note(t + 5 * E, 'guitar', FIFTH[b], .8, .07); s.note(t, 'timp', b > 3 ? 'D2' : 'A1', .6, b > 3 ? .2 : .1); if (b > 3) { s.note(t + 3 * E, 'timp', 'A1', .4, .12); s.note(t, 'strings', ROOT[b], 1.15, .06); s.note(t, 'strings', FIFTH[b], 1.15, .05); } }
        for (i = 1; i <= h; i++) s.cue(.15 + (i - 1) * .26, i % 12);
        for (i = 0; i < 9; i++) s.hit(THROW + .1 + 1.6 * Math.pow(i / 9, 1.5), 'stick', .10 + .008 * i); s.note(LAND, 'timp', 'D2', 1, .34);
        tune(s, A2, 'brass', .2); tune(s, A2, 'flute', .07); for (i = 0; i < 8; i++) s.note((44 + i * .5) * E, 'timp', 'A1', .25, .06 + i * .02);
        s.note(FIRE, 'surf', 1, 3.2, .3); s.note(FIRE, 'timp', 'D2', 1.6, .4); s.note(FIRE, 'boom', 60, 1.4, .16); s.hit(FIRE, 'crash', .05, 2.6); ['D3', 'A3', 'D4', 'A4'].forEach(function (n) { s.note(FIRE, 'brass', n, 3, .09); }); ['D3', 'A3', 'F#4'].forEach(function (n) { s.note(FIRE + 1.2, 'strings', n, 3, .05); }); ['A4', 'D5', 'F#5', 'A5'].forEach(function (n, i) { s.note(FIRE + 2.4 + i * .16, 'guitar', n, 2, .09); });
        return s.done(13);
      },
      half: function () {
        var s = new C.Seq(), i, r = Math.random(), k = window.NPTabletopFace.force || (r < .22 ? 20 : r < .34 ? 1 : 2 + Math.floor(Math.random() * 18)); window.NPTabletopFace.roll = k; for (i = 0; i < 8; i++) s.hit(.08 + 1.8 * Math.pow(i / 8, .8), 'stick', .2 - .014 * i); for (i = 0; i < 10; i++) s.note(.2 + i * .17, 'timp', 'A1', .2, .04 + i * .014); s.note(HROLL, 'timp', 'D2', 1.2, .32);
        if (k === 20) { tune(s, [['D4', 0, 1], ['F4', 1, 1], ['A4', 2, 1], ['D5', 3, 3], ['C5', 6, 1], ['D5', 7, 8]], 'brass', .2, HROLL + .1); for (i = 0; i < 14; i++) s.note(HROLL + .7 + i * .13, 'clink', 1 + (i % 4) * .2, .3, .06); s.cue(HROLL, 'all'); }
        else if (k === 1) { tune(s, [['F4', 0, 2], ['E4', 2, 2], ['D#4', 4, 2], ['D4', 6, 6]], 'horn', .13, HROLL + .2); s.note(HROLL + .4, 'rustle', 1, 1.3, .12); }
        else { tune(s, [['D4', 0, 2], ['E4', 2, 1], ['F4', 3, 2], ['G4', 5, 1], ['A4', 6, 3], ['D5', 9, 7]], 'guitar', .17, HROLL + .2); tune(s, [['D4', 0, 2], ['E4', 2, 1], ['F4', 3, 2], ['G4', 5, 1], ['A4', 6, 3], ['D5', 9, 6]], 'flute', .1, HROLL + .2); s.note(HROLL + .2, 'strings', 'D3', 3.4, .05); s.note(HROLL + .2, 'strings', 'A3', 3.4, .04); for (i = 1; i <= Math.min(12, k); i++) s.cue(HROLL + i * .08, i % 12); }
        return s.done(6);
      },
      quarter: function (info) {
        var s = new C.Seq(); window.NPTabletopFace.pos = info.pos; s.note(0, 'rustle', 1, .5, .1); s.note(.5, 'timp', 'A1', .4, .3, 'pos'); s.hit(.5, 'stick', .4); tune(s, [['A3', 0, 1], ['D4', 1, 2], ['F4', 3, 1], ['E4', 4, 1], ['G4', 5, 1], ['A4', 6, 6]], 'guitar', .17, .8); s.note(.8, 'guitar', 'D3', 1.5, .12); s.note(2, 'guitar', 'A3', 1.5, .1); return s.done(3.8);
      },
      strike: { gap: 1.05, fn: stroke }
    };
  }
  // The show starts with the chime's class, so that it keeps time with the sound, and never runs when animations are off.
  new MutationObserver(function (rec) {
    var root = document.documentElement, m = /\bev-(hour|half|quarter)\b/.exec(root.className);
    if (!m) { if (FX) window.NPTabletopFace.stop(); return; }
    if (/\bface-tabletop/.test(root.className) && rec.some(function (x) { return !/\bev-(hour|half|quarter)\b/.test(x.oldValue || ''); })) run(m[1]);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  window.NPTabletopFace = { roll: 20, pos: 3, force: 0, run: run, stop: function () { FX = null; document.querySelectorAll('#clockface .dqfx').forEach(function (c) { c.remove(); }); drawDie(); } };
  NPFace.register('tabletop', { analog: analog, dial: dial, tick: tick, css: CORE + HAND, chimes: chimes, digital: false });
  NPFace.register('tabletop-flip', { dial: plate('flip'), tick: tick, css: CORE + WIDE + FLIP, chimes: chimes });
  NPFace.register('tabletop-digital', { dial: plate('digital'), face: face, digit: digit, tick: tick, css: CORE + WIDE + DIG, chimes: chimes });
})();
