// Panel: Spell Book, the partner of the frame: tooled leather with gold braid and brass corners. One picture, cut in nine so that
// the corners keep their shape on a panel of any size; the middle is darkened behind the text.
// Picture: public/themes/art/spellbook-panel.webp (16 x 9), made by tools/spellbook-art.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var F = 'html.face-spellbook', BARE = [F, F + '-flip', F + '-digital'].map(function (x) { return x + ' .np-panel#clockface'; });
  NPPanel.register('spellbook', { css:
    '.np-panel { color: #fbe6bc; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; text-shadow: 0 .2vmin .5vmin #160402; }\n' +
    '.np-panel::before { content: ""; position: absolute; z-index: -1; inset: -1.7vmin; border: 1px solid transparent; border-image: url(' + window.NPSpellKit.art('panel') + ') 23.2% 15.25% fill / 6.5vmin 7.6vmin stretch; filter: drop-shadow(.4vmin .9vmin 1.1vmin rgba(2,2,12,.75)); pointer-events: none; }\n' +
    // Feed cards clip what sticks out, and event cards sit close together.
    '.np-panel.npfd-card::before { inset: 0; } .np-panel.npev-card::before { inset: -.5vmin; }\n' +
    'html.shape-rect .np-panel#clockface { overflow: visible; }\n' +   // the corners stick out a little
    '.np-panel::after { content: ""; position: absolute; z-index: -1; inset: 2.6vmin; border-radius: 2vmin; background: rgba(16,6,2,.4); box-shadow: 0 0 2.2vmin 1.6vmin rgba(16,6,2,.4); pointer-events: none; }\n' +
    '.lite .np-panel::before { filter: none; }\n' +
    // Another theme's round clock: a leather disc with a brass rim.
    'html:not(.shape-rect) .np-panel#clockface { background: radial-gradient(circle, #210b07, #4a1a11 64%, #2c0f0a); box-shadow: inset 0 0 0 .5vmin #8a5a1c, inset 0 0 0 .8vmin #e0a640, inset 0 0 0 1.1vmin #5a3508, 0 1.2vmin 3vmin rgba(2,2,12,.65); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before, html:not(.shape-rect) .np-panel#clockface::after, ' + BARE.map(function (x) { return x + '::before, ' + x + '::after'; }).join(', ') + ' { display: none; }\n' +
    BARE.join(', ') + ' { background: none; box-shadow: none; }\n' });
})();
