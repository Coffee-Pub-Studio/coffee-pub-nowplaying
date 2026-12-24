// Background: Autumn. Wooded hills in full colour round a misty river, late on a golden afternoon, seen from under a maple.
// Leaves come down all the time, tumbling as they go; now and then a skein of geese crosses the sky. On the hour a gust
// takes hold of the leaves together with the clock's chime.
// The view is a picture (themes/art/autumn-wide.webp and autumn-tall.webp), and so are the leaves (autumn-leaf-0..11.webp),
// all painted by tools/autumn-art.html.
NPScene.register('autumn', function (VW, VH, K) {
  'use strict';
  var R = K.rng(1023), f = function (n) { return Math.round(n * 10) / 10; }, port = VW < VH, V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), P = port ? { w: 1200, h: 1600, u: .7, v: .3 } : { w: 1920, h: 1080, u: .7, v: .3 }, i;
  // The picture covers the screen; what has to be cut off comes mostly from the left and the bottom, so the maple stays.
  var z = Math.max(VW / P.w, VH / P.h), iw = P.w * z, ih = P.h * z, x0 = (VW - iw) * P.u, y0 = (VH - ih) * P.v, hz = y0 + ih * .36;
  var pics = [], leaves = [], gust = 0, mist = [], skein = null, next = 14;
  for (i = 0; i < 12; i++) { var im = new Image(); im.src = '/themes/art/autumn-leaf-' + i + V; pics.push(im); }
  // depth 0 = far and slow, 1 = close: larger and faster
  for (i = 0; i < (K.lite ? 12 : 30); i++) { var q = Math.pow(R(), 1.8); leaves.push({ n: [0, 6, 0, 10, 6, 1, 5, 0, 9, 8, 2, 4][i % 12], x: R() * VW, y: R() * VH, s: 11 + q * 27, v: 24 + q * 46, w: .7 + R() * .9, ph: R() * 6.3, sw: 16 + q * 34, r: R() * 6.3, tw: (R() - .5) * 1.6, fl: .9 + R() * 1.3 }); }
  leaves.sort(function (a, b) { return a.s - b.s; });
  for (i = 0; i < (K.lite ? 3 : 7); i++) mist.push({ x: R() * VW, y: y0 + ih * (.5 + R() * .13), r: 130 + R() * 170, v: 2.5 + R() * 4, a: .05 + R() * .05 });
  function goose(c, x, y, s, up) {   // seen from the side and a little below, wings up or down by `up`
    c.beginPath(); c.moveTo(x + 9 * s, y - .6 * s); c.quadraticCurveTo(x + 4 * s, y - 1.1 * s, x + 1.5 * s, y - .9 * s); c.quadraticCurveTo(x - 1 * s, y - 3.4 * s * up, x - 3.4 * s, y - 7 * s * up); c.quadraticCurveTo(x - 2.8 * s, y - 2.4 * s * up, x - 2.2 * s, y - .2 * s);
    c.quadraticCurveTo(x - 4.4 * s, y, x - 5.6 * s, y - .5 * s); c.quadraticCurveTo(x - 3.4 * s, y + 1.3 * s, x + .4 * s, y + .9 * s); c.quadraticCurveTo(x + 4 * s, y + .5 * s, x + 9 * s, y - .6 * s); c.fill();
  }
  return {
    light: true, bg: '#7c5a34',
    svg: '<image href="/themes/art/autumn-' + (port ? 'tall' : 'wide') + V + '" x="' + f(x0) + '" y="' + f(y0) + '" width="' + f(iw) + '" height="' + f(ih) + '" preserveAspectRatio="none"/>',
    drawBack: function (c, t, dt) {
      mist.forEach(function (m) { var w = VW + m.r * 4, x = (m.x + t * m.v) % w - m.r * 2; c.save(); c.translate(x, m.y); c.scale(2, .28); K.glow(c, 0, 0, m.r, '#ffe9cc', m.a); c.restore(); });
      if (t > next && !skein) { skein = { x: -60, y: hz * (.34 + R() * .3), v: 30 + R() * 8, n: 7 + (R() * 5 | 0) }; next = t + 80 + R() * 120; }
      if (skein) {
        skein.x += skein.v * Math.min(dt || 0, .1); c.fillStyle = 'rgba(48,34,44,.8)';
        for (var k = 0; k < skein.n; k++) { var row = Math.ceil(k / 2), side = k % 2 ? 1 : -1; goose(c, skein.x - row * 19, skein.y - skein.x * .035 + side * row * (side > 0 ? 7 : 4.5) + Math.sin(t * .9 + k) * 1.2, 1.05, Math.sin(t * 5.2 + k * 1.3)); }
        if (skein.x > VW + skein.n * 12 + 30) skein = null;
      }
    },
    draw: function (c, t, dt) {
      dt = Math.min(dt || 0, .1); var on = document.documentElement.classList.contains('ev-hour') ? 1 : 0; gust += (on - gust) * Math.min(1, dt * (on ? .7 : .5));
      var wind = 9 + 7 * Math.sin(t * .17) + 5 * Math.sin(t * .41) + gust * 120;
      leaves.forEach(function (l) {
        var im = pics[l.n], sway = Math.sin(t * l.w + l.ph); l.x += (sway * l.sw - wind * l.s / 20) * dt; l.y += l.v * (1 - .35 * Math.abs(sway) - gust * .45) * dt; l.r += (l.tw + sway * .8 + gust * 1.5) * dt;
        if (l.y > VH + 40) { l.y = -40; l.x = R() * VW * 1.1; } if (l.x < -40) { l.x = VW + 40; } else if (l.x > VW + 60) l.x = -40;
        if (!im.complete || !im.naturalWidth) return; c.save(); c.translate(l.x, l.y); c.rotate(l.r); var flip = Math.cos(t * l.fl * (1 + gust) + l.ph); c.scale(1, Math.sign(flip || 1) * Math.max(.16, Math.abs(flip))); c.globalAlpha = .92; c.drawImage(im, -l.s / 2, -l.s / 2, l.s, l.s); c.restore();
      });
      c.globalAlpha = 1;
    }
  };
});
