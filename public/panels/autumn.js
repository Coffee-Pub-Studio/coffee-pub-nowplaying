// Panel: Autumn. Dark amber glass with a thin copper edge, and a sprig of turning leaves tucked into two corners. Dark on
// purpose: every widget's text is light. The theme's own clocks bring their own case, so the panel steps aside there.
// The sprigs are pictures (themes/art/autumn-corner.webp and autumn-corner2.webp, painted by tools/autumn-art.html).
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-autumn' + x + ' .np-panel#clockface'; }), img = function (n) { return 'url(/themes/art/autumn-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var RESIN = 'radial-gradient(90% 70% at 62% 108%, rgba(214,116,34,.36), rgba(214,116,34,0) 70%), linear-gradient(165deg, rgba(74,32,14,';
  NPPanel.register('autumn', { css:
    '.np-panel { background: ' + img('corner') + ' 100% 100% / 14vmin auto no-repeat, ' + img('corner2') + ' 100% 0 / 11vmin auto no-repeat, ' + RESIN + '.78), rgba(32,12,8,.82));' +
    ' -webkit-backdrop-filter: blur(16px) saturate(1.2); backdrop-filter: blur(16px) saturate(1.2);' +
    ' box-shadow: 0 1.6vmin 4.4vmin rgba(24,8,2,.5), inset 0 0 0 max(1px, .18vmin) rgba(224,148,96,.75), inset 0 0 0 max(2px, .34vmin) rgba(52,18,8,.6), inset 0 .5vmin .5vmin rgba(255,214,160,.12); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: #35160b; }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background: ' + RESIN + '.78), rgba(32,12,8,.82)); }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n'
  });
})();
