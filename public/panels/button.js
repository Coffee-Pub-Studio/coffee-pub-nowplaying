// Panel: Button Dial. Dark slate-green glass, the colour of the clock's rim, with a tape measure along the foot and a few
// buttons in the corner. Dark on purpose: every widget's text is light.
// Pictures: themes/art/button-tape.webp and button-corner.webp, painted by tools/button-art.py. See public/panels/engine.js.
(function () {
  'use strict';
  var own = ['-flip', '-digital'].map(function (x) { return 'html.face-button' + x + ' .np-panel#clockface'; }), img = function (n) { return 'url(/themes/art/button-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var GLASS = 'linear-gradient(165deg, rgba(62,82,77,.74), rgba(24,38,37,.86))', EDGE = 'inset 0 0 0 max(1px, .18vmin) rgba(247,236,204,.5), 0 1.6vmin 4.4vmin rgba(4,14,14,.5)';
  NPPanel.register('button', { css:
    '.np-panel { background: ' + img('corner') + ' 100% 100% / 11vmin auto no-repeat, ' + img('tape') + ' 0 100% / auto 2.1vmin repeat-x, ' + GLASS + '; -webkit-backdrop-filter: blur(16px) saturate(1.15); backdrop-filter: blur(16px) saturate(1.15); box-shadow: ' + EDGE + '; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: #2c403d; }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background: ' + GLASS + '; }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n'
  });
})();
