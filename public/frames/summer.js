// Album art frame + photo look: Summer. A pane of pale sea glass that lets the background through, with sand drifted along
// its foot and a starfish, shells and sea glass lying in it. Built-in frame; see public/frames/engine.js for the contract.
// The beach is a picture (themes/art/summer-frame.webp, painted by tools/summer-art.py).
(function () {
  'use strict';
  var S = 'html.np-std.af-summer ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || '');
  var GLASS = 'background: linear-gradient(150deg, rgba(206,250,240,.34), rgba(112,206,204,.20) 45%, rgba(38,128,146,.34)); -webkit-backdrop-filter: blur(9px) saturate(1.25) brightness(1.1); backdrop-filter: blur(9px) saturate(1.25) brightness(1.1);';
  NPFrame.register('summer', {
    css: S + '#art-wrap { padding: ' + N(.1) + '; border-radius: ' + N(.05) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(14,4,20,.5); }\nhtml.lite.np-std.af-summer #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(58,128,138,.88); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.1) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.014) + '; box-shadow: 0 0 0 ' + N(.0025) + ' rgba(232,255,250,.65), 0 ' + N(.006) + ' ' + N(.022) + ' rgba(4,24,32,.5); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.14), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 ' + N(.003) + ' rgba(226,255,248,.55), inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.45), inset ' + N(-.005) + ' ' + N(-.006) + ' ' + N(.009) + ' rgba(8,64,76,.45); }\n' +
      S + '#affront { display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: url(/themes/art/summer-frame' + V + ') 0 0 / 100% 100% no-repeat; }\n',
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: inset 0 0 0 .14vmin rgba(226,255,248,.55), inset .2vmin .2vmin .2vmin rgba(255,255,255,.35), 0 1vmin 2.6vmin rgba(14,4,20,.5); }\n' +
      '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url(/themes/art/summer-clump' + V + ') 0 100% / calc(var(--pb) * 3 + 8vmin) auto no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(232,255,250,.5), 0 .4vmin 1.2vmin rgba(4,24,32,.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(58,128,138,.92); }\n' }
  });
})();
