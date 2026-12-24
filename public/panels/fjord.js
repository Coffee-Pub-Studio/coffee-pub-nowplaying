// Panel: Northern Lights. Dark glass looking out on the same fjord: faint peaks along the foot, a curtain of light
// rising behind them. The theme's own clocks bring their own case, so the panel steps aside there.
(function () {
  'use strict';
  var A = window.NPAurora, own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-fjord' + x + ' .np-panel#clockface'; });
  var top = A.curtain('panel', 100, 26, { seed: 6, at: [.96, .8], tall: .74, a: .42, folds: 1.6, fold: .03 }, 8);
  NPPanel.register('fjord', { css:
    '.np-panel { background: linear-gradient(rgba(4,14,28,.74), rgba(6,26,40,.7) 60%, rgba(8,40,52,.72)); -webkit-backdrop-filter: blur(16px) saturate(1.2); backdrop-filter: blur(16px) saturate(1.2); box-shadow: 0 1.6vmin 4.4vmin rgba(0,4,12,.5), 0 0 4vmin rgba(70,255,180,.1), inset 0 0 0 max(1px, .13vmin) rgba(206,240,250,.34), inset 0 .22vmin .1vmin rgba(255,255,255,.22); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: -1; background: url(/themes/art/fjord-ridge.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ') 50% 100%/100% auto no-repeat, url(' + top + ') 50% 100%/100% 74% no-repeat; opacity: .62; }\n.np-panel { isolation: isolate; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(#071629, #0b3040); }\n' +
    '.np-panel#clockface::before { background: none; }\n' + own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n'
  });
})();
