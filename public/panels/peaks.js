// Panel: Paper Peaks. Night-blue vellum with a thin paper edge, and stacked paper hills with pines in the lower right corner.
// The theme's own clocks are paper to the edge, so the panel steps aside there; other clocks get it without the hills.
// Picture: public/themes/art/peaks-corner.webp, made by tools/paper-peaks.py.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-peaks' + x + ' .np-panel#clockface'; }).join(', ');
  var FILL = 'linear-gradient(165deg, rgba(38,39,84,.78), rgba(48,40,86,.74) 55%, rgba(92,60,104,.7))';
  NPPanel.register('peaks', { css:
    '.np-panel { background: ' + FILL + '; -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 1.8vmin 5vmin rgba(6,4,20,.5), inset 0 0 0 max(1px, .16vmin) rgba(245,220,203,.62), inset 0 0 0 max(2px, .42vmin) rgba(138,91,130,.5); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: -1; background: url(/themes/art/peaks-corner.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ') 100% 100% / min(19vmin, 44%) auto no-repeat; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(165deg, #262754, #302856 55%, #5c3c68); }\n' +
    '.np-panel#clockface::before { background: none; }\n' + own + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' });
})();
