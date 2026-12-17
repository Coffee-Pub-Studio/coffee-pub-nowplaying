/* Fireplace: a big fireplace with a crackling fire, filling the screen (asked for by the kids).
   The firebox takes up most of the screen; a mantel runs across the top, dressed for Christmas with pine garland,
   twinkling lights, gold bells, bows, baubles, candles and stockings. Fieldstone surround and a stone hearth.
   Motion: flames (back canvas, so the front log and the andirons sit in front of them), the room's light flickering
   with the fire, glowing embers in the logs, sparks rising, candle flames (front canvas, bright over the dimming). */
(function () {
  function f(n) { return Math.round(n * 10) / 10; }

  NPScene.register('fireplace', function (VW, VH, K) {
    var R = K.rng(4407), o = [], ov = [], port = VW < VH, i, j;
    var cx = VW / 2;
    // Chimney breast fills most of the width; the firebox is a big arched opening in it.
    var BW = VW + 40;
    var hearthY = VH - (port ? 120 : 84);
    var mantY = port ? VH * 0.17 : VH * 0.11, mantH = port ? 60 : 54;
    var FW = VW * (port ? 0.86 : 0.8), FT = mantY + mantH + (port ? 110 : 78), FH = hearthY - FT, fx0 = cx - FW / 2, fx1 = cx + FW / 2;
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
    var LS = FW * 0.74, LR = Math.max(20, LS / 30), logY = hearthY - LR * 1.4, lc = '#4a2e1e', lcd = '#2e1b11';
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
    o.push(log(cx - LS * 0.12, logY - LR, LS * 0.78, LR * 0.95, -4, true) + log(cx + LS * 0.14, logY - LR * 1.5, LS * 0.7, LR * 0.85, 5, false));

    // Mantel beam with a little shelf of candles; the hearth slab across the bottom.
    var mL = bl - 30, mW = BW + 60;
    o.push('<rect x="' + f(mL + 4) + '" y="' + f(mantY + 6) + '" width="' + f(mW) + '" height="' + mantH + '" fill="#000" fill-opacity=".45"/>' +
      '<rect x="' + f(mL) + '" y="' + f(mantY) + '" width="' + f(mW) + '" height="' + mantH + '" rx="3" fill="url(#fpwood)"/>');
    var gr = '';
    for (i = 0; i < 9; i++) { var gy = mantY + 6 + R() * (mantH - 12), ph = R() * 6.3; gr += 'M' + f(mL + 4) + ' ' + f(gy); for (var gx = mL + 4; gx <= mL + mW - 4; gx += 40) gr += 'L' + f(gx) + ' ' + f(gy + Math.sin(gx / 90 + ph) * 2.5 + Math.sin(gx / 37 + ph * 2) * 1.2); }
    o.push('<path d="' + gr + '" fill="none" stroke="#2a160b" stroke-opacity=".45" stroke-width="1.2"/><rect x="' + f(mL) + '" y="' + f(mantY) + '" width="' + f(mW) + '" height="4" rx="2" fill="#a0683e" fill-opacity=".7"/>');
    var dL = 24, dW = VW - 48;
    // ---- Christmas on the mantel ----
    var candles = [], lights = [], LC = ['#ffd36b', '#ff5a4f', '#8fe6cf', '#fff1c9'];
    function needles(pts, len, wdt) {  // pine garland along a list of points
      var NE = ['#1c4d40', '#26614f', '#357761', '#14402f'], np = ['', '', '', ''];
      pts.forEach(function (p) { for (var q = 0; q < 5; q++) { var na = R() * 6.283, L = len * (0.55 + R() * 0.5); np[(R() * 4) | 0] += 'M' + f(p[0]) + ' ' + f(p[1]) + 'l' + f(Math.cos(na) * L) + ' ' + f(Math.sin(na) * L * 0.75); } });
      return np.map(function (d, k) { return '<path d="' + d + '" stroke="' + NE[k] + '" stroke-width="' + wdt + '" stroke-linecap="round" fill="none"/>'; }).join('');
    }
    function curve(a, b, sag, n) { var out = [], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag * 2; for (var k = 0; k <= n; k++) { var u = k / n; out.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * my + u * u * b[1]]); } return out; }
    function bow(x, y, r) {
      return '<g fill="#c8323c"><path d="M' + f(x) + ' ' + f(y) + 'l' + f(-r * 0.4) + ' ' + f(r * 1.3) + 'l' + f(r * 0.22) + ' ' + f(-r * 0.15) + 'l' + f(r * 0.14) + ' ' + f(r * 0.22) + 'z"/><path d="M' + f(x) + ' ' + f(y) + 'l' + f(r * 0.4) + ' ' + f(r * 1.3) + 'l' + f(-r * 0.22) + ' ' + f(-r * 0.15) + 'l' + f(-r * 0.14) + ' ' + f(r * 0.22) + 'z"/>' +
        '<ellipse cx="' + f(x - r * 0.5) + '" cy="' + f(y - r * 0.1) + '" rx="' + f(r * 0.55) + '" ry="' + f(r * 0.32) + '" transform="rotate(-20 ' + f(x - r * 0.5) + ' ' + f(y - r * 0.1) + ')"/><ellipse cx="' + f(x + r * 0.5) + '" cy="' + f(y - r * 0.1) + '" rx="' + f(r * 0.55) + '" ry="' + f(r * 0.32) + '" transform="rotate(20 ' + f(x + r * 0.5) + ' ' + f(y - r * 0.1) + ')"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.22) + '"/></g>' +
        '<ellipse cx="' + f(x - r * 0.55) + '" cy="' + f(y - r * 0.18) + '" rx="' + f(r * 0.2) + '" ry="' + f(r * 0.08) + '" fill="#fff" fill-opacity=".3"/>';
    }
    function bell(x, y, r) {
      return '<path d="M' + f(x - r) + ' ' + f(y + r * 0.85) + 'Q' + f(x - r * 0.85) + ' ' + f(y - r * 0.7) + ' ' + f(x) + ' ' + f(y - r) + 'Q' + f(x + r * 0.85) + ' ' + f(y - r * 0.7) + ' ' + f(x + r) + ' ' + f(y + r * 0.85) + 'Q' + f(x) + ' ' + f(y + r * 0.6) + ' ' + f(x - r) + ' ' + f(y + r * 0.85) + 'Z" fill="url(#fpgold)" stroke="#6d4b14" stroke-width="1.2"/>' +
        '<circle cx="' + f(x) + '" cy="' + f(y + r * 0.95) + '" r="' + f(r * 0.22) + '" fill="#8a6320"/><path d="M' + f(x - r * 0.45) + ' ' + f(y - r * 0.45) + 'q' + f(r * 0.1) + ' ' + f(r * 0.6) + ' ' + f(-r * 0.25) + ' ' + f(r * 1.0) + '" stroke="#fff6d0" stroke-opacity=".55" stroke-width="' + f(r * 0.14) + '" fill="none" stroke-linecap="round"/>';
    }
    function bauble(x, y, r, g) { return '<line x1="' + f(x) + '" y1="' + f(y - r - 10) + '" x2="' + f(x) + '" y2="' + f(y - r) + '" stroke="#d9a640" stroke-width="1"/><rect x="' + f(x - r * 0.3) + '" y="' + f(y - r - 3) + '" width="' + f(r * 0.6) + '" height="4" rx="1" fill="#d9a640"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="url(#' + g + ')"/><ellipse cx="' + f(x - r * 0.35) + '" cy="' + f(y - r * 0.4) + '" rx="' + f(r * 0.3) + '" ry="' + f(r * 0.18) + '" fill="#fff" fill-opacity=".55"/>'; }
    o.push('<defs><radialGradient id="fpgold" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2c4"/><stop offset=".5" stop-color="#d9a640"/><stop offset="1" stop-color="#6d4b14"/></radialGradient>' +
      '<radialGradient id="fpred" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffb0a8"/><stop offset=".5" stop-color="#d42b36"/><stop offset="1" stop-color="#6e0f18"/></radialGradient>' +
      '<radialGradient id="fpteal" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c4f0e0"/><stop offset=".5" stop-color="#2f8f78"/><stop offset="1" stop-color="#0f3d33"/></radialGradient>' +
      '<radialGradient id="fpsil" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd9e0"/><stop offset="1" stop-color="#6c7a86"/></radialGradient></defs>');
    // On top of the mantel: candles of different heights and little paper-cone trees, with garland lying along the edge.
    var top = '', cs = port ? [[0.1, 70], [0.17, 48], [0.83, 58], [0.9, 40]] : [[0.07, 62], [0.12, 44], [0.88, 54], [0.93, 38]];
    cs.forEach(function (c2) {
      var x = dL + dW * c2[0], tp = mantY - c2[1];
      top += '<rect x="' + f(x - 11) + '" y="' + f(tp) + '" width="22" height="' + c2[1] + '" rx="2" fill="#efe2c4"/><rect x="' + f(x + 2) + '" y="' + f(tp) + '" width="9" height="' + c2[1] + '" fill="#000" fill-opacity=".12"/>' +
        '<path d="M' + f(x - 11) + ' ' + f(tp + 3) + 'q4 8 6 0q3 10 7 0" fill="#f6ecd4"/><rect x="' + f(x - 0.8) + '" y="' + f(tp - 7) + '" width="1.6" height="7" fill="#2a1a10"/>';
      candles.push({ x: x, y: tp - 14, ph: R() * 6.3 });
    });
    [[0.27, 0.9], [0.33, 0.65], [0.67, 0.75], [0.73, 1]].forEach(function (tr, k) {
      var x = dL + dW * tr[0], h = (port ? 70 : 62) * tr[1], w = h * 0.55;
      top += '<path d="M' + f(x) + ' ' + f(mantY - h) + 'L' + f(x + w / 2) + ' ' + f(mantY) + 'H' + f(x - w / 2) + 'Z" fill="' + ['#1f5a4a', '#e9dfc9', '#2a7a5c', '#c8323c'][k] + '"/><path d="M' + f(x) + ' ' + f(mantY - h) + 'L' + f(x + w / 2) + ' ' + f(mantY) + 'H' + f(x) + 'Z" fill="#000" fill-opacity=".15"/>' +
        '<circle cx="' + f(x) + '" cy="' + f(mantY - h - 3) + '" r="4" fill="#e9b84f"/>';
    });
    var topG = curve([mL + 10, mantY - 4], [dL + dW - 10, mantY - 4], 0, Math.round(mW / 9));
    o.push(top + needles(topG, 13, 3.5));
    // Front of the mantel: swags of garland hanging below it, with a bow and a gold bell at every join, baubles in the dips, and lights all along.
    var stk = [], front = '', nS = port ? 4 : 5, sag = port ? 34 : 38, ly = mantY + mantH - 4, joins = [];
    for (i = 0; i <= nS; i++) joins.push(dL + 20 + (dW - 40) * i / nS);
    for (i = 0; i < nS; i++) {
      var sw = curve([joins[i], ly], [joins[i + 1], ly], sag, Math.round((joins[i + 1] - joins[i]) / 6));
      front += needles(sw, 17, 4);
      sw.forEach(function (p, k) { if (k % 5 === 2) { var c = (k / 5 | 0) % 4; lights.push({ x: p[0], y: p[1] + 8, r: 3.4, c: LC[(c + i) % 4] }); front += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1] + 8) + '" r="3.4" fill="' + ['#9a7a3c', '#9a3f36', '#4f8577', '#a09684'][(c + i) % 4] + '"/>'; } });
      var mid = sw[Math.round(sw.length / 2)]; if (i === 0 || i === nS - 1) stk.push([mid[0], mid[1] - 6, i ? 1 : 0]);
      if (!(i === 0 || i === nS - 1)) front += bauble(mid[0], mid[1] + 30, port ? 13 : 14, ['fpred', 'fpteal', 'fpsil', 'fpgold'][i % 4]) + bauble(mid[0] - 34, mid[1] + 16, 9, ['fpgold', 'fpred', 'fpteal', 'fpsil'][i % 4]) + bauble(mid[0] + 36, mid[1] + 18, 9, ['fpsil', 'fpgold', 'fpred', 'fpteal'][i % 4]);
    }
    joins.forEach(function (x, k) { var br = port ? 16 : 18; front += '<path d="M' + f(x) + ' ' + f(ly) + 'V' + f(ly + 42) + '" stroke="#c8323c" stroke-width="4"/>' + bell(x, ly + 52, br) + bow(x, ly - 2, port ? 22 : 26); });
    // Stockings hung from the middle of the outer swags (the right one faces the other way).
    stk.forEach(function (st2) {
      var x = st2[0], sy = st2[1], h = Math.min(port ? 150 : 170, FH * 0.3), w = h * 0.42, col = st2[2] ? '#2a7a5c' : '#c8323c';
      var d = 'M' + f(x - w / 2) + ' ' + f(sy + 20) + 'V' + f(sy + h * 0.72) + 'Q' + f(x - w / 2) + ' ' + f(sy + h) + ' ' + f(x + w * 0.2) + ' ' + f(sy + h) + 'H' + f(x + w * 1.0) + 'Q' + f(x + w * 1.25) + ' ' + f(sy + h * 0.84) + ' ' + f(x + w * 0.95) + ' ' + f(sy + h * 0.66) + 'H' + f(x + w / 2) + 'V' + f(sy + 20) + 'Z';
      front += '<g' + (st2[2] ? ' transform="translate(' + f(2 * x) + ',0) scale(-1,1)"' : '') + '><path d="' + d + '" transform="translate(3,4)" fill="#000" fill-opacity=".3"/><path d="' + d + '" fill="' + col + '"/>' +
        '<path d="M' + f(x - w * 0.3) + ' ' + f(sy + h * 0.45) + 'l' + f(w * 0.15) + ' -12l' + f(w * 0.15) + ' 12l' + f(w * 0.15) + ' -12l' + f(w * 0.15) + ' 12" stroke="#f3ece0" stroke-width="3" fill="none"/>' +
        '<rect x="' + f(x - w / 2 - 5) + '" y="' + f(sy) + '" width="' + f(w + 10) + '" height="28" rx="6" fill="#f3ece0"/></g><path d="M' + f(x) + ' ' + f(sy - 10) + 'v12" stroke="#d9a640" stroke-width="3"/>';
    });
    ov.push(front);
    o.push('<rect x="' + f(bl - 40) + '" y="' + f(hearthY) + '" width="' + f(BW + 80) + '" height="34" rx="3" fill="url(#fphearth)"/>' +
      '<rect x="' + f(bl - 40) + '" y="' + f(hearthY + 30) + '" width="' + f(BW + 80) + '" height="8" fill="#000" fill-opacity=".4"/>');
    for (i = 1; i < 6; i++) o.push('<rect x="' + f(bl - 40 + (BW + 80) * i / 6) + '" y="' + f(hearthY + 2) + '" width="2" height="28" fill="#2b2520" fill-opacity=".6"/>');

    // In front of the flames: the front log, a bed of coals, and the iron fire dogs.
    ov.push(log(cx, logY, LS * 0.92, LR * 1.05, -1.5, false));
    var coal = ''; for (i = 0; i < 40; i++) { var kx = cx + (R() - 0.5) * LS * 0.9, ky = hearthY - 6 - R() * 10, kr = (5 + R() * 7) * LR / 22; coal += '<ellipse cx="' + f(kx) + '" cy="' + f(ky) + '" rx="' + f(kr) + '" ry="' + f(kr * 0.6) + '" fill="' + ['#3a1a0e', '#2a120a', '#4a2010'][i % 3] + '"/>'; }
    ov.push(coal);
    [cx - LS * 0.36, cx + LS * 0.36].forEach(function (dx) {
      ov.push('<path d="M' + f(dx - 6) + ' ' + f(hearthY) + 'V' + f(logY - LR * 2.1) + 'h12V' + f(hearthY) + 'z" fill="#141010"/><circle cx="' + f(dx) + '" cy="' + f(logY - LR * 2.4) + '" r="' + f(LR * 0.5) + '" fill="#1d1818"/>' +
        '<circle cx="' + f(dx - 3) + '" cy="' + f(logY - LR * 2.55) + '" r="' + f(LR * 0.16) + '" fill="#fff" fill-opacity=".12"/><path d="M' + f(dx - 20) + ' ' + f(hearthY) + 'q20 -16 40 0z" fill="#141010"/>');
    });
    // Fireplace tools on the hearth, to the right of the opening.
    (function () { var tx = fx1 + (bl + BW - fx1) * 0.5 + (port ? 0 : 10), tb = hearthY + 4;
      if (bl + BW - fx1 < 60) return;
      ov.push('<rect x="' + f(tx - 20) + '" y="' + f(tb - 6) + '" width="40" height="8" rx="3" fill="#161212"/><rect x="' + f(tx - 2) + '" y="' + f(tb - 150) + '" width="4" height="146" fill="#1d1818"/>' +
        '<circle cx="' + f(tx) + '" cy="' + f(tb - 154) + '" r="7" fill="#2a2222"/><path d="M' + f(tx - 18) + ' ' + f(tb - 132) + 'h36" stroke="#1d1818" stroke-width="4"/>' +
        '<path d="M' + f(tx - 14) + ' ' + f(tb - 132) + 'V' + f(tb - 30) + 'l-6 14M' + f(tx + 14) + ' ' + f(tb - 132) + 'V' + f(tb - 26) + 'M' + f(tx + 8) + ' ' + f(tb - 26) + 'h12v14h-12z" stroke="#262020" stroke-width="3" fill="#262020"/>'); })();

    // ---- Motion -------------------------------------------------------------------------------------------------
    var NT = K.lite ? 8 : 14, tongues = [];
    for (i = 0; i < NT; i++) tongues.push({ u: (i + 0.5) / NT - 0.5, a: R() * 6.3, b: R() * 6.3, s: 0.8 + R() * 0.5 });
    var fireW = LS * 0.85, fireH = FH * 0.66, baseY = logY - LR * 0.4;
    var sparks = [], embers = [];
    for (i = 0; i < 26; i++) embers.push({ x: cx + (R() - 0.5) * LS * 0.85, y: hearthY - 8 - R() * LR * 1.4, r: (5 + R() * 9) * LR / 22, ph: R() * 6.3, w: 0.6 + R() * 1.6 });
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
        K.twinkle(c, lights, t);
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
