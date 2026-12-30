// Panel: Hi-Fi Den, the front of a receiver: black glass in an aluminium surround between two walnut cheeks.
// Picture: public/themes/art/hifi-panel.webp (16 x 9), made by tools/rock-art, cut in nine so that the screws and the wood keep
// their shape on a panel of any size.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var F = 'html.face-hifi', BARE = [F, F + '-flip', F + '-digital'].map(function (x) { return x + ' .np-panel#clockface'; });
  NPPanel.register('hifi', { css:
    '.np-panel { color: #ffe0b0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; text-shadow: 0 0 1.4vmin rgba(255,150,50,.28); }\n' +
    '.np-panel::before { content: ""; position: absolute; z-index: -1; inset: -1.2vmin -1.6vmin; border: 1px solid transparent; border-image: url(' + window.NPRock.art('hifi-panel') + ') 8.6% 8.4% fill / 3.1vmin 5.4vmin stretch; filter: drop-shadow(.4vmin .9vmin 1.1vmin rgba(10,3,0,.75)); pointer-events: none; }\n' +
    '.np-panel.npfd-card::before { inset: 0; } .np-panel.npev-card::before { inset: -.3vmin; }\n' +
    'html.shape-rect .np-panel#clockface { overflow: visible; }\n' +
    '.lite .np-panel::before { filter: none; }\n' +
    // Another theme's round clock: a walnut ring with a chrome lip round black glass.
    'html:not(.shape-rect) .np-panel#clockface { background: radial-gradient(circle, #1a100a, #0c0705 66%); box-shadow: inset 0 0 0 1.5vmin #5a2c12, inset 0 0 0 1.75vmin #e8dfd0, inset 0 0 0 2vmin #6a5a48, 0 1.2vmin 3vmin rgba(10,3,0,.65); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before, ' + BARE.map(function (x) { return x + '::before'; }).join(', ') + ' { display: none; }\n' +
    BARE.join(', ') + ' { background: none; box-shadow: none; }\n' });
})();
