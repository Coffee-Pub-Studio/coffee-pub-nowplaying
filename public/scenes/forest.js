// Background: Forest. A clearing by moonlight: ranks of spruce fading into mist, a path, moonbeams, old trunks and boughs at
// the sides, ferns and toadstools in front. Motion: drifting mist, fireflies, faint star twinkle.
// The far view is a picture (themes/art/forest-night-*.webp, painted by tools/forest-wood.html); the near trunks and plants
// are drawn here with the kit in public/scenes/woodland.js.
(function () {
  var V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), W = window.NPForest, f = function (n) { return Math.round(n * 10) / 10; };
  NPScene.register('forest', function (VW, VH, K) {
    var port = VW < VH, R = W.rng(4242), o = [], i, x, a, gy = VH * (port ? .66 : .6), tw = port ? 92 : 132, defs = W.defs('fg');
    o.push('<defs>' + defs + '<filter id="fgN"><feColorMatrix values=".3 .04 0 0 0  .04 .4 .03 0 .002  .02 .1 .34 0 .012  0 0 0 1 0"/></filter><filter id="fgM"><feColorMatrix values=".72 .05 0 0 0  .04 .68 .05 0 .01  .02 .1 .74 0 .03  0 0 0 1 0"/></filter></defs>');
    // The picture covers the screen and is placed so its moon lands at (mx, my) on any shape of screen.
    var mu = port ? .74 : .8, mv = port ? .16 : .2, mx = VW * mu, my = VH * mv, z = Math.max(VW / (port ? 1200 : 1600), VH / (port ? 1600 : 900)), iw = (port ? 1200 : 1600) * z, ih = (port ? 1600 : 900) * z;
    o.push('<image href="/themes/art/forest-night-' + (port ? 'tall' : 'wide') + V + '" x="' + f(mx - iw * mu) + '" y="' + f(my - ih * mv) + '" width="' + f(iw) + '" height="' + f(ih) + '" preserveAspectRatio="none"/>');
    // near trunks: the painted bark inside a flared outline
    function trunk(x, w, lean, flip, n) {
      var b = VH + 12, L = 'M' + f(x - w * .78) + ' ' + b + 'C' + f(x - w * .5) + ' ' + f(VH - 70) + ' ' + f(x - w * .46) + ' ' + f(VH * .72) + ' ' + f(x - w * .4 + lean) + ' -20H' + f(x + w * .4 + lean) + 'C' + f(x + w * .46) + ' ' + f(VH * .72) + ' ' + f(x + w * .5) + ' ' + f(VH - 80) + ' ' + f(x + w * .95) + ' ' + b + 'Z';
      return '<clipPath id="fgT' + n + '"><path d="' + L + '"/></clipPath><g clip-path="url(#fgT' + n + ')"><rect x="' + f(x - w) + '" y="-20" width="' + f(w * 2) + '" height="' + (VH + 40) + '" fill="#0a1414"/><g transform="translate(' + f(x) + ' 0)scale(' + (flip ? -1 : 1) + ' 1)skewX(' + f(-(flip ? -1 : 1) * Math.atan(lean / VH) * 57.3) + ')"><image href="/themes/art/forest-trunk' + V + '" x="' + f(-w * .56) + '" y="-20" width="' + f(w * 1.12) + '" height="' + (VH + 40) + '" preserveAspectRatio="none"/></g></g>';
    }
    if (!port) o.push('<g opacity=".93">' + trunk(VW * .135, tw * .5, 8, false, 1) + '</g>');
    o.push(trunk(VW * .03, tw, 14, false, 2) + trunk(VW * .972, tw * .92, -16, true, 3));
    // the clock's plants growing at the foot of the trees
    function clump(x, y, z, n, seed) { var r = W.rng(seed), s = '', i; for (i = 0; i < n; i++) { var u = i / (n - 1), an = -168 + u * 156 + (r() - .5) * 14; s += W.use('fg', i % 3 ? 'fa' : 'fb', x + (u - .5) * z * 2, y + r() * 6, an, z * (1.05 - Math.abs(u - .5) * .5) * (.8 + r() * .35)); } return s; }
    var P = port ? [[.05, 15], [.2, 10], [.93, 15], [.78, 9]] : [[.012, 21], [.085, 17], [.165, 13], [.235, 9], [.99, 21], [.915, 17], [.83, 12], [.765, 8]], back = '', front = '';
    P.forEach(function (p, i) { back += clump(VW * p[0], VH + 6, p[1], 9, 31 + i * 7); });
    [[.205, 0, 11.5], [.243, 5, 7], [.795, 2, 10], [.118, 6, 6.5], [.868, 7, 6]].forEach(function (t) { if (port && (t[0] < .2 || t[0] > .85)) return; front += W.use('fg', 'toad', VW * t[0], VH - 26 - t[2] * 2.4 + t[1] * 3, 0, t[2] * .92); });
    [[.29, 26, 2.6], [.31, 16, 3.2], [.272, 12, 2.9], [.712, 22, 2.9], [.735, 34, 2.3], [.7, 10, 3.2], [.06, 44, 3], [.945, 40, 3]].forEach(function (t, i) { front += '<path d="M' + f(VW * t[0]) + ' ' + (VH + 5) + 'Q' + f(VW * t[0] + 5) + ' ' + f(VH - t[1] * .5) + ' ' + f(VW * t[0]) + ' ' + f(VH - t[1]) + '" stroke="#5f8a4c" stroke-width="2" fill="none"/>' + '<g transform="translate(' + f(VW * t[0]) + ' ' + (VH - t[1]) + ')scale(1 .8)">' + W.use('fg', 'ane7', 0, 0, i * 40, t[2]) + '</g>'; });
    [[.325, 9, 2.6], [.675, 8, 2.4], [.18, 10, 2.8]].forEach(function (t) { front += W.use('fg', 'cone', VW * t[0], VH - t[1], 20, t[2]); });
    o.push('<g filter="url(#fgN)">' + back + '</g><g filter="url(#fgM)">' + front + '</g>');
    // spruce boughs reaching in from the top corners
    function bough(x, y, len, dir, z, seed) {
      var r = W.rng(seed), s = '', d = 'M' + f(x) + ' ' + f(y), n = Math.round(len / 15), i;
      for (i = 1; i <= n; i++) { var u = i / n, bx = x + dir * len * u, by = y + len * (.1 * u + .2 * u * u); d += 'L' + f(bx) + ' ' + f(by); }
      for (i = n; i >= 1; i--) { u = i / n; bx = x + dir * len * u; by = y + len * (.1 * u + .2 * u * u); var g0 = dir > 0 ? 0 : 180, k = i % 2 ? 1 : -1, q = z * (1.25 - u * .6); s += W.use('fg', 'pin', bx, by, g0 + dir * (18 + k * (34 + r() * 18)), q * (.85 + r() * .3)); if (i % 3 === 0) s += W.use('fg', 'pin', bx, by, g0 + dir * (75 + r() * 25), q * .8); }
      s += W.use('fg', 'pin', x + dir * len, y + len * .3, dir > 0 ? 28 : 152, z * .8);
      [.42, .71].forEach(function (u) { s += W.use('fg', 'cone', x + dir * len * u, y + len * (.1 * u + .2 * u * u) + z * 2.2, 0, z * .36); });
      return '<path d="' + d + '" fill="none" stroke="#1d130c" stroke-width="' + f(z) + '" stroke-linecap="round" stroke-linejoin="round"/>' + s;
    }
    var over = '<g filter="url(#fgN)">' + (port ? bough(-10, 40, VW * .42, 1, 9, 5) + bough(-10, 210, VW * .27, 1, 8, 8) + bough(VW + 10, VH * .3, VW * .3, -1, 8, 11) : bough(-10, 34, VW * .27, 1, 10, 5) + bough(-10, 170, VW * .17, 1, 9, 8) + bough(VW + 10, VH * .33, VW * .15, -1, 9, 11) + bough(VW + 10, 10, VW * .12, -1, 8, 17)) + '</g>';
    o.push(over);

    var stars = [], flies = [], mists = [], spr = null;
    for (i = 0; i < (port ? 70 : 120); i++) stars.push({ x: R() * VW, y: R() * gy * .62, r: .5 + R() * 1.2, w: .3 + R() * 1.2, ph: R() * 6.3 });
    for (i = 0; i < (K.lite ? 18 : 38); i++) flies.push({ x: R() * VW, y: gy + R() * (VH - gy) * .92, ax: 20 + R() * 50, ay: 10 + R() * 30, fx: .05 + R() * .1, fy: .07 + R() * .12, ph: R() * 6.3, pw: .25 + R() * .35, pp: R() * 6.3, s: .7 + R() * .7 });
    for (i = 0; i < 6; i++) mists.push({ y: gy - 20 + i * (VH - gy) / 9, w: VW * (.5 + R() * .5), h: 46 + R() * 46, sp: (4 + R() * 6) * (R() < .5 ? -1 : 1), x: R() * VW, a: .1 + R() * .08 });
    function sprites() {
      function glow(col, m) { var cv = document.createElement('canvas'); cv.width = cv.height = 64; var g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col.replace('A', 1)); gr.addColorStop(m, col.replace('A', .45)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return cv; }
      var m = document.createElement('canvas'); m.width = 256; m.height = 64; var g = m.getContext('2d'), gr = g.createRadialGradient(128, 32, 0, 128, 32, 128); gr.addColorStop(0, 'rgba(190,215,215,1)'); gr.addColorStop(1, 'rgba(190,215,215,0)'); g.setTransform(1, 0, 0, .25, 0, 24); g.fillStyle = gr; g.fillRect(0, -96, 256, 256);
      return { fly: glow('rgba(220,255,140,A)', .2), star: glow('rgba(255,250,230,A)', .3), mist: m };
    }
    return { bg: '#0b1a22', svg: o.join(''), drawBack: function (c, t, dt) {
      if (!spr) spr = sprites(); var k, s;
      for (k = 0; k < stars.length; k++) { s = stars[k]; if (Math.hypot(s.x - mx, s.y - my) < 70) continue; c.globalAlpha = .35 + .3 * Math.sin(t * s.w + s.ph); c.drawImage(spr.star, s.x - s.r * 3, s.y - s.r * 3, s.r * 6, s.r * 6); }
      for (k = 0; k < mists.length; k++) { s = mists[k]; s.x += s.sp * dt; if (s.x > VW + s.w / 2) s.x = -s.w / 2; if (s.x < -s.w / 2) s.x = VW + s.w / 2; c.globalAlpha = s.a * (.8 + .2 * Math.sin(t * .1 + k)); c.drawImage(spr.mist, s.x - s.w / 2, s.y - s.h / 2, s.w, s.h); }
      for (k = 0; k < flies.length; k++) { s = flies[k]; var fx = s.x + Math.sin(t * s.fx + s.ph) * s.ax + Math.sin(t * s.fx * 2.3 + s.ph * 2) * s.ax * .3, fy = s.y + Math.sin(t * s.fy + s.ph * 1.3) * s.ay, p = Math.sin(t * s.pw + s.pp); p = p > 0 ? p * p : 0; if (p < .02) continue; c.globalAlpha = p; var r = 18 * s.s; c.drawImage(spr.fly, fx - r, fy - r, r * 2, r * 2); c.globalAlpha = Math.min(1, p * 1.4); c.drawImage(spr.fly, fx - 3, fy - 3, 6, 6); }
      c.globalAlpha = 1;
    } };
  });
})();
