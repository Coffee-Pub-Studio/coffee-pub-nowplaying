// Sunday Funnies: a Sunday comics page. Rows of inked panels on newsprint, each with a simple original picture in
// Ben-Day dot colours: a sunny hill, a night sky, a POW-style burst, a little house, speed lines, an empty speech
// bubble. All original drawing (no characters). Static: nothing moves, so it is as light as a background gets.
NPScene.register('sundayfunnies', function (VW, VH, K) {
  var R = K.rng(1955), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); };
  var INK = '#1f1a17', PAPER = '#f3ead3';
  var TINT = { c: ['#cfe7f1', '#5fb3d9'], y: ['#f8e7b0', '#f2c94c'], m: ['#f5d0c8', '#e0605a'], b: ['#c9d6ec', '#3d6fb6'], g: ['#d9ebc8', '#7fb55a'] };
  var defs = '<linearGradient id="sfPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6eed9"/><stop offset="1" stop-color="#e9dcbc"/></linearGradient>';
  Object.keys(TINT).forEach(function (k) {
    defs += '<pattern id="sfDot' + k + '" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">' +
      '<rect width="11" height="11" fill="' + TINT[k][0] + '"/><circle cx="5.5" cy="5.5" r="2.7" fill="' + TINT[k][1] + '"/></pattern>';
  });
  var o = ['<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#sfPaper)"/>'];
  var M = 34, G = 20, BW = 5, rows = Math.max(2, Math.round(VH / 290)), rh = (VH - M * 2 - G * (rows - 1)) / rows, n = 0;
  var kinds = ['sky', 'night', 'burst', 'house', 'speed', 'bubble', 'sky', 'burst', 'night', 'house', 'bubble', 'speed'];
  var ki = Math.floor(R() * kinds.length);
  function panel(x, y, w, h) {
    var id = 'sfClip' + (n++), kind = kinds[ki++ % kinds.length], s = '', cx = x + w / 2, cy = y + h / 2, u = Math.min(w, h);
    defs += '<clipPath id="' + id + '"><rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '"/></clipPath>';
    if (kind === 'sky' || kind === 'house') {
      s += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="url(#sfDotc)"/>';
      s += '<circle cx="' + f(x + w * 0.78) + '" cy="' + f(y + h * 0.3) + '" r="' + f(u * 0.13) + '" fill="url(#sfDoty)" stroke="' + INK + '" stroke-width="3"/>';
      for (var c = 0; c < 2; c++) { var qx = x + w * rn(0.12, 0.55), qy = y + h * rn(0.15, 0.35), r = u * 0.07;
        s += '<path d="M' + f(qx - r * 2) + ' ' + f(qy + r) + 'a' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(r * 1.2) + ' ' + f(-r * 1.2) + 'a' + f(r * 1.2) + ' ' + f(r * 1.2) + ' 0 0 1 ' + f(r * 2.2) + ' ' + f(-r * 0.3) +
          'a' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(r * 0.8) + ' ' + f(r * 1.5) + 'Z" fill="#fffaf0" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>'; }
      var hy = y + h * 0.72;
      s += '<path d="M' + f(x - 10) + ' ' + f(y + h + 10) + 'L' + f(x - 10) + ' ' + f(hy) + 'Q' + f(x + w * 0.3) + ' ' + f(hy - h * 0.16) + ' ' + f(cx) + ' ' + f(hy) + 'T' + f(x + w + 10) + ' ' + f(hy - h * 0.04) + 'L' + f(x + w + 10) + ' ' + f(y + h + 10) + 'Z" fill="url(#sfDotg)" stroke="' + INK + '" stroke-width="3.5"/>';
      if (kind === 'house') {
        var bx = x + w * 0.22, by = hy - h * 0.04, bw = u * 0.3, bh = u * 0.22;
        s += '<rect x="' + f(bx) + '" y="' + f(by - bh) + '" width="' + f(bw) + '" height="' + f(bh) + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="3.5"/>' +
          '<path d="M' + f(bx - bw * 0.12) + ' ' + f(by - bh) + 'L' + f(bx + bw / 2) + ' ' + f(by - bh * 1.8) + 'L' + f(bx + bw * 1.12) + ' ' + f(by - bh) + 'Z" fill="url(#sfDotm)" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
          '<rect x="' + f(bx + bw * 0.4) + '" y="' + f(by - bh * 0.55) + '" width="' + f(bw * 0.2) + '" height="' + f(bh * 0.55) + '" fill="url(#sfDotb)" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<rect x="' + f(bx + bw * 0.1) + '" y="' + f(by - bh * 0.75) + '" width="' + f(bw * 0.2) + '" height="' + f(bw * 0.18) + '" fill="url(#sfDoty)" stroke="' + INK + '" stroke-width="2.5"/>';
        var tx = x + w * 0.74, ty = hy - h * 0.02;
        s += '<rect x="' + f(tx - 6) + '" y="' + f(ty - u * 0.2) + '" width="12" height="' + f(u * 0.2) + '" fill="#a0703c" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="' + f(tx) + '" cy="' + f(ty - u * 0.27) + '" r="' + f(u * 0.12) + '" fill="url(#sfDotg)" stroke="' + INK + '" stroke-width="3.5"/>';
      }
    } else if (kind === 'night') {
      s += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="url(#sfDotb)"/>';
      var mx = x + w * 0.3, my = y + h * 0.38, mr = u * 0.16;
      s += '<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="' + f(mr) + '" fill="#fff3c4" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="' + f(mx + mr * 0.55) + '" cy="' + f(my - mr * 0.3) + '" r="' + f(mr * 0.85) + '" fill="url(#sfDotb)"/>';
      for (var st = 0; st < 6; st++) { var sx = x + w * rn(0.45, 0.95), sy = y + h * rn(0.12, 0.8), sr = rn(6, 11), p = '';
        for (var a = 0; a < 10; a++) { var rr = a % 2 ? sr * 0.42 : sr, an = a * Math.PI / 5 - Math.PI / 2; p += (a ? 'L' : 'M') + f(sx + Math.cos(an) * rr) + ' ' + f(sy + Math.sin(an) * rr); }
        s += '<path d="' + p + 'Z" fill="#fff3c4" stroke="' + INK + '" stroke-width="2"/>'; }
    } else if (kind === 'burst') {
      s += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="url(#sfDoty)"/>';
      var pts = '', N = 14, ro = u * 0.42, ri = u * 0.24;
      for (var b = 0; b < N * 2; b++) { var rb = (b % 2 ? ri : ro) * (b % 2 ? 1 : rn(0.85, 1.1)), ab = b * Math.PI / N; pts += (b ? 'L' : 'M') + f(cx + Math.cos(ab) * rb * (w / u > 1.3 ? 1.3 : 1)) + ' ' + f(cy + Math.sin(ab) * rb * 0.85); }
      s += '<path d="' + pts + 'Z" fill="url(#sfDotm)" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>';
      var p2 = ''; for (var b2 = 0; b2 < N * 2; b2++) { var r2 = (b2 % 2 ? ri : ro) * 0.55, a2 = b2 * Math.PI / N + 0.1; p2 += (b2 ? 'L' : 'M') + f(cx + Math.cos(a2) * r2) + ' ' + f(cy + Math.sin(a2) * r2 * 0.85); }
      s += '<path d="' + p2 + 'Z" fill="#fffaf0" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
    } else if (kind === 'speed') {
      s += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="#fffaf0"/>';
      var fx = x + w * rn(0.3, 0.7), fy = y + h * rn(0.35, 0.65);
      for (var l = 0; l < 34; l++) { var al = l / 34 * Math.PI * 2 + rn(-0.05, 0.05), r0 = u * rn(0.16, 0.26), r1 = Math.max(w, h);
        s += '<path d="M' + f(fx + Math.cos(al) * r0) + ' ' + f(fy + Math.sin(al) * r0) + 'L' + f(fx + Math.cos(al - 0.025) * r1) + ' ' + f(fy + Math.sin(al - 0.025) * r1) + 'L' + f(fx + Math.cos(al + 0.025) * r1) + ' ' + f(fy + Math.sin(al + 0.025) * r1) + 'Z" fill="' + INK + '" opacity=".85"/>'; }
      s += '<circle cx="' + f(fx) + '" cy="' + f(fy) + '" r="' + f(u * 0.12) + '" fill="url(#sfDotm)" stroke="' + INK + '" stroke-width="3.5"/>';
    } else {
      s += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="url(#sfDotc)"/>';
      var ew = Math.min(w * 0.7, u * 1.1), eh = u * 0.42, ex = cx - ew / 2, ey = y + h * 0.18;
      s += '<path d="M' + f(ex + ew * 0.28) + ' ' + f(ey + eh - 2) + 'L' + f(ex + ew * 0.18) + ' ' + f(ey + eh + u * 0.2) + 'L' + f(ex + ew * 0.44) + ' ' + f(ey + eh - 2) + 'Z" fill="#fffaf0" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<rect x="' + f(ex) + '" y="' + f(ey) + '" width="' + f(ew) + '" height="' + f(eh) + '" rx="' + f(eh * 0.45) + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="3.5"/>' +
        '<rect x="' + f(ex + ew * 0.26) + '" y="' + f(ey + eh - 5) + '" width="' + f(ew * 0.2) + '" height="8" fill="#fffaf0"/>';
      for (var q = 0; q < 3; q++) s += '<path d="M' + f(ex + ew * 0.18) + ' ' + f(ey + eh * (0.32 + q * 0.18)) + 'H' + f(ex + ew * (q === 2 ? 0.55 : 0.82)) + '" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" opacity=".35"/>';
    }
    return '<g clip-path="url(#' + id + ')">' + s + '</g><rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="none" stroke="' + INK + '" stroke-width="' + BW + '"/>';
  }
  for (var rI = 0; rI < rows; rI++) {
    var y0 = M + rI * (rh + G), cols = Math.max(2, Math.round(VW / rh / rn(1.05, 1.5))), ws = [], tot = 0, k;
    for (k = 0; k < cols; k++) { ws.push(rn(0.7, 1.4)); tot += ws[k]; }
    var avail = VW - M * 2 - G * (cols - 1), x0 = M;
    for (k = 0; k < cols; k++) { var w0 = avail * ws[k] / tot; o.push(panel(x0, y0, w0, rh)); x0 += w0 + G; }
  }
  return { bg: PAPER, defs: defs, svg: o.join('') };
});
