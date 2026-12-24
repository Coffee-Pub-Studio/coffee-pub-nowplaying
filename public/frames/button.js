// Album art frame + photo look: Button Dial. A pane of clear glass over a tape measure along its foot, with a spill of buttons in
// two corners. The background shows through. Built-in frame; see public/frames/engine.js for the contract.
// The tape and the buttons are pictures (themes/art/button-*.webp, painted by tools/button-art.py).
(function () {
  'use strict';
  var S = 'html.np-std.af-button ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, img = function (n) { return 'url(/themes/art/button-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')'; };
  var GLASS = 'background: linear-gradient(150deg, rgba(250,240,214,.32), rgba(150,186,180,.16) 45%, rgba(40,66,64,.34)); -webkit-backdrop-filter: blur(9px) saturate(1.15) brightness(1.06); backdrop-filter: blur(9px) saturate(1.15) brightness(1.06);';
  NPFrame.register('button', {
    css: S + '#art-wrap { padding: ' + N(.1) + '; border-radius: ' + N(.035) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(4,14,14,.55); }\n' +
      'html.lite.np-std.af-button #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, rgba(122,142,132,.94), rgba(46,68,66,.95)); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.1) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.012) + '; box-shadow: 0 0 0 ' + N(.004) + ' rgba(247,236,204,.92), 0 ' + N(.006) + ' ' + N(.022) + ' rgba(4,14,14,.55); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.18), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 ' + N(.003) + ' rgba(250,242,222,.65), inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.35); }\n' +
      S + '#affront { display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: ' + img('frame') + ' 0 0 / 100% 100% no-repeat; }\n',
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: inset 0 0 0 .14vmin rgba(250,242,222,.6), inset .2vmin .2vmin .2vmin rgba(255,255,255,.3), 0 1vmin 2.6vmin rgba(4,14,14,.5); }\n' +
      '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: ' + img('corner') + ' 100% 100% / calc(var(--pb) * 2 + 6vmin) auto no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(247,236,204,.75), 0 .4vmin 1.2vmin rgba(4,14,14,.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, rgba(122,142,132,.96), rgba(46,68,66,.96)); }\n' }
  });
})();
