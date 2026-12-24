// Panel: Snowy Pines. Navy wool with a cream corded edge and a row of little pines in the snow along the foot. The wool is
// pictures (themes/art/pines-navy.webp and pines-foot.webp, painted by tools/pines-wool.html). The theme's own clocks bring
// their own knitting, so the panel steps aside there. Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-pines' + x + ' .np-panel#clockface'; }), img = function (n) { return 'url(/themes/art/pines-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  NPPanel.register('pines', { css:
    '.np-panel { background: ' + img('foot') + ' 50% 100% / min(18vmin, 42%) auto round no-repeat, linear-gradient(rgba(10,20,44,.12), rgba(10,20,44,.34)), ' + img('navy') + ' 50% 0 / 12vmin auto #16284a; -webkit-backdrop-filter: none; backdrop-filter: none;' +
    ' box-shadow: 0 0 0 .42vmin #ddd3bf, 0 0 0 .54vmin rgba(60,48,28,.55), inset 0 0 0 .12vmin rgba(6,12,30,.7), inset 0 .3vmin 1.6vmin rgba(2,8,24,.6), 0 1.6vmin 4vmin rgba(0,4,16,.55); }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background: linear-gradient(rgba(10,20,44,.12), rgba(10,20,44,.34)), ' + img('navy') + ' 50% 0 / 12vmin auto #16284a; }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; }\n'
  });
})();
