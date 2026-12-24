// Panel: Modern. Ink-dark glass with a cream hairline and the clock's minute track along the top edge, orange in the
// middle where twelve o'clock is. The theme's clocks are solid cream, so the track steps aside there.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  // Ten marks a tile: one bar and nine minutes, repeated from the middle outwards.
  var i, m = ''; for (i = -5; i < 5; i++) m += '<path d="M' + (50 + i * 10) + ' 0V' + (i % 5 ? 9 : 15) + '" stroke="#fbf6ea" stroke-opacity="' + (i % 5 ? .42 : .85) + '" stroke-width="' + (i % 5 ? 1.2 : 2.6) + '"/>';
  m += '<path d="M100 0V15" stroke="#fbf6ea" stroke-opacity=".85" stroke-width="2.6"/>';
  var TRACK = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 16" width="100" height="16">' + m + '</svg>') + '")';
  NPPanel.register('modern', { css:
    '.np-panel { background: linear-gradient(170deg, rgba(38,38,44,.6), rgba(20,20,24,.7)); -webkit-backdrop-filter: blur(16px) saturate(1.1); backdrop-filter: blur(16px) saturate(1.1); box-shadow: 0 1.2vmin 3.6vmin rgba(0,0,0,.4), inset 0 0 0 max(1px, .14vmin) rgba(251,246,234,.4); }\n' +
    '.np-panel:not(#clockface):not(.fc-caption) { border-radius: 1.8vmin; }\n' +
    '.np-panel::before { content: ""; position: absolute; z-index: -1; pointer-events: none; left: 2.4vmin; right: 2.4vmin; top: .9vmin; height: 1.44vmin; background: linear-gradient(#ff9d1c, #ff9d1c) 50% 0 / .4vmin 1.35vmin no-repeat, ' + TRACK + ' 50% 0 / 9vmin 1.44vmin repeat-x; }\n' +
    '.np-panel#clockface::before, .np-panel.fc-caption::before { content: none; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(28,28,33,.9); }\n' });
})();
