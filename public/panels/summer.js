// Panel: Summer. The shallows seen from above: deep sea green with sunlight rippling through it, and the last of a wave on the
// sand along the foot. The pictures are themes/art/summer-foot.webp and summer-caustic.webp, painted by tools/summer-art.py. The
// theme's own clocks bring their own beach, so the panel steps aside there. Built-in panel; see public/panels/engine.js.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-summer' + x + ' .np-panel#clockface'; }), img = function (n) { return 'url(/themes/art/summer-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var SEA = 'linear-gradient(rgba(6,58,72,.62), rgba(7,66,80,.80) 60%, rgba(12,92,104,.72)), ' + img('caustic') + ' 0 0 / 30vmin auto, #0f5a6a';
  NPPanel.register('summer', { css:
    '.np-panel { background: ' + img('foot') + ' 50% calc(100% + .9vmin) / 40vmin 5vmin repeat-x, ' + SEA + '; -webkit-backdrop-filter: none; backdrop-filter: none;' +
    ' box-shadow: 0 0 0 .22vmin rgba(214,250,240,.75), 0 0 0 .5vmin rgba(74,168,168,.55), inset 0 .3vmin 2vmin rgba(1,24,32,.5), 0 1.6vmin 4vmin rgba(14,4,20,.55); }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background: ' + SEA + '; }\n' + own.join(', ') + ' { background: none; box-shadow: none; }\n'
  });
})();
