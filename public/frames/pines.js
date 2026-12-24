// Album art frame + photo look: Snowy Pines. A pane of clear glass that lets the background through, with the view worked in
// wool along it: pines on a snowy bank, falling snow and the moon. Built-in frame; see public/frames/engine.js for the contract.
// The wool is a picture (themes/art/pines-frame.webp, painted by tools/pines-wool.html).
(function () {
  'use strict';
  var S = 'html.np-std.af-pines ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || '');
  var GLASS = 'background: linear-gradient(150deg, rgba(196,218,246,.26), rgba(110,146,196,.15) 45%, rgba(70,104,160,.24)); -webkit-backdrop-filter: blur(9px) saturate(1.2) brightness(1.1); backdrop-filter: blur(9px) saturate(1.2) brightness(1.1);';
  NPFrame.register('pines', {
    css: S + '#art-wrap { padding: ' + N(.104) + '; border-radius: ' + N(.05) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(0,4,16,.5); }\n' +
      'html.lite.np-std.af-pines #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(48,72,114,.88); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.104) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.014) + '; box-shadow: 0 0 0 ' + N(.0025) + ' rgba(232,242,255,.6), 0 ' + N(.006) + ' ' + N(.022) + ' rgba(0,6,20,.5); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.12), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 ' + N(.003) + ' rgba(230,242,255,.5), inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.4), inset ' + N(-.005) + ' ' + N(-.006) + ' ' + N(.009) + ' rgba(18,38,78,.5); }\n' +
      S + '#afback { display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: url(/themes/art/pines-frame' + V + ') 0 0 / 100% 100% no-repeat; }\n',
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: inset 0 0 0 .14vmin rgba(230,242,255,.5), inset .2vmin .2vmin .2vmin rgba(255,255,255,.35), 0 1vmin 2.6vmin rgba(0,4,16,.5); }\n' +
      '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url(/themes/art/pines-clump' + V + ') 0 100% / calc(var(--pb) * 3 + 6vmin) auto no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(232,242,255,.5), 0 .4vmin 1.2vmin rgba(0,6,20,.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(48,72,114,.92); }\n' }
  });
})();
