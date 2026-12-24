// Northern Lights drawing kit: paints curtains of aurora the way they really hang: a bright lower edge, rays rising from
// it green, then blue, then violet, and folds that double back so the light piles up. Shared by the theme's
// background, clocks, frame and panel (all with the id 'fjord').
window.NPAurora = (function () {
  'use strict';
  var STRIP = null, CACHE = {};
  function rng(a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function h1(n) { n = Math.sin(n * 127.1 + 11.7) * 43758.5453; return n - Math.floor(n); }
  // smooth 1-D noise, 0..1; per = repeat length (0 = never)
  function noise(x, per) { var i = Math.floor(x), f = x - i, a, b; f = f * f * (3 - 2 * f); a = i; b = i + 1; if (per) { a = (a % per + per) % per; b = (b % per + per) % per; } return h1(a) + (h1(b) - h1(a)) * f; }
  function strip() {   // one ray of light, base at the top of the picture
    if (STRIP) return STRIP; var c = document.createElement('canvas'), g, q; c.width = 4; c.height = 128; g = c.getContext('2d'); q = g.createLinearGradient(0, 0, 0, 128);
    [[0, '255,120,190,0'], [.025, '255,130,190,.32'], [.06, '150,255,190,.95'], [.13, '92,255,168,1'], [.27, '46,232,160,.62'], [.45, '40,176,190,.34'], [.64, '92,108,226,.21'], [.82, '150,80,214,.1'], [1, '160,70,200,0']].forEach(function (s) { q.addColorStop(s[0], 'rgba(' + s[1] + ')'); });
    g.fillStyle = q; g.fillRect(0, 0, 4, 128); return (STRIP = c);
  }
  // Draws a curtain on c (whose units are k pixels each). at(s, i) gives {x, y, nx, ny (which way the rays point), h, a}.
  function ribbon(c, k, n, at) {
    var S = strip(), p = at(0, 0), i, q, dx, dy, w; c.save(); c.globalCompositeOperation = 'lighter';
    for (i = 1; i <= n; i++) {
      q = at(i / n, i); dx = q.x - p.x; dy = q.y - p.y; w = Math.abs(dx * p.ny - dy * p.nx);   // width across the ray
      var e = Math.max(w * 3, 1.2 / k), tx = -p.ny * e, ty = p.nx * e, al = p.a * .42;
      if (al > .004) { c.globalAlpha = Math.min(1, al); c.setTransform(k * tx, k * ty, k * p.nx * p.h, k * p.ny * p.h, k * (p.x - tx / 2), k * (p.y - ty / 2)); c.drawImage(S, 1, 0, 2, 128, 0, 0, 1, 1); }
      p = q;
    }
    c.restore();
  }
  function art(key, w, h, k, draw) {   // paint once, keep as a picture
    if (CACHE[key]) return CACHE[key]; var c = document.createElement('canvas'), g; c.width = Math.round(w * k); c.height = Math.round(h * k); g = c.getContext('2d'); draw(g, k); return (CACHE[key] = c.toDataURL('image/webp', .86));
  }
  // The auroral oval: a ring of curtains with rays pointing outwards, in a 100 x 100 box.
  function oval(seed, r0, tall, k) {
    return art('o' + seed + r0 + tall, 100, 100, k || 8, function (g, k) {
      [0, 1].forEach(function (L) {
        ribbon(g, k, 1500, function (s) {
          var a = s * 6.28319, f = .085 * Math.sin(a * 9 + seed + L * 2) + .05 * Math.sin(a * 17 + seed * 2.3 + L), th = a + f + L, r = r0 + L * 2.2 + 1.5 * Math.sin(a * 3 + seed) + 1.25 * Math.cos(a * 9 + seed + L * 2), b = noise(s * 11 + seed, 11), ray = noise(s * 260 + L * 7, 260), nx = Math.sin(th), ny = -Math.cos(th);
          return { x: 50 + nx * r, y: 50 + ny * r, nx: nx, ny: ny, h: tall * (.45 + .75 * b) * (.75 + .4 * ray), a: (L ? .2 : .42) * (.12 + 1.1 * b * b) * (.45 + .75 * ray) };
        });
      });
    });
  }
  // A single flare standing at the top of a 100 x 100 dial, for the chime.
  function flare(r0, tall) {
    return art('f' + r0 + tall, 40, 34, 9, function (g, k) {
      [[0, 1], [1.4, .6]].forEach(function (L) { ribbon(g, k, 420, function (s) { var u = s * 2 - 1, th = u * .36 + .055 * Math.sin(u * 13 + L[0] * 3), e = Math.pow(Math.max(0, 1 - u * u), 1.4), r = r0 + L[0] + 1.1 * Math.cos(u * 13 + L[0] * 3), nx = Math.sin(th), ny = -Math.cos(th); return { x: 20 + nx * r, y: 50 + ny * r, nx: nx, ny: ny, h: tall * (.5 + .7 * e) * (.8 + .3 * noise(s * 60)), a: .75 * L[1] * e * (.5 + .7 * noise(s * 70 + 5)) }; }); });
    });
  }
  // A curtain that hangs along a wide strip w x h, its bright edge near the bottom.
  function curtain(key, w, h, o, k) {
    return art('c' + key, w, h, k || 4, function (g, k) {
      if (o.bg) { var q = g.createLinearGradient(0, 0, 0, g.canvas.height); o.bg.forEach(function (c, i) { q.addColorStop(i / (o.bg.length - 1), c); }); g.fillStyle = q; g.fillRect(0, 0, g.canvas.width, g.canvas.height); }
      if (o.stars) { var R = rng(o.seed || 1); for (var i = 0; i < o.stars; i++) { g.globalAlpha = .25 + .7 * R(); g.fillStyle = '#e8f6ff'; var z = (.12 + .3 * Math.pow(R(), 4)) * k * (o.starSize || 1); g.beginPath(); g.arc(R() * g.canvas.width, R() * g.canvas.height * .9, z, 0, 7); g.fill(); } g.globalAlpha = 1; }
      (o.at || [.86, .62]).forEach(function (y, L) {
        ribbon(g, k, 900, function (s) { var u = s * 1.3 - .15, p = s * 6.283 * (o.folds || 2.5) + (o.seed || 1) + L * 2.2, b = noise(s * 7 + L * 5 + (o.seed || 1)), ray = noise(s * 190 + L * 40); return { x: w * (u + (o.fold || .05) * Math.sin(p * 1.7) + .02 * Math.sin(p * 3.9)), y: h * (y + .05 * Math.sin(p) + .035 * Math.cos(p * 1.7)), nx: .06, ny: -1, h: h * (o.tall || .7) * (.5 + .7 * b) * (.75 + .4 * ray), a: (o.a || .5) * (L ? .55 : 1) * (.15 + 1.05 * b * b) * (.5 + .7 * ray) }; });
      });
    });
  }
  // Curtains round a box w x h with corner radius r: rays point out from its edge, tallest along the top.
  function around(key, w, h, r, m, o, k) {
    var P = 2 * (w + h - 4 * r) + 6.28319 * r;
    function pt(d) {   // clockwise from the top left straight
      var S = [[w - 2 * r, r, 0, 1, 0, 0, -1], [h - 2 * r, w, r, 0, 1, 1, 0], [w - 2 * r, w - r, h, -1, 0, 0, 1], [h - 2 * r, 0, h - r, 0, -1, -1, 0]], i, q = 1.5708 * r, C = [[w - r, r, -1.5708], [w - r, h - r, 0], [r, h - r, 1.5708], [r, r, 3.14159]]; d = (d % P + P) % P;
      for (i = 0; i < 4; i++) { if (d < S[i][0]) return [S[i][1] + S[i][3] * d, S[i][2] + S[i][4] * d, S[i][5], S[i][6]]; d -= S[i][0]; if (d < q) { var a = C[i][2] + d / r; return [C[i][0] + r * Math.cos(a), C[i][1] + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } d -= q; }
      return [r, 0, 0, -1];
    }
    return art('a' + key, w + 2 * m, h + 2 * m, k || 6, function (g, k) {
      ribbon(g, k, 1700, function (s) {
        var a = s * 6.28319, d = s * P + (o.fold || 2) * (Math.sin(a * 11 + o.seed) + .6 * Math.sin(a * 23 + o.seed * 2)), p = pt(d), up = Math.max(0, -p[3]), dn = Math.max(0, p[3]), b = noise(s * 17 + o.seed, 17), ray = noise(s * 420, 420), H = 1.8 * m * (o.side + (1 - o.side) * up - o.side * .5 * dn), wob = (o.wob || .4) * Math.cos(a * 11 + o.seed);
        return { x: m + p[0] + p[2] * wob, y: m + p[1] + p[3] * wob, nx: p[2], ny: p[3], h: H * (.65 + .5 * b) * (.75 + .4 * ray), a: (o.a || .5) * (.22 + b * b) * (.45 + .75 * ray) * (1 - .55 * dn) };
      });
    });
  }
  function star(x, y, r, thin, rot) { var s = 'M', i; for (i = 0; i < 8; i++) { var q = i % 2 ? r * (thin || .2) : r, a = (i * 45 + (rot || 0)) * Math.PI / 180; s += (i ? 'L' : '') + (x + q * Math.sin(a)).toFixed(2) + ' ' + (y - q * Math.cos(a)).toFixed(2); } return s + 'Z'; }
  // ---- the real sky round the Pole Star: [right ascension h, declination], and which stars are joined ----
  var SKY = { dipper: [[13.79, 49.31], [13.4, 54.93], [12.9, 55.96], [12.26, 57.03], [11.06, 61.75], [11.03, 56.38], [11.9, 53.69], [12.26, 57.03]], little: [[2.53, 89.26], [17.54, 86.59], [16.77, 82.04], [15.73, 77.79], [14.85, 74.16], [15.35, 71.83], [16.29, 75.76], [15.73, 77.79]],
    cassiopeia: [[.15, 59.15], [.675, 56.54], [.945, 60.72], [1.43, 60.24], [1.91, 63.67]], cepheus: [[21.31, 62.59], [21.48, 70.56], [23.66, 77.63], [22.83, 66.2], [21.31, 62.59]], draco: [[17.94, 51.49], [17.51, 52.3], [17.54, 55.18], [17.89, 56.87], [19.21, 67.66], [19.8, 70.27], [18.35, 72.73], [17.15, 65.71], [16.4, 61.51], [16.03, 58.57], [15.42, 58.97], [14.07, 64.38], [12.56, 69.79], [11.52, 69.33]] };
  function chart(scale) {   // centred on 0,0
    var s = '', seen = {}; Object.keys(SKY).forEach(function (n) { var P = SKY[n].map(function (p) { var r = (90 - p[1]) * scale, a = p[0] * Math.PI / 12; return [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)]; }); s += '<path d="M' + P.map(function (p) { return p.join(' '); }).join('L') + '" fill="none" stroke="#b9dcec" stroke-opacity=".34" stroke-width=".16"/>'; P.forEach(function (p) { if (seen[p]) return; seen[p] = 1; s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".42" fill="#eefaff" fill-opacity=".92"/>'; }); });
    return s;
  }
  function skyAngle(d) { var day = (d - new Date(d.getFullYear(), 0, 1)) / 864e5; return -15 * ((6.62 + .065710 * Math.floor(day) + 1.002738 * (day % 1) * 24) % 24); }
  var IDS = 0, METAL = function (id) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfe9ed"/><stop offset=".22" stop-color="#74868f"/><stop offset=".42" stop-color="#c3d1d8"/><stop offset=".6" stop-color="#55666f"/><stop offset=".8" stop-color="#a9bac3"/><stop offset="1" stop-color="#5f717c"/></linearGradient>'; };
  return { ribbon: ribbon, noise: noise, rng: rng, oval: oval, flare: flare, curtain: curtain, around: around, star: star, chart: chart, skyAngle: skyAngle, metal: METAL };
})();
