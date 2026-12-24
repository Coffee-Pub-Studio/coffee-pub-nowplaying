// Panel: Neon Swirl. Deep violet glass edged with a thin cane of twisted coloured glass, and a few swirl marbles in one corner.
// Dark on purpose: every widget's text is light. The theme's own clocks bring their own rim, so the panel steps aside there.
// Pictures: themes/art/neon-edge.webp and neon-corner.webp, painted by tools/neon-art.html. See public/panels/engine.js.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-neon' + x + ' .np-panel#clockface'; }), img = function (n) { return 'url(/themes/art/neon-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var DEEP = 'linear-gradient(160deg, rgba(38,16,84,.74), rgba(10,3,32,.84))';
  NPPanel.register('neon', { css:
    '.np-panel { border: 0; background: ' + DEEP + '; -webkit-backdrop-filter: blur(16px) saturate(1.2); backdrop-filter: blur(16px) saturate(1.2); box-shadow: 0 1.6vmin 4.4vmin rgba(6,0,24,.55); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(160deg, #261054, #0a0320); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border: 2.7vmin solid transparent; border-image: ' + img('edge') + ' 27% / 1 / 0 round; background: ' + img('corner') + ' right .5vmin bottom .5vmin / 12vmin auto no-repeat border-box; }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before { display: none; } html:not(.shape-rect) .np-panel#clockface { box-shadow: 0 1.6vmin 4.4vmin rgba(6,0,24,.55), inset 0 0 0 max(1px, .2vmin) rgba(200,120,255,.7); }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' + own.map(function (s) { return s + '::before'; }).join(', ') + ' { display: none; }\n'
  });
})();
