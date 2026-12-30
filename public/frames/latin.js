// Album art frame: Latin Rock. Carved wood, painted in the poster's colours, between two gilded beads.
// Picture: public/themes/art/latin-frame.webp, made by tools/rock-art.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var PIC = window.NPRock.art('latin-frame'), N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, S = 'html.np-std.af-latin ', P = N(.094);
  NPFrame.register('latin', {
    css: S + '#art-wrap { padding: ' + P + '; } ' + S + '#artph { inset: ' + P + '; } ' + S + '#art { box-shadow: none; border-radius: 0; } ' + S + '#art-wrap::after { inset: ' + P + '; box-shadow: inset 0 ' + N(.008) + ' ' + N(.022) + ' rgba(20,3,0,.6); }\n' +
      S + '#affront { display: block; inset: -2.5%; filter: drop-shadow(' + N(.008) + ' ' + N(.016) + ' ' + N(.02) + ' rgba(30,4,2,.75)); } ' + S + '#affront img { width: 100%; height: 100%; display: block; } html.lite.np-std.af-latin #affront { filter: none; }\n',
    front: function () { return '<img alt="" src="' + PIC + '">'; },
    photo: { pad: .026, css: '.np-photo { background: #6a1a0c; box-shadow: .4vmin 1vmin 2.6vmin rgba(30,4,2,.65); }\n.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; border: 1px solid transparent; border-image: url(' + PIC + ') 11.4% / calc(var(--pb) * 1.12) stretch; }\n.np-photo-img { border-radius: 0; }\n' }
  });
})();
