// Panel: Raven Post, the partner of the frame. One picture, cut in nine so that the corners and the seal keep their shape.
// Picture: public/themes/art/ravenpost-panel.webp, made by tools/ravenpost-relief.py.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var F = 'html.face-ravenpost', BARE = [F, F + '-flip', F + '-digital'].map(function (x) { return x + ' .np-panel#clockface'; }).join(', '), a = 1.6, U = 3.1, Q = '.np-panel:not(#clockface)', INK = 'rgba(42,21,10,';
  function all(list, css) { return list.split(', ').map(function (x) { return Q + ' ' + x; }).join(', ') + ' { ' + css + ' }\n'; }
  NPPanel.register('ravenpost', { css:
    '.np-panel { background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; }\n' +
    Q + '::before { content: ""; position: absolute; z-index: -1; inset: -1.7vmin; border: ' + a * U + 'vmin solid transparent; border-image: url(' + window.NPRaven.art('panel') + ') ' + a / 9 * 100 + '% ' + a / 16 * 100 + '% fill / 1 stretch; filter: drop-shadow(.3vmin .8vmin 1vmin rgba(14,10,24,.6)); pointer-events: none; }\n' +
    // Feed cards clip what sticks out, and event cards sit close together.
    '.np-panel.npfd-card::before { inset: 0; } .np-panel.npev-card::before { inset: -.5vmin; } .np-panel:empty::before { display: none; }\n' +
    '.lite ' + Q + '::before { filter: none; }\n' +
    // Ink on paper: the widgets' own colours are made for dark panels, so every light one is turned into brown ink here,
    // and the accent (the played part of the wave, the big number of a fact) into sealing wax.
    Q + ' { color: #2a150a; text-shadow: none; --fg: #2a150a; --muted: ' + INK + '.82); --dim: ' + INK + '.66); --accent: #9c1420; --up: #1f6230; --down: #a3201a; --bar-rest: ' + INK + '.26); --bar-filter: none; --bar-box: 0 0 transparent; }\n' +
    all('#album, .wtx, .whl, .wx b, .wx small, .wfd b, .wfd em, .fk, .fctx, .flab, .fheat b, .fsub', 'color: ' + INK + '.8);') + all('.fctx b, .fsen b', 'color: #2a150a;') + all('.flab span.on', 'color: var(--accent);') +
    all('#wave .bar:not(.played), .pg-pill, .fprog, .sk-bar, .tk-lbl', 'background: ' + INK + '.24);') + all('.sp-g, .nw-img, .nw-pic', 'background-color: ' + INK + '.1);') + all('.pg-line u, .sk-bar i', 'background-color: #2a150a;') +
    all('.wfc, .npev-row, .nw-row, .sk-row', 'border-top-color: ' + INK + '.22);') + all('.npev-row.now', 'background: rgba(156,20,32,.14); border-top-color: transparent;') + all('.sp-g.live .sp-st, .sp-one.live .st', 'color: #a3201a;') +
    all('.pg-ruler .strip i, .pg-ruler .strip i.m', 'border-color: ' + INK + '.6);') + all('#stars .off', 'color: ' + INK + '.28);') +
    // Another theme's clock: a disc of black stone with a parchment rim, dark enough for any hands and figures.
    '.np-panel#clockface { background: radial-gradient(circle at 40% 32%, #38302e, #1d1817 70%); box-shadow: inset 0 0 0 .8vmin #cda56a, inset 0 0 0 1.05vmin #4a2c12, 0 1vmin 3vmin rgba(14,10,24,.6); }\n' +
    BARE + ' { background: none; box-shadow: none; }\n' });
})();
