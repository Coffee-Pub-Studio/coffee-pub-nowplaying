// Panel: Mountains. Dusk-coloured glass, contour lines cut into the top right corner and the range low along the foot.
// The theme's own clocks are slate to the edge, so the panel steps aside there.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-mountains' + x + ' .np-panel#clockface'; });
  var L = [4, 7.5, 11.5, 16, 21.5, 28].map(function (r, i) { var a = r * 1.7; return '<path d="M' + (60 - a * 1.15) + ' 0C' + (60 - a * 1.05) + ' ' + r * .7 + ' ' + (60 - a * .55) + ' ' + r * .55 + ' ' + (60 - a * .45) + ' ' + r * .95 + 'S' + (60 - r * .35) + ' ' + a * .75 + ' 60 ' + a + '" fill="none" stroke="#ffcfb0" stroke-opacity="' + (i % 5 ? .22 : .42) + '" stroke-width="' + (i % 5 ? .35 : .55) + '"/>'; }).join('');
  var LINES = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">' + L + '</svg>') + '")', R = 'url(/themes/art/mountains-range.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')';
  NPPanel.register('mountains', { css:
    '.np-panel { background: linear-gradient(180deg, rgba(22,21,44,.76), rgba(42,30,60,.72) 60%, rgba(96,52,76,.7)); -webkit-backdrop-filter: blur(16px) saturate(1.2); backdrop-filter: blur(16px) saturate(1.2); box-shadow: 0 1.6vmin 4.4vmin rgba(6,4,16,.5), inset 0 0 0 max(1px, .13vmin) rgba(255,214,188,.34), inset 0 .22vmin .1vmin rgba(255,255,255,.16); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: -1; background: ' + R + ' 50% 100%/auto min(4.6vmin, 24%) repeat-x, ' + LINES + ' 100% 0/min(15vmin, 40%) auto no-repeat; opacity: .8; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(180deg, #16152c, #2a1e3c 60%, #57324a); }\n' +
    '.np-panel#clockface::before { background: none; }\n' + own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n'
  });
})();
