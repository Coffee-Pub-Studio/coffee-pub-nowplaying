// Album art frame + photo look: Eclipse. The Thin Dark Border, with the light getting out behind it: the cover is the
// moon. The glow takes the cover's own colour (--artglow). Needs scenes/corona.js. The plain Thin Dark Border (frames/line.js) is separate and unchanged.
(function () {
  'use strict';
  var S = 'html.np-std.af-eclipse ', E = window.NPEclipse;
  NPFrame.register('eclipse', {
    css: S + '#art-wrap { padding: calc(var(--art) * .02); border-radius: calc(var(--art) * .016); background: #05060a; box-shadow: none; overflow: visible; }\n' +
      S + '#art, ' + S + '#artph { border-radius: calc(var(--art) * .006); }\n' + S + '#artph { inset: calc(var(--art) * .02); overflow: hidden; }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art { position: relative; }\n' + S + '#art-wrap::after { border-radius: inherit; background: none; box-shadow: inset 0 0 0 max(1px, calc(var(--art) * .0024)) rgba(255,250,240,.82); }\n' +
      S + '#afback { display: block; position: absolute; inset: 0; pointer-events: none; }\n' + S + '#affront { display: block; inset: 0; }\n' +
      '.ecw, .ect { position: absolute; background-size: 100% 100%; } .ecw { inset: -13%; } .ect { inset: -24%; background: rgb(var(--artglow, 255,205,150)); filter: saturate(1.6) brightness(1.25); }\n' +
      '.ecz { transform-origin: center; animation: eczb 9s ease-in-out infinite; } @keyframes eczb { 50% { opacity: .62; } }\nhtml.lite .ecz { animation: none; } html.lite .ect { filter: none; } @media (prefers-reduced-motion: reduce) { .ecz { animation: none; } }\n',
    back: function () { var t = E.corona(100, 100, 1.6, 24, { seed: 40, white: 1 }); return '<i class="ect" style="-webkit-mask:url(' + t + ') 0 0/100% 100%;mask:url(' + t + ') 0 0/100% 100%"></i><i class="ecw" style="background-image:url(' + E.corona(100, 100, 1.6, 13, { seed: 12 }) + ')"></i>'; },
    front: function () { return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block;overflow:visible"><defs>' + E.defs('ef') + '</defs><g class="ecz econ">' + E.bead(null, 99.2, .8, 45, 1.25, 'ef') + '</g></svg>'; },
    photo: { pad: .011, css: '.np-photo { background: #05060a; border-radius: calc(var(--rad) * .3); box-shadow: 0 0 0 1px rgba(255,250,240,.7), 0 0 1.4vmin rgba(255,244,226,.55), 0 0 5vmin rgba(255,205,150,.3); }\n.np-photo-img { border-radius: calc(var(--rad) * .15); }\n' }
  });
})();
