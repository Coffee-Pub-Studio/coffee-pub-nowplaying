// Panel: Laser Show. Midnight glass that lets the lasers show through, in a dark polished edge with a neon line round it.
// Picture: public/themes/art/laser-panel.webp (16 x 9, open in the middle), made by tools/rock-art, cut in nine so that the
// corners keep their shape on a panel of any size; the glass and the neon are drawn here.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var F = 'html.face-laser', BARE = [F, F + '-flip', F + '-digital'].map(function (x) { return x + ' .np-panel#clockface'; });
  NPPanel.register('laser', { css:
    '.np-panel { color: #eef2ff; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; text-shadow: 0 .2vmin .9vmin rgba(3,4,26,.85); }\n' +
    '.np-panel::before { content: ""; position: absolute; z-index: -1; inset: -1.9vmin; padding: 1.2vmin; background: linear-gradient(158deg, rgba(140,160,255,.20), rgba(120,140,255,.05) 36%, transparent 36.3%) content-box, linear-gradient(155deg, rgba(22,28,92,.76), rgba(5,6,30,.84)) content-box; border: 1px solid transparent; border-image: url(' + window.NPRock.art('laser-panel') + ') 12.4% 7% / 3.4vmin stretch; border-radius: 1vmin; box-shadow: 0 0 0 .18vmin #a8fff4, 0 0 .9vmin .1vmin rgba(46,230,210,.85), 0 0 2.6vmin rgba(46,230,210,.5), inset 0 0 1vmin rgba(46,230,210,.5), 0 1.4vmin 2.4vmin rgba(1,2,16,.7); pointer-events: none; }\n' +
    '.np-panel.npfd-card::before { inset: -.4vmin; } .np-panel.npev-card::before { inset: -.6vmin; }\n' +
    'html.shape-rect .np-panel#clockface { overflow: visible; }\n' +
    // Another theme's round clock: a dark ring with a neon line inside it.
    'html:not(.shape-rect) .np-panel#clockface { border-radius: 50%; background: radial-gradient(circle, rgba(18,22,80,.88), rgba(5,6,30,.92) 66%); box-shadow: inset 0 0 0 1.4vmin #141c44, inset 0 0 0 1.6vmin #a8fff4, inset 0 0 1.6vmin 1.9vmin rgba(46,230,210,.4), 0 0 0 .16vmin #6a7ad0, 0 1.2vmin 3vmin rgba(1,2,16,.7); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before, ' + BARE.map(function (x) { return x + '::before'; }).join(', ') + ' { display: none !important; }\n' +
    BARE.join(', ') + ' { background: none !important; box-shadow: none !important; }\n' });
})();
