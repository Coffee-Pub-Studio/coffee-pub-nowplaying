// Panel: Sunburst. Dark petrol glass with a quarter of a brass sunburst in two opposite corners, away from where titles start.
// A round clock goes without the corners: its own rays are the sunburst.
// The rays are pictures (themes/art/sunburst-corner-*.webp, made by tools/sunburst-art.py).
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  function img(n) { return 'url(/themes/art/sunburst-corner-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; }
  var SHEEN = 'linear-gradient(150deg, rgba(206,244,232,.15), rgba(206,244,232,.03) 36%, rgba(206,244,232,0) 60%)';
  NPPanel.register('sunburst', { css:
    '.np-panel { background: ' + img('a') + ' 100% 0 / 7.2vmin 7.2vmin no-repeat, ' + img('b') + ' 0 100% / 7.2vmin 7.2vmin no-repeat, ' + SHEEN + ' rgba(8,42,45,.68); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur);' +
    ' box-shadow: 0 1.8vmin 5vmin rgba(2,16,18,.5), inset 0 0 0 max(1px, .13vmin) rgba(226,190,116,.5), inset 0 .15vmin .1vmin rgba(236,255,248,.22); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(10,48,51,.94); }\n' +
    '.np-panel#clockface { background: ' + SHEEN + ' rgba(8,42,45,.68); }\n.lite .np-panel#clockface { background-color: rgba(10,48,51,.94); }\n' });
})();
