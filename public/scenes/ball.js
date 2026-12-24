// Background: Ball. A kinetic sculpture in a cobalt room: hundreds of ivory balls, each on its own thread, rise and fall so
// that slow shapes pass through them (a swell, a bowl, a ripple, a ramp). One ball is coral. When a clock chimes the hour, a
// ripple runs out from the coral ball.
// The room is a still SVG; the balls are one picture (themes/art/ball-ivory.webp and ball-coral.webp, painted by
// tools/ball-art.html) that is prepared once for each row, softer and bluer the further away it hangs.
(function () {
  'use strict';
  var V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), IMG = {};
  ['ivory', 'coral'].forEach(function (n) { var im = new Image(); im.src = '/themes/art/ball-' + n + V; IMG[n] = im; });
  var HOLD = 26, FADE = 9, TAU = Math.PI * 2;   // seconds a shape stays, and how long it takes to become the next one

  // Height (-1..1, up) of the ball at x (-1..1 across), z (0 near .. 1 far) for each shape.
  var SHAPES = [
    function (x, z, t) { return Math.sin(x * 3.1 + z * 2.2 - t * .42) * .72 + Math.sin(x * 1.3 - z * 3 + t * .23) * .28; },          // a swell from the side
    function (x, z, t) { var r = Math.hypot(x * 1.5, (z - .45) * 1.7); return Math.cos(r * 4.6 - t * .55) * (.95 - .3 * Math.min(1, r)); },   // rings
    function (x, z, t) { return Math.sin(x * 2.4 * Math.cos(t * .07) + (z - .5) * 5.2 - t * .4) * .85; },                              // rollers coming nearer
    function (x, z, t) { var r = x * x * 1.1 + (z - .5) * (z - .5) * 1.6; return (r * 1.9 - .85) * Math.cos(t * .2) + .16 * Math.sin(x * 5 + t * .5); },   // a bowl that turns over
    function (x, z, t) { return Math.sin((x * Math.cos(t * .09) + (z - .5) * 1.6 * Math.sin(t * .09)) * 3.4) * .9; }                    // a slope that wheels round
  ];
  function smooth(u) { return u * u * (3 - 2 * u); }

  NPScene.register('ball', function (W, H, K) {
    var ROWS = K.lite ? 8 : 13, NEAR = .8, FAR = 2.9, horizon = H * .43, amp = Math.min(H * .24, 330), gapX = K.lite ? 142 : 112, SIZE = 27, rows = [];
    var drop = H * .17;   // the eye is a little above the balls, so the near rows hang lower
    var R = K.rng(1957), star = null, hit = null, was = false;
    for (var r = ROWS - 1; r >= 0; r--) {   // far rows first
      var u = r / (ROWS - 1), d = NEAR + (FAR - NEAR) * u, n = Math.ceil(W * d / gapX / 2) + 1, off = R(), row = { u: u, d: d, balls: [] };
      for (var i = -n; i <= n; i++) { var X = (i + off) * gapX; row.balls.push({ sx: W / 2 + X / d, x: X / (W * .5 * 1.6), j: (R() - .5) * 5 }); }
      rows.push(row);
    }
    var sr = rows[rows.length - 3]; star = sr.balls.reduce(function (a, b) { return Math.abs(b.sx - W * .34) < Math.abs(a.sx - W * .34) ? b : a; }); star.on = true; star.z = sr.u;
    // One copy of the ball per row: the right size, washed with the colour of the air, and out of focus at the back and the very front.
    function prepare() {
      if (!IMG.ivory.naturalWidth || !IMG.coral.naturalWidth) return false;
      var k = Math.min(2, window.devicePixelRatio || 1) * K.s;
      rows.forEach(function (w) {
        w.r = SIZE / w.d * (K.lite ? 1.12 : 1); w.spr = {};
        ['ivory', 'coral'].forEach(function (n) {
          var px = Math.max(8, Math.round(w.r * 2.4 * k)), soft = Math.max(1, w.u > .45 ? 1 + (w.u - .45) * 2.4 : w.u < .1 ? 1.9 : 1), c = document.createElement('canvas'), g, m = document.createElement('canvas'), q = Math.max(6, Math.round(px / soft));
          m.width = m.height = q; g = m.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(IMG[n], q * .083, q * .083, q * .834, q * .834);
          g.globalCompositeOperation = 'source-atop'; g.globalAlpha = Math.min(.8, w.u * (n === 'coral' ? .5 : .8)); g.fillStyle = '#1c3f9c'; g.fillRect(0, 0, q, q);
          c.width = c.height = px; g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, px, px); w.spr[n] = c;
        });
      });
      return true;
    }
    var ready = false;
    function height(x, z, t) {
      var p = t / HOLD, i = Math.floor(p), f = Math.max(0, ((p - i) * HOLD - (HOLD - FADE)) / FADE), a = SHAPES[i % SHAPES.length](x, z, t), h = a;
      if (f > 0) h += (SHAPES[(i + 1) % SHAPES.length](x, z, t) - a) * smooth(f);
      if (hit !== null) {   // the hour: a ring runs out from the coral ball
        var q = Math.hypot(x - star.x, (z - star.z) * 1.1), s = (t - hit) * .55 - q; if (s > 0) h = h * (1 - .5 * Math.exp(-s)) + Math.sin(s * 11) * Math.exp(-s * 1.4) * .75 / (1 + q * .8);
      }
      return h;
    }
    var svg = '<rect width="' + W + '" height="' + H + '" fill="url(#blW)"/><rect width="' + W + '" height="' + H + '" fill="url(#blL)"/>' +
      '<rect y="' + H * .86 + '" width="' + W + '" height="' + H * .14 + '" fill="url(#blF)"/><rect width="' + W + '" height="' + H + '" fill="url(#blV)"/>';
    return {
      bg: '#0c1f5c', light: true,
      defs: '<linearGradient id="blW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2370"/><stop offset=".55" stop-color="#17389c"/><stop offset=".86" stop-color="#1b43b0"/><stop offset="1" stop-color="#132f86"/></linearGradient>' +
        '<radialGradient id="blL" cx=".3" cy=".2" r=".85"><stop offset="0" stop-color="#5f8bf2" stop-opacity=".62"/><stop offset=".5" stop-color="#3a64d6" stop-opacity=".25"/><stop offset="1" stop-color="#17389c" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="blF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1c5a" stop-opacity="0"/><stop offset="1" stop-color="#081547" stop-opacity=".85"/></linearGradient>' +
        '<radialGradient id="blV" cx=".45" cy=".42" r=".78"><stop offset=".5" stop-color="#040b2c" stop-opacity="0"/><stop offset="1" stop-color="#040b2c" stop-opacity=".72"/></radialGradient>',
      svg: svg,
      drawBack: function (c, t) {
        if (!ready && !(ready = prepare())) return;
        var hour = document.documentElement.classList.contains('ev-hour'); if (hour && !was) hit = t; was = hour; if (hit !== null && t - hit > 9) hit = null;
        rows.forEach(function (w) {
          var L = w.balls, i, b, z = w.r * 2.4;
          for (i = 0; i < L.length; i++) { b = L[i]; b.y = horizon + drop / w.d - (height(b.x, w.u, t) * amp + b.j) / w.d; }
          c.globalAlpha = .34 - .2 * w.u; c.strokeStyle = '#cfdcff'; c.lineWidth = Math.max(.55, 1.15 / w.d); c.beginPath();
          for (i = 0; i < L.length; i++) { b = L[i]; c.moveTo(b.sx, -5); c.lineTo(b.sx, b.y - w.r * .9); } c.stroke();
          c.globalAlpha = 1; for (i = 0; i < L.length; i++) { b = L[i]; if (b.sx > -z && b.sx < W + z) c.drawImage(w.spr[b.on ? 'coral' : 'ivory'], b.sx - z / 2, b.y - z / 2, z, z); }
        });
      }
    };
  });
})();
