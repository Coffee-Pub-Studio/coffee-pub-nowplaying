// Album art frame + photo look: Waves. A pane of clear pool-blue glass, with glazed scallop tiles rising like a swell along its
// foot and sides, and a beach ball riding on them. The background shows through.
// Built-in frame; see public/frames/engine.js for the contract.
// The tiles and the ball are pictures (themes/art/waves-*.webp, painted by tools/waves-art.py).
(function () {
  'use strict';
  var S = 'html.np-std.af-waves ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, img = function (n) { return 'url(/themes/art/waves-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var GLASS = 'background: linear-gradient(150deg, rgba(214,246,248,.3), rgba(70,168,196,.18) 45%, rgba(10,58,96,.32)); -webkit-backdrop-filter: blur(9px) saturate(1.15) brightness(1.08); backdrop-filter: blur(9px) saturate(1.15) brightness(1.08);';
  NPFrame.register('waves', {
    css: S + '#art-wrap { padding: ' + N(.104) + '; border-radius: ' + N(.045) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(2,14,28,.5); }\n' +
      'html.lite.np-std.af-waves #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, rgba(74,150,176,.94), rgba(16,66,102,.94)); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.104) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.012) + '; box-shadow: 0 0 0 ' + N(.004) + ' rgba(244,251,247,.92), 0 ' + N(.006) + ' ' + N(.022) + ' rgba(2,14,28,.5); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.2), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 ' + N(.003) + ' rgba(232,250,250,.7), inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.4), inset ' + N(-.005) + ' ' + N(-.006) + ' ' + N(.009) + ' rgba(4,40,70,.5); }\n' +
      S + '#affront { display: block; position: absolute; inset: 0; pointer-events: none; background: ' + img('ball-light') + ' 74% 97.4% / 8.4% 8.4% no-repeat, ' + img('ball') + ' 74% 97.4% / 8.4% 8.4% no-repeat, ' + img('frame') + ' 0 0 / 100% 100% no-repeat; }\n',
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: inset 0 0 0 .14vmin rgba(232,250,250,.6), inset .2vmin .2vmin .2vmin rgba(255,255,255,.35), 0 1vmin 2.6vmin rgba(2,14,28,.5); }\n' +
      '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: ' + img('corner') + ' 100% 100% / calc(var(--pb) * 3 + 9vmin) auto no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(244,251,247,.75), 0 .4vmin 1.2vmin rgba(2,14,28,.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, rgba(74,150,176,.96), rgba(16,66,102,.96)); }\n' }
  });
})();
