// Album art frame: Sunburst. The cover sits where the mirror would be in a sunburst mirror: a brass moulding round it and brass
// rays standing out from that, all on a pane of clear petrol glass. Photos get the glass and the brass line.
// The rays are a picture (themes/art/sunburst-frame.webp, made by tools/sunburst-art.py).
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var S = 'html.np-std.af-sunburst ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, img = function (n) { return 'url(/themes/art/sunburst-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var GLASS = 'background: linear-gradient(145deg, rgba(214,244,232,.24), rgba(30,92,92,.26) 45%, rgba(6,34,36,.42)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur);',
    SOLID = '-webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(145deg, rgba(48,104,102,.95), rgba(12,48,50,.95));';
  NPFrame.register('sunburst', {
    css: S + '#art-wrap { padding: ' + N(.11) + '; border-radius: ' + N(.06) + '; ' + GLASS + ' box-shadow: 0 2vmin 5.5vmin rgba(2,16,18,.55); }\n' +
      'html.lite.np-std.af-sunburst #art-wrap { ' + SOLID + ' }\n' +
      S + '#art, ' + S + '#artph { border-radius: ' + N(.004) + '; box-shadow: 0 ' + N(.006) + ' ' + N(.024) + ' rgba(2,16,18,.5); }\n' + S + '#artph { inset: ' + N(.11) + '; overflow: hidden; }\n' +
      S + '#art-wrap::after { display: none; }\n' +
      S + '#affront { display: block; inset: 0; border-radius: inherit; background: ' + img('frame') + ' 0 0 / 100% 100% no-repeat; box-shadow: inset 0 0 0 ' + N(.0025) + ' rgba(226,250,240,.5), inset ' + N(.003) + ' ' + N(.004) + ' ' + N(.004) + ' rgba(255,255,255,.3); }\n',
    photo: { pad: .02, css: '.np-photo { ' + GLASS + ' box-shadow: 0 1.1vmin 3vmin rgba(2,16,18,.5), inset 0 0 0 .14vmin rgba(226,250,240,.5); }\n' +
      '.np-photo-img { box-shadow: 0 0 0 max(1px, calc(var(--pb) * .16)) #d9ab57, 0 0 0 max(2px, calc(var(--pb) * .22)) rgba(60,36,10,.55), 0 .4vmin 1.2vmin rgba(2,16,18,.5); }\n.lite .np-photo { ' + SOLID + ' }\n' }
  });
})();
