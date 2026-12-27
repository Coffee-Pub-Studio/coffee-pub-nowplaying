// Album art frame: Tabletop Quest. Old oak boards with forged iron corners, off the lid of a chest, held in front of the picture.
// Picture: public/themes/art/tabletop-frame.webp, made by tools/tabletop-frames.py.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var S = 'html.np-std.af-tabletop ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, P = N(.082), PIC = window.NPTable.art('frame');
  NPFrame.register('tabletop', {
    css: S + '#art-wrap { padding: ' + P + '; } ' + S + '#artph { inset: ' + P + '; } ' + S + '#art { box-shadow: none; border-radius: 0; } ' + S + '#art-wrap::after { inset: ' + P + '; box-shadow: inset 0 ' + N(.008) + ' ' + N(.022) + ' rgba(8,3,0,.6); }\n' +
      S + '#affront { display: block; inset: -3.5%; filter: drop-shadow(' + N(.008) + ' ' + N(.016) + ' ' + N(.02) + ' rgba(10,3,0,.7)); } ' + S + '#affront img { width: 100%; height: 100%; display: block; } html.lite.np-std.af-tabletop #affront { filter: none; }\n',
    front: function () { return '<img alt="" src="' + PIC + '">'; },
    // The same boards round a photo of any shape: the picture is cut in nine, so the iron corners keep theirs.
    photo: { pad: .026, css: '.np-photo { background: #2a160b; box-shadow: .4vmin 1vmin 2.6vmin rgba(10,3,0,.6); }\n.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; border: 1px solid transparent; border-image: url(' + PIC + ') 29% / calc(var(--pb) * 2.5) stretch; }\n.np-photo-img { border-radius: 0; }\n' }
  });
})();
