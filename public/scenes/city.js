/* Big City: a downtown skyline at night across a river. Three depths of towers (taller at the edges so the
   middle stays open), a suspension bridge, the river full of reflected light, and a riverside walk with lamps.
   Motion (canvas): office windows switch on and off now and then, tower-top beacons pulse slowly, traffic
   streams over the bridge, reflections shimmer, and a plane crosses with its lights blinking. */
(function () {
  function f(n) { return Math.round(n * 10) / 10; }

  NPScene.register('city', function (VW, VH, K) {
    var R = K.rng(5150), o = [], port = VW < VH, i, j, x;
    var gy = VH * (port ? 0.7 : 0.69); // waterline (foot of the skyline)
    o.push('<defs><linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a1e"/><stop offset=".6" stop-color="#1d1a42"/><stop offset=".9" stop-color="#4a2f5e"/><stop offset="1" stop-color="#7a4a68"/></linearGradient>' +
      '<linearGradient id="criver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241f44"/><stop offset="1" stop-color="#0a0b1c"/></linearGradient>' +
      '<radialGradient id="clamp"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset=".3" stop-color="#ffc870" stop-opacity=".15"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="chaze" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#c06a7a" stop-opacity=".35"/><stop offset="1" stop-color="#c06a7a" stop-opacity="0"/></radialGradient></defs>');
    o.push('<rect width="' + VW + '" height="' + f(gy + 2) + '" fill="url(#csky)"/>');
    o.push('<rect y="' + f(gy - VH * 0.45) + '" width="' + VW + '" height="' + f(VH * 0.45) + '" fill="url(#chaze)"/>');
    var st = '';
    for (i = 0; i < (port ? 50 : 80); i++) st += '<circle cx="' + f(R() * VW) + '" cy="' + f(R() * gy * 0.45) + '" r="' + f(0.5 + R()) + '" fill="#dfe4ff" fill-opacity="' + f(0.2 + R() * 0.4) + '"/>';
    o.push(st);
    // crescent moon
    var mx = VW * (port ? 0.22 : 0.18), my = gy * 0.2;
    o.push('<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="34" fill="#f4ecd6"/><circle cx="' + f(mx + 14) + '" cy="' + f(my - 8) + '" r="30" fill="#0b0e24"/>');

    // Skyline layers. Each building: rect-ish with a cap; windows recorded for the canvas.
    var LAY = [
      { c: '#2b2650', win: '#6a5a8a', hmin: 90, hmax: 240, wmin: 36, wmax: 80, edge: 1.4, wins: false },
      { c: '#1c1a3c', win: '#f2c66a', hmin: 120, hmax: 330, wmin: 50, wmax: 110, edge: 1.8, wins: true },
      { c: '#100f26', win: '#ffd88a', hmin: 160, hmax: 470, wmin: 70, wmax: 150, edge: 2.2, wins: true }
    ];
    var blds = [], beacons = [], windows = [];
    LAY.forEach(function (L, li) {
      var d = '', capd = '', list = [];
      for (x = -30; x < VW + 30;) {
        var w = L.wmin + R() * (L.wmax - L.wmin), cx = x + w / 2, e = Math.min(1, Math.abs(cx - VW / 2) / (VW * 0.5));
        var h = (L.hmin + R() * (L.hmax - L.hmin)) * (0.45 + 0.55 * Math.pow(e, 1.2) * L.edge * 0.6 + (li === 0 ? 0.3 : 0));
        if (li === 2 && e < 0.35) { x += w * (0.6 + R()); continue; } // keep the centre of the near layer open
        var top = gy - h, b = { x: x, y: top, w: w, h: h, li: li };
        d += 'M' + f(x) + ' ' + f(gy + 2) + 'V' + f(top) + 'H' + f(x + w) + 'V' + f(gy + 2) + 'Z';
        var cap = R();
        if (cap < 0.25) { capd += 'M' + f(x + w * 0.2) + ' ' + f(top) + 'V' + f(top - 16) + 'H' + f(x + w * 0.8) + 'V' + f(top) + 'Z'; }
        else if (cap < 0.4) { capd += 'M' + f(x) + ' ' + f(top) + 'L' + f(cx) + ' ' + f(top - w * 0.5) + 'L' + f(x + w) + ' ' + f(top) + 'Z'; }
        else if (cap < 0.55 && li > 0) { capd += 'M' + f(cx - 2) + ' ' + f(top) + 'V' + f(top - 60) + 'h4V' + f(top) + 'Z'; beacons.push({ x: cx, y: top - 62, ph: R() * 6.3 }); }
        else if (cap < 0.65) { capd += 'M' + f(x + w * 0.1) + ' ' + f(top) + 'V' + f(top - 10) + 'H' + f(x + w * 0.5) + 'V' + f(top) + 'Z'; }
        list.push(b); blds.push(b);
        x += w * (0.75 + R() * 0.5);
      }
      o.push('<path d="' + d + capd + '" fill="' + L.c + '"/>');
      if (li === 0) { // faint window texture on the far layer, static
        var wd = '';
        list.forEach(function (b) { for (var yy = b.y + 10; yy < gy - 8; yy += 14) for (var xx = b.x + 6; xx < b.x + b.w - 8; xx += 12) if (R() < 0.3) wd += 'M' + f(xx) + ' ' + f(yy) + 'h5v6h-5Z'; });
        o.push('<path d="' + wd + '" fill="' + L.win + '" fill-opacity=".45"/>');
      }
      if (L.wins) list.forEach(function (b) {
        var cw = li === 2 ? 14 : 11, ch = li === 2 ? 20 : 16, ww = li === 2 ? 7 : 5, wh = li === 2 ? 10 : 8;
        for (var yy = b.y + 14; yy < gy - 10; yy += ch) for (var xx = b.x + 8; xx < b.x + b.w - ww - 6; xx += cw) windows.push({ x: xx, y: yy, w: ww, h: wh, li: li, on: R() < 0.42, warm: R() < 0.8 });
      });
    });
    // drop windows hidden behind a nearer building
    windows = windows.filter(function (w) { for (var k = 0; k < blds.length; k++) { var b = blds[k]; if (b.li > w.li && w.x + w.w > b.x && w.x < b.x + b.w && w.y + w.h > b.y) return false; } return true; });
    // Lit windows: static in the SVG; the canvas only re-paints the few that change.
    var on = '', on2 = '';
    windows.forEach(function (w) { if (w.on) { var r = 'M' + f(w.x) + ' ' + f(w.y) + 'h' + w.w + 'v' + w.h + 'h' + (-w.w) + 'Z'; if (w.warm) on += r; else on2 += r; } });
    o.push('<path d="' + on + '" fill="#f6c870" fill-opacity=".85"/><path d="' + on2 + '" fill="#a8d2f0" fill-opacity=".7"/>');
    // River.
    o.push('<rect y="' + f(gy) + '" width="' + VW + '" height="' + f(VH - gy) + '" fill="url(#criver)"/>');
    o.push('<path d="M0 ' + f(gy + 1) + 'H' + VW + '" stroke="#3a2f5a" stroke-width="3"/>');
    // Suspension bridge on one side: towers, cables, deck.
    var bx0 = port ? VW * 0.45 : VW * 0.58, bx1 = VW + 40, dy = gy - 30, t1 = bx0 + (bx1 - bx0) * 0.3, t2 = bx0 + (bx1 - bx0) * 0.78, th = 170;
    var br = '<path d="M' + f(bx0) + ' ' + f(dy) + 'H' + f(bx1) + 'v10H' + f(bx0) + 'Z" fill="#0b0a1c"/>';
    [t1, t2].forEach(function (tx) { br += '<path d="M' + f(tx - 9) + ' ' + f(gy + 4) + 'V' + f(dy - th) + 'h18V' + f(gy + 4) + 'Z" fill="#0b0a1c"/><path d="M' + f(tx - 9) + ' ' + f(dy - th * 0.55) + 'h18v6h-18Z" fill="#191734"/>'; });
    var cab = 'M' + f(bx0) + ' ' + f(dy) + 'Q' + f((bx0 + t1) / 2) + ' ' + f(dy - th * 0.25) + ' ' + f(t1) + ' ' + f(dy - th) + 'Q' + f((t1 + t2) / 2) + ' ' + f(dy + 10) + ' ' + f(t2) + ' ' + f(dy - th) + 'Q' + f((t2 + bx1) / 2) + ' ' + f(dy - th * 0.3) + ' ' + f(bx1) + ' ' + f(dy - 40);
    br += '<path d="' + cab + '" stroke="#2a2550" stroke-width="3" fill="none"/>';
    var hang = '';
    for (x = bx0 + 12; x < bx1; x += 16) {
      var yC;
      if (x < t1) { var q = (x - bx0) / (t1 - bx0); yC = dy - th * (0.25 * 2 * q * (1 - q) + q * q) ; }
      else if (x < t2) { var q2 = (x - t1) / (t2 - t1); yC = (1 - q2) * (1 - q2) * (dy - th) + 2 * q2 * (1 - q2) * (dy + 10) + q2 * q2 * (dy - th); }
      else { var q3 = (x - t2) / (bx1 - t2); yC = (1 - q3) * (1 - q3) * (dy - th) + 2 * q3 * (1 - q3) * (dy - th * 0.3) + q3 * q3 * (dy - 40); }
      hang += 'M' + f(x) + ' ' + f(yC) + 'V' + f(dy);
    }
    br += '<path d="' + hang + '" stroke="#2a2550" stroke-width="1.2"/>';
    o.push(br);
    // Riverside walk: railing, lamp posts, a couple of trees at the corners.
    var wy = VH - (port ? 90 : 70);
    o.push('<path d="M-10 ' + f(wy) + 'H' + (VW + 10) + 'V' + (VH + 10) + 'H-10Z" fill="#0a0918"/>');
    var rail = 'M-10 ' + f(wy - 26) + 'H' + (VW + 10);
    for (x = 0; x < VW; x += 24) rail += 'M' + x + ' ' + f(wy - 26) + 'V' + f(wy);
    o.push('<path d="' + rail + '" stroke="#2a2648" stroke-width="3"/>');
    var lamps = [];
    for (x = VW * 0.08; x < VW; x += VW * (port ? 0.3 : 0.2)) { lamps.push(x); o.push('<path d="M' + f(x - 3) + ' ' + f(wy) + 'V' + f(wy - 120) + 'h6V' + f(wy) + 'Z" fill="#2a2648"/><path d="M' + f(x - 12) + ' ' + f(wy - 120) + 'h24l-5 -14h-14Z" fill="#1a1830"/><circle cx="' + f(x) + '" cy="' + f(wy - 112) + '" r="70" fill="url(#clamp)"/><circle cx="' + f(x) + '" cy="' + f(wy - 112) + '" r="6" fill="#ffe3a8"/>'); }
    function tree(tx, ty, s) { return '<path d="M' + f(tx - 5) + ' ' + f(ty) + 'V' + f(ty - s * 0.6) + 'h10V' + f(ty) + 'Z" fill="#07060f"/><circle cx="' + f(tx) + '" cy="' + f(ty - s * 0.85) + '" r="' + f(s * 0.36) + '" fill="#08070f"/><circle cx="' + f(tx - s * 0.25) + '" cy="' + f(ty - s * 0.65) + '" r="' + f(s * 0.28) + '" fill="#08070f"/><circle cx="' + f(tx + s * 0.26) + '" cy="' + f(ty - s * 0.68) + '" r="' + f(s * 0.3) + '" fill="#08070f"/>'; }
    o.push(tree(VW * 0.02, wy + 6, 200) + tree(VW * 0.985, wy + 6, 220));

    // ---- motion ----
    var flips = windows.filter(function (w) { return w.li === 2 || R() < 0.5; }), changes = [], refl = [], cars = [], plane = { x: -100, next: 12, y: gy * 0.3 };
    for (i = 0; i < (K.lite ? 14 : 26); i++) { var w0 = flips[Math.floor(R() * flips.length)]; if (w0) changes.push({ w: w0, next: R() * 20, on: !w0.on, a: w0.on ? 1 : 0 }); }
    for (i = 0; i < (K.lite ? 60 : 120); i++) { var src = windows[Math.floor(R() * windows.length)] || { x: R() * VW, warm: true }; refl.push({ x: src.x + (R() - 0.5) * 6, y: gy + 6 + Math.pow(R(), 1.3) * (wy - gy - 40), w: 4 + R() * 12, ph: R() * 6.3, sp: 0.5 + R(), warm: src.warm }); }
    lamps.forEach(function (lx) { for (j = 0; j < 6; j++) refl.push({ x: lx + (R() - 0.5) * 8, y: gy + 20 + j * 10, w: 8 + R() * 10, ph: R() * 6.3, sp: 0.6 + R(), warm: true, lamp: 1 }); });
    for (i = 0; i < 9; i++) cars.push({ x: bx0 + R() * (bx1 - bx0), dir: i % 2 ? 1 : -1, sp: 26 + R() * 22 });
    var glow = null;
    function mkGlow() { var cv = document.createElement('canvas'); cv.width = cv.height = 64; var g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,90,80,1)'); gr.addColorStop(0.25, 'rgba(255,90,80,.4)'); gr.addColorStop(1, 'rgba(255,90,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return cv; }
    return {
      svg: o.join(''),
      drawBack: function (c, t, dt) {
        if (!glow) glow = mkGlow();
        var k, s;
        // windows that switch on/off: fade over ~1.5 s, then wait a while
        for (k = 0; k < changes.length; k++) {
          s = changes[k];
          if (t > s.next) { s.a += (s.on ? 1 : -1) * dt / 1.5; if (s.a >= 1 || s.a <= 0) { s.a = Math.max(0, Math.min(1, s.a)); s.on = !s.on; s.next = t + 8 + Math.random() * 30; } }
          var w = s.w;
          c.globalAlpha = 1; c.fillStyle = w.li === 2 ? '#100f26' : '#1c1a3c'; c.fillRect(w.x - 0.5, w.y - 0.5, w.w + 1, w.h + 1);
          if (s.a > 0) { c.globalAlpha = s.a * 0.85; c.fillStyle = w.warm ? '#f6c870' : '#a8d2f0'; c.fillRect(w.x, w.y, w.w, w.h); }
        }
        // beacons
        for (k = 0; k < beacons.length; k++) { s = beacons[k]; var a = 0.5 + 0.5 * Math.sin(t * 1.1 + s.ph); c.globalAlpha = a * 0.8; c.drawImage(glow, s.x - 12, s.y - 12, 24, 24); c.globalAlpha = 0.4 + a * 0.6; c.fillStyle = '#ff5a50'; c.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); }
        // plane
        if (t > plane.next) { plane.x += 22 * dt; if (plane.x > VW + 100) { plane.x = -100; plane.next = t + 40 + Math.random() * 40; plane.y = gy * (0.15 + Math.random() * 0.25); } }
        if (plane.x > -100 && t > plane.next) {
          var py = plane.y - plane.x * 0.02; c.globalAlpha = 0.9; c.fillStyle = '#fff6e0'; c.fillRect(plane.x, py, 2, 2);
          if (Math.sin(t * 3) > 0.6) { c.fillStyle = '#ff5a50'; c.fillRect(plane.x - 6, py + 1, 2, 2); }
        }
        // bridge traffic: headlights one way, tail-lights the other
        for (k = 0; k < cars.length; k++) {
          s = cars[k]; s.x += s.dir * s.sp * dt; if (s.x > bx1) s.x = bx0; if (s.x < bx0) s.x = bx1;
          c.globalAlpha = 0.95; c.fillStyle = s.dir > 0 ? '#fff2c8' : '#ff4a40'; c.fillRect(s.x, dy + (s.dir > 0 ? 2 : 5), 5, 2.2);
        }
        // reflections in the river
        for (k = 0; k < refl.length; k++) { s = refl[k]; var ra = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph); c.globalAlpha = ra * (s.lamp ? 0.5 : 0.35) * (1 - 0.7 * (s.y - gy) / (wy - gy)); c.fillStyle = s.warm ? '#f6c870' : '#a8d2f0'; c.fillRect(s.x + Math.sin(t * 0.7 + s.ph) * 3, s.y, s.w, 1.6); }
        c.globalAlpha = 1;
      }
    };
  });
})();
