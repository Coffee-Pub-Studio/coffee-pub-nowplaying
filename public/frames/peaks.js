// Album art frame + photo look: Paper Peaks. A pane of clear dusk-coloured vellum, two thin paper mats round the cover, and
// stacked hills and pines cut from paper standing in the two lower corners, in front of the cover's edge.
// Pictures: public/themes/art/peaks-frame.webp and peaks-corner.webp, made by tools/paper-peaks.py.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var S = 'html.np-std.af-peaks ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, img = function (n) { return 'url(/themes/art/peaks-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var GLASS = 'background: linear-gradient(170deg, rgba(150,136,206,.3), rgba(140,96,150,.26) 55%, rgba(240,150,120,.32)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur);',
    SOLID = '-webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(170deg, #454173, #6b4a74 55%, #a86a6e);';
  NPFrame.register('peaks', {
    css: S + '#art-wrap { padding: ' + N(.08) + '; border-radius: ' + N(.032) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(6,4,20,.55); }\n' +
      'html.lite.np-std.af-peaks #art-wrap { ' + SOLID + ' }\n' +
      S + '#art, ' + S + '#artph { border-radius: ' + N(.004) + '; box-shadow: none; }\n' + S + '#artph { inset: ' + N(.08) + '; overflow: hidden; }\n' +
      S + '#art-wrap::after { display: none; }\n' +
      S + '#affront { display: block; inset: 0; border-radius: inherit; background: ' + img('frame') + ' 0 0 / 100% 100% no-repeat; box-shadow: inset 0 0 0 ' + N(.0025) + ' rgba(255,232,220,.5), inset ' + N(.003) + ' ' + N(.004) + ' ' + N(.004) + ' rgba(255,255,255,.28); }\n',
    photo: { pad: .02, css: '.np-photo { ' + GLASS + ' box-shadow: 0 1.1vmin 3vmin rgba(6,4,20,.5), inset 0 0 0 .14vmin rgba(255,232,220,.5); overflow: hidden; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 max(1px, calc(var(--pb) * .16)) #f5dccb, 0 0 0 max(2px, calc(var(--pb) * .3)) #8a5b82, 0 .4vmin 1.2vmin rgba(6,4,20,.5); }\n' +
      '.np-photo::after { content: ""; position: absolute; right: 0; bottom: 0; width: calc(var(--pb) * 7); height: calc(var(--pb) * 3.97); z-index: 1; pointer-events: none; background: ' + img('corner') + ' 100% 100% / 100% 100% no-repeat; }\n.lite .np-photo { ' + SOLID + ' }\n' }
  });
})();
