// Album art frame: Spring. The clock's green rim and cream dial as a picture mat, with the vine growing all the way round.
// Built-in frame; see public/frames/engine.js for the contract. Drawn with the shared kit in public/scenes/botany.js.
(function () {
  var B = window.NPSpring, P = 'calc(var(--art) * 0.115)', S = 'html.np-std.af-spring ';
  var css =
    S + '#art-wrap { padding: ' + P + '; overflow: visible; border-radius: calc(var(--art) * 0.045); background: linear-gradient(145deg, #a9c795, #6f9a6b 50%, #456f4c); box-shadow: 0 0.8vmin 1.8vmin rgba(20,35,20,0.4), 0 3vmin 7vmin rgba(10,25,15,0.45); }\n' +
    S + '#art { position: relative; }\n' + S + '#artph { inset: ' + P + '; overflow: hidden; }\n' +
    S + '#art, ' + S + '#artph { border-radius: calc(var(--art) * 0.008); box-shadow: 0 0 0 calc(var(--art) * 0.005) #3d6545, 0 0 calc(var(--art) * 0.02) rgba(40,55,30,0.45); }\n' +
    S + '#art-wrap::before { content: ""; position: absolute; inset: calc(var(--art) * 0.018); border-radius: calc(var(--art) * 0.03); background: radial-gradient(circle at 45% 38%, #fffdf4, #fbf5e1 62%, #e6e8c6); box-shadow: 0 0 0 calc(var(--art) * 0.004) #3d6545; }\n' +
    S + '#art-wrap::after { display: none; }\n' +
    S + '#affront { display: block; inset: 0; }\n' + S + '#affront svg { filter: drop-shadow(0 0.15vmin 0.15vmin rgba(50,60,30,0.4)); }\n' +
    'html.lite.np-std.af-spring #affront svg { filter: none; }\n';
  function front() {
    var c = 6.7, L = 100 - 2 * c, pts = [], i, s, n = 480, r = 5;   // centre line of the mat, a rounded square, clockwise from the top left
    for (i = 0; i <= n; i++) {
      s = i / n * 4; var e = Math.min(3, s | 0), q = (s - e) * L, x, y, a = e * 90, w = 1.05 * Math.sin(i / n * Math.PI * 2 * 14);
      x = q; y = w; if (q < r) { y += (r - q) * (r - q) / (4 * r); } if (q > L - r) { y += (q - L + r) * (q - L + r) / (4 * r); }
      var t = a * Math.PI / 180, cx = x - L / 2, cy = y - L / 2;
      pts.push({ x: 50 + cx * Math.cos(t) - cy * Math.sin(t), y: 50 + cx * Math.sin(t) + cy * Math.cos(t), a: a });
    }
    var o = B.defs('sfr') , v = B.vine(pts, { id: 'sfr', seed: 77, step: 7, leaf: 3.7, w: .5, buds: 5, bud: 0.6 }), fl = '';
    [[0, 0], [1, 1], [2, 2], [3, 3]].forEach(function (k) { var x = [c + .5, 99.5 - c, 99.5 - c, c + .5][k[0]], y = [c + .5, c + .5, 99.5 - c, 99.5 - c][k[0]];
      fl += B.use('sfr', 'f' + k[1], x, y, 20 * k[0], 0.84); });
    [[.33, 0, 2], [.67, 0, 1], [.33, 1, 3], [.67, 1, 0], [.33, 2, 0], [.67, 2, 3], [.33, 3, 1], [.67, 3, 2]].forEach(function (m) { var p = pts[Math.round((m[1] + m[0]) * n / 4)]; fl += B.use('sfr', 'f' + m[2], p.x, p.y, m[0] * 200 + m[1] * 40, .64); });
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>' + o + '</defs>' + v + fl + '</svg>';
  }
  // Round photos (Photo widget, Photos background): see the photo contract in frames/engine.js.
  var SPRIG = ' content: ""; position: absolute; z-index: 1; width: calc(var(--pb) * 5); height: calc(var(--pb) * 5); pointer-events: none; background: ';
  var photo = { pad: 0.026, css:
    // The cream mat with its green rim, and a sprig in two corners.
    '.np-photo { background: radial-gradient(circle at 45% 38%, #fffdf4, #fbf5e1 62%, #e6e8c6); border-radius: calc(var(--rad, 10px) * 0.6);' +
    ' box-shadow: inset 0 0 0 calc(var(--pb) * 0.16) #6f9a6b, inset 0 0 0 calc(var(--pb) * 0.2) #3d6545, 0 1vmin 2.6vmin rgba(10,25,15,0.45); }\n' +
    '.np-photo-img { border-radius: 2px; box-shadow: 0 0 0 calc(var(--pb) * 0.05) #3d6545; }\n' +
    '.np-photo::before {' + SPRIG + B.sprig(true) + ' center / contain no-repeat; left: calc(var(--pb) * 0.1); top: calc(var(--pb) * 0.1); }\n' +
    '.np-photo::after {' + SPRIG + B.sprig(false) + ' center / contain no-repeat; right: calc(var(--pb) * 0.1); bottom: calc(var(--pb) * 0.1); }\n' };
  NPFrame.register('spring', { css: css, front: front, photo: photo });
})();
