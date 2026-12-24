// Panel: New Wave. Dark glass with a fine pink and teal neon edge, the laminate print showing faintly in it and two pieces of
// acrylic on the corners. The theme's own clocks bring their own case, so the panel steps aside there. Needs scenes/newwave.js.
(function () {
  'use strict';
  var W = window.NPWave, own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-newwave' + x + ' .np-panel#clockface'; });
  function put(k, c, r, x, y, rot) { return '<g transform="translate(' + x + ' ' + y + ')rotate(' + (rot || 0) + ')">' + W.shape('np', k, c, r) + '</g>'; }
  function bit(w, h, s) { return W.uri(w, h, '<defs>' + W.defs('np') + '</defs>' + s); }
  var TILE = W.uri(400, 400, W.print(40, 26, 1.1, 2.7, 11)('#b9bfff', .1), '0 0 40 40'), EDGE = 'linear-gradient(135deg, #ff4f93, #a77bff 50%, #22d6d6)';
  var TOP = bit(100, 60, put('tri', 'pink', 17, 28, 26, -14) + put('ring', 'cyan', 10, 58, 22) + put('half', 'yellow', 16, 80, 28, 38)), FOOT = bit(100, 60, put('square', 'lilac', 13, 20, 34, 14) + put('zig', 'mint', 17, 54, 36, -5) + put('ring', 'pink', 8, 84, 36));
  NPPanel.register('newwave', { css:
    '.np-panel { overflow: visible; color: #fff; background: ' + TILE + ' 0 0 / 22vmin 22vmin, linear-gradient(140deg, rgba(48,46,104,.76), rgba(15,17,46,.84) 50%, rgba(10,28,52,.82)); -webkit-backdrop-filter: blur(12px) saturate(1.25); backdrop-filter: blur(12px) saturate(1.25); border: 0; box-shadow: 0 1.6vmin 4.4vmin rgba(4,4,22,.55), -.6vmin -.6vmin 3vmin rgba(255,79,147,.24), .6vmin .6vmin 3vmin rgba(34,214,214,.24); }\n' +
    // the neon edge: a gradient cut to a line by a mask
    '.np-panel::before { content: ""; position: absolute; inset: 0; z-index: 0; pointer-events: none; border-radius: inherit; padding: .34vmin; background: ' + EDGE + '; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }\n' +
    '.np-panel::after { content: ""; position: absolute; inset: -2.3vmin -1.4vmin; z-index: 0; pointer-events: none; background: ' + TOP + ' 100% 0 / 10vmin auto no-repeat, ' + FOOT + ' 0 100% / 10vmin auto no-repeat; }\n' +
    '.np-panel.fc-caption::after, html:not(.shape-rect) .np-panel#clockface::after { display: none; }\n#awx.pnl-newwave { position: relative; } #clockface.pnl-newwave #glass { border-radius: 3vmin; } html:not(.shape-rect) #clockface.pnl-newwave #glass { border-radius: 50%; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(140deg, #2b2a5e, #10122f 50%, #0c2440); }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' + own.map(function (x) { return x + '::before, ' + x + '::after'; }).join(', ') + ' { display: none; }\n'
  });
})();
