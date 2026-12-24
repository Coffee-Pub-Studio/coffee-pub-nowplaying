// Album art frame + photo look: Autumn. A pane of clear glass with a little amber in it, and two sprigs of turning leaves and
// berries along its corners. The background shows through. Built-in frame; see public/frames/engine.js for the contract.
// The sprigs are pictures (themes/art/autumn-frame.webp and autumn-corner.webp, painted by tools/autumn-art.html).
(function () {
  'use strict';
  var S = 'html.np-std.af-autumn ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || '');
  var GLASS = 'background: linear-gradient(150deg, rgba(255,226,178,.3), rgba(214,140,70,.16) 45%, rgba(120,52,20,.3)); -webkit-backdrop-filter: blur(9px) saturate(1.2) brightness(1.04); backdrop-filter: blur(9px) saturate(1.2) brightness(1.04);';
  NPFrame.register('autumn', {
    css: S + '#art-wrap { padding: ' + N(.104) + '; border-radius: ' + N(.045) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(24,8,2,.5); }\n' +
      'html.lite.np-std.af-autumn #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, rgba(146,96,52,.94), rgba(88,44,22,.94)); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.104) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.012) + '; box-shadow: 0 0 0 ' + N(.0028) + ' rgba(255,224,176,.75), 0 0 0 ' + N(.0052) + ' rgba(74,30,12,.55), 0 ' + N(.006) + ' ' + N(.022) + ' rgba(24,8,2,.5); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,250,236,.16), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 ' + N(.003) + ' rgba(255,232,196,.6), inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,250,236,.4), inset ' + N(-.005) + ' ' + N(-.006) + ' ' + N(.009) + ' rgba(80,30,8,.5); }\n' +
      S + '#affront { display: block; position: absolute; inset: 0; pointer-events: none; background: url(/themes/art/autumn-frame' + V + ') 0 0 / 100% 100% no-repeat; }\n',
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: inset 0 0 0 .14vmin rgba(255,232,196,.55), inset .2vmin .2vmin .2vmin rgba(255,250,236,.35), 0 1vmin 2.6vmin rgba(24,8,2,.5); }\n' +
      '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: url(/themes/art/autumn-corner' + V + ') 100% 100% / calc(var(--pb) * 3 + 11vmin) auto no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(255,224,176,.6), 0 .4vmin 1.2vmin rgba(24,8,2,.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, rgba(146,96,52,.96), rgba(88,44,22,.96)); }\n' }
  });
})();
