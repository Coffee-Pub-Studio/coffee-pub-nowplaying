/* Farmland: rolling patchwork fields at golden hour. Ploughed and planted strips over the hills, a red barn and
   silo, a farmhouse with a lit window, a windpump, fence posts and hay bales, with tall wheat in the foreground.
   Motion (canvas): the wheat sways in slow waves, the windpump turns, clouds drift, geese pass in a V,
   and as the light fades a few fireflies come out over the wheat. */
(function () {
  function f(n) { return Math.round(n * 10) / 10; }

  NPScene.register('farmland', function (VW, VH, K) {
    var R = K.rng(3344), o = [], port = VW < VH, i, x;
    var hz = VH * (port ? 0.56 : 0.52);
    o.push('<defs><linearGradient id="fasky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22305a"/><stop offset=".45" stop-color="#6a5a86"/><stop offset=".8" stop-color="#e0907a"/><stop offset="1" stop-color="#f7c88a"/></linearGradient>' +
      '<radialGradient id="fasun" cx=".5" cy="1" r=".6"><stop offset="0" stop-color="#ffe0a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0"/></radialGradient></defs>');
    o.push('<rect width="' + VW + '" height="' + f(hz + 40) + '" fill="url(#fasky)"/>');
    var sunx = VW * (port ? 0.7 : 0.66);
    o.push('<ellipse cx="' + f(sunx) + '" cy="' + f(hz) + '" rx="520" ry="300" fill="url(#fasun)"/><circle cx="' + f(sunx) + '" cy="' + f(hz + 6) + '" r="40" fill="#ffe2a6"/>');
    // Hills, far to near, each with field strips following the slope.
    function hillPts(y, amp, wl, ph) { var p = []; for (var xx = -40; xx <= VW + 40; xx += 20) p.push([xx, y + Math.sin(xx / wl + ph) * amp + Math.sin(xx / (wl * 0.5) + ph * 2) * amp * 0.3]); return p; }
    function pts2d(p, bottom) { return 'M' + p.map(function (v) { return f(v[0]) + ' ' + f(v[1]); }).join('L') + 'L' + (VW + 40) + ' ' + f(bottom) + 'L-40 ' + f(bottom) + 'Z'; }
    var HILLS = [
      { y: hz + 4, amp: 18, wl: 260, cols: ['#8a6f7a', '#7d6a80', '#94767a'] },
      { y: hz + VH * 0.06, amp: 26, wl: 220, cols: ['#8f7a4e', '#6f7a4a', '#a08452', '#5f6f46'] },
      { y: hz + VH * 0.14, amp: 30, wl: 300, cols: ['#b08a4a', '#6c7f40', '#c49a54', '#5a6e3a', '#8c6a3c'] },
      { y: hz + VH * 0.24, amp: 22, wl: 340, cols: ['#c8a050', '#7a8a40', '#a57a3c', '#d2ac5c'] }
    ];
    var hillTops = [];
    HILLS.forEach(function (H, hi) {
      var ph = R() * 6.3, p = hillPts(H.y, H.amp, H.wl, ph), bottom = VH + 10;
      hillTops.push(p);
      var g = '<path d="' + pts2d(p, bottom) + '" fill="' + H.cols[0] + '"/>';
      // vertical-ish field patches: polygons between two x positions, cut by the hill top
      var xx = -40, k = 0;
      while (xx < VW + 40) {
        var w = 120 + R() * 220, col = H.cols[(k++) % H.cols.length], x2 = Math.min(VW + 40, xx + w), skew = (R() - 0.5) * 120;
        var top = p.filter(function (v) { return v[0] >= xx && v[0] <= x2; });
        if (top.length > 1) {
          var d = 'M' + top.map(function (v) { return f(v[0]) + ' ' + f(v[1] + 2); }).join('L') + 'L' + f(x2 + skew) + ' ' + f(bottom) + 'L' + f(xx + skew) + ' ' + f(bottom) + 'Z';
          g += '<path d="' + d + '" fill="' + col + '"/>';
          // crop rows on some fields
          if (R() < 0.6 && hi > 0) {
            var rows = '', nr = 6 + Math.floor(R() * 6);
            for (var r = 1; r < nr; r++) { var q = r / nr, ax = top[0][0] + (top[top.length - 1][0] - top[0][0]) * q; var ay = top[Math.min(top.length - 1, Math.round((top.length - 1) * q))][1] + 2; rows += 'M' + f(ax) + ' ' + f(ay) + 'L' + f(xx + skew + (x2 - xx) * q) + ' ' + f(bottom); }
            g += '<path d="' + rows + '" stroke="#000" stroke-opacity=".09" stroke-width="3"/>';
          }
        }
        xx = x2;
      }
      g += '<path d="M' + p.map(function (v) { return f(v[0]) + ' ' + f(v[1]); }).join('L') + '" stroke="#f6d496" stroke-opacity="' + (0.35 - hi * 0.06) + '" stroke-width="2.5" fill="none"/>';
      o.push(g);
      // hedgerow trees along the far hill tops
      if (hi === 1 || hi === 2) {
        var tr = '';
        for (var t2 = 0; t2 < (hi === 1 ? 10 : 6); t2++) { var tp = p[Math.floor(R() * p.length)], s = (hi === 1 ? 14 : 22) * (0.7 + R() * 0.6); tr += '<circle cx="' + f(tp[0]) + '" cy="' + f(tp[1] - s * 0.8) + '" r="' + f(s) + '" fill="' + (hi === 1 ? '#4e5a3e' : '#3f4e32') + '"/><rect x="' + f(tp[0] - 2) + '" y="' + f(tp[1] - s * 0.3) + '" width="4" height="' + f(s * 0.5) + '" fill="#3a3a2a"/>'; }
        o.push(tr);
      }
    });
    function yOn(p, xx) { for (var k = 1; k < p.length; k++) if (p[k][0] >= xx) { var a = p[k - 1], b = p[k], q = (xx - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * q; } return p[p.length - 1][1]; }
    // Barn + silo on the left mid hill, farmhouse on the right.
    var bx = VW * (port ? 0.2 : 0.17), by = yOn(hillTops[2], bx) + 8, bw = port ? 120 : 150, bh = bw * 0.62;
    o.push('<path d="M' + f(bx - bw / 2) + ' ' + f(by) + 'V' + f(by - bh * 0.6) + 'L' + f(bx - bw * 0.36) + ' ' + f(by - bh) + 'L' + f(bx) + ' ' + f(by - bh * 1.25) + 'L' + f(bx + bw * 0.36) + ' ' + f(by - bh) + 'L' + f(bx + bw / 2) + ' ' + f(by - bh * 0.6) + 'V' + f(by) + 'Z" fill="#9a3a32"/>' +
      '<path d="M' + f(bx - bw * 0.36 - 4) + ' ' + f(by - bh) + 'L' + f(bx) + ' ' + f(by - bh * 1.25 - 5) + 'L' + f(bx + bw * 0.36 + 4) + ' ' + f(by - bh) + 'L' + f(bx + bw / 2 + 6) + ' ' + f(by - bh * 0.6) + '" stroke="#4a2a2a" stroke-width="7" fill="none" stroke-linejoin="round"/>' +
      '<path d="M' + f(bx - bw * 0.2) + ' ' + f(by) + 'V' + f(by - bh * 0.55) + 'H' + f(bx + bw * 0.2) + 'V' + f(by) + 'Z" fill="#6a2620"/>' +
      '<path d="M' + f(bx - bw * 0.2) + ' ' + f(by - bh * 0.55) + 'L' + f(bx + bw * 0.2) + ' ' + f(by) + 'M' + f(bx + bw * 0.2) + ' ' + f(by - bh * 0.55) + 'L' + f(bx - bw * 0.2) + ' ' + f(by) + '" stroke="#e8d8c0" stroke-width="3"/>' +
      '<path d="M' + f(bx - bw * 0.2) + ' ' + f(by - bh * 0.55) + 'h' + f(bw * 0.4) + 'v' + f(bh * 0.55) + 'h' + f(-bw * 0.4) + 'Z" stroke="#e8d8c0" stroke-width="3" fill="none"/>' +
      '<rect x="' + f(bx - 12) + '" y="' + f(by - bh * 1.02) + '" width="24" height="20" fill="#f3c46a"/>');
    var sx2 = bx + bw * 0.62, sw2 = bw * 0.26, sh = bh * 1.7;
    o.push('<path d="M' + f(sx2 - sw2 / 2) + ' ' + f(by) + 'V' + f(by - sh) + 'A' + f(sw2 / 2) + ' ' + f(sw2 / 2) + ' 0 0 1 ' + f(sx2 + sw2 / 2) + ' ' + f(by - sh) + 'V' + f(by) + 'Z" fill="#a8a0a0"/>' +
      '<path d="M' + f(sx2 + sw2 * 0.1) + ' ' + f(by) + 'V' + f(by - sh - sw2 * 0.4) + 'A' + f(sw2 / 2) + ' ' + f(sw2 / 2) + ' 0 0 1 ' + f(sx2 + sw2 / 2) + ' ' + f(by - sh) + 'V' + f(by) + 'Z" fill="#7d7680"/>');
    var rings = ''; for (i = 1; i < 6; i++) rings += 'M' + f(sx2 - sw2 / 2) + ' ' + f(by - sh * i / 6) + 'h' + f(sw2); o.push('<path d="' + rings + '" stroke="#5f5866" stroke-width="2"/>');
    var hx = VW * (port ? 0.8 : 0.84), hy = yOn(hillTops[1], hx) + 6, hw = port ? 80 : 96;
    o.push('<path d="M' + f(hx - hw / 2) + ' ' + f(hy) + 'V' + f(hy - hw * 0.5) + 'L' + f(hx) + ' ' + f(hy - hw * 0.9) + 'L' + f(hx + hw / 2) + ' ' + f(hy - hw * 0.5) + 'V' + f(hy) + 'Z" fill="#e2d2b8"/>' +
      '<path d="M' + f(hx - hw / 2 - 6) + ' ' + f(hy - hw * 0.46) + 'L' + f(hx) + ' ' + f(hy - hw * 0.92) + 'L' + f(hx + hw / 2 + 6) + ' ' + f(hy - hw * 0.46) + '" stroke="#5a3a3a" stroke-width="8" fill="none"/>' +
      '<rect x="' + f(hx + hw * 0.18) + '" y="' + f(hy - hw * 0.92) + '" width="10" height="22" fill="#5a3a3a"/>' +
      '<rect x="' + f(hx - hw * 0.32) + '" y="' + f(hy - hw * 0.38) + '" width="16" height="16" fill="#ffcf72"/><rect x="' + f(hx + hw * 0.1) + '" y="' + f(hy - hw * 0.38) + '" width="16" height="16" fill="#ffcf72"/>' +
      '<rect x="' + f(hx - 8) + '" y="' + f(hy - 26) + '" width="14" height="26" fill="#6a4a3a"/>');
    // windpump tower (the wheel turns on the canvas)
    var wx = VW * (port ? 0.6 : 0.7), wy0 = yOn(hillTops[2], wx) + 6, wh = port ? 170 : 200;
    o.push('<path d="M' + f(wx - 26) + ' ' + f(wy0) + 'L' + f(wx - 4) + ' ' + f(wy0 - wh) + 'M' + f(wx + 26) + ' ' + f(wy0) + 'L' + f(wx + 4) + ' ' + f(wy0 - wh) + 'M' + f(wx - 20) + ' ' + f(wy0 - wh * 0.25) + 'L' + f(wx + 16) + ' ' + f(wy0 - wh * 0.55) + 'M' + f(wx + 20) + ' ' + f(wy0 - wh * 0.25) + 'L' + f(wx - 16) + ' ' + f(wy0 - wh * 0.55) + 'M' + f(wx - 14) + ' ' + f(wy0 - wh * 0.6) + 'L' + f(wx + 10) + ' ' + f(wy0 - wh * 0.85) + 'M' + f(wx + 14) + ' ' + f(wy0 - wh * 0.6) + 'L' + f(wx - 10) + ' ' + f(wy0 - wh * 0.85) + '" stroke="#3a2f3a" stroke-width="4" fill="none"/>' +
      '<path d="M' + f(wx) + ' ' + f(wy0 - wh) + 'h46l10 -8v16l-10 -8" stroke="#3a2f3a" stroke-width="4" fill="#3a2f3a"/>');
    // fence and hay bales on the near hill
    var fp = hillTops[3], fence = '', rail = '', fx0 = port ? VW * 0.05 : VW * 0.04, fx1 = port ? VW * 0.95 : VW * 0.36;
    for (x = fx0; x < fx1; x += 46) { var fy = yOn(fp, x) + 20; fence += 'M' + f(x) + ' ' + f(fy) + 'v-34'; }
    for (x = fx0; x < fx1 - 46; x += 46) { var y1 = yOn(fp, x) + 20, y2 = yOn(fp, x + 46) + 20; rail += 'M' + f(x) + ' ' + f(y1 - 26) + 'L' + f(x + 46) + ' ' + f(y2 - 26) + 'M' + f(x) + ' ' + f(y1 - 12) + 'L' + f(x + 46) + ' ' + f(y2 - 12); }
    o.push('<path d="' + fence + '" stroke="#4a3a34" stroke-width="5"/><path d="' + rail + '" stroke="#5a4a40" stroke-width="3"/>');
    var bales = '';
    [[0.5, 1], [0.56, 0.8], [0.62, 0.9]].forEach(function (b) { if (port) return; var bxx = VW * b[0], byy = yOn(hillTops[2], bxx) + 30, r = 20 * b[1]; bales += '<circle cx="' + f(bxx) + '" cy="' + f(byy - r) + '" r="' + f(r) + '" fill="#d9a84e"/><circle cx="' + f(bxx - r * 0.3) + '" cy="' + f(byy - r) + '" r="' + f(r * 0.55) + '" fill="none" stroke="#b5873a" stroke-width="2"/>'; });
    o.push(bales);

    // ---- motion ----
    var stalks = [], clouds = [], geese = { x: -200, next: 6, y: hz * 0.35 }, flies = [];
    var wb = VH - (port ? 170 : 130);
    for (i = 0; i < (K.lite ? 120 : 220); i++) {
      var sxw = R() * VW, e = Math.abs(sxw - VW / 2) / (VW / 2); // taller wheat at the edges
      stalks.push({ x: sxw, y: VH + 10, h: (VH - wb) * (0.35 + 0.75 * e * e) * (0.7 + R() * 0.5) + 30, ph: R() * 0.6, c: R() < 0.5 ? '#c99a46' : '#a97a34' });
    }
    stalks.sort(function (a, b) { return a.h - b.h; });
    for (i = 0; i < 4; i++) clouds.push({ x: R() * VW, y: hz * (0.15 + R() * 0.45), w: 220 + R() * 240, sp: 4 + R() * 5 });
    for (i = 0; i < (K.lite ? 10 : 20); i++) flies.push({ x: R() * VW, y: wb - 40 + R() * 120, ph: R() * 6.3, pw: 0.25 + R() * 0.3, ax: 20 + R() * 40, fx: 0.05 + R() * 0.1 });
    var spr = null;
    function sprites() {
      var cl = document.createElement('canvas'); cl.width = 256; cl.height = 84; var g = cl.getContext('2d');
      [[70, 46, 30], [110, 36, 38], [150, 40, 32], [185, 48, 24], [128, 52, 30]].forEach(function (p) { g.fillStyle = '#c88a8e'; g.beginPath(); g.arc(p[0], p[1], p[2], 0, 6.283); g.fill(); });
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#f2b890'; g.fillRect(0, 50, 256, 30);
      var fl = document.createElement('canvas'); fl.width = fl.height = 48; var h = fl.getContext('2d'), gr = h.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, 'rgba(255,240,150,1)'); gr.addColorStop(0.25, 'rgba(255,240,150,.4)'); gr.addColorStop(1, 'rgba(255,240,150,0)'); h.fillStyle = gr; h.fillRect(0, 0, 48, 48);
      return { cloud: cl, fly: fl };
    }
    return {
      svg: o.join(''),
      drawBack: function (c, t, dt) {
        if (!spr) spr = sprites();
        var k, s;
        for (k = 0; k < clouds.length; k++) { s = clouds[k]; s.x += s.sp * dt; if (s.x - s.w / 2 > VW) s.x = -s.w / 2; c.globalAlpha = 0.75; c.drawImage(spr.cloud, s.x - s.w / 2, s.y - s.w * 0.16, s.w, s.w * 0.33); }
        // geese: a loose V that crosses now and then
        if (t > geese.next) {
          geese.x += 30 * dt;
          if (geese.x > VW + 200) { geese.x = -200; geese.next = t + 45 + Math.random() * 40; geese.y = hz * (0.2 + Math.random() * 0.3); }
          c.strokeStyle = '#3a2f4a'; c.lineWidth = 2; c.lineCap = 'round'; c.globalAlpha = 0.75;
          for (k = 0; k < 7; k++) { var row = Math.ceil(k / 2), side = k % 2 ? -1 : 1, gx = geese.x - row * 22, gy = geese.y + side * row * 14, fl = Math.sin(t * 3 + k) * 4; c.beginPath(); c.moveTo(gx - 9, gy - fl); c.lineTo(gx, gy); c.lineTo(gx + 9, gy - fl); c.stroke(); }
        }
        // windpump wheel
        var wa = t * 0.5, cx = wx + 2, cy = wy0 - wh; c.globalAlpha = 1; c.strokeStyle = '#3a2f3a'; c.lineWidth = 3;
        c.beginPath(); for (k = 0; k < 16; k++) { var a2 = wa + k * Math.PI / 8; c.moveTo(cx + Math.cos(a2) * 8, cy + Math.sin(a2) * 8 * 0.95); c.lineTo(cx + Math.cos(a2) * 40, cy + Math.sin(a2) * 40 * 0.95); } c.stroke();
        c.beginPath(); c.ellipse(cx, cy, 40, 38, 0, 0, 6.283); c.stroke(); c.beginPath(); c.ellipse(cx, cy, 24, 23, 0, 0, 6.283); c.stroke();
        // fireflies over the wheat
        for (k = 0; k < flies.length; k++) { s = flies[k]; var p = Math.sin(t * s.pw + s.ph); p = p > 0 ? p * p : 0; if (p < 0.02) continue; c.globalAlpha = p * 0.9; var ffx = s.x + Math.sin(t * s.fx + s.ph) * s.ax, ffy = s.y + Math.sin(t * s.fx * 1.4 + s.ph) * 14; c.drawImage(spr.fly, ffx - 12, ffy - 12, 24, 24); }
        // wheat: a gust wave travels across, plus a gentle base sway
        c.globalAlpha = 1; c.lineCap = 'round';
        for (k = 0; k < stalks.length; k++) {
          s = stalks[k];
          var lean = Math.sin(t * 0.8 - s.x / 180) * 0.09 + Math.sin(t * 0.33 + s.ph * 6) * 0.04 + 0.05;
          var tx = s.x + Math.sin(lean) * s.h, ty = s.y - Math.cos(lean) * s.h;
          c.strokeStyle = s.c; c.lineWidth = 2.2; c.beginPath(); c.moveTo(s.x, s.y); c.quadraticCurveTo(s.x + (tx - s.x) * 0.3, s.y - s.h * 0.6, tx, ty); c.stroke();
          c.save(); c.translate(tx, ty); c.rotate(lean * 1.4); c.fillStyle = s.c; c.beginPath(); c.ellipse(0, -11, 4, 13, 0, 0, 6.283); c.fill();
          c.strokeStyle = s.c; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -22); c.lineTo(-3, -36); c.moveTo(0, -22); c.lineTo(3, -34); c.stroke(); c.restore();
        }
        c.globalAlpha = 1;
      }
    };
  });
})();
