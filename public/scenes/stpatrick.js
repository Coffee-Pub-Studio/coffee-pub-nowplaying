// St Patrick's Day: green hills at dusk under a faint rainbow that ends in a pot of gold (coins glint), stone walls,
// a cottage with a lit window, green/white/gold bunting, shamrocks drifting down and golden motes over the grass.
NPScene.register('stpatrick', function (VW, VH, K) {
  var R = K.rng(317), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); }, i, j;
  var defs = '<linearGradient id="spSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03110d"/><stop offset=".55" stop-color="#0a2a22"/><stop offset="1" stop-color="#2a4a3a"/></linearGradient>' +
    '<linearGradient id="spGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".6" stop-color="#d9a12a"/><stop offset="1" stop-color="#a8741a"/></linearGradient>' +
    '<radialGradient id="spPot" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#0c0c0c"/></radialGradient>';
  var o = ['<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#spSky)"/>'], stars = [];
  for (i = 0; i < Math.round(VW * VH / 16000); i++) { var sx = rn(0, VW), sy = rn(0, VH * 0.5); if (R() < 0.3) stars.push({ x: sx, y: sy, r: rn(0.5, 1), c: '#eafff4' }); else o.push('<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(rn(0.5, 1.1)) + '" fill="#dff7ea" fill-opacity="' + f(rn(0.2, 0.5)) + '"/>'); }
  // Rainbow: soft bands from the left sky down to the pot of gold on the right.
  var potX = VW - (K.port ? 120 : 190), potY = VH - 70, rcx = K.port ? potX - VW * 0.42 : potX - VW * 0.36, rr = Math.hypot(potX - rcx, VH * 0.42), rb = '';
  ['#ff5a5a', '#ff9f43', '#ffe066', '#5fd38a', '#4aa8ff', '#9b6bff'].forEach(function (col, k) { var r = rr - k * 14; rb += '<path d="M' + f(rcx - r) + ' ' + f(potY) + ' A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(rcx + r) + ' ' + f(potY) + '" fill="none" stroke="' + col + '" stroke-width="15" stroke-opacity=".16"/>'; });
  o.push('<g filter="url(#spBlur)">' + rb + '</g>'); defs += '<filter id="spBlur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>';
  // Rolling hills, far to near.
  function hill(y, amp, wl, ph, col) { var d = 'M-10 ' + f(VH + 10); for (var x = -10; x <= VW + 20; x += 20) d += 'L' + f(x) + ' ' + f(y + Math.sin(x / wl + ph) * amp + Math.sin(x / (wl * 0.43) + ph * 2) * amp * 0.35); return '<path d="' + d + 'L' + f(VW + 20) + ' ' + f(VH + 10) + 'z" fill="' + col + '"/>'; }
  var h1 = VH * 0.66, h2 = VH * 0.76, h3 = VH * 0.86;
  o.push(hill(h1, 26, 260, 1, '#0f3a2a') + hill(h2, 22, 210, 2.4, '#124a32') + hill(h3, 18, 170, 4, '#155a3a'));
  // Stone walls on the middle hill.
  var wall = '';
  for (x = 20; x < VW; x += rn(260, 420)) { var wl = rn(120, 220); for (var q = 0; q < wl; q += 9) { var yy = h2 + Math.sin((x + q) / 210 + 2.4) * 22 + Math.sin((x + q) / 90.3 + 4.8) * 7.7 - 4; wall += '<ellipse cx="' + f(x + q) + '" cy="' + f(yy) + '" rx="5.5" ry="3.6" fill="#3d4a44"/>'; } }
  o.push(wall);
  // Cottage on the far hill (left) with a lit window.
  var cx = K.port ? VW * 0.2 : VW * 0.14, cy = h1 + Math.sin(cx / 260 + 1) * 26 + Math.sin(cx / 111.8 + 2) * 9 + 4;
  o.push('<rect x="' + f(cx - 40) + '" y="' + f(cy - 34) + '" width="80" height="36" fill="#e8e2d2"/><path d="M' + f(cx - 48) + ' ' + f(cy - 32) + 'L' + f(cx - 30) + ' ' + f(cy - 62) + 'H' + f(cx + 30) + 'L' + f(cx + 48) + ' ' + f(cy - 32) + 'z" fill="#8a6a3a"/>' +
    '<rect x="' + f(cx + 18) + '" y="' + f(cy - 76) + '" width="10" height="18" fill="#6a6a6a"/><rect x="' + f(cx - 8) + '" y="' + f(cy - 22) + '" width="16" height="24" fill="#2a6a3a"/>' +
    '<rect x="' + f(cx - 32) + '" y="' + f(cy - 26) + '" width="14" height="12" fill="#ffd36e"/><rect x="' + f(cx + 18) + '" y="' + f(cy - 26) + '" width="14" height="12" fill="#ffd36e"/>');
  var glows = [{ x: cx - 25, y: cy - 20 }, { x: cx + 25, y: cy - 20 }], chim = { x: cx + 23, y: cy - 78 };
  // Foreground clover patches.
  function clover(x, y, s, col) { var g = ''; for (var k = 0; k < 3; k++) { var a = -90 + k * 120; g += '<path d="M0 0C-7 -6 -7 -15 0 -12C7 -15 7 -6 0 0z" fill="' + col + '" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + a + ') scale(' + f(s) + ')"/>'; } return g + '<path d="M' + f(x) + ' ' + f(y) + 'q2 ' + f(8 * s) + ' ' + f(-2 * s) + ' ' + f(14 * s) + '" fill="none" stroke="' + col + '" stroke-width="' + f(1.4 * s) + '"/>'; }
  var cl = ''; for (i = 0; i < Math.round(VW / 22); i++) { var x = rn(0, VW); cl += clover(x, VH - rn(4, 40), rn(1.1, 2.2), R() < 0.5 ? '#2f8f4e' : '#3fae5e'); }
  o.push(cl);
  var ov = [];
  // Pot of gold with coins heaped on top.
  var pot = '<ellipse cx="' + f(potX) + '" cy="' + f(potY + 54) + '" rx="78" ry="10" fill="#000" fill-opacity=".35"/>' +
    '<path d="M' + f(potX - 62) + ' ' + f(potY - 4) + 'C' + f(potX - 84) + ' ' + f(potY + 40) + ' ' + f(potX - 50) + ' ' + f(potY + 56) + ' ' + f(potX) + ' ' + f(potY + 56) + 'C' + f(potX + 50) + ' ' + f(potY + 56) + ' ' + f(potX + 84) + ' ' + f(potY + 40) + ' ' + f(potX + 62) + ' ' + f(potY - 4) + 'z" fill="url(#spPot)"/>';
  var glints = [];
  for (i = 0; i < 34; i++) { var a = R() * Math.PI, rx = Math.cos(a) * rn(0, 58), ry = -Math.sin(a) * rn(0, 30); pot += '<ellipse cx="' + f(potX + rx) + '" cy="' + f(potY - 4 + ry) + '" rx="9" ry="5" fill="url(#spGold)" stroke="#8a5a10" stroke-width=".8"/>'; if (i % 4 === 0) glints.push({ x: potX + rx, y: potY - 6 + ry, r: 2.2, c: '#fff1b0' }); }
  pot += '<rect x="' + f(potX - 70) + '" y="' + f(potY - 10) + '" width="140" height="13" rx="6" fill="#222"/><rect x="' + f(potX - 70) + '" y="' + f(potY - 10) + '" width="140" height="4" rx="2" fill="#fff" fill-opacity=".08"/>';
  for (i = 0; i < 6; i++) pot += '<ellipse cx="' + f(potX - 110 + i * 22 + (i > 2 ? 140 : 0) - (i > 2 ? 66 : 0)) + '" cy="' + f(potY + 54) + '" rx="8" ry="3.5" fill="url(#spGold)"/>';
  ov.push(pot);
  // Bunting: green, white and gold pennants.
  var bnt = '', n = Math.max(2, Math.round(VW / 520)), seg = VW / n, PC = ['#1f9a4e', '#f3f0e6', '#e0a82e'];
  for (i = 0; i < n; i++) {
    var x0 = i * seg; bnt += '<path d="M' + f(x0) + ' 0 Q' + f(x0 + seg / 2) + ' 64 ' + f(x0 + seg) + ' 0" fill="none" stroke="#d8d0b8" stroke-opacity=".7" stroke-width="1.6"/>';
    var m = Math.round(seg / 34);
    for (j = 0; j < m; j++) { var u0 = (j + 0.15) / m, u1 = (j + 0.85) / m, ax = x0 + seg * u0, bx = x0 + seg * u1, ay = 2 * u0 * (1 - u0) * 64, by = 2 * u1 * (1 - u1) * 64; bnt += '<path d="M' + f(ax) + ' ' + f(ay) + 'L' + f(bx) + ' ' + f(by) + 'L' + f((ax + bx) / 2) + ' ' + f((ay + by) / 2 + 30) + 'z" fill="' + PC[(i * m + j) % 3] + '"/>'; }
  }
  ov.push(bnt);

  var sh = [], motes = [];
  for (i = 0; i < (K.lite ? 12 : 22); i++) sh.push({ x: rn(0, VW), y: rn(-VH, VH), v: rn(14, 26), r: rn(0, 6.3), vr: rn(-1, 1), ph: rn(0, 6.3), sw: rn(14, 30), s: rn(0.8, 1.5), c: R() < 0.5 ? '#3fbf6a' : '#2a9a50' });
  for (i = 0; i < (K.lite ? 14 : 28); i++) motes.push({ x: rn(0, VW), y: rn(h1, VH), ph: rn(0, 6.3), w: rn(0.2, 0.5), r: rn(18, 40) });
  var leafP = typeof Path2D !== 'undefined' ? new Path2D('M0 0C-7 -6 -7 -15 0 -12C7 -15 7 -6 0 0z') : null;
  var puffs = [];

  return {
    bg: '#03110d', defs: defs, svg: o.join(''), over: ov.join(''),
    drawBack: function (c, t, dt) {
      if (puffs.length < 14 && Math.random() < dt * 1.6) puffs.push({ x: chim.x, y: chim.y, age: 0, life: 7 + Math.random() * 2 });
      for (var k = puffs.length - 1; k >= 0; k--) { var p = puffs[k]; p.age += dt; if (p.age > p.life) { puffs.splice(k, 1); continue; } p.x += 5 * dt; p.y -= 9 * dt; c.globalAlpha = 0.35 * (1 - p.age / p.life) * Math.min(1, p.age * 2); var z = 8 + p.age * 6; c.drawImage(K.sprite('#cfdcd4', 1, 0.7), p.x - z, p.y - z, z * 2, z * 2); }
      c.globalAlpha = 1;
    },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      K.twinkle(c, stars, t); K.twinkle(c, glints, t * 1.4);
      K.glow(c, potX, potY - 10, 120, '#ffcf5a', 0.22 + 0.04 * Math.sin(t * 0.9));
      for (var k = 0; k < glows.length; k++) K.glow(c, glows[k].x, glows[k].y, 30, '#ffc65a', 0.4 + 0.05 * Math.sin(t * 1.3 + k));
      for (k = 0; k < motes.length; k++) { var m = motes[k], a = 0.5 + 0.5 * Math.sin(t * m.w * 3 + m.ph); K.glow(c, m.x + Math.sin(t * m.w + m.ph) * m.r, m.y + Math.cos(t * m.w * 0.8 + m.ph) * m.r * 0.5, 7, '#ffe27a', 0.15 + 0.55 * a * a); }
      c.globalCompositeOperation = 'source-over';
      if (!leafP) return;
      for (k = 0; k < sh.length; k++) {
        var p = sh[k]; p.y += p.v * dt; p.r += p.vr * dt; if (p.y > VH + 20) { p.y = -20; p.x = Math.random() * VW; }
        c.save(); c.translate(p.x + Math.sin(t * 0.5 + p.ph) * p.sw, p.y); c.rotate(p.r); c.scale(p.s * (0.4 + 0.6 * Math.abs(Math.cos(t * 0.9 + p.ph))), p.s);
        c.globalAlpha = 0.85; c.fillStyle = p.c; for (var q = 0; q < 3; q++) { c.fill(leafP); c.rotate(2.094); } c.restore();
      }
      c.globalAlpha = 1;
    }
  };
});
