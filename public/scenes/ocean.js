/* Ocean: the open sea under a full moon. A rocky headland with a lighthouse on one edge, rolling swells in
   layered paper-cut bands, and a wide moon path down the middle of the water.
   Motion (canvas): the swells roll, the moon path glitters, the lighthouse beam sweeps slowly round, clouds
   drift across the sky, a distant ship crosses, and every so often a whale surfaces far out and blows. */
(function () {
  function f(n) { return Math.round(n * 10) / 10; }

  NPScene.register('ocean', function (VW, VH, K) {
    var R = K.rng(9091), o = [], port = VW < VH, i;
    var hy = VH * (port ? 0.5 : 0.48);
    var mx = VW * (port ? 0.62 : 0.56), my = hy * (port ? 0.3 : 0.32), mr = 52;
    o.push('<defs><linearGradient id="osky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050b1c"/><stop offset=".6" stop-color="#11244a"/><stop offset="1" stop-color="#2a4a74"/></linearGradient>' +
      '<radialGradient id="omoon"><stop offset="0" stop-color="#e6f0ff" stop-opacity=".4"/><stop offset=".2" stop-color="#c8dcff" stop-opacity=".14"/><stop offset=".6" stop-color="#c8dcff" stop-opacity=".04"/><stop offset="1" stop-color="#c8dcff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="osea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a62"/><stop offset="1" stop-color="#06142a"/></linearGradient></defs>');
    o.push('<rect width="' + VW + '" height="' + VH + '" fill="url(#osky)"/>');
    o.push('<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="420" fill="url(#omoon)"/><circle cx="' + f(mx) + '" cy="' + f(my) + '" r="' + mr + '" fill="#eef3fb"/>' +
      '<circle cx="' + f(mx - 16) + '" cy="' + f(my - 10) + '" r="11" fill="#d5deec"/><circle cx="' + f(mx + 18) + '" cy="' + f(my + 14) + '" r="8" fill="#d5deec"/><circle cx="' + f(mx + 6) + '" cy="' + f(my - 22) + '" r="5" fill="#d5deec"/>');
    var st = '';
    for (i = 0; i < (port ? 90 : 140); i++) { var sxx = R() * VW, syy = R() * hy * 0.92; if (Math.hypot(sxx - mx, syy - my) < 120) continue; st += '<circle cx="' + f(sxx) + '" cy="' + f(syy) + '" r="' + f(0.5 + R() * 1.1) + '" fill="#dfe8ff" fill-opacity="' + f(0.3 + R() * 0.5) + '"/>'; }
    o.push(st);
    o.push('<rect y="' + f(hy) + '" width="' + VW + '" height="' + f(VH - hy) + '" fill="url(#osea)"/>');
    o.push('<path d="M0 ' + f(hy) + 'H' + VW + '" stroke="#5c7aa6" stroke-opacity=".5" stroke-width="1.5"/>');

    // Headland + lighthouse (drawn on the canvas over the moving water, as Path2D from SVG path data).
    var left = R() < 2, cx0 = left ? 0 : VW, dir = left ? 1 : -1, cw = port ? VW * 0.42 : VW * 0.26, ctop = hy + (port ? 40 : 10);
    function X(v) { return f(cx0 + dir * v); }
    var cliff = 'M' + X(-20) + ' ' + VH + 'L' + X(-20) + ' ' + f(ctop + 10) + 'L' + X(cw * 0.25) + ' ' + f(ctop) + 'L' + X(cw * 0.5) + ' ' + f(ctop + 14) + 'L' + X(cw * 0.62) + ' ' + f(ctop + 60) +
      'L' + X(cw * 0.78) + ' ' + f(ctop + 90) + 'L' + X(cw * 0.86) + ' ' + f(ctop + 150) + 'L' + X(cw * 1.02) + ' ' + f(ctop + 200) + 'L' + X(cw * 1.1) + ' ' + f(VH - (VH - ctop) * 0.25) + 'L' + X(cw * 1.2) + ' ' + VH + 'Z';
    var cliffShade = 'M' + X(cw * 0.5) + ' ' + f(ctop + 14) + 'L' + X(cw * 0.62) + ' ' + f(ctop + 60) + 'L' + X(cw * 0.78) + ' ' + f(ctop + 90) + 'L' + X(cw * 0.86) + ' ' + f(ctop + 150) + 'L' + X(cw * 1.02) + ' ' + f(ctop + 200) +
      'L' + X(cw * 1.1) + ' ' + f(VH - (VH - ctop) * 0.25) + 'L' + X(cw * 1.2) + ' ' + VH + 'L' + X(cw * 0.7) + ' ' + VH + 'L' + X(cw * 0.66) + ' ' + f(ctop + 160) + 'Z';
    var grass = 'M' + X(-20) + ' ' + f(ctop + 14) + 'L' + X(-20) + ' ' + f(ctop + 6) + 'L' + X(cw * 0.25) + ' ' + f(ctop - 4) + 'L' + X(cw * 0.52) + ' ' + f(ctop + 12) + 'L' + X(cw * 0.5) + ' ' + f(ctop + 22) + 'L' + X(cw * 0.25) + ' ' + f(ctop + 8) + 'Z';
    var lx = cx0 + dir * cw * 0.3, lh = port ? 170 : 190, lw = 40, lb = ctop + 2;
    var tower = 'M' + f(lx - lw / 2) + ' ' + f(lb) + 'L' + f(lx - lw * 0.33) + ' ' + f(lb - lh) + 'L' + f(lx + lw * 0.33) + ' ' + f(lb - lh) + 'L' + f(lx + lw / 2) + ' ' + f(lb) + 'Z';
    var stripes = '';
    for (i = 0; i < 3; i++) { var y0 = lb - lh * (0.2 + i * 0.28), y1 = y0 - lh * 0.12, w0 = lw * (0.5 - (0.17 * (lb - y0) / lh)), w1 = lw * (0.5 - (0.17 * (lb - y1) / lh)); stripes += 'M' + f(lx - w0) + ' ' + f(y0) + 'L' + f(lx - w1) + ' ' + f(y1) + 'L' + f(lx + w1) + ' ' + f(y1) + 'L' + f(lx + w0) + ' ' + f(y0) + 'Z'; }
    var lampY = lb - lh - 18;
    var gallery = 'M' + f(lx - lw * 0.48) + ' ' + f(lb - lh + 2) + 'h' + f(lw * 0.96) + 'v-6h' + f(-lw * 0.96) + 'Z';
    var cap = 'M' + f(lx - lw * 0.36) + ' ' + f(lampY - 14) + 'L' + f(lx) + ' ' + f(lampY - 36) + 'L' + f(lx + lw * 0.36) + ' ' + f(lampY - 14) + 'Z';
    var lamp = 'M' + f(lx - lw * 0.26) + ' ' + f(lb - lh - 4) + 'v-26h' + f(lw * 0.52) + 'v26Z';
    var cottage = 'M' + X(cw * 0.06) + ' ' + f(ctop + 6) + 'v-40l34 -26l34 26v40Z';
    // rock strata on the cliff face, and a sea stack out on the other side
    var strata = '';
    for (i = 0; i < 7; i++) { var sy2 = ctop + 40 + i * (VH - ctop) / 7.5, sx2 = cw * (0.15 + R() * 0.3); strata += 'M' + X(sx2) + ' ' + f(sy2) + 'L' + X(sx2 + 60 + R() * 120) + ' ' + f(sy2 + 6 + R() * 10); }
    var facet = 'M' + X(cw * 0.25) + ' ' + f(ctop + 8) + 'L' + X(cw * 0.5) + ' ' + f(ctop + 22) + 'L' + X(cw * 0.42) + ' ' + f(ctop + 120) + 'L' + X(cw * 0.2) + ' ' + f(ctop + 70) + 'Z';
    var stx = VW - cx0 + -dir * VW * (port ? 0.12 : 0.14), sty = hy + (VH - hy) * 0.28;
    var stack = 'M' + f(stx - 70) + ' ' + f(sty + 6) + 'L' + f(stx - 52) + ' ' + f(sty - 60) + 'L' + f(stx - 30) + ' ' + f(sty - 92) + 'L' + f(stx - 4) + ' ' + f(sty - 96) + 'L' + f(stx + 20) + ' ' + f(sty - 64) + 'L' + f(stx + 30) + ' ' + f(sty - 20) + 'L' + f(stx + 56) + ' ' + f(sty - 26) + 'L' + f(stx + 74) + ' ' + f(sty + 6) + 'Z';
    var stackSh = 'M' + f(stx - 4) + ' ' + f(sty - 96) + 'L' + f(stx + 20) + ' ' + f(sty - 64) + 'L' + f(stx + 30) + ' ' + f(sty - 20) + 'L' + f(stx + 56) + ' ' + f(sty - 26) + 'L' + f(stx + 74) + ' ' + f(sty + 6) + 'L' + f(stx + 4) + ' ' + f(sty + 6) + 'Z';
    var P = { strata: strata, facet: facet, stack: stack, stackSh: stackSh, cliff: cliff, cliffShade: cliffShade, grass: grass, tower: tower, stripes: stripes, gallery: gallery, cap: cap, lamp: lamp, cottage: cottage }, PP = null;

    // ---- motion ----
    var bands = [], glints = [], clouds = [], ship = { x: VW * 0.25, sp: 3 }, whale = { next: 25 + R() * 30, t0: -1, x: 0 };
    for (i = 0; i < 12; i++) { var q = i / 12, lt = i % 2 ? 0 : 10; bands.push({ y: hy + Math.pow(q, 1.6) * (VH - hy) + 6, amp: 2 + q * 14, wl: 60 + q * 260, sp: 0.25 + q * 0.35, ph: R() * 6.3, c: 'rgb(' + Math.round(34 - q * 22 + lt) + ',' + Math.round(64 - q * 40 + lt) + ',' + Math.round(108 - q * 52 + lt * 1.5) + ')' }); }
    for (i = 0; i < (K.lite ? 50 : 100); i++) { var gy = hy + 3 + Math.pow(R(), 1.3) * (VH - hy - 10), spread = 20 + (gy - hy) * 0.55; glints.push({ x: mx + (R() - 0.5) * 2 * spread, y: gy, w: 5 + (gy - hy) * 0.08 + R() * 14, ph: R() * 6.3, sp: 0.5 + R() * 1.2 }); }
    for (i = 0; i < 4; i++) clouds.push({ x: R() * VW, y: hy * (0.12 + R() * 0.55), w: 300 + R() * 300, sp: 3 + R() * 4, a: 0.35 + R() * 0.25 });
    var cloudSpr = null;
    function mkCloud() {
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; var g = cv.getContext('2d');
      [[150, 56, 90], [250, 46, 110], [350, 56, 90], [210, 64, 120], [300, 66, 120]].forEach(function (p) {
        g.save(); g.translate(p[0], p[1]); g.scale(1, 0.32); var gr = g.createRadialGradient(0, 0, 0, 0, 0, p[2]);
        gr.addColorStop(0, 'rgba(70,95,140,.9)'); gr.addColorStop(0.7, 'rgba(60,85,130,.4)'); gr.addColorStop(1, 'rgba(60,85,130,0)'); g.fillStyle = gr; g.fillRect(-p[2], -p[2], p[2] * 2, p[2] * 2); g.restore();
      });
      return cv;
    }
    function wave(c, b, t, x0, x1) {
      c.beginPath(); c.moveTo(x0, VH + 10);
      for (var x = x0; x <= x1; x += 24) c.lineTo(x, b.y + Math.sin(x / b.wl + t * b.sp + b.ph) * b.amp + Math.sin(x / (b.wl * 0.37) - t * b.sp * 1.3 + b.ph) * b.amp * 0.35);
      c.lineTo(x1, VH + 10); c.closePath();
    }
    return {
      svg: o.join(''),
      drawBack: function (c, t, dt) {
        if (!PP) { PP = {}; for (var key in P) PP[key] = new Path2D(P[key]); cloudSpr = mkCloud(); }
        var k, s;
        for (k = 0; k < clouds.length; k++) { s = clouds[k]; s.x += s.sp * dt; if (s.x - s.w / 2 > VW) s.x = -s.w / 2; c.globalAlpha = s.a; c.drawImage(cloudSpr, s.x - s.w / 2, s.y - s.w * 0.09, s.w, s.w * 0.19); }
        // distant ship with deck lights (behind the swells)
        ship.x += ship.sp * dt; if (ship.x > VW + 80) ship.x = -80;
        c.globalAlpha = 1; c.fillStyle = '#0c1a30'; var sxp = ship.x, syp = hy + 1;
        c.fillRect(sxp - 34, syp - 6, 68, 6); c.fillRect(sxp - 12, syp - 14, 26, 8); c.fillRect(sxp + 2, syp - 22, 6, 8);
        c.fillStyle = '#ffd890'; for (k = 0; k < 6; k++) c.fillRect(sxp - 28 + k * 11, syp - 5, 2.2, 2);
        c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.2); c.fillStyle = '#ff6a5a'; c.fillRect(sxp + 4, syp - 25, 2, 2);
        // whale: rises far out, blows a soft spout, shows its tail, sinks
        if (whale.t0 < 0 && t > whale.next) { whale.t0 = t; whale.x = VW * (0.3 + Math.random() * 0.4); }
        if (whale.t0 >= 0) {
          var wt = t - whale.t0, wy = hy + 30;
          if (wt > 14) { whale.t0 = -1; whale.next = t + 40 + Math.random() * 40; }
          else {
            c.fillStyle = '#081830';
            if (wt < 6) { var up = Math.sin(Math.min(1, wt / 6) * Math.PI); c.globalAlpha = 1; c.beginPath(); c.ellipse(whale.x, wy, 40, 9 * up, 0, Math.PI, 0); c.fill();
              if (wt > 1.5 && wt < 5) { var sa = Math.sin((wt - 1.5) / 3.5 * Math.PI); c.globalAlpha = 0.35 * sa; c.fillStyle = '#cfe0ff'; c.beginPath(); c.ellipse(whale.x - 20, wy - 10 - 16 * sa, 5 + 6 * sa, 14 * sa, 0, 0, 6.283); c.fill(); } }
            else if (wt > 7) { var tp = (wt - 7) / 7, h = Math.sin(tp * Math.PI) * 34; c.globalAlpha = 1; c.beginPath(); c.moveTo(whale.x - 4, wy); c.lineTo(whale.x - 2, wy - h * 0.7); c.quadraticCurveTo(whale.x - 22, wy - h * 0.8, whale.x - 28, wy - h); c.quadraticCurveTo(whale.x - 8, wy - h * 0.86, whale.x, wy - h * 0.78); c.quadraticCurveTo(whale.x + 8, wy - h * 0.86, whale.x + 28, wy - h); c.quadraticCurveTo(whale.x + 22, wy - h * 0.8, whale.x + 2, wy - h * 0.7); c.lineTo(whale.x + 4, wy); c.fill(); }
          }
        }
        // rolling swells, far to near
        for (k = 0; k < bands.length; k++) {
          s = bands[k]; wave(c, s, t, -20, VW + 20); c.globalAlpha = 0.9; c.fillStyle = s.c; c.fill();
          c.globalAlpha = 0.18 + k * 0.02; c.strokeStyle = '#8fb0dd'; c.lineWidth = 1 + k * 0.25; c.stroke();
          if (k === 3) { c.globalAlpha = 1; c.fillStyle = '#0e1c30'; c.fill(PP.stack); c.fillStyle = '#08121f'; c.fill(PP.stackSh); }
        }
        // moon path
        c.fillStyle = '#e8f0ff';
        for (k = 0; k < glints.length; k++) { s = glints[k]; var a = Math.sin(t * s.sp + s.ph); if (a <= 0) continue; c.globalAlpha = a * 0.6 * (1 - 0.6 * (s.y - hy) / (VH - hy)); c.fillRect(s.x - s.w / 2 + Math.sin(t * 0.5 + s.ph) * 4, s.y, s.w, 1.4 + (s.y - hy) * 0.008); }
        // headland and lighthouse
        c.globalAlpha = 1;
        c.fillStyle = '#0d1a2c'; c.fill(PP.cliff); c.fillStyle = '#08121f'; c.fill(PP.cliffShade); c.fillStyle = '#132438'; c.fill(PP.facet); c.fillStyle = '#17302a'; c.fill(PP.grass); c.strokeStyle = '#1a2c44'; c.lineWidth = 2.5; c.stroke(PP.strata);
        c.fillStyle = '#0a1422'; c.fill(PP.cottage);
        c.fillStyle = '#d8dde6'; c.fill(PP.tower); c.fillStyle = '#a8443e'; c.fill(PP.stripes);
        c.fillStyle = '#1a2436'; c.fill(PP.gallery); c.fill(PP.cap);
        c.fillStyle = '#ffe9a8'; c.fill(PP.lamp);
        // the cottage window
        c.fillStyle = '#ffcf7a'; c.globalAlpha = 0.85; c.fillRect(cx0 + dir * (cw * 0.06 + 22) - (dir < 0 ? 12 : 0), ctop - 18, 12, 12);
        // slow sweeping beam: a long soft wedge whose reach follows the rotation
        var ang = t * 0.4, ca = Math.cos(ang), sa2 = Math.sin(ang), len = 900 * Math.abs(ca) + 40, bdir = ca >= 0 ? 1 : -1, br = 0.1 + 0.12 * Math.max(0, sa2);
        var g = c.createLinearGradient(lx, 0, lx + bdir * len, 0); g.addColorStop(0, 'rgba(255,236,170,' + (br * 2.2).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,236,170,0)');
        c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.moveTo(lx, lampY - 2); c.lineTo(lx + bdir * len, lampY - 40 - len * 0.04); c.lineTo(lx + bdir * len, lampY + 34 + len * 0.04); c.closePath(); c.fill();
        var hg = c.createRadialGradient(lx, lampY - 2, 0, lx, lampY - 2, 60); hg.addColorStop(0, 'rgba(255,236,170,' + (0.35 + br).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(255,236,170,0)');
        c.fillStyle = hg; c.fillRect(lx - 60, lampY - 62, 120, 120);
        // foam at the foot of the cliff
        c.fillStyle = '#d6e4ff';
        for (k = 0; k < 7; k++) { var fx = cx0 + dir * (cw * (1.12 + k * 0.06)), fy = VH - (VH - ctop) * (0.2 - k * 0.025) + 10, fa = Math.sin(t * 0.7 + k * 0.9); if (fa <= 0) continue; c.globalAlpha = fa * 0.35; c.beginPath(); c.ellipse(fx, fy, 30 + fa * 16, 5 + fa * 3, 0, 0, 6.283); c.fill(); }
        c.globalAlpha = 1;
      }
    };
  });
})();
