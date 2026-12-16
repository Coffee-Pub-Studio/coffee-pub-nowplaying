// Thanksgiving: harvest fields at dusk with the last of the sun on the horizon. A garland of autumn leaves across the
// top, a barn with lit windows, hay bales, pumpkins and a cornucopia in front, leaves drifting down and geese passing over.
NPScene.register('thanksgiving', function (VW, VH, K) {
  var R = K.rng(1124), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); }, i, j, x;
  var LC = ['#d9531e', '#e8892a', '#c23a1e', '#e8b33a', '#8a4a1e'];
  var LEAF = 'M0 -14L3 -7L9 -10L7 -3L14 -1L8 3L10 9L3 6L0 14L-3 6L-10 9L-8 3L-14 -1L-7 -3L-9 -10L-3 -7Z';
  var defs = '<linearGradient id="tgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0812"/><stop offset=".5" stop-color="#2a1420"/><stop offset=".85" stop-color="#6a2e1e"/><stop offset="1" stop-color="#a84a1e"/></linearGradient>' +
    '<radialGradient id="tgSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".9"/><stop offset=".25" stop-color="#ff9a4a" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a3a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="tgPump" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f39a3a"/><stop offset="1" stop-color="#b8541a"/></radialGradient>';
  var horizon = VH * 0.74, o = [];
  o.push('<rect width="' + f(VW) + '" height="' + f(horizon + 4) + '" fill="url(#tgSky)"/>');
  var sunX = VW * (K.port ? 0.7 : 0.66);
  o.push('<ellipse cx="' + f(sunX) + '" cy="' + f(horizon) + '" rx="420" ry="220" fill="url(#tgSun)"/><circle cx="' + f(sunX) + '" cy="' + f(horizon + 10) + '" r="40" fill="#ffd08a" fill-opacity=".85"/>');
  var stars = []; for (i = 0; i < Math.round(VW * VH / 30000); i++) stars.push({ x: rn(0, VW), y: rn(0, VH * 0.3), r: rn(0.5, 1), c: '#fff0e0' });
  function hill(y, amp, wl, ph, col) { var d = 'M-10 ' + f(VH + 10); for (var xx = -10; xx <= VW + 20; xx += 20) d += 'L' + f(xx) + ' ' + f(y + Math.sin(xx / wl + ph) * amp + Math.sin(xx / (wl * 0.43) + ph * 2) * amp * 0.35); return '<path d="' + d + 'L' + f(VW + 20) + ' ' + f(VH + 10) + 'z" fill="' + col + '"/>'; }
  function hy(xx, y, amp, wl, ph) { return y + Math.sin(xx / wl + ph) * amp + Math.sin(xx / (wl * 0.43) + ph * 2) * amp * 0.35; }
  o.push(hill(horizon, 10, 320, 0.4, '#2a1a14'));
  // Barn and silo on the horizon.
  var bx = VW * (K.port ? 0.22 : 0.2), by = hy(bx, horizon, 10, 320, 0.4) + 4;
  o.push('<rect x="' + f(bx - 60) + '" y="' + f(by - 70) + '" width="120" height="72" fill="#5a1a14"/><path d="M' + f(bx - 70) + ' ' + f(by - 68) + 'L' + f(bx - 40) + ' ' + f(by - 104) + 'H' + f(bx + 40) + 'L' + f(bx + 70) + ' ' + f(by - 68) + 'z" fill="#3a120e"/>' +
    '<rect x="' + f(bx - 20) + '" y="' + f(by - 40) + '" width="40" height="42" fill="#2a0c0a"/><path d="M' + f(bx - 20) + ' ' + f(by - 40) + 'L' + f(bx + 20) + ' ' + f(by + 2) + 'M' + f(bx + 20) + ' ' + f(by - 40) + 'L' + f(bx - 20) + ' ' + f(by + 2) + '" stroke="#e8d8c0" stroke-opacity=".5" stroke-width="2"/>' +
    '<rect x="' + f(bx - 9) + '" y="' + f(by - 88) + '" width="18" height="14" fill="#ffc46a"/><rect x="' + f(bx + 76) + '" y="' + f(by - 118) + '" width="36" height="120" fill="#4a3a32"/><path d="M' + f(bx + 76) + ' ' + f(by - 118) + 'Q' + f(bx + 94) + ' ' + f(by - 140) + ' ' + f(bx + 112) + ' ' + f(by - 118) + 'z" fill="#5a4a42"/>');
  var lights = [{ x: bx, y: by - 81 }];
  // Field rows and near ground.
  var mid = VH * 0.84;
  o.push(hill(mid, 12, 240, 1.8, '#3a2414'));
  var rows = '';
  for (j = 0; j < 7; j++) { var yy = horizon + 14 + j * (mid - horizon) / 7; rows += '<path d="M0 ' + f(yy) + 'H' + f(VW) + '" stroke="#5a3a1e" stroke-opacity="' + f(0.25 + j * 0.05) + '" stroke-width="' + f(1 + j * 0.4) + '"/>'; }
  o.push(rows);
  // Hay bales on the field
  for (i = 0; i < 4; i++) { x = VW * (0.42 + i * 0.13) + rn(-20, 20); var hyb = hy(x, mid, 12, 240, 1.8) - 2, r = rn(18, 26); o.push('<ellipse cx="' + f(x) + '" cy="' + f(hyb - r) + '" rx="' + f(r * 1.3) + '" ry="' + f(r) + '" fill="#b88a3a"/><ellipse cx="' + f(x - r * 0.7) + '" cy="' + f(hyb - r) + '" rx="' + f(r * 0.5) + '" ry="' + f(r * 0.95) + '" fill="#d9a84a"/><path d="M' + f(x - r * 0.7) + ' ' + f(hyb - r) + 'm-6 0a6 7 0 1 0 12 0a6 7 0 1 0 -12 0" fill="none" stroke="#a07028" stroke-width="1.4"/>'); }
  o.push(hill(VH - 40, 8, 200, 3, '#24160e'));
  // Fence along the near ground
  var fence = '';
  for (x = 10; x < VW; x += 70) { var fy = hy(x, VH - 40, 8, 200, 3); fence += '<rect x="' + f(x - 3) + '" y="' + f(fy - 46) + '" width="6" height="48" fill="#3a2618"/>'; }
  fence += '<path d="M0 ' + f(VH - 70) + 'H' + f(VW) + 'M0 ' + f(VH - 52) + 'H' + f(VW) + '" stroke="#3a2618" stroke-width="5"/>';
  o.push(fence);
  var ov = [];
  // Cornucopia bottom-left spilling fruit, pumpkins bottom-right.
  var cx = K.port ? 40 : 70, cy = VH - 20;
  var cor = '<path d="M' + f(cx - 60) + ' ' + f(cy - 150) + 'C' + f(cx - 40) + ' ' + f(cy - 60) + ' ' + f(cx + 60) + ' ' + f(cy - 20) + ' ' + f(cx + 190) + ' ' + f(cy - 30) + 'C' + f(cx + 220) + ' ' + f(cy - 110) + ' ' + f(cx + 130) + ' ' + f(cy - 150) + ' ' + f(cx + 60) + ' ' + f(cy - 120) + 'C' + f(cx + 20) + ' ' + f(cy - 104) + ' ' + f(cx - 30) + ' ' + f(cy - 120) + ' ' + f(cx - 60) + ' ' + f(cy - 150) + 'z" fill="#a8743a"/>';
  for (i = 0; i < 6; i++) cor += '<path d="M' + f(cx - 30 + i * 36) + ' ' + f(cy - 128 + i * 6 - (i > 3 ? 14 : 0)) + 'q' + f(10) + ' ' + f(40) + ' ' + f(-4) + ' ' + f(80 - i * 6) + '" fill="none" stroke="#7a4f22" stroke-width="3"/>';
  cor += '<ellipse cx="' + f(cx + 160) + '" cy="' + f(cy - 90) + '" rx="40" ry="56" fill="#5a3418"/>';
  // fruit: apples, grapes, gourds, corn
  cor += '<circle cx="' + f(cx + 214) + '" cy="' + f(cy - 34) + '" r="22" fill="#b8241e"/><circle cx="' + f(cx + 206) + '" cy="' + f(cy - 42) + '" r="6" fill="#fff" fill-opacity=".25"/>' +
    '<ellipse cx="' + f(cx + 250) + '" cy="' + f(cy - 24) + '" rx="30" ry="20" fill="#e8a83a"/><path d="M' + f(cx + 270) + ' ' + f(cy - 34) + 'q14 -12 22 -6" stroke="#4a6a2a" stroke-width="4" fill="none"/>';
  for (i = 0; i < 12; i++) cor += '<circle cx="' + f(cx + 176 + (i % 4) * 11 + ((i / 4 | 0) % 2) * 5) + '" cy="' + f(cy - 76 + (i / 4 | 0) * 10) + '" r="7" fill="#5a2a6a"/>';
  cor += '<ellipse cx="' + f(cx + 150) + '" cy="' + f(cy - 112) + '" rx="12" ry="40" fill="#e8c24a" transform="rotate(-50 ' + f(cx + 150) + ' ' + f(cy - 112) + ')"/><path d="M' + f(cx + 168) + ' ' + f(cy - 96) + 'q30 -6 40 10q-26 -2 -40 -10z" fill="#9aa04a"/>';
  function pumpkin(px, py, r, h) { var g = ''; for (var k = -2; k <= 2; k++) g += '<ellipse cx="' + f(px + k * r * 0.38) + '" cy="' + f(py - h / 2) + '" rx="' + f(r * (0.62 - Math.abs(k) * 0.06)) + '" ry="' + f(h / 2) + '" fill="url(#tgPump)" stroke="#8a3a12" stroke-width="1.2"/>'; return g + '<path d="M' + f(px - 3) + ' ' + f(py - h + 2) + 'q-2 -16 8 -22" stroke="#4a5a22" stroke-width="6" fill="none" stroke-linecap="round"/>'; }
  var pk = VW - (K.port ? 90 : 140);
  cor += pumpkin(pk, VH - 8, 64, 86) + pumpkin(pk - 110, VH - 6, 42, 56) + pumpkin(pk + 70, VH - 4, 34, 44);
  // wheat sheaf beside the pumpkins
  for (i = 0; i < 9; i++) { var wx = pk - 180 + i * 4, wa = (i - 4) * 4; cor += '<path d="M' + f(wx) + ' ' + f(VH) + 'l' + f(wa * 1.2) + ' -110" stroke="#c9a25a" stroke-width="2.4"/><ellipse cx="' + f(wx + wa * 1.2) + '" cy="' + f(VH - 118) + '" rx="4" ry="13" fill="#d9b25a" transform="rotate(' + wa + ' ' + f(wx + wa * 1.2) + ' ' + f(VH - 118) + ')"/>'; }
  ov.push(cor);
  // Leaf garland across the top.
  var gar = '', gn = Math.max(2, Math.round(VW / 560)), gs = VW / gn;
  for (i = 0; i < gn; i++) {
    var x0 = i * gs; gar += '<path d="M' + f(x0) + ' 0 Q' + f(x0 + gs / 2) + ' 110 ' + f(x0 + gs) + ' 0" fill="none" stroke="#4a2e1a" stroke-width="3"/>';
    for (j = 0; j < 22; j++) { var u = j / 21, lx = x0 + gs * u, ly = 2 * u * (1 - u) * 110; gar += '<path d="' + LEAF + '" fill="' + LC[(i * 7 + j) % LC.length] + '" transform="translate(' + f(lx + rn(-4, 4)) + ' ' + f(ly + rn(-2, 6)) + ') rotate(' + ((R() * 360) | 0) + ') scale(' + f(rn(0.9, 1.4)) + ')"/>'; if (j % 5 === 2) gar += '<circle cx="' + f(lx) + '" cy="' + f(ly + 10) + '" r="5" fill="#a8341e"/>'; }
  }
  ov.push(gar);

  var LP = typeof Path2D !== 'undefined' ? new Path2D(LEAF) : null, leaves = [];
  for (i = 0; i < (K.lite ? 14 : 28); i++) leaves.push({ x: rn(0, VW), y: rn(-VH, VH), v: rn(18, 34), r: rn(0, 6.3), vr: rn(-1.6, 1.6), ph: rn(0, 6.3), sw: rn(20, 50), w: rn(0.3, 0.6), s: rn(0.7, 1.3), c: LC[i % LC.length] });
  var geese = null, nextGeese = 0;

  return {
    bg: '#0d0812', defs: defs, svg: o.join(''), over: ov.join(''),
    drawBack: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter'; K.twinkle(c, stars, t);
      K.glow(c, sunX, horizon, 180, '#ff9a4a', 0.18 + 0.04 * Math.sin(t * 0.3));
      c.globalCompositeOperation = 'source-over';
      if (!nextGeese) nextGeese = t + 5 + Math.random() * 10;
      if (!geese && t > nextGeese) geese = { x: -120, y: VH * (0.22 + Math.random() * 0.2), d: 1 };
      if (geese) {
        geese.x += 40 * dt; if (geese.x > VW + 200) { geese = null; nextGeese = t + 40 + Math.random() * 40; return; }
        c.strokeStyle = '#1a0e10'; c.lineWidth = 2; c.lineCap = 'round';
        for (var k = 0; k < 7; k++) {
          var row = Math.ceil(k / 2), side = k % 2 ? 1 : -1, gx = geese.x - row * 26, gy = geese.y + side * row * 16 + Math.sin(t * 0.8) * 4, fl = Math.sin(t * 6 + k) * 5;
          c.beginPath(); c.moveTo(gx - 10, gy - fl); c.quadraticCurveTo(gx - 4, gy - 2, gx, gy); c.quadraticCurveTo(gx + 4, gy - 2, gx + 10, gy - fl); c.stroke();
          c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 8, gy - 1); c.stroke();
        }
      }
    },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      for (var k = 0; k < lights.length; k++) K.glow(c, lights[k].x, lights[k].y, 34, '#ffbe5a', 0.4 + 0.05 * Math.sin(t * 1.1));
      c.globalCompositeOperation = 'source-over';
      if (!LP) return;
      for (k = 0; k < leaves.length; k++) {
        var p = leaves[k]; p.y += p.v * dt; p.r += p.vr * dt; if (p.y > VH + 20) { p.y = -20; p.x = Math.random() * VW; }
        c.save(); c.translate(p.x + Math.sin(t * p.w + p.ph) * p.sw, p.y); c.rotate(p.r); c.scale(p.s * (0.3 + 0.7 * Math.abs(Math.cos(t * 1.1 + p.ph))), p.s);
        c.globalAlpha = 0.92; c.fillStyle = p.c; c.fill(LP); c.restore();
      }
      c.globalAlpha = 1;
    }
  };
});
