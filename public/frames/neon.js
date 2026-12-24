// Album art frame + photo look: Neon Swirl. A pane of clear glass, a thin twisted cane of coloured glass round the cover, and
// swirl marbles lying together in two corners. The background shows through. Built-in frame; see public/frames/engine.js.
// The marbles and the cane are pictures (themes/art/neon-frame.webp and neon-corner.webp, painted by tools/neon-art.html).
(function () {
  'use strict';
  var S = 'html.np-std.af-neon ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || '');
  var GLASS = 'background: linear-gradient(150deg, rgba(210,190,255,.24), rgba(60,24,130,.2) 45%, rgba(14,4,46,.4)); -webkit-backdrop-filter: blur(9px) saturate(1.25); backdrop-filter: blur(9px) saturate(1.25);', EDGE = 'inset 0 0 0 1px rgba(232,220,255,.5)';
  NPFrame.register('neon', {
    css: S + '#art-wrap { padding: ' + N(.1) + '; border-radius: ' + N(.06) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(6,0,24,.55); }\n' +
      'html.lite.np-std.af-neon #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, rgba(66,48,120,.9), rgba(20,8,52,.92)); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.1) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.018) + '; box-shadow: 0 0 ' + N(.03) + ' rgba(6,0,24,.55); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.14), rgba(255,255,255,0) 30%); box-shadow: ' + EDGE + ', inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.35), inset ' + N(-.004) + ' ' + N(-.005) + ' ' + N(.008) + ' rgba(10,0,40,.5); }\n' +
      S + '#affront { display: block; position: absolute; inset: 0; pointer-events: none; background: url(/themes/art/neon-frame' + V + ') 0 0 / 100% 100% no-repeat; }\n',
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: ' + EDGE + ', 0 1vmin 2.6vmin rgba(6,0,24,.5); }\n' +
      '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url(/themes/art/neon-corner' + V + ') 100% 100% / calc(var(--pb) * 2 + 8vmin) auto no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(232,220,255,.5), 0 .4vmin 1.2vmin rgba(6,0,24,.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, rgba(66,48,120,.95), rgba(20,8,52,.95)); }\n' }
  });
})();
