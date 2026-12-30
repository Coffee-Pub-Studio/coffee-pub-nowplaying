// Panel: Latin Rock. Dark red glass in carved and painted wood, with a gilded bead on each side of the carving.
// Picture: public/themes/art/latin-panel.webp (16 x 9, open in the middle), made by tools/rock-art, cut in nine so that the
// corners keep their shape on a panel of any size.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var F = 'html.face-latin', BARE = [F, F + '-flip', F + '-digital'].map(function (x) { return x + ' .np-panel#clockface'; });
  NPPanel.register('latin', { css:
    '.np-panel { color: #fff0d2; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; text-shadow: 0 .2vmin .7vmin rgba(30,2,2,.8); }\n' +
    '.np-panel::before { content: ""; position: absolute; z-index: -1; inset: -2.2vmin -2.4vmin; padding: 1.6vmin; background: linear-gradient(160deg, rgba(255,180,120,.16), rgba(255,170,110,.03) 38%, transparent 38.3%) content-box, radial-gradient(ellipse, rgba(92,10,14,.90), rgba(44,4,8,.95)) content-box; border: 1px solid transparent; border-image: url(' + window.NPRock.art('latin-panel') + ') 11% 6.2% / 3.4vmin round; filter: drop-shadow(.4vmin .9vmin 1.1vmin rgba(30,4,2,.7)); pointer-events: none; }\n' +
    '.np-panel.npfd-card::before { inset: 0; } .np-panel.npev-card::before { inset: -.3vmin; }\n' +
    'html.shape-rect .np-panel#clockface { overflow: visible; }\n' +
    '.lite .np-panel::before { filter: none; }\n' +
    // Another theme's round clock: a red lacquer ring with two gold lines round dark glass.
    'html:not(.shape-rect) .np-panel#clockface { background: radial-gradient(circle, rgba(70,8,12,.94), rgba(40,4,8,.96) 66%); box-shadow: inset 0 0 0 .3vmin #7a1210, inset 0 0 0 .5vmin #f0b43c, inset 0 0 0 1.6vmin #a81a14, inset 0 0 0 1.85vmin #f0b43c, inset 0 0 1.6vmin 1.9vmin rgba(20,2,2,.6), 0 1.2vmin 3vmin rgba(30,4,2,.65); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before, ' + BARE.map(function (x) { return x + '::before'; }).join(', ') + ' { display: none !important; }\n' +
    BARE.join(', ') + ' { background: none !important; box-shadow: none !important; }\n' });
})();
