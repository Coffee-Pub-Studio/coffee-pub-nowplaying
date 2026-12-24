// Background: Winter Wonderland. A frozen pond at twilight, no holiday decorations: snow-laden spruces, mountains, a full moon
// and two lit lanterns by the ice. Motion: falling snow near and far, faint stars, the lanterns' flicker and glints in the snow.
// The view is a picture (themes/art/winter-wide.webp and winter-tall.webp, painted by tools/winter-art.html).
NPScene.register('winter-pond', function (VW, VH, K) {
  var R = K.rng(2112), f = function (n) { return Math.round(n * 10) / 10; }, port = VW < VH, i;
  var P = port ? { w: 1200, h: 1600, u: .27, v: .13, lamps: [[.2435, .5085], [.8865, .5075]] } : { w: 1920, h: 1080, u: .215, v: .17, lamps: [[.2935, .5555], [.858, .5665]] };
  // The picture covers the screen; what has to be cut off is shared out so the moon keeps its place.
  var z = Math.max(VW / P.w, VH / P.h), iw = P.w * z, ih = P.h * z, x0 = (VW - iw) * P.u, y0 = (VH - ih) * P.v;
  var stars = [], glints = [], flakes = [], mx = x0 + iw * P.u, my = y0 + ih * P.v, spr = null;
  for (i = 0; i < (port ? 60 : 90); i++) { var sx = R() * VW, sy = R() * VH * .3; if (Math.hypot(sx - mx, sy - my) > 95 && !(port ? 0 : sx < VW * .09 || sx > VW * .96)) stars.push({ x: sx, y: sy, r: .5 + R() * .9, w: .4 + R() * 1.1, ph: R() * 6.3 }); }
  for (i = 0; i < 46; i++) glints.push({ x: R() * VW, y: VH * (.88 + R() * .12), w: .25 + R() * .5, ph: R() * 6.3, r: 2.5 + R() * 3 });
  // depth 0 = far and slow, 1 = close: larger, softer, faster
  for (i = 0; i < (K.lite ? 80 : 210); i++) { var q = Math.pow(R(), 2.2); flakes.push({ x: R() * VW, y: R() * VH, r: 1 + q * 5.2, v: 20 + q * 62, w: R() * 6.3, s: .35 + R() * .5, sw: 6 + q * 22, a: .85 - q * .4 }); }
  function dot(col, m) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, col.replace('A', 1)); r.addColorStop(m, col.replace('A', .55)); r.addColorStop(1, col.replace('A', 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; }
  return {
    light: true, bg: '#1b3566',
    svg: '<image href="/themes/art/winter-' + (port ? 'tall' : 'wide') + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + '" x="' + f(x0) + '" y="' + f(y0) + '" width="' + f(iw) + '" height="' + f(ih) + '" preserveAspectRatio="none"/>',
    drawBack: function (c, t) {
      if (!spr) spr = { flake: dot('rgba(255,255,255,A)', .5), star: dot('rgba(240,246,255,A)', .3), lamp: dot('rgba(255,178,84,A)', .22) };
      var k, s, a;
      for (k = 0; k < stars.length; k++) { s = stars[k]; c.globalAlpha = .4 + .35 * Math.sin(t * s.w + s.ph); a = s.r * 2.6; c.drawImage(spr.star, s.x - a, s.y - a, a * 2, a * 2); }
      for (k = 0; k < glints.length; k++) { s = glints[k]; a = Math.sin(t * s.w + s.ph); if (a < .86) continue; c.globalAlpha = (a - .86) * 6; c.drawImage(spr.star, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); }
      c.globalCompositeOperation = 'lighter';
      P.lamps.forEach(function (l, n) { var r = ih * .13 * (n ? 1.15 : .85), x = x0 + iw * l[0], y = y0 + ih * l[1]; c.globalAlpha = .17 + .035 * Math.sin(t * 2.3 + n * 2) + .025 * Math.sin(t * 5.9 + n); c.drawImage(spr.lamp, x - r, y - r, r * 2, r * 2); });
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },
    draw: function (c, t, dt) {
      if (!spr) return; dt = Math.min(dt || 0, .1); var k, p, w = Math.sin(t * .13) * 9 + 7;
      for (k = 0; k < flakes.length; k++) {
        p = flakes[k]; p.y += p.v * dt; p.x += (Math.sin(t * p.s + p.w) * p.sw + w * p.v / 40) * dt;
        if (p.y > VH + 8) { p.y = -8; p.x = R() * VW; } if (p.x > VW + 8) p.x = -8; else if (p.x < -8) p.x = VW + 8;
        c.globalAlpha = p.a; c.drawImage(spr.flake, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      c.globalAlpha = 1;
    }
  };
});
