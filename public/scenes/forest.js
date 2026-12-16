/* Forest: a pine forest at twilight. Layered paper-cut ridges of pines fading into blue mist, a low moon,
   and tall trunks framing the sides so the middle stays open for the now-playing text.
   Motion (canvas): slow drifting mist between the layers, fireflies that wander and glow, faint star twinkle. */
(function () {
  function f(n) { return Math.round(n * 10) / 10; }
  // One paper-cut pine: stacked, slightly drooping tiers.
  function pine(x, y, h, w, tiers) {
    var d = '', i, n = tiers || 4;
    for (i = 0; i < n; i++) {
      var ty = y - h * (i / n) * 0.82 - h * 0.12, tw = w * (1 - i / (n + 0.6)), top = ty - h * 0.36;
      d += 'M' + f(x) + ' ' + f(top) + 'L' + f(x + tw * 0.5) + ' ' + f(ty) + 'Q' + f(x + tw * 0.25) + ' ' + f(ty - h * 0.05) + ' ' + f(x) + ' ' + f(ty - h * 0.02) +
        'Q' + f(x - tw * 0.25) + ' ' + f(ty - h * 0.05) + ' ' + f(x - tw * 0.5) + ' ' + f(ty) + 'Z';
    }
    d += 'M' + f(x - w * 0.05) + ' ' + f(y - h * 0.14) + 'h' + f(w * 0.1) + 'V' + f(y) + 'h' + f(-w * 0.1) + 'Z';
    return d;
  }
  // A rolling ground line from x=-20..VW+20 at about y, closed down to the bottom.
  function hill(R, VW, VH, y, amp, wl) {
    var ph = R() * 6.3, d = 'M-20 ' + VH, x;
    for (x = -20; x <= VW + 20; x += 20) d += 'L' + x + ' ' + f(y + Math.sin(x / wl + ph) * amp + Math.sin(x / (wl * 0.43) + ph * 1.7) * amp * 0.4);
    return d + 'L' + (VW + 20) + ' ' + VH + 'Z';
  }
  function hillY(VW, y, amp, wl, ph, x) { return y + Math.sin(x / wl + ph) * amp + Math.sin(x / (wl * 0.43) + ph * 1.7) * amp * 0.4; }

  NPScene.register('forest', function (VW, VH, K) {
    var R = K.rng(7311), o = [], port = VW < VH, i, j;
    var gy = VH * (port ? 0.66 : 0.6); // horizon of the far trees
    o.push('<defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1a2b"/><stop offset=".55" stop-color="#1d3b4f"/><stop offset="1" stop-color="#3f6672"/></linearGradient>' +
      '<radialGradient id="fmoon"><stop offset="0" stop-color="#f5ecd0" stop-opacity=".45"/><stop offset=".2" stop-color="#e9e0c0" stop-opacity=".16"/><stop offset=".55" stop-color="#e9e0c0" stop-opacity=".04"/><stop offset="1" stop-color="#e9e0c0" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ffog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa3a8" stop-opacity="0"/><stop offset="1" stop-color="#7fa3a8" stop-opacity=".35"/></linearGradient></defs>');
    o.push('<rect width="' + VW + '" height="' + VH + '" fill="url(#fsky)"/>');
    var mx = VW * (port ? 0.74 : 0.8), my = VH * (port ? 0.16 : 0.2);
    o.push('<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="260" fill="url(#fmoon)"/><circle cx="' + f(mx) + '" cy="' + f(my) + '" r="44" fill="#f3ead2"/>' +
      '<circle cx="' + f(mx - 12) + '" cy="' + f(my - 8) + '" r="9" fill="#e2d7b8"/><circle cx="' + f(mx + 14) + '" cy="' + f(my + 12) + '" r="6" fill="#e2d7b8"/>');
    // Layers of pines: far = pale blue, near = near-black green. Each sits on its own rolling ground.
    var LAY = [
      { y: gy - 40, c: '#3b5e6a', h: [70, 120], w: 0.42, gap: [16, 30], amp: 30 },
      { y: gy, c: '#2b4b56', h: [90, 150], w: 0.42, gap: [20, 36], amp: 22 },
      { y: gy + VH * 0.09, c: '#1c3640', h: [120, 190], w: 0.44, gap: [26, 46], amp: 18 },
      { y: gy + VH * 0.19, c: '#11252c', h: [170, 260], w: 0.46, gap: [40, 70], amp: 14 }
    ];
    var layersSvg = [];
    LAY.forEach(function (L, li) {
      var ph = R() * 6.3, wl = 160 + R() * 120, d = '';
      for (var x = -30; x < VW + 40; x += L.gap[0] + R() * (L.gap[1] - L.gap[0])) {
        // keep the middle of the near layers a little lower so the centre stays open
        var mid = 1 - 0.35 * Math.max(0, 1 - Math.abs(x - VW / 2) / (VW * 0.3)) * (li / 3);
        var h = (L.h[0] + R() * (L.h[1] - L.h[0])) * mid;
        d += pine(x, hillY(VW, L.y, L.amp, wl, ph, x) + 6, h, h * L.w, h > 150 ? 5 : 4);
      }
      var g = '<path d="' + d + '" fill="' + L.c + '"/>';
      var gd = 'M-20 ' + VH; for (x = -20; x <= VW + 20; x += 20) gd += 'L' + x + ' ' + f(hillY(VW, L.y, L.amp, wl, ph, x)); gd += 'L' + (VW + 20) + ' ' + VH + 'Z';
      g += '<path d="' + gd + '" fill="' + L.c + '"/>';
      // a band of fog in front of every layer but the nearest
      if (li < 3) g += '<rect x="0" y="' + f(L.y - 80) + '" width="' + VW + '" height="' + f(VH - L.y + 80) + '" fill="url(#ffog)"/>';
      layersSvg.push(g);
    });
    o.push(layersSvg.join(''));
    // Forest floor: dark ground, a winding path of lighter earth, ferns and mushrooms at the front corners.
    var fy = VH - (port ? 150 : 110);
    o.push('<path d="' + hill(R, VW, VH, fy, 10, 240) + '" fill="#0b1a1e"/>');
    o.push('<path d="M' + f(VW * 0.44) + ' ' + VH + 'C' + f(VW * 0.47) + ' ' + f(VH - 60) + ' ' + f(VW * 0.56) + ' ' + f(fy + 30) + ' ' + f(VW * 0.52) + ' ' + f(fy + 4) +
      'L' + f(VW * 0.535) + ' ' + f(fy + 4) + 'C' + f(VW * 0.6) + ' ' + f(fy + 34) + ' ' + f(VW * 0.53) + ' ' + f(VH - 50) + ' ' + f(VW * 0.6) + ' ' + VH + 'Z" fill="#26302c" opacity=".8"/>');
    function fern(x, y, s, flip) {
      var d = '', k;
      for (k = 0; k < 7; k++) {
        var a = (-150 + k * 20) * Math.PI / 180 * (flip ? -1 : 1) + (flip ? Math.PI : 0), L = s * (0.6 + 0.4 * Math.sin(k / 6 * Math.PI));
        var ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, cx = x + Math.cos(a + 0.3) * L * 0.5, cy = y + Math.sin(a + 0.3) * L * 0.5 - s * 0.1;
        d += 'M' + f(x) + ' ' + f(y) + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(ex) + ' ' + f(ey) + 'Q' + f(cx + 6) + ' ' + f(cy + 8) + ' ' + f(x + 4) + ' ' + f(y) + 'Z';
      }
      return '<path d="' + d + '" fill="#163027"/>';
    }
    var gr = '';
    for (i = 0; i < VW / 9; i++) { var gx = R() * VW, gh = 10 + R() * 22, gyy = fy + 8 + R() * (VH - fy) * 0.6; gr += 'M' + f(gx - 3) + ' ' + f(gyy) + 'Q' + f(gx + (R() - 0.5) * 6) + ' ' + f(gyy - gh * 0.6) + ' ' + f(gx + (R() - 0.5) * 12) + ' ' + f(gyy - gh) + 'Q' + f(gx + 1) + ' ' + f(gyy - gh * 0.5) + ' ' + f(gx + 3) + ' ' + f(gyy) + 'Z'; }
    o.push('<path d="' + gr + '" fill="#13271f"/>');
    o.push(fern(VW * 0.08, VH + 4, 150) + fern(VW * 0.17, VH + 6, 110) + fern(VW * 0.92, VH + 4, 150, true) + fern(VW * 0.83, VH + 8, 100, true));
    function shroom(x, y, s, col) {
      return '<path d="M' + f(x - s * 0.12) + ' ' + f(y) + 'L' + f(x - s * 0.08) + ' ' + f(y - s * 0.5) + 'h' + f(s * 0.16) + 'L' + f(x + s * 0.12) + ' ' + f(y) + 'Z" fill="#d9cdb3"/>' +
        '<path d="M' + f(x - s * 0.5) + ' ' + f(y - s * 0.45) + 'Q' + f(x) + ' ' + f(y - s * 1.15) + ' ' + f(x + s * 0.5) + ' ' + f(y - s * 0.45) + 'Z" fill="' + col + '"/>' +
        '<circle cx="' + f(x - s * 0.15) + '" cy="' + f(y - s * 0.7) + '" r="' + f(s * 0.07) + '" fill="#f1e6d0"/><circle cx="' + f(x + s * 0.18) + '" cy="' + f(y - s * 0.62) + '" r="' + f(s * 0.05) + '" fill="#f1e6d0"/>';
    }
    o.push(shroom(VW * 0.22, VH - 18, 40, '#a8453a') + shroom(VW * 0.245, VH - 12, 26, '#a8453a') + shroom(VW * 0.78, VH - 14, 34, '#b5683a'));
    // Big trunks framing the left and right edges, with a few low boughs.
    function trunk(x, w, lean) {
      var d = 'M' + f(x - w * 0.5) + ' ' + (VH + 10) + 'C' + f(x - w * 0.42 + lean * 0.3) + ' ' + f(VH * 0.6) + ' ' + f(x - w * 0.3 + lean) + ' ' + f(VH * 0.25) + ' ' + f(x - w * 0.25 + lean) + ' -20' +
        'L' + f(x + w * 0.25 + lean) + ' -20C' + f(x + w * 0.3 + lean) + ' ' + f(VH * 0.25) + ' ' + f(x + w * 0.42 + lean * 0.3) + ' ' + f(VH * 0.6) + ' ' + f(x + w * 0.62) + ' ' + (VH + 10) + 'Z';
      var bark = '';
      for (var k = 0; k < 9; k++) { var by = VH * (0.1 + k * 0.1) + R() * 30, bx = x + lean * (1 - by / VH) * 0.8 + (R() - 0.5) * w * 0.4; bark += 'M' + f(bx) + ' ' + f(by) + 'q' + f((R() - 0.5) * 6) + ' 30 0 ' + f(40 + R() * 40); }
      return '<path d="' + d + '" fill="#081316"/><path d="' + bark + '" stroke="#1b2a2c" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    var tw = port ? 70 : 90;
    o.push(trunk(VW * 0.03, tw, 10) + trunk(VW * 0.97, tw * 0.9, -14));
    if (!port) o.push(trunk(VW * 0.115, tw * 0.55, 6));
    // Pine boughs hanging in from the top corners.
    function bough(x, y, len, dir) {
      var d = 'M' + f(x) + ' ' + f(y) + 'Q' + f(x + dir * len * 0.5) + ' ' + f(y + len * 0.1) + ' ' + f(x + dir * len) + ' ' + f(y + len * 0.28);
      var nd = '', nd2 = '', k, q;
      for (k = 0; k <= 60; k++) {
        var p = k / 60, bx = x + dir * len * p, by = y + len * 0.28 * p * p + len * 0.1 * p * (1 - p) * 2, nl = 46 * (1 - p * 0.6) + 8;
        for (q = 0; q < 4; q++) {
          var a = (q < 2 ? 0.5 + q * 0.45 : -0.35 - (q - 2) * 0.4) + (R() - 0.5) * 0.25, ll = nl * (0.7 + R() * 0.4);
          var seg = 'M' + f(bx) + ' ' + f(by) + 'l' + f(dir * Math.cos(a) * ll * 0.55) + ' ' + f(Math.sin(a) * ll + ll * 0.25);
          if (q % 2) nd2 += seg; else nd += seg;
        }
      }
      return '<path d="' + nd2 + '" stroke="#132a2b" stroke-width="3" stroke-linecap="round" fill="none"/><path d="' + d + '" stroke="#0a1517" stroke-width="8" fill="none" stroke-linecap="round"/>' +
        '<path d="' + nd + '" stroke="#0c1c1e" stroke-width="3" stroke-linecap="round" fill="none"/>';
    }
    o.push(bough(-10, VH * 0.08, VW * (port ? 0.45 : 0.3), 1) + bough(-10, VH * 0.2, VW * (port ? 0.3 : 0.2), 1) + bough(VW + 10, VH * 0.3, VW * (port ? 0.42 : 0.26), -1));

    // ---- motion ----
    var stars = [], flies = [], mists = [];
    for (i = 0; i < (port ? 70 : 110); i++) { var sy = R() * gy * 0.7; stars.push({ x: R() * VW, y: sy, r: 0.6 + R() * 1.3, w: 0.3 + R() * 1.2, ph: R() * 6.3 }); }
    var nf = K.lite ? 18 : 34;
    for (i = 0; i < nf; i++) flies.push({ x: R() * VW, y: gy + R() * (VH - gy) * 0.9, ax: 20 + R() * 50, ay: 10 + R() * 30, fx: 0.05 + R() * 0.1, fy: 0.07 + R() * 0.12, ph: R() * 6.3, pw: 0.25 + R() * 0.35, pp: R() * 6.3, s: 0.7 + R() * 0.6 });
    for (i = 0; i < 6; i++) mists.push({ y: gy - 30 + i * (VH - gy) / 6, w: VW * (0.5 + R() * 0.5), h: 50 + R() * 50, sp: (4 + R() * 6) * (R() < 0.5 ? -1 : 1), x: R() * VW, a: 0.08 + R() * 0.08 });
    var spr = null;
    function sprites() {
      function glow(col, mid) { var cv = document.createElement('canvas'); cv.width = cv.height = 64; var g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col.replace('A', 1)); gr.addColorStop(mid || 0.25, col.replace('A', 0.45)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return cv; }
      var m = document.createElement('canvas'); m.width = 256; m.height = 64; var g = m.getContext('2d'), gr = g.createRadialGradient(128, 32, 0, 128, 32, 128); gr.addColorStop(0, 'rgba(190,215,215,1)'); gr.addColorStop(1, 'rgba(190,215,215,0)');
      g.setTransform(1, 0, 0, 0.25, 0, 24); g.fillStyle = gr; g.fillRect(0, -96, 256, 256);
      return { fly: glow('rgba(220,255,140,A)', 0.2), star: glow('rgba(255,250,230,A)', 0.3), mist: m };
    }
    return {
      svg: o.join(''),
      drawBack: function (c, t, dt) {
        if (!spr) spr = sprites();
        var k, s;
        for (k = 0; k < stars.length; k++) { s = stars[k]; var a = 0.35 + 0.3 * Math.sin(t * s.w + s.ph); c.globalAlpha = a; c.drawImage(spr.star, s.x - s.r * 3, s.y - s.r * 3, s.r * 6, s.r * 6); }
        for (k = 0; k < mists.length; k++) {
          s = mists[k]; s.x += s.sp * dt; if (s.x > VW + s.w / 2) s.x = -s.w / 2; if (s.x < -s.w / 2) s.x = VW + s.w / 2;
          c.globalAlpha = s.a * (0.8 + 0.2 * Math.sin(t * 0.1 + k)); c.drawImage(spr.mist, s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
        }
        for (k = 0; k < flies.length; k++) {
          s = flies[k];
          var fx = s.x + Math.sin(t * s.fx + s.ph) * s.ax + Math.sin(t * s.fx * 2.3 + s.ph * 2) * s.ax * 0.3, fy = s.y + Math.sin(t * s.fy + s.ph * 1.3) * s.ay;
          var p = Math.sin(t * s.pw + s.pp); p = p > 0 ? p * p : 0; // glow on, then rest dark
          if (p < 0.02) continue;
          c.globalAlpha = p; var r = 16 * s.s; c.drawImage(spr.fly, fx - r, fy - r, r * 2, r * 2);
          c.globalAlpha = Math.min(1, p * 1.4); c.drawImage(spr.fly, fx - 3, fy - 3, 6, 6);
        }
        c.globalAlpha = 1;
      }
    };
  });
})();
