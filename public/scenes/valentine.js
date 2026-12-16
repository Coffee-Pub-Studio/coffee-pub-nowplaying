// Valentine's Day: a deep rose evening. Heart string-lights with paper hearts swaying beneath, soft hearts rising
// slowly, a few rose petals drifting down, rose bouquets in the bottom corners and candles flickering.
NPScene.register('valentine', function (VW, VH, K) {
  var R = K.rng(214), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); }, i, j;
  function heartD(cx, cy, s) { // heart path centred on cx,cy, width ~2s
    return 'M' + f(cx) + ' ' + f(cy + s * 0.9) + 'C' + f(cx - s * 1.3) + ' ' + f(cy + s * 0.1) + ' ' + f(cx - s * 1.05) + ' ' + f(cy - s * 0.95) + ' ' + f(cx) + ' ' + f(cy - s * 0.45) +
      'C' + f(cx + s * 1.05) + ' ' + f(cy - s * 0.95) + ' ' + f(cx + s * 1.3) + ' ' + f(cy + s * 0.1) + ' ' + f(cx) + ' ' + f(cy + s * 0.9) + 'z';
  }
  var HP = typeof Path2D !== 'undefined' ? new Path2D(heartD(0, 0, 10)) : null;
  var defs = '<linearGradient id="vaSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14040c"/><stop offset=".55" stop-color="#2a0817"/><stop offset="1" stop-color="#4a0f27"/></linearGradient>' +
    '<radialGradient id="vaGlow" cx=".5" cy="1.05" r=".7"><stop offset="0" stop-color="#ff5a8a" stop-opacity=".22"/><stop offset="1" stop-color="#ff5a8a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="vaRose" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#e2324f"/><stop offset="1" stop-color="#7a0b22"/></radialGradient>';
  var o = ['<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#vaSky)"/><rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#vaGlow)"/>'];
  // Faint lace-heart pattern on the wall
  for (i = 0; i < Math.round(VW * VH / 26000); i++) o.push('<path d="' + heartD(rn(0, VW), rn(0, VH), rn(6, 16)) + '" fill="#ff8fb0" fill-opacity="' + f(rn(0.025, 0.06)) + '"/>');
  var ov = [], bulbs = [], hang = [];
  // Heart string-lights (2-3 swags) with paper hearts hanging on threads (drawn on canvas so they sway).
  var n = Math.max(2, Math.round(VW / 500)), seg = VW / n, s = '';
  for (i = 0; i < n; i++) {
    var x0 = i * seg; s += '<path d="M' + f(x0) + ' 6 Q' + f(x0 + seg / 2) + ' 96 ' + f(x0 + seg) + ' 6" fill="none" stroke="#3a1a22" stroke-width="1.6"/>';
    for (j = 1; j < 10; j++) {
      var u = j / 10, bx = x0 + seg * u, by = 6 + 2 * u * (1 - u) * 90;
      s += '<path d="' + heartD(bx, by + 5, 3.4) + '" fill="#7a3040"/>'; bulbs.push({ x: bx, y: by + 5, r: 2.6, c: ['#ff6f91', '#ffd1dc', '#ff3d6e'][(i * 10 + j) % 3] });
      if (j % 3 === 2) hang.push({ x: bx, y: by + 8, len: 26 + (j % 2) * 30 + R() * 16, s: 12 + R() * 6, c: ['#e83a5f', '#f6b3c4', '#c81d4a', '#fff0f3'][(i + j) % 4], ph: R() * 6.3, w: 0.5 + R() * 0.4 });
    }
  }
  ov.push(s);
  // Rose bouquets in the bottom corners.
  function rose(cx, cy, r) {
    var g = '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="url(#vaRose)"/>';
    for (var k = 0; k < 3; k++) { var rr = r * (0.8 - k * 0.22); g += '<path d="M' + f(cx - rr) + ' ' + f(cy + rr * 0.1) + 'a' + f(rr) + ' ' + f(rr * 0.85) + ' 0 0 1 ' + f(rr * 1.9) + ' ' + f(-rr * 0.3) + '" fill="none" stroke="#5a0618" stroke-opacity=".55" stroke-width="' + f(Math.max(1.2, r * 0.08)) + '" transform="rotate(' + (k * 70 - 20) + ' ' + f(cx) + ' ' + f(cy) + ')"/>'; }
    return g + '<circle cx="' + f(cx - r * 0.3) + '" cy="' + f(cy - r * 0.35) + '" r="' + f(r * 0.18) + '" fill="#ff8aa0" fill-opacity=".35"/>';
  }
  function leaf(x, y, a, l) { return '<path d="M0 0 Q' + f(l * 0.5) + ' ' + f(-l * 0.32) + ' ' + f(l) + ' 0 Q' + f(l * 0.5) + ' ' + f(l * 0.32) + ' 0 0z" fill="#1f4a2a" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + a + ')"/>'; }
  function bouquet(bx, by, dir) {
    var g = '', heads = [];
    for (var k = 0; k < 7; k++) heads.push([bx + dir * rn(-10, 150), by - rn(60, 210), rn(22, 34)]);
    heads.sort(function (a, b) { return a[1] - b[1]; });
    heads.forEach(function (h) { g += '<path d="M' + f(bx + dir * 40) + ' ' + f(VH + 10) + ' Q' + f((bx + h[0]) / 2) + ' ' + f((by + h[1]) / 2 + 40) + ' ' + f(h[0]) + ' ' + f(h[1]) + '" fill="none" stroke="#1d3e22" stroke-width="4"/>'; });
    for (var q = 0; q < 10; q++) g += leaf(bx + dir * rn(0, 150), by - rn(10, 150), rn(-160, -20), rn(26, 40));
    heads.forEach(function (h) { g += rose(h[0], h[1], h[2]); });
    // baby's breath
    for (q = 0; q < 26; q++) g += '<circle cx="' + f(bx + dir * rn(-20, 180)) + '" cy="' + f(by - rn(30, 240)) + '" r="' + f(rn(1.5, 3)) + '" fill="#fff3f6" fill-opacity=".8"/>';
    return g;
  }
  var bb = VH + 20;
  ov.push(bouquet(K.port ? -20 : 10, bb, 1) + bouquet(VW - (K.port ? -20 : 10), bb, -1));
  // Candles (bottom, inside the bouquets)
  var flames = [], cs = '';
  [[K.port ? 190 : 230, 64], [K.port ? 224 : 270, 44], [VW - (K.port ? 200 : 250), 56]].forEach(function (cd) {
    var x = cd[0], h = cd[1], top = VH - 8 - h; cs += '<rect x="' + f(x - 11) + '" y="' + f(top) + '" width="22" height="' + h + '" rx="3" fill="#f6e6dc"/><rect x="' + f(x + 2) + '" y="' + f(top) + '" width="9" height="' + h + '" fill="#000" fill-opacity=".1"/><ellipse cx="' + f(x) + '" cy="' + f(top) + '" rx="11" ry="3" fill="#fff6ef"/><line x1="' + f(x) + '" y1="' + f(top) + '" x2="' + f(x) + '" y2="' + f(top - 6) + '" stroke="#2a1a10" stroke-width="1.4"/>';
    flames.push({ x: x, y: top - 10, ph: R() * 6.3 });
  });
  ov.push(cs);

  var rising = [], petals = [], cols = ['#ff5c85', '#ff9ab3', '#e8264f', '#ffd1dc'];
  for (i = 0; i < (K.lite ? 12 : 22); i++) rising.push({ x: rn(0, VW), y: rn(0, VH + 200), v: rn(10, 22), s: rn(0.6, 1.6), ph: rn(0, 6.3), w: rn(0.3, 0.7), c: cols[i % cols.length] });
  for (i = 0; i < (K.lite ? 8 : 16); i++) petals.push({ x: rn(0, VW), y: rn(-VH, VH), v: rn(14, 26), r: rn(0, 6.3), vr: rn(-1.5, 1.5), ph: rn(0, 6.3), sw: rn(14, 30) });
  var bokeh = [];
  for (i = 0; i < (K.lite ? 8 : 14); i++) bokeh.push({ x: rn(0, VW), y: rn(VH * 0.15, VH * 0.85), r: rn(30, 70), ph: rn(0, 6.3), vx: rn(-4, 4), c: cols[i % 3] });

  return {
    bg: '#14040c', defs: defs, svg: o.join(''), over: ov.join(''),
    drawBack: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      for (var k = 0; k < bokeh.length; k++) { var b = bokeh[k]; b.x += b.vx * dt; if (b.x < -80) b.x = VW + 80; if (b.x > VW + 80) b.x = -80; K.glow(c, b.x, b.y + Math.sin(t * 0.2 + b.ph) * 20, b.r, b.c, 0.1 + 0.05 * Math.sin(t * 0.4 + b.ph)); }
      c.globalCompositeOperation = 'source-over';
      if (!HP) return;
      for (k = 0; k < rising.length; k++) {
        var p = rising[k]; p.y -= p.v * dt; if (p.y < -40) { p.y = VH + 40; p.x = Math.random() * VW; }
        var fade = Math.min(1, (VH + 40 - p.y) / 200) * Math.min(1, (p.y + 40) / 260);
        c.save(); c.translate(p.x + Math.sin(t * p.w + p.ph) * 18, p.y); c.rotate(Math.sin(t * p.w * 1.3 + p.ph) * 0.25); c.scale(p.s, p.s);
        c.globalAlpha = 0.5 * fade; c.fillStyle = p.c; c.fill(HP); c.restore();
      }
      c.globalAlpha = 1;
    },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      K.twinkle(c, bulbs, t);
      for (var k = 0; k < flames.length; k++) {
        var fl = flames[k], fk = 0.85 + 0.1 * Math.sin(t * 8 + fl.ph) + 0.06 * Math.sin(t * 15 + fl.ph * 2);
        K.glow(c, fl.x, fl.y, 60, '#ffae5a', 0.32 * fk);
        c.globalAlpha = 1; c.fillStyle = 'rgba(255,180,80,0.9)'; c.beginPath(); c.moveTo(fl.x, fl.y - 14 * fk); c.quadraticCurveTo(fl.x + 6, fl.y - 2, fl.x, fl.y + 5); c.quadraticCurveTo(fl.x - 6, fl.y - 2, fl.x, fl.y - 14 * fk); c.fill();
        c.fillStyle = 'rgba(255,250,220,0.9)'; c.beginPath(); c.ellipse(fl.x, fl.y + 1, 2.2, 4.5 * fk, 0, 0, 6.283); c.fill();
      }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      if (!HP) return;
      for (k = 0; k < hang.length; k++) {
        var h = hang[k], a = Math.sin(t * h.w + h.ph) * 0.12, ex = h.x + Math.sin(a) * h.len, ey = h.y + Math.cos(a) * h.len;
        c.strokeStyle = 'rgba(240,200,210,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(ex, ey); c.stroke();
        c.save(); c.translate(ex, ey + h.s * 0.7); c.rotate(-a); c.scale(h.s / 10 * Math.max(0.35, Math.abs(Math.cos(t * h.w * 0.7 + h.ph))), h.s / 10);
        c.fillStyle = h.c; c.fill(HP); c.restore();
      }
      for (k = 0; k < petals.length; k++) {
        var p = petals[k]; p.y += p.v * dt; p.r += p.vr * dt; if (p.y > VH + 20) { p.y = -20; p.x = Math.random() * VW; }
        c.save(); c.translate(p.x + Math.sin(t * 0.6 + p.ph) * p.sw, p.y); c.rotate(p.r); c.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(t * 1.4 + p.ph)));
        c.globalAlpha = 0.85; c.fillStyle = '#c8173f'; c.beginPath(); c.ellipse(0, 0, 7, 5, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,140,160,0.35)'; c.beginPath(); c.ellipse(-2, -1.5, 3, 2, 0, 0, 6.283); c.fill(); c.restore();
      }
      c.globalAlpha = 1;
    }
  };
});
