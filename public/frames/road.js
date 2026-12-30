// Album art frame: Desert Highway. Stitched saddle leather with a chrome lip, like the trim of an old car.
// Picture: public/themes/art/road-frame.webp, made by tools/rock-art.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var PIC = window.NPRock.art('road-frame'), N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, S = 'html.np-std.af-road ', P = N(.101);
  NPFrame.register('road', {
    css: S + '#art-wrap { padding: ' + P + '; } ' + S + '#artph { inset: ' + P + '; } ' + S + '#art { box-shadow: none; border-radius: 0; } ' + S + '#art-wrap::after { inset: ' + P + '; box-shadow: inset 0 ' + N(.008) + ' ' + N(.022) + ' rgba(16,3,12,.6); }\n' +
      S + '#affront { display: block; inset: -2.5%; filter: drop-shadow(' + N(.008) + ' ' + N(.016) + ' ' + N(.02) + ' rgba(24,4,20,.75)); } ' + S + '#affront img { width: 100%; height: 100%; display: block; } html.lite.np-std.af-road #affront { filter: none; }\n',
    front: function () { return '<img alt="" src="' + PIC + '">'; },
    photo: { pad: .026, css: '.np-photo { background: #7a3c16; box-shadow: .4vmin 1vmin 2.6vmin rgba(24,4,20,.65); }\n.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; border: 1px solid transparent; border-image: url(' + PIC + ') 12.6% / calc(var(--pb) * 1.12) stretch; }\n.np-photo-img { border-radius: 0; }\n' }
  });
})();
