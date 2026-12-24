// Panel: Waves. Deep blue glass, like looking down into a pool, with a white edge and a row of glazed scallop tiles along the
// foot. Dark on purpose: every widget's text is light. The theme's own clocks bring their own case, so the panel steps aside.
// The tiles are a picture that repeats sideways (themes/art/waves-edge.webp, painted by tools/waves-art.py).
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-waves' + x + ' .np-panel#clockface'; }), WATER = 'radial-gradient(120% 90% at 50% 0%, rgba(38,128,164,.5), rgba(38,128,164,0) 70%), linear-gradient(170deg, rgba(14,70,108,.8), rgba(5,30,56,.86))';
  NPPanel.register('waves', { css:
    '.np-panel { background: url(/themes/art/waves-edge.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ') 50% 100% / auto 2.7vmin repeat-x, ' + WATER + ';' +
    ' -webkit-backdrop-filter: blur(16px) saturate(1.2); backdrop-filter: blur(16px) saturate(1.2);' +
    ' box-shadow: 0 1.6vmin 4.4vmin rgba(2,14,28,.5), inset 0 0 0 max(1px, .2vmin) rgba(240,250,246,.85), inset 0 .5vmin .8vmin rgba(200,244,250,.14); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: #0a3558; }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background: ' + WATER + '; }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n'
  });
})();
