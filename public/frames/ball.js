// Album art frame + photo look: Ball. A pane of clear glass with a curtain of ivory balls on threads: they run in a wave along
// the top and swoop down past both sides of the cover, one of them coral. Built-in frame; see public/frames/engine.js.
// Pictures: themes/art/ball-frame.webp and ball-corner.webp, painted by tools/ball-art.html.
(function () {
  'use strict';
  var S = 'html.np-std.af-ball ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || '');
  var GLASS = 'background: linear-gradient(150deg, rgba(214,226,255,.24), rgba(60,96,210,.16) 45%, rgba(6,14,58,.38)); -webkit-backdrop-filter: blur(9px) saturate(1.2); backdrop-filter: blur(9px) saturate(1.2);', EDGE = 'inset 0 0 0 1px rgba(255,248,232,.55)', FLAT = 'background: linear-gradient(150deg, rgba(62,86,164,.92), rgba(12,24,80,.94));';
  NPFrame.register('ball', {
    css: S + '#art-wrap { padding: ' + N(.1) + '; border-radius: ' + N(.06) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(2,6,32,.55); }\n' +
      'html.lite.np-std.af-ball #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; ' + FLAT + ' }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.1) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.018) + '; box-shadow: 0 0 0 max(1px, ' + N(.0025) + ') rgba(255,248,232,.7), 0 ' + N(.008) + ' ' + N(.03) + ' rgba(2,6,32,.6); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.14), rgba(255,255,255,0) 30%); box-shadow: ' + EDGE + ', inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.3), inset ' + N(-.004) + ' ' + N(-.005) + ' ' + N(.008) + ' rgba(2,6,40,.45); }\n' +
      S + '#affront { display: block; position: absolute; inset: 0; pointer-events: none; background: url(/themes/art/ball-frame' + V + ') 0 0 / 100% 100% no-repeat; }\n',
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: ' + EDGE + ', 0 1vmin 2.6vmin rgba(2,6,32,.5); }\n' +
      '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url(/themes/art/ball-corner' + V + ') 100% 0 / calc(var(--pb) * 1.5 + 6vmin) auto no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(255,248,232,.6), 0 .4vmin 1.2vmin rgba(2,6,32,.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; ' + FLAT + ' }\n' }
  });
})();
