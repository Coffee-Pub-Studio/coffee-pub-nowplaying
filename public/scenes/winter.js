// Winter Wonderland: a quiet snowy night with no holiday decorations, for the weeks after Christmas. Rolling snowy
// hills, snow-laden pines, a frozen pond catching the moonlight, twinkling stars and gently falling snow.
// Original drawing.
NPScene.register('winter', function (VW, VH, K) {
  var R = K.rng(2112), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); }, i;
  var defs = '<linearGradient id="wwSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1730"/><stop offset=".55" stop-color="#1f3a63"/><stop offset="1" stop-color="#5b7fae"/></linearGradient>' +
    '<radialGradient id="wwMoon" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe9f5"/></radialGradient>' +
    '<radialGradient id="wwHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfe2ff" stop-opacity=".35"/><stop offset="1" stop-color="#cfe2ff" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="wwIceP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bcd8f0"/><stop offset=".5" stop-color="#e8f4ff"/><stop offset="1" stop-color="#9ec3e6"/></linearGradient>' +
    '<linearGradient id="wwHill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d9ee"/><stop offset="1" stop-color="#9fb7d6"/></linearGradient>' +
    '<linearGradient id="wwHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eff9"/><stop offset="1" stop-color="#c3d4ea"/></linearGradient>' +
    '<linearGradient id="wwHill3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dce8f5"/></linearGradient>';
  var o = ['<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#wwSky)"/>'], stars = [];
  for (i = 0; i < Math.round(VW * VH / 9000); i++) {
    var sx = rn(0, VW), sy = rn(0, VH * 0.55);
    if (R() < 0.3) stars.push({ x: sx, y: sy, r: rn(0.6, 1.3), c: '#e8f0ff' });
    else o.push('<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(rn(0.6, 1.4)) + '" fill="#ffffff" opacity="' + f(rn(0.3, 0.8)) + '"/>');
  }
  var mx = VW * (K.port ? 0.72 : 0.8), my = VH * (K.port ? 0.16 : 0.2);
  o.push('<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="190" fill="url(#wwHalo)"/><circle cx="' + f(mx) + '" cy="' + f(my) + '" r="62" fill="url(#wwMoon)"/>');
  function hy(x, y, amp, wl, ph) { return y + Math.sin(x / wl + ph) * amp + Math.sin(x / (wl * 0.41) + ph * 1.7) * amp * 0.3; }
  function hill(y, amp, wl, ph, fill) {
    var d = 'M-10 ' + f(VH + 10);
    for (var x = -10; x <= VW + 20; x += 20) d += 'L' + f(x) + ' ' + f(hy(x, y, amp, wl, ph));
    return '<path d="' + d + 'L' + f(VW + 20) + ' ' + f(VH + 10) + 'Z" fill="' + fill + '"/>';
  }
  // A snow-laden pine: dark tiers with white snow caps.
  function pine(x, y, h) {
    var w = h * 0.42, s = '<rect x="' + f(x - h * 0.03) + '" y="' + f(y - h * 0.1) + '" width="' + f(h * 0.06) + '" height="' + f(h * 0.12) + '" fill="#3b2a22"/>';
    for (var t = 0; t < 3; t++) {
      var ty = y - h * 0.08 - t * h * 0.27, tw = w * (1 - t * 0.24), th = h * 0.42;
      s += '<path d="M' + f(x) + ' ' + f(ty - th) + 'L' + f(x + tw / 2) + ' ' + f(ty) + 'L' + f(x - tw / 2) + ' ' + f(ty) + 'Z" fill="#1d4a44"/>' +
        '<path d="M' + f(x) + ' ' + f(ty - th) + 'L' + f(x + tw * 0.3) + ' ' + f(ty - th * 0.42) + 'Q' + f(x + tw * 0.12) + ' ' + f(ty - th * 0.34) + ' ' + f(x) + ' ' + f(ty - th * 0.44) +
        'Q' + f(x - tw * 0.12) + ' ' + f(ty - th * 0.34) + ' ' + f(x - tw * 0.3) + ' ' + f(ty - th * 0.42) + 'Z" fill="#f4f9ff"/>' +
        '<path d="M' + f(x - tw / 2) + ' ' + f(ty) + 'Q' + f(x) + ' ' + f(ty - h * 0.05) + ' ' + f(x + tw / 2) + ' ' + f(ty) + 'Q' + f(x) + ' ' + f(ty - h * 0.015) + ' ' + f(x - tw / 2) + ' ' + f(ty) + 'Z" fill="#eef5ff"/>';
    }
    return s;
  }
  var y1 = VH * 0.62, y2 = VH * 0.72, y3 = VH * 0.84;
  o.push(hill(y1, 26, 260, 1.3, 'url(#wwHill1)'));
  // Distant pines along the far ridge.
  for (i = 0; i < Math.round(VW / 38); i++) { var px = rn(-20, VW + 20); o.push(pine(px, hy(px, y1, 26, 260, 1.3) + 6, rn(34, 60))); }
  o.push(hill(y2, 22, 340, 4.1, 'url(#wwHill2)'));
  // Frozen pond in the middle ground.
  var pcx = VW * (K.port ? 0.5 : 0.42), pcy = VH * 0.8, prx = Math.min(VW * 0.24, 330), pry = 34;
  o.push('<ellipse cx="' + f(pcx) + '" cy="' + f(pcy) + '" rx="' + f(prx + 10) + '" ry="' + f(pry + 6) + '" fill="#f6faff"/>' +
    '<ellipse cx="' + f(pcx) + '" cy="' + f(pcy) + '" rx="' + f(prx) + '" ry="' + pry + '" fill="url(#wwIceP)"/>' +
    '<path d="M' + f(pcx - prx * 0.6) + ' ' + f(pcy - 6) + 'Q' + f(pcx - prx * 0.1) + ' ' + f(pcy - 16) + ' ' + f(pcx + prx * 0.5) + ' ' + f(pcy - 4) + '" stroke="#ffffff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>' +
    '<path d="M' + f(pcx - prx * 0.3) + ' ' + f(pcy + 12) + 'Q' + f(pcx + prx * 0.1) + ' ' + f(pcy + 6) + ' ' + f(pcx + prx * 0.45) + ' ' + f(pcy + 14) + '" stroke="#ffffff" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>');
  // Near pines at the sides, framing the view.
  var near = [[VW * 0.04, 1.05], [VW * 0.11, 0.8], [VW * 0.9, 0.95], [VW * 0.97, 1.15], [VW * 0.83, 0.7]];
  var ov = [hill(y3, 18, 420, 2.6, 'url(#wwHill3)')];
  near.forEach(function (p) { ov.push(pine(p[0], hy(p[0], y3, 18, 420, 2.6) + 20, 300 * p[1])); });
  // Falling snow: slow flakes drifting on a breeze, drawn above the scrim so they stay bright.
  var flakes = [], N = K.lite ? 70 : 160;
  for (i = 0; i < N; i++) flakes.push({ x: rn(0, VW), y: rn(0, VH), r: rn(1, 3.2), v: rn(18, 46), w: rn(0, 6.28), a: rn(0.5, 0.95) });
  return {
    bg: '#0b1730', defs: defs, svg: o.join(''), over: ov.join(''),
    draw: function (c, t, dt) {
      dt = Math.min(dt || 0, 0.1);
      c.globalCompositeOperation = 'lighter'; K.twinkle(c, stars, t); c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#ffffff';
      for (var k = 0; k < flakes.length; k++) {
        var p = flakes[k]; p.y += p.v * dt; p.x += Math.sin(t * 0.6 + p.w) * 10 * dt + 6 * dt;
        if (p.y > VH + 5) { p.y = -5; p.x = rn(0, VW); } if (p.x > VW + 5) p.x = -5;
        c.globalAlpha = p.a; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill();
      }
      c.globalAlpha = 1;
    }
  };
});
