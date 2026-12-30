// Panel: Desert Highway. Smoked violet glass, like the sunstrip of an old windscreen, in stitched leather with a chrome lip.
// Picture: public/themes/art/road-panel.webp (16 x 9, open in the middle), made by tools/rock-art, cut in nine so that the
// corners and the stitches keep their shape on a panel of any size.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var F = 'html.face-road', BARE = [F, F + '-flip', F + '-digital'].map(function (x) { return x + ' .np-panel#clockface'; });
  NPPanel.register('road', { css:
    '.np-panel { color: #fff0dc; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; text-shadow: 0 .2vmin .8vmin rgba(20,4,30,.7); }\n' +
    '.np-panel::before { content: ""; position: absolute; z-index: -1; inset: -1.8vmin -2vmin; padding: 1.7vmin; background: linear-gradient(162deg, rgba(255,190,170,.20), rgba(255,170,160,.04) 38%, transparent 38.3%) content-box, linear-gradient(rgba(38,14,58,.80), rgba(58,16,52,.76)) content-box; border: 1px solid transparent; border-image: url(' + window.NPRock.art('road-panel') + ') 14.6% 8.2% / 4.4vmin round; filter: drop-shadow(.4vmin .9vmin 1.1vmin rgba(24,4,20,.65)); pointer-events: none; }\n' +
    '.np-panel.npfd-card::before { inset: 0; } .np-panel.npev-card::before { inset: -.3vmin; }\n' +
    'html.shape-rect .np-panel#clockface { overflow: visible; }\n' +
    '.lite .np-panel::before { filter: none; }\n' +
    // Another theme's round clock: a leather ring with its stitches and a chrome lip round smoked glass.
    'html:not(.shape-rect) .np-panel#clockface { background: radial-gradient(circle, rgba(38,14,58,.86), rgba(48,14,48,.9) 66%); box-shadow: inset 0 0 0 1.7vmin #8a4720, inset 0 0 0 1.95vmin #f2dcd8, inset 0 0 0 2.2vmin #6a5468, 0 1.2vmin 3vmin rgba(24,4,20,.6); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::after { content: ""; position: absolute; inset: .7vmin; border-radius: 50%; border: .22vmin dashed #f3e2be; pointer-events: none; }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before, ' + BARE.map(function (x) { return x + '::before, ' + x + '::after'; }).join(', ') + ' { display: none !important; }\n' +
    BARE.join(', ') + ' { background: none !important; box-shadow: none !important; }\n' });
})();
