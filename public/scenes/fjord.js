// Background: Northern Lights (id 'fjord'; 'aurora' is the Christmas scene North Pole, drawn in index.html). A still Arctic fjord: jagged snowy peaks, a few red cabins with their lamps lit, and slow
// curtains of aurora that the water gives back. Land and its reflections are one see-through picture (painted by
// tools/fjord.c); the lights are drawn live behind it. On the hour the whole sky brightens with the chime.
NPScene.register('fjord', function (VW, VH, K) {
  'use strict';
  var A = window.NPAurora, R = K.rng(6912), hz = VH * (K.port ? .63 : .62), z = Math.max(1, (VH - hz) / 596, VW / 2150), q = K.lite ? .26 : .42, off = document.createElement('canvas'), g, i, st = '', live = [], surge = 0, shoot = null, next = 0, B = hz / 558;
  off.width = Math.round(VW * q); off.height = Math.round(hz * q); g = off.getContext('2d');
  for (i = 0; i < VW * hz / 2300; i++) { var x = R() * VW, y = R() * hz, m = Math.pow(R(), 6); st += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (.55 + m * 1.5).toFixed(2) + '" fill="' + ['#fff', '#d6ecff', '#ffeeda'][i % 3] + '" fill-opacity="' + ((.25 + .65 * R()) * (1 - .6 * y / hz)).toFixed(2) + '"/>'; if (m > .35) live.push({ x: x, y: y, r: 1.3, c: '#dff2ff' }); }
  var small = document.createElement('canvas'), sg = small.getContext('2d'), wat = document.createElement('canvas'), wg; small.width = 120; small.height = 44; wat.width = Math.round(VW * .6); wat.height = Math.round((VH - hz) * .6); wg = wat.getContext('2d');
  var rip = [0, 1].map(function () {   // a sheet of short dark ripples, small far off and long close by
    var e = document.createElement('canvas'), r = e.getContext('2d'), y = 1, W; e.width = W = wat.width; e.height = wat.height; r.fillStyle = '#000';
    while (y < e.height) { var u = y / e.height, h = .5 + 3.2 * u, n = W / (14 + 90 * u); for (var j = 0; j < n; j++) { var x = R() * W, w = (6 + 60 * u) * (.4 + R()); r.globalAlpha = .25 + .6 * R(); [0, -W, W].forEach(function (d) { r.beginPath(); r.ellipse(x + d, y, w / 2, h * .42, 0, 0, 7); r.fill(); }); } y += h * .9; }
    return e; });
  // [height of the lower edge, ray length, brightness, fold size, folds, speed]
  var L = [[.62, .30, .34, .034, 3.1, .05], [.47, .52, .66, .0415, 2.4, -.037], [.72, .20, .24, .024, 4.3, .06], [.27, .52, .4, .062, 1.7, .026]];
  // The curtains are the costly part, so each frame repaints half of them; they move slowly enough that it doesn't show.
  var half = [0, 1].map(function () { var e = document.createElement('canvas'); e.width = off.width; e.height = off.height; return e.getContext('2d'); }), turn = 0;
  function lights(t) {
    paint(half[turn], turn, t); if (!turn && !K.lite && !lights.on) { paint(half[1], 1, t); lights.on = 1; } if (!K.lite) turn = 1 - turn;
    g.clearRect(0, 0, off.width, off.height); g.globalCompositeOperation = 'lighter'; g.drawImage(half[0].canvas, 0, 0); if (!K.lite) g.drawImage(half[1].canvas, 0, 0);
  }
  function paint(g, h, t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, off.width, off.height);
    var W = K.port ? VW * 1.6 : VW, x0 = K.port ? -VW * .3 : 0, zx = VW * .52, zy = -hz * 1.5;
    L.forEach(function (o, j) {
      if (K.lite ? j > 1 : j % 2 !== h) return;
      A.ribbon(g, q, K.lite ? 200 : 540, function (s) {
        var p = s * 6.283 * o[4] + j * 2.1 + t * o[5], f = o[3] * (1 + .25 * Math.sin(t * .021 + j)), x = x0 + W * (s * 1.36 - .18 + f * Math.sin(p) + f * .42 * Math.sin(p * 2.3 - t * .06)), y = hz * (o[0] + .075 * Math.sin(s * 5 + j * 1.7 + t * .03) + .05 * Math.cos(p) + .026 * Math.cos(p * 2.3 - t * .06)), dx = zx - x, dy = zy - y, d = Math.hypot(dx, dy) || 1;
        var b = A.noise(s * 5.5 + j * 9 + t * .045), c = A.noise(s * 64 + j * 31 - t * .5) * .6 + A.noise(s * 150 + t * .9) * .4;
        return { x: x, y: y, nx: dx / d * .75, ny: dy / d, h: hz * o[1] * (.45 + .8 * b) * (.7 + .45 * c) * (1 + .3 * surge), a: o[2] * (.1 + 1.15 * b * b) * (.4 + .85 * c) * (1 + .95 * surge) };
      });
    });
  }
  var defs = '<radialGradient id="nlL"><stop offset="0" stop-color="#ffb14e" stop-opacity=".5"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient><linearGradient id="nlA" x2="0" y2="1"><stop offset="0" stop-color="#02050e"/><stop offset=".5" stop-color="#071629"/><stop offset=".84" stop-color="#0d3240"/><stop offset="1" stop-color="#17505a"/></linearGradient><linearGradient id="nlW" x2="0" y2="1"><stop offset="0" stop-color="#113c47"/><stop offset=".25" stop-color="#071f2d"/><stop offset="1" stop-color="#030b16"/></linearGradient>' +
    '<linearGradient id="nlD" x2="0" y2="1"><stop offset="0" stop-color="#020814" stop-opacity=".1"/><stop offset="1" stop-color="#020814" stop-opacity=".5"/></linearGradient>';
  var iw = 2160 * z, ih = 930 * z, ix = K.port ? VW * .5 - iw * .73 : (VW - iw) / 2;
  var lamps = [464, 524, 615, 704, 773].map(function (x, i) { return '<ellipse cx="' + (ix + (1080 + x) * z).toFixed(1) + '" cy="' + (hz + 69 * z).toFixed(1) + '" rx="' + (i % 2 ? 34 : 46) * z + '" ry="' + 24 * z + '" fill="url(#nlL)"/>'; }).join('');
  function water(t) {
    sg.clearRect(0, 0, 120, 44); sg.globalAlpha = 1; sg.save(); sg.translate(0, 44); sg.scale(1, -1); sg.drawImage(off, 0, 0, off.width, off.height, 0, 0, 120, 44); sg.restore();
    wg.globalCompositeOperation = 'source-over'; wg.globalAlpha = 1; wg.clearRect(0, 0, wat.width, wat.height); wg.drawImage(small, 0, 0, 120, 44, 0, 0, wat.width, wat.height); wg.globalCompositeOperation = 'lighter'; wg.globalAlpha = .8; wg.drawImage(small, 0, 0, 120, 44, 0, 0, wat.width, wat.height); wg.globalCompositeOperation = 'destination-out';
    for (var n = 0; n < 2; n++) { var X = (t * (n ? -5 : 7)) % wat.width; if (X > 0) X -= wat.width; wg.globalAlpha = .55 + .2 * Math.sin(t * .8 + n * 2); wg.drawImage(rip[n], X, 0); wg.drawImage(rip[n], X + wat.width, 0); }
  }
  function back(c, t, dt) {
    var on = document.documentElement.classList.contains('ev-hour') ? 1 : 0; surge += (on - surge) * Math.min(1, dt * (on ? 1.1 : .35)); lights(t);
    c.globalCompositeOperation = 'lighter'; K.twinkle(c, live, t); c.globalAlpha = 1; c.drawImage(off, 0, 0, VW, hz);
    // the lights in the water: upside down and smeared, then broken up by two drifting layers of ripples
    if (K.lite || turn) water(t);
    c.globalAlpha = 1; c.drawImage(wat, 0, hz, VW, VH - hz);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    // now and then, a shooting star
    if (!next) next = t + 8 + R() * 20; if (t > next && !shoot) { shoot = { x: VW * (.15 + R() * .7), y: hz * (.05 + R() * .25), d: R() < .5 ? -1 : 1, u: 0 }; next = t + 25 + R() * 45; }
    if (shoot) { shoot.u += dt / .9; var s = shoot, u = s.u, X = s.x + s.d * 260 * u, Y = s.y + 95 * u, G = c.createLinearGradient(X, Y, X - s.d * 120, Y - 44); G.addColorStop(0, 'rgba(255,255,255,' + Math.max(0, Math.sin(Math.min(1, u) * 3.14)) + ')'); G.addColorStop(1, 'rgba(200,240,255,0)'); c.strokeStyle = G; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - s.d * 120, Y - 44); c.stroke(); if (u > 1) shoot = null; }
  }
  return { bg: '#030b16', defs: defs, light: true, svg: '<rect width="' + VW + '" height="' + hz + '" fill="url(#nlA)"/><rect y="' + (hz - 1) + '" width="' + VW + '" height="' + (VH - hz + 2) + '" fill="url(#nlW)"/>' + st, drawBack: back,
    over: '<image href="/themes/art/fjord.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + '" x="' + ix.toFixed(1) + '" y="' + (hz - 330 * z).toFixed(1) + '" width="' + iw.toFixed(1) + '" height="' + ih.toFixed(1) + '" preserveAspectRatio="none"/>' + lamps + '<rect y="' + hz + '" width="' + VW + '" height="' + (VH - hz) + '" fill="url(#nlD)"/>' };
});
