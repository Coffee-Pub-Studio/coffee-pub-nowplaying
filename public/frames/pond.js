// Album art frame + photo look: Skating Pond. A pane of clear glass that lets the background through, scored by blades like the
// ice, with a snowy bank, two pines and a rail fence along its foot and a pair of skates hung over the corner by their laces.
// Built-in frame; see public/frames/engine.js for the contract.
// The drawing is a picture (themes/art/pond-frame.webp, painted by tools/pond-art.html); it reaches a tenth of the frame past each side.
(function () {
  'use strict';
  var S = 'html.np-std.af-pond ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, IMG = 'url(/themes/art/pond-frame.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')';
  var GLASS = 'background: linear-gradient(150deg, rgba(226,240,246,.34), rgba(150,186,204,.2) 45%, rgba(96,140,166,.3)); -webkit-backdrop-filter: blur(9px) saturate(1.15) brightness(1.06); backdrop-filter: blur(9px) saturate(1.15) brightness(1.06);';
  NPFrame.register('pond', {
    css: S + '#art-wrap { overflow: visible; padding: ' + N(.1) + '; border-radius: ' + N(.03) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 4.6vmin rgba(18,30,46,.5); }\n' +
      'html.lite.np-std.af-pond #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(104,144,166,.92); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.1) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.006) + '; box-shadow: 0 0 0 ' + N(.0055) + ' #1f1a17, 0 ' + N(.006) + ' ' + N(.02) + ' rgba(18,30,46,.5); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,0) 28%); box-shadow: inset 0 0 0 ' + N(.0055) + ' #1f1a17, inset 0 0 0 ' + N(.0095) + ' rgba(251,250,245,.75); }\n' +
      S + '#affront { display: block; position: absolute; inset: ' + N(-.1) + '; z-index: 3; pointer-events: none; background: ' + IMG + ' 0 0 / 100% 100% no-repeat; }\n',
    photo: { pad: .02, css: '.np-photo { ' + GLASS + ' box-shadow: inset 0 0 0 .32vmin #1f1a17, inset 0 0 0 .5vmin rgba(251,250,245,.7), 0 1vmin 2.6vmin rgba(18,30,46,.5); }\n' +
      // the skates alone, cut from the corner of the same picture; inside the photo's own box, which clips
      '.np-photo::before { content: ""; position: absolute; z-index: 1; right: .3vmin; top: .4vmin; width: calc(var(--pb) * 3.4 + 1vmin); aspect-ratio: 1.156; pointer-events: none; background: ' + IMG + ' 98.6% 7.28% / 376.8% auto no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 .3vmin #1f1a17; }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(104,144,166,.95); }\n' }
  });
})();
