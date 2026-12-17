/* Fireplace: just a fireplace with a crackling fire, filling the screen (asked for by the kids).
   A fieldstone chimney breast on a warm wall, a wooden mantel with candles, a deep firebox with logs on iron dogs,
   and a stone hearth. Not seasonal, so it works all year (Fireside is the Christmas living room).
   Motion: flames (back canvas, so the front log and the andirons sit in front of them), the room's light flickering
   with the fire, glowing embers in the logs, sparks rising, candle flames (front canvas, bright over the dimming). */
(function () {
  function f(n) { return Math.round(n * 10) / 10; }

  NPScene.register('fireplace', function (VW, VH, K) {
    var R = K.rng(4407), o = [], ov = [], port = VW < VH, i, j;
    var cx = VW / 2;
    // Chimney breast fills most of the width; the firebox is a big arched opening in it.
    var BW = port ? VW * 0.98 : Math.min(VW * 0.78, VH * 1.5);
    var hearthY = VH - (port ? 150 : 110);
    var mantY = port ? VH * 0.34 : VH * 0.24, mantH = 44;
    var FW = BW * (port ? 0.74 : 0.6), FT = mantY + mantH + (port ? 70 : 56), FH = hearthY - FT, fx0 = cx - FW / 2, fx1 = cx + FW / 2;
    var archR = Math.min(FW * 0.5, FH * 0.35);

    o.push('<defs>' +
      '<linearGradient id="fpwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c120e"/><stop offset=".6" stop-color="#2c1b13"/><stop offset="1" stop-color="#352017"/></linearGradient>' +
      '<radialGradient id="fpbox" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#4a1d0c"/><stop offset=".45" stop-color="#200c06"/><stop offset="1" stop-color="#0a0504"/></radialGradient>' +
      '<linearGradient id="fpsoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset=".5" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="fpwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a2a"/><stop offset=".5" stop-color="#5c3520"/><stop offset="1" stop-color="#3e2314"/></linearGradient>' +
      '<linearGradient id="fphearth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8076"/><stop offset=".12" stop-color="#6d645b"/><stop offset="1" stop-color="#3e3832"/></linearGradient>' +
      '<linearGradient id="fpfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2416"/><stop offset="1" stop-color="#22150d"/></linearGradient>' +
      '</defs>');
    // Wall with soft vertical boards, and a floor of planks below the hearth.
    o.push('<rect width="' + VW + '" height="' + VH + '" fill="url(#fpwall)"/>');
    for (var bx = -10; bx < VW; bx += 70 + R() * 30) o.push('<rect x="' + f(bx) + '" y="0" width="2" height="' + VH + '" fill="#000" fill-opacity=".22"/>');
    o.push('<rect y="' + f(hearthY + 30) + '" width="' + VW + '" height="' + f(VH - hearthY) + '" fill="url(#fpfloor)"/>');
    for (var py = hearthY + 46; py < VH; py += 22) o.push('<rect y="' + f(py) + '" width="' + VW + '" height="1.5" fill="#000" fill-opacity=".3"/>');

    // Fieldstone chimney breast: mortar, then rows of irregular rounded stones.
    var bl = cx - BW / 2;
    o.push('<rect x="' + f(bl) + '" y="0" width="' + f(BW) + '" height="' + f(hearthY) + '" fill="#2b2520"/>');
    var ST = ['#6f655b', '#7d7166', '#5f574f', '#857868', '#695e52', '#73695e', '#5a5048'], st = '';
    for (var sy = -10; sy < hearthY; ) {
      var rh = 34 + R() * 26;
      for (var sx = bl - 20; sx < bl + BW; ) {
        var sw = 50 + R() * 70, x0 = sx + 2 + R() * 3, y0 = sy + 2 + R() * 3, w = sw - 5 - R() * 3, h = rh - 5 - R() * 4, rr = Math.min(w, h) * (0.25 + R() * 0.2);
        var col = ST[(R() * ST.length) | 0];
        st += '<rect x="' + f(x0 + 1.5) + '" y="' + f(y0 + 2.5) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + f(rr) + '" fill="#000" fill-opacity=".35"/>' +
          '<rect x="' + f(x0) + '" y="' + f(y0) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + f(rr) + '" fill="' + col + '"/>' +
          '<rect x="' + f(x0 + w * 0.12) + '" y="' + f(y0 + h * 0.1) + '" width="' + f(w * 0.6) + '" height="' + f(h * 0.22) + '" rx="' + f(rr * 0.5) + '" fill="#fff" fill-opacity=".06"/>';
        sx += sw;
      }
      sy += rh;
    }
    o.push('<clipPath id="fpbclip"><rect x="' + f(bl) + '" y="0" width="' + f(BW) + '" height="' + f(hearthY) + '"/></clipPath><g clip-path="url(#fpbclip)">' + st + '</g>');
    // Shade the edges of the breast so it reads as standing out from the wall.
    o.push('<rect x="' + f(bl) + '" y="0" width="14" height="' + f(hearthY) + '" fill="#000" fill-opacity=".3"/><rect x="' + f(bl + BW - 14) + '" y="0" width="14" height="' + f(hearthY) + '" fill="#000" fill-opacity=".4"/>');

    // Firebox: arched opening with a dark interior, firebrick back wall, and soot at the top.
    var arch = 'M' + f(fx0) + ' ' + f(hearthY) + 'V' + f(FT + archR) + 'Q' + f(fx0) + ' ' + f(FT) + ' ' + f(fx0 + archR) + ' ' + f(FT) + 'H' + f(fx1 - archR) + 'Q' + f(fx1) + ' ' + f(FT) + ' ' + f(fx1) + ' ' + f(FT + archR) + 'V' + f(hearthY) + 'Z';
    o.push('<path d="' + arch + '" transform="translate(0,-6) scale(1)" fill="#1a1512"/>'); // lintel stones' shadow
    var ring = '', nv = Math.max(9, Math.round(FW / 70));
    for (i = 0; i <= nv; i++) { var vx = fx0 - 14 + (FW + 28) * i / nv; ring += '<rect x="' + f(vx - 26) + '" y="' + f(FT - 34) + '" width="52" height="40" rx="8" fill="' + ST[i % ST.length] + '" stroke="#2b2520" stroke-width="4"/>'; }
    o.push(ring);
    o.push('<path d="' + arch + '" fill="url(#fpbox)"/>');
    var bw = '', bkH = 18, inner = FW * 0.8, ix0 = cx - inner / 2;
    for (var by = hearthY - bkH, r2 = 0; by > FT + 20; by -= bkH, r2++) {
      for (var bxx = ix0 - (r2 % 2 ? 22 : 0); bxx < ix0 + inner; bxx += 44) {
        var a = Math.max(0, 1 - (hearthY - by) / (FH * 0.9));
        bw += '<rect x="' + f(Math.max(ix0, bxx) + 1.5) + '" y="' + f(by + 1.5) + '" width="' + f(Math.min(41, ix0 + inner - Math.max(ix0, bxx))) + '" height="' + (bkH - 3) + '" rx="2" fill="#7a3418" fill-opacity="' + f(0.12 + a * 0.28) + '"/>';
      }
    }
    o.push('<clipPath id="fpfclip"><path d="' + arch + '"/></clipPath><g clip-path="url(#fpfclip)">' + bw +
      '<rect x="' + f(fx0) + '" y="' + f(FT) + '" width="' + f(FW) + '" height="' + f(FH * 0.55) + '" fill="url(#fpsoot)"/>' +
      // side walls angle in, so the box has depth
      '<path d="M' + f(fx0) + ' ' + f(FT) + 'L' + f(ix0) + ' ' + f(FT + FH * 0.18) + 'L' + f(ix0) + ' ' + f(hearthY - 4) + 'L' + f(fx0) + ' ' + f(hearthY) + 'Z" fill="#000" fill-opacity=".45"/>' +
      '<path d="M' + f(fx1) + ' ' + f(FT) + 'L' + f(ix0 + inner) + ' ' + f(FT + FH * 0.18) + 'L' + f(ix0 + inner) + ' ' + f(hearthY - 4) + 'L' + f(fx1) + ' ' + f(hearthY) + 'Z" fill="#000" fill-opacity=".55"/>' +
      '<rect x="' + f(fx0) + '" y="' + f(hearthY - 16) + '" width="' + f(FW) + '" height="16" fill="#1a0f0a"/></g>');

    // Logs: the back two are part of the static scene (the flames rise in front of them); the front log is in "over".
    var LS = Math.min(FW * 0.75, 560), logY = hearthY - 30, lc = '#4a2e1e', lcd = '#2e1b11';
    function log(x, y, len, rad, rot, endL) {
      var g = '<g transform="rotate(' + rot + ' ' + f(x) + ' ' + f(y) + ')">' +
        '<rect x="' + f(x - len / 2) + '" y="' + f(y - rad) + '" width="' + f(len) + '" height="' + f(rad * 2) + '" rx="' + f(rad) + '" fill="' + lc + '"/>' +
        '<rect x="' + f(x - len / 2 + rad) + '" y="' + f(y - rad * 0.55) + '" width="' + f(len - rad * 2.5) + '" height="2" fill="' + lcd + '"/>' +
        '<rect x="' + f(x - len / 2 + rad * 1.6) + '" y="' + f(y + rad * 0.3) + '" width="' + f(len * 0.5) + '" height="2" fill="' + lcd + '"/>' +
        '<rect x="' + f(x - len / 2) + '" y="' + f(y + rad * 0.45) + '" width="' + f(len) + '" height="' + f(rad * 0.55) + '" rx="' + f(rad * 0.3) + '" fill="#000" fill-opacity=".35"/>';
      var ex = endL ? x - len / 2 + rad * 0.8 : x + len / 2 - rad * 0.8;
      g += '<ellipse cx="' + f(ex) + '" cy="' + f(y) + '" rx="' + f(rad * 0.75) + '" ry="' + f(rad * 0.95) + '" fill="#b98a5c"/>' +
        '<ellipse cx="' + f(ex) + '" cy="' + f(y) + '" rx="' + f(rad * 0.5) + '" ry="' + f(rad * 0.65) + '" fill="none" stroke="#8a5f3a" stroke-width="1.5"/>' +
        '<ellipse cx="' + f(ex) + '" cy="' + f(y) + '" rx="' + f(rad * 0.25) + '" ry="' + f(rad * 0.32) + '" fill="none" stroke="#8a5f3a" stroke-width="1.2"/></g>';
      return g;
    }
    o.push(log(cx - LS * 0.12, logY - 20, LS * 0.78, 20, -4, true) + log(cx + LS * 0.14, logY - 30, LS * 0.7, 18, 5, false));

    // Mantel beam with a little shelf of candles; the hearth slab across the bottom.
    var mL = bl - 30, mW = BW + 60;
    o.push('<rect x="' + f(mL + 4) + '" y="' + f(mantY + 6) + '" width="' + f(mW) + '" height="' + mantH + '" fill="#000" fill-opacity=".45"/>' +
      '<rect x="' + f(mL) + '" y="' + f(mantY) + '" width="' + f(mW) + '" height="' + mantH + '" rx="3" fill="url(#fpwood)"/>');
    var gr = '';
    for (i = 0; i < 9; i++) { var gy = mantY + 6 + R() * (mantH - 12), ph = R() * 6.3; gr += 'M' + f(mL + 4) + ' ' + f(gy); for (var gx = mL + 4; gx <= mL + mW - 4; gx += 40) gr += 'L' + f(gx) + ' ' + f(gy + Math.sin(gx / 90 + ph) * 2.5 + Math.sin(gx / 37 + ph * 2) * 1.2); }
    o.push('<path d="' + gr + '" fill="none" stroke="#2a160b" stroke-opacity=".45" stroke-width="1.2"/><rect x="' + f(mL) + '" y="' + f(mantY) + '" width="' + f(mW) + '" height="4" rx="2" fill="#a0683e" fill-opacity=".7"/>');
    var candles = [], cs = port ? [[0.16, 62], [0.24, 44], [0.8, 52], [0.86, 36]] : [[0.12, 70], [0.18, 48], [0.84, 58], [0.89, 40]];
    cs.forEach(function (c2) {
      var x = mL + mW * c2[0], top = mantY - c2[1];
      o.push('<rect x="' + f(x - 11) + '" y="' + f(top) + '" width="22" height="' + c2[1] + '" rx="2" fill="#efe2c4"/><rect x="' + f(x + 2) + '" y="' + f(top) + '" width="9" height="' + c2[1] + '" fill="#000" fill-opacity=".12"/>' +
        '<path d="M' + f(x - 11) + ' ' + f(top + 3) + 'q4 8 6 0q3 10 7 0" fill="#f6ecd4"/><rect x="' + f(x - 0.8) + '" y="' + f(top - 7) + '" width="1.6" height="7" fill="#2a1a10"/>');
      candles.push({ x: x, y: top - 14, ph: R() * 6.3 });
    });
    // A small plant in a pot on the mantel, between the candles and the middle.
    (function () { var x = mL + mW * (port ? 0.66 : 0.7), b = mantY, d = '';
      o.push('<path d="M' + f(x - 20) + ' ' + f(b - 34) + 'h40l-6 34h-28z" fill="#9c4f32"/><rect x="' + f(x - 22) + '" y="' + f(b - 38) + '" width="44" height="7" rx="2" fill="#b25d3c"/>');
      for (var k = 0; k < 9; k++) { var a = (-160 + k * 17.5) * Math.PI / 180, L = 34 + R() * 22; d += 'M' + f(x) + ' ' + f(b - 36) + 'Q' + f(x + Math.cos(a) * L * 0.4) + ' ' + f(b - 36 + Math.sin(a) * L * 0.9) + ' ' + f(x + Math.cos(a) * L) + ' ' + f(b - 36 + Math.sin(a) * L * 0.6); }
      o.push('<path d="' + d + '" stroke="#3f7a4a" stroke-width="5" stroke-linecap="round" fill="none"/>'); })();
    o.push('<rect x="' + f(bl - 40) + '" y="' + f(hearthY) + '" width="' + f(BW + 80) + '" height="34" rx="3" fill="url(#fphearth)"/>' +
      '<rect x="' + f(bl - 40) + '" y="' + f(hearthY + 30) + '" width="' + f(BW + 80) + '" height="8" fill="#000" fill-opacity=".4"/>');
    for (i = 1; i < 6; i++) o.push('<rect x="' + f(bl - 40 + (BW + 80) * i / 6) + '" y="' + f(hearthY + 2) + '" width="2" height="28" fill="#2b2520" fill-opacity=".6"/>');

    // In front of the flames: the front log, a bed of coals, and the iron fire dogs.
    ov.push(log(cx, logY, LS * 0.92, 22, -1.5, false));
    var coal = ''; for (i = 0; i < 26; i++) { var kx = cx + (R() - 0.5) * LS * 0.9, ky = hearthY - 6 - R() * 8, kr = 5 + R() * 7; coal += '<ellipse cx="' + f(kx) + '" cy="' + f(ky) + '" rx="' + f(kr) + '" ry="' + f(kr * 0.6) + '" fill="' + ['#3a1a0e', '#2a120a', '#4a2010'][i % 3] + '"/>'; }
    ov.push(coal);
    [cx - LS * 0.36, cx + LS * 0.36].forEach(function (dx) {
      ov.push('<path d="M' + f(dx - 6) + ' ' + f(hearthY) + 'V' + f(logY - 44) + 'h12V' + f(hearthY) + 'z" fill="#141010"/><circle cx="' + f(dx) + '" cy="' + f(logY - 50) + '" r="11" fill="#1d1818"/>' +
        '<circle cx="' + f(dx - 3) + '" cy="' + f(logY - 53) + '" r="3.5" fill="#fff" fill-opacity=".12"/><path d="M' + f(dx - 20) + ' ' + f(hearthY) + 'q20 -16 40 0z" fill="#141010"/>');
    });
    // Fireplace tools on the hearth, to the right of the opening.
    (function () { var tx = fx1 + (bl + BW - fx1) * 0.5 + (port ? 0 : 10), tb = hearthY + 4;
      if (bl + BW - fx1 < 60) return;
      ov.push('<rect x="' + f(tx - 20) + '" y="' + f(tb - 6) + '" width="40" height="8" rx="3" fill="#161212"/><rect x="' + f(tx - 2) + '" y="' + f(tb - 150) + '" width="4" height="146" fill="#1d1818"/>' +
        '<circle cx="' + f(tx) + '" cy="' + f(tb - 154) + '" r="7" fill="#2a2222"/><path d="M' + f(tx - 18) + ' ' + f(tb - 132) + 'h36" stroke="#1d1818" stroke-width="4"/>' +
        '<path d="M' + f(tx - 14) + ' ' + f(tb - 132) + 'V' + f(tb - 30) + 'l-6 14M' + f(tx + 14) + ' ' + f(tb - 132) + 'V' + f(tb - 26) + 'M' + f(tx + 8) + ' ' + f(tb - 26) + 'h12v14h-12z" stroke="#262020" stroke-width="3" fill="#262020"/>'); })();

    // ---- Motion -------------------------------------------------------------------------------------------------
    var NT = K.lite ? 7 : 11, tongues = [];
    for (i = 0; i < NT; i++) tongues.push({ u: (i + 0.5) / NT - 0.5, a: R() * 6.3, b: R() * 6.3, s: 0.8 + R() * 0.5 });
    var fireW = LS * 0.85, fireH = Math.min(FH * 0.72, 330), baseY = logY - 8;
    var sparks = [], embers = [];
    for (i = 0; i < 18; i++) embers.push({ x: cx + (R() - 0.5) * LS * 0.85, y: hearthY - 8 - R() * 30, r: 5 + R() * 9, ph: R() * 6.3, w: 0.6 + R() * 1.6 });
    var COLS = [['rgba(170,40,14,0.85)', 'rgba(230,90,20,0.75)', 'rgba(150,25,10,0)'], ['rgba(255,140,30,0.9)', 'rgba(255,170,50,0.7)', 'rgba(255,120,20,0)'], ['rgba(255,240,180,0.95)', 'rgba(255,220,120,0.8)', 'rgba(255,200,90,0)']];
    function noise(t, k, a) { return 0.55 + 0.22 * Math.sin(t * (2.1 + k * 0.4) + a) + 0.14 * Math.sin(t * (5.3 + k * 0.9) + a * 2.3) + 0.09 * Math.sin(t * (11.7 + k) + a * 3.1); }

    return {
      svg: o.join(''), over: ov.join(''),
      drawBack: function (c, t) {
        // The room's light: a big warm glow that breathes with the fire.
        var fl = 0.75 + 0.12 * Math.sin(t * 3.1) + 0.08 * Math.sin(t * 7.7) + 0.05 * Math.sin(t * 13.3);
        c.globalCompositeOperation = 'lighter';
        K.glow(c, cx, baseY - 40, Math.max(VW, VH) * 0.7, '#ff8a3a', 0.22 * fl);
        K.glow(c, cx, baseY - 20, FW * 0.75, '#ff7a28', 0.35 * fl);
        // Flames: three layers (deep red, orange, pale yellow core) of licking tongues.
        for (var L = 0; L < 3; L++) {
          var sc = [1, 0.72, 0.42][L], wsc = [1, 0.75, 0.45][L];
          for (var k = 0; k < tongues.length; k++) {
            var tg = tongues[k], edge = 1 - Math.pow(Math.abs(tg.u) * 2, 1.6) * 0.75;
            var h = fireH * sc * edge * tg.s * noise(t, k, tg.a + L);
            if (h < 8) continue;
            var x = cx + tg.u * fireW * wsc, wd = fireW / tongues.length * (L ? 0.9 : 1.25), sway = Math.sin(t * (2.7 + k * 0.3) + tg.b) * wd * 0.6 + Math.sin(t * 6.1 + k) * wd * 0.2;
            var gr = c.createLinearGradient(0, baseY, 0, baseY - h);
            gr.addColorStop(0, COLS[L][0]); gr.addColorStop(0.55, COLS[L][1]); gr.addColorStop(1, COLS[L][2]);
            c.fillStyle = gr; c.globalAlpha = 1;
            c.beginPath(); c.moveTo(x - wd, baseY);
            c.bezierCurveTo(x - wd * 1.1, baseY - h * 0.35, x - wd * 0.3 + sway * 0.5, baseY - h * 0.65, x + sway, baseY - h);
            c.bezierCurveTo(x + wd * 0.3 + sway * 0.5, baseY - h * 0.6, x + wd * 1.1, baseY - h * 0.35, x + wd, baseY);
            c.closePath(); c.fill();
          }
        }
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      },
      draw: function (c, t, dt) {
        c.globalCompositeOperation = 'lighter';
        // Coals glowing through the front of the fire.
        embers.forEach(function (e) { K.glow(c, e.x, e.y, e.r * 2.2, '#ff5a1a', 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(t * e.w + e.ph))); });
        K.glow(c, cx, baseY + 4, fireW * 0.55, '#ffb054', 0.18 + 0.06 * Math.sin(t * 5.3));
        // Sparks pop up from the logs now and then and drift up the chimney.
        if (sparks.length < (K.lite ? 8 : 22) && Math.random() < dt * (K.lite ? 4 : 9)) {
          var burst = Math.random() < 0.12 ? 5 : 1;
          for (var b = 0; b < burst; b++) sparks.push({ x: cx + (Math.random() - 0.5) * fireW * 0.7, y: baseY - Math.random() * 40, vx: (Math.random() - 0.5) * 30, vy: -(70 + Math.random() * 90), age: 0, life: 1.2 + Math.random() * 1.6, ph: Math.random() * 6.3 });
        }
        for (var i2 = sparks.length - 1; i2 >= 0; i2--) {
          var p = sparks[i2]; p.age += dt; if (p.age > p.life || p.y < FT + 10) { sparks.splice(i2, 1); continue; }
          p.x += (p.vx + Math.sin(t * 7 + p.ph) * 18) * dt; p.y += p.vy * dt; p.vy *= Math.pow(0.7, dt);
          var a = 1 - p.age / p.life; K.glow(c, p.x, p.y, 7, '#ffb347', a); K.glow(c, p.x, p.y, 2.5, '#fff1c8', a);
        }
        // Candle flames.
        candles.forEach(function (cd) {
          var fl = 0.85 + 0.1 * Math.sin(t * 9 + cd.ph) + 0.05 * Math.sin(t * 23 + cd.ph * 2), sw = Math.sin(t * 2.3 + cd.ph) * 1.2;
          K.glow(c, cd.x, cd.y, 46, '#ffb85a', 0.35 * fl);
          c.globalAlpha = 0.95; c.fillStyle = '#ffd77a'; c.beginPath(); c.ellipse(cd.x + sw * 0.5, cd.y, 4.5 * fl, 11 * fl, sw * 0.04, 0, 6.283); c.fill();
          c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(cd.x + sw * 0.3, cd.y + 3, 2, 5, 0, 0, 6.283); c.fill();
        });
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
    };
  });
})();
