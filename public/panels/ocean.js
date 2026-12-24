// Panel: Ocean. Dark deep-water glass in a slim brass bead, with moonlight coming down through it.
// The theme's own clocks bring their own brass, so the panel steps aside there.
(function () {
  'use strict';
  var U = function (n) { return 'url(/themes/art/ocean-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-ocean' + x + ' .np-panel#clockface'; }), WATER = 'linear-gradient(rgba(8,58,80,.80), rgba(4,30,54,.82) 45%, rgba(2,14,32,.88))';
  NPPanel.register('ocean', { css:
    '.np-panel { isolation: isolate; background: ' + WATER + '; -webkit-backdrop-filter: blur(14px) saturate(1.2); backdrop-filter: blur(14px) saturate(1.2); border: 0; box-shadow: 0 1.6vmin 4.4vmin rgba(0,4,14,.55); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border-radius: inherit; background: ' + U('rays') + ' 0 0 / 100% 120% no-repeat; mix-blend-mode: screen; opacity: .36; }\n' +
    '.np-panel::after { content: ""; position: absolute; inset: -.350vmin; pointer-events: none; border: 2.400vmin solid transparent; border-image: ' + U('bead') + ' 80 / 2.400vmin stretch; }\n' +
    '#awx.pnl-ocean { position: relative; } .np-panel.fc-caption::before { background: none; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(#0a3a50, #04203a 45%, #021022); } .lite .np-panel::before { will-change: transform; }\n' +
    'html:not(.shape-rect) .np-panel#clockface::after { border: 0; border-image: none; inset: 0; border-radius: 50%; box-shadow: inset 0 0 0 .18vmin #5e3a0c, inset .1vmin .14vmin 0 .28vmin #ffe6a6, inset 0 0 0 .7vmin #c28b3a, inset 0 0 0 .86vmin #3a2206; } html:not(.shape-rect) .np-panel#clockface::before { background: ' + U('rays') + ' 0 0 / 100% 110% no-repeat; }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' + own.map(function (x) { return x + '::before, ' + x + '::after'; }).join(', ') + ' { display: none !important; }\n'
  });
})();
