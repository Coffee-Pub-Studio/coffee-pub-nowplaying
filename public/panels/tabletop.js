// Panel: Tabletop Quest. Four oak boards held together by iron corners. One picture, cut in nine so that the corners keep their
// shape on a panel of any size; the middle is darkened behind the text.
// Picture: public/themes/art/tabletop-panel.webp (16 x 9), made by tools/tabletop-frames.py.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var F = 'html.face-tabletop', BARE = [F, F + '-flip', F + '-digital'].map(function (x) { return x + ' .np-panel#clockface'; }).join(', ');
  NPPanel.register('tabletop', { css:
    '.np-panel { color: #fbeccb; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; text-shadow: 0 .2vmin .5vmin #120602; }\n' +
    '.np-panel::before { content: ""; position: absolute; z-index: -1; inset: -1.7vmin; border: 1px solid transparent; border-image: url(' + window.NPTable.art('panel') + ') 26.67% 15% fill / 7.4vmin stretch; filter: drop-shadow(.4vmin .9vmin 1.1vmin rgba(10,3,0,.7)); pointer-events: none; }\n' +
    // Feed cards clip what sticks out, and event cards sit close together.
    '.np-panel.npfd-card::before { inset: 0; } .np-panel.npev-card::before { inset: -.5vmin; }\n' +
    '.np-panel::after { content: ""; position: absolute; z-index: -1; inset: 2.6vmin; border-radius: 2vmin; background: rgba(16,6,2,.56); box-shadow: 0 0 2.2vmin 1.6vmin rgba(16,6,2,.56); pointer-events: none; }\n' +
    '.lite .np-panel::before { filter: none; }\n' +
    // Another theme's round clock: a turned oak disc in an iron hoop.
    'html:not(.shape-rect) .np-panel#clockface { background: radial-gradient(circle, #1c0e06, #3a2010 62%, #241208); box-shadow: inset 0 0 0 .9vmin #2b2c2f, inset 0 0 0 1.05vmin #6a6a6c, 0 1.2vmin 3vmin rgba(10,3,0,.6); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before, html:not(.shape-rect) .np-panel#clockface::after, ' + BARE.split(', ').map(function (x) { return x + '::before, ' + x + '::after'; }).join(', ') + ' { display: none; }\n' +
    BARE + ' { background: none; box-shadow: none; }\n' });
})();
