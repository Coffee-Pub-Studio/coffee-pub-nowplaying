// Shared drawing kit for the Eclipse theme (faces/eclipse.js, frames/eclipse.js, scenes/eclipse.js): the corona, painted once per shape, and the points of
// light on the rim. window.NPEclipse. Loaded by index.html before the theme files.
(function () {
  'use strict';
  var CACHE = {};
  function hash(x, y) { var h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
  // Smooth noise that repeats every `per` cells across, so rings close and cloud banks tile.
  function noise(x, y, per) {
    var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = ((i % per) + per) % per, b = (a + 1) % per; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    var p = hash(a, j), q = hash(b, j), r = hash(a, j + 1), s = hash(b, j + 1); return p + (q - p) * u + (r - p + (p - q - r + s) * u) * v;
  }
  function step(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  // The corona round a rounded box (r = half the size: a circle). All sizes in one unit; `out` = how far the light reaches.
  // Returns a data URL of an image (w + 2 out) x (h + 2 out). The inside is empty: whatever sits there is the moon.
  function corona(w, h, r, out, o) {
    o = o || {}; var key = [w, h, r, out, o.seed, o.white].join(), k, c, g, im, D, W, H, x, y; if (CACHE[key]) return CACHE[key];
    k = Math.min(720 / (w + 2 * out), 6); W = Math.round((w + 2 * out) * k); H = Math.round((h + 2 * out) * k); c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); im = g.createImageData(W, H); D = im.data;
    var sd = o.seed || 0, bx = w / 2 - r, by = h / 2 - r;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var px = (x + .5) / k - out - w / 2, py = (y + .5) / k - out - h / 2, cx = Math.max(-bx, Math.min(bx, px)), cy = Math.max(-by, Math.min(by, py)), dx = px - cx, dy = py - cy, L = Math.hypot(dx, dy) || 1e-6, d = L - r;
      if (d < -.5 || d > out) continue;
      // where on the rim this ray of light leaves from, as a turn 0..1
      var t = Math.atan2((cx + dx / L * r) / h, -(cy + dy / L * r) / w) / 6.28318 + .5, q = d / out;
      var lobe = noise(t * 7, 3 + sd, 7) * .62 + noise(t * 15, 9 + sd, 15) * .38, bend = q * (noise(t * 9, 21 + sd, 9) - .5) * .05;
      var fine = noise((t + bend) * 150, q * 1.6 + sd, 150) * .5 + noise((t + bend) * 330, q * 2.4 + 5 + sd, 330) * .5, reach = .13 + .62 * Math.pow(lobe, 1.8);
      var a = .95 * Math.exp(-q / .045) + (.3 + .75 * fine) * .8 * Math.exp(-q / reach) * (.55 + .7 * lobe); a *= step(1, .4, q) * step(-.4, .3, d * k / 2);
      var m = step(0, .5, q), i = (y * W + x) * 4; D[i] = 255 - 82 * m; D[i + 1] = 248 - 42 * m; D[i + 2] = 236 + 19 * m; if (o.white) D[i] = D[i + 1] = D[i + 2] = 255; D[i + 3] = Math.min(1, a) * 255;
    }
    g.putImageData(im, 0, 0); return (CACHE[key] = c.toDataURL());
  }
  // The moon's face by earthshine: almost black, with its seas and a few rays just showing.
  function moon() {
    if (CACHE.moon) return CACHE.moon;
    var N = 440, c = document.createElement('canvas'), g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data, x, y, j; c.width = c.height = N;
    var CR = []; for (j = 0; j < 46; j++) { var a = hash(j, 71) * 6.283, q = Math.sqrt(hash(j, 72)) * .95; CR.push([Math.cos(a) * q, Math.sin(a) * q, .012 + Math.pow(hash(j, 73), 3) * .06]); }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var u = (x + .5) / N * 2 - 1, v = (y + .5) / N * 2 - 1, R = u * u + v * v; if (R > 1.02) continue;
      var z = Math.sqrt(Math.max(0, 1 - R)), s = 1 / (.5 + z * .5), U = u * s, V = v * s;
      var f = noise(U * 2.1 + 9, V * 2.1 + 4, 999) * .55 + noise(U * 5 + 30, V * 5 + 9, 999) * .28 + noise(U * 13 + 50, V * 13 + 3, 999) * .17, b = .3 + .7 * step(.38, .62, f);
      for (j = 0; j < CR.length; j++) { var K = CR[j], e = Math.hypot(u - K[0], v - K[1]) / K[2]; if (e < 1.5) b += (e < 1 ? -.16 * (1 - e) : .22 * (1.5 - e)) + .1 * (1 - step(.7, 1, Math.abs(e - .95) * 4)); }
      b += (noise(U * 40, V * 40, 9999) - .5) * .1; b *= .72 + .28 * R; var i = (y * N + x) * 4; D[i] = 4 + 17 * b; D[i + 1] = 5 + 20 * b; D[i + 2] = 10 + 29 * b; D[i + 3] = 255 * step(1.01, .985, R);
    }
    g.putImageData(im, 0, 0); return (CACHE.moon = c.toDataURL());
  }
  // The gradients behind the points of light. Clock and frame each bring their own copy (p = 'ec' / 'ef'): a gradient
  // inside a hidden element doesn't paint, so they can't share one.
  function defs(p) { return '<radialGradient id="' + p + 'G"><stop offset="0" stop-color="#fff"/><stop offset=".16" stop-color="#fff6e4" stop-opacity=".9"/><stop offset=".4" stop-color="#ffeccf" stop-opacity=".3"/><stop offset="1" stop-color="#ffe6c4" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="' + p + 'R"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#fff3dc" stop-opacity=".55"/><stop offset="1" stop-color="#ffdca8" stop-opacity="0"/></radialGradient>'; }
  // Sunlight breaking over the rim at x,y; `rot` = which way is outwards. `r` = size of the point.
  function bead(h, x, y, rot, r, p) {
    p = p || 'ec';
    var s = '', i; for (i = 0; i < 6; i++) s += '<ellipse rx="' + (i % 3 ? r * 5.2 : r * 9).toFixed(2) + '" ry="' + (r * .17).toFixed(2) + '" transform="rotate(' + (i * 30 + 90) + ')" fill="url(#' + p + 'R)"/>';
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')rotate(' + rot + ')"><g class="ecb"' + (h == null ? '' : ' data-h="' + h + '"') + '><circle class="ecfl" r="' + r * 7 + '" fill="url(#' + p + 'G)"/><g class="ecfl">' + s + '</g>' +
      '<ellipse rx="' + r * 3.4 + '" ry="' + r * 2.1 + '" fill="url(#' + p + 'G)"/><path d="M' + -r * 1.9 + ' 0Q0 ' + -r * 1.5 + ' ' + r * 1.9 + ' 0Q0 ' + r * .75 + ' ' + -r * 1.9 + ' 0Z" fill="#fffdf6"/></g></g>';
  }
  window.NPEclipse = { corona: corona, moon: moon, bead: bead, defs: defs, noise: noise, step: step };
})();
