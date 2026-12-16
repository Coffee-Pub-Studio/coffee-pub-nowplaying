// 4th of July: red, white and blue fireworks over a lake at night. Pleated bunting fans across the top, a treeline
// with a flag waving on a pole, fireflies over the shore and the fireworks' colours shimmering on the water.
NPScene.register('july4', function (VW, VH, K) {
  var R = K.rng(1776), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); }, i, j, x;
  var defs = '<linearGradient id="j4Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030714"/><stop offset=".6" stop-color="#0a1430"/><stop offset="1" stop-color="#16244a"/></linearGradient>' +
    '<linearGradient id="j4Lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a38"/><stop offset="1" stop-color="#050a18"/></linearGradient>';
  var o = ['<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#j4Sky)"/>'], stars = [];
  for (i = 0; i < Math.round(VW * VH / 9000); i++) { var sx = rn(0, VW), sy = rn(0, VH * 0.7); if (R() < 0.25) stars.push({ x: sx, y: sy, r: rn(0.5, 1.1), c: '#eef3ff' }); else o.push('<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(rn(0.5, 1.2)) + '" fill="#dfe6ff" fill-opacity="' + f(rn(0.2, 0.6)) + '"/>'); }
  var shore = VH - Math.min(VH * 0.2, 170), lakeTop = shore + 10;
  // Far treeline (behind the fireworks' launch point) is in "over", so rockets rise from behind it.
  var ov = [], tl = '<rect x="-10" y="' + f(shore - 14) + '" width="' + f(VW + 20) + '" height="26" fill="#050b18"/>';
  for (x = -10; x <= VW + 10; x += rn(14, 26)) {
    var th = rn(16, 44) + (Math.abs(x / VW - 0.5) > 0.3 ? rn(10, 36) : 0);
    if (R() < 0.3) tl += '<path d="M' + f(x - 12) + ' ' + f(shore) + 'L' + f(x) + ' ' + f(shore - th - 18) + 'L' + f(x + 12) + ' ' + f(shore) + 'z" fill="#050b18"/>';
    else tl += '<ellipse cx="' + f(x) + '" cy="' + f(shore - th * 0.6) + '" rx="' + f(rn(14, 22)) + '" ry="' + f(th * 0.65) + '" fill="#050b18"/>';
  }
  ov.push(tl);
  ov.push('<rect x="0" y="' + f(lakeTop) + '" width="' + f(VW) + '" height="' + f(VH - lakeTop) + '" fill="url(#j4Lake)"/>');
  // Near shore on the left with a flag pole.
  var poleX = K.port ? 70 : 110, poleTop = shore - Math.min(330, VH * 0.42);
  ov.push('<path d="M-10 ' + f(VH + 10) + 'L-10 ' + f(shore + 6) + 'Q' + f(poleX + 80) + ' ' + f(shore - 8) + ' ' + f(poleX + 220) + ' ' + f(VH + 10) + 'z" fill="#03070f"/>' +
    '<rect x="' + f(poleX - 2.5) + '" y="' + f(poleTop) + '" width="5" height="' + f(shore - poleTop + 6) + '" fill="#9aa4b4"/><circle cx="' + f(poleX) + '" cy="' + f(poleTop - 4) + '" r="5" fill="#e3c470"/>');
  // Bunting fans (pleated half-circles) with swags between.
  var fans = '', nF = Math.max(3, Math.round(VW / 380)), step = VW / nF, fr = 46;
  function fan(cx) {
    var g = '', n = 9;
    for (var k = 0; k < n; k++) { var a0 = Math.PI * k / n, a1 = Math.PI * (k + 1) / n; g += '<path d="M' + f(cx) + ' 0L' + f(cx + Math.cos(a0) * fr) + ' ' + f(Math.sin(a0) * fr) + 'L' + f(cx + Math.cos(a1) * fr) + ' ' + f(Math.sin(a1) * fr) + 'z" fill="' + (k % 2 ? '#f4f1ea' : '#c8202f') + '"/>'; }
    g += '<path d="M' + f(cx - fr * 0.42) + ' 0A' + f(fr * 0.42) + ' ' + f(fr * 0.42) + ' 0 0 0 ' + f(cx + fr * 0.42) + ' 0z" fill="#1d3a8a"/>';
    for (k = 0; k < 3; k++) { var a = Math.PI * (k + 0.5) / 3; g += '<circle cx="' + f(cx + Math.cos(a) * fr * 0.26) + '" cy="' + f(Math.sin(a) * fr * 0.26) + '" r="2.2" fill="#fff"/>'; }
    return g;
  }
  for (i = 0; i < nF; i++) {
    var cx = step * (i + 0.5);
    if (i < nF - 1) { var a = cx, b = cx + step; ['#c8202f', '#f4f1ea', '#1d3a8a'].forEach(function (col, k) { fans += '<path d="M' + f(a) + ' ' + (k * 7) + ' Q' + f((a + b) / 2) + ' ' + (70 + k * 7) + ' ' + f(b) + ' ' + (k * 7) + 'L' + f(b) + ' ' + (k * 7 + 7) + ' Q' + f((a + b) / 2) + ' ' + (77 + k * 7) + ' ' + f(a) + ' ' + (k * 7 + 7) + 'z" fill="' + col + '"/>'; }); }
  }
  for (i = 0; i < nF; i++) fans += fan(step * (i + 0.5));
  ov.push(fans);
  // Reflection glints on the lake (canvas), fireflies near the shore.
  var glints = [];
  for (i = 0; i < (K.lite ? 40 : 80); i++) glints.push({ x: rn(0, VW), y: rn(lakeTop + 6, VH), w: rn(6, 24), ph: rn(0, 6.3), sp: rn(0.6, 1.4) });
  var flies = [];
  for (i = 0; i < (K.lite ? 10 : 18); i++) flies.push({ x: rn(0, VW), y: rn(shore - 60, shore + 4), ph: rn(0, 6.3), w: rn(0.2, 0.5), r: rn(14, 36) });
  var cols = ['#ff4d5e', '#ffffff', '#5a8cff', '#ff4d5e', '#9fc0ff'];
  var fw = K.fireworks({ area: { x: VW * 0.08, y: VH * 0.1, w: VW * 0.84, h: VH * 0.32 }, y0: shore - 20, colors: cols, every: [1.6, 3.4], lite: K.lite, size: 1.15, seed: 4 });
  var flash = 0;

  return {
    bg: '#030714', defs: defs, svg: o.join(''), over: ov.join(''),
    drawBack: function (c, t, dt) { c.globalCompositeOperation = 'lighter'; fw(c, t, dt); },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      K.twinkle(c, stars, t);
      for (var k = 0; k < glints.length; k++) {
        var g = glints[k], a = 0.5 + 0.5 * Math.sin(t * g.sp + g.ph), col = cols[k % 3];
        c.globalAlpha = 0.08 + 0.22 * a * a; c.fillStyle = col; c.fillRect(g.x + Math.sin(t * 0.4 + g.ph) * 8, g.y, g.w, 1.6);
      }
      for (k = 0; k < flies.length; k++) { var m = flies[k], aa = 0.5 + 0.5 * Math.sin(t * m.w * 3 + m.ph); K.glow(c, m.x + Math.sin(t * m.w + m.ph) * m.r, m.y + Math.cos(t * m.w * 0.8 + m.ph) * m.r * 0.4, 7, '#e8ff9a', 0.1 + 0.6 * aa * aa); }
      // Flag: 13 stripes and a blue canton, rippling.
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      var fx = poleX + 2.5, fy = poleTop + 6, FW = 120, FH = 66, cols2 = 24, sw = FW / cols2;
      for (var q = 0; q < cols2; q++) {
        var u = q / cols2, y0 = Math.sin(t * 2.4 - u * 7) * 5 * u, y1 = Math.sin(t * 2.4 - (u + 1 / cols2) * 7) * 5 * (u + 1 / cols2), shade = 0.85 + 0.15 * Math.cos(t * 2.4 - u * 7);
        for (var s2 = 0; s2 < 13; s2++) { c.fillStyle = s2 % 2 ? '#f2eee6' : '#b81f2e'; c.fillRect(fx + q * sw, fy + y0 + s2 * FH / 13, sw + 0.6, FH / 13 + 0.6); }
        if (u < 0.42) { c.fillStyle = '#1d3a8a'; c.fillRect(fx + q * sw, fy + y0, sw + 0.6, FH * 7 / 13); }
        c.fillStyle = 'rgba(0,0,0,' + (1 - shade).toFixed(3) + ')'; c.fillRect(fx + q * sw, fy + y0, sw + 0.6, FH);
      }
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (q = 0; q < 12; q++) { var sx2 = fx + 5 + (q % 4) * 12 + ((q / 4 | 0) % 2) * 6, u2 = (sx2 - fx) / FW; c.fillRect(sx2, fy + 5 + (q / 4 | 0) * 11 + Math.sin(t * 2.4 - u2 * 7) * 5 * u2, 2.4, 2.4); }
    }
  };
});
