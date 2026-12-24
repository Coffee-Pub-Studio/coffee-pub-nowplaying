// Panel: Ball. Deep cobalt glass with a fine ivory edge and a few balls hanging on threads in the top right corner.
// Dark on purpose: every widget's text is light. The theme's Flip and Digital clocks bring their own plate, so the panel steps
// aside there; the round dial sits on it. Picture: themes/art/ball-corner.webp, painted by tools/ball-art.html.
// See public/panels/engine.js.
(function () {
  'use strict';
  var own = ['-flip', '-digital'].map(function (x) { return 'html.face-ball' + x + ' .np-panel#clockface'; });
  var IVORY = 'inset 0 0 0 max(1px, .16vmin) rgba(255,248,232,.6)', DROP = '0 1.6vmin 4.4vmin rgba(2,6,32,.55)';
  NPPanel.register('ball', { css:
    '.np-panel { border: 0; background: linear-gradient(155deg, rgba(24,44,122,.74), rgba(7,14,52,.86)); -webkit-backdrop-filter: blur(16px) saturate(1.15); backdrop-filter: blur(16px) saturate(1.15); box-shadow: ' + DROP + ', ' + IVORY + '; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(155deg, #182c7a, #070e34); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; background: url(/themes/art/ball-corner.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ') right .6vmin top 0 / 8.5vmin auto no-repeat; }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before { display: none; }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' + own.map(function (s) { return s + '::before'; }).join(', ') + ' { display: none; }\n'
  });
})();
