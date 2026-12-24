// Panel: Sliding Tiles. The puzzle's tray in petrol blue glass: a fine enamel edge, faint seams where the tiles would be, and a small
// corner of the puzzle at the top right with one place empty. The theme's own clocks are trays already, so it steps aside there.
// Needs scenes/slidetiles.js.
(function () {
  'use strict';
  var K = window.NPSlide, own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-slide' + x + ' .np-panel#clockface'; });
  function t(x, y, c) { return K.tile('p', x + 1.5, y + 1.5, 27, 27, c); }
  var BIT = K.uri(120, 60, '<defs>' + K.defs('p') + '</defs>' + t(0, 0) + t(30, 0) + t(60, 0, 'coral') + t(90, 30));
  var SEAM = K.uri(80, 80, '<rect x="1" y="1" width="78" height="78" rx="9" fill="#fff" fill-opacity=".022" stroke="#d6eef3" stroke-opacity=".07" stroke-width="1.4"/>');
  NPPanel.register('slide', { css:
    '.np-panel { color: #fff; background: ' + SEAM + ' 0 0 / 6vmin 6vmin, linear-gradient(145deg, rgba(27,70,84,.74), rgba(10,34,43,.82) 60%, rgba(8,28,36,.84)); -webkit-backdrop-filter: blur(16px) saturate(1.2); backdrop-filter: blur(16px) saturate(1.2); border-radius: 1.8vmin; box-shadow: 0 1.4vmin 4vmin rgba(2,12,16,.5), inset 0 0 0 max(1px, .16vmin) rgba(190,227,234,.42), inset 0 0 0 .5vmin rgba(9,32,41,.55), inset 0 0 0 .6vmin rgba(190,227,234,.14); }\n' +
    '.np-panel::after { content: ""; position: absolute; z-index: -1; pointer-events: none; right: 1vmin; top: 1vmin; width: 6.4vmin; height: 3.2vmin; background: ' + BIT + ' center / contain no-repeat; }\n' +
    '.np-panel.fc-caption::after, .np-panel#clockface::after { display: none; }\nhtml:not(.shape-rect) .np-panel#clockface { border-radius: 50%; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(145deg, #1b4452, #0b2630); }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n'
  });
})();
