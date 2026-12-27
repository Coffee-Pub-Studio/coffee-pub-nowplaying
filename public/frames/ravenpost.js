// Album art frame: Raven Post. A sheet of old parchment, torn at the edges, ruled in ink and sealed with red wax.
// Picture: public/themes/art/ravenpost-frame.webp, made by tools/ravenpost-relief.py.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, S = 'html.np-std.af-ravenpost ', P = N(.092), PIC = window.NPRaven.art('frame');
  NPFrame.register('ravenpost', {
    css: S + '#art-wrap { padding: ' + P + '; } ' + S + '#artph { inset: ' + P + '; } ' + S + '#art { box-shadow: none; border-radius: 0; } ' + S + '#art-wrap::after { inset: ' + P + '; box-shadow: inset 0 ' + N(.008) + ' ' + N(.022) + ' rgba(8,3,0,.55); }\n' +
      S + '#affront { display: block; inset: -3.5%; filter: drop-shadow(' + N(.006) + ' ' + N(.014) + ' ' + N(.018) + ' rgba(14,10,24,.6)); } ' + S + '#affront img { width: 100%; height: 100%; display: block; } html.lite.np-std.af-ravenpost #affront { filter: none; }\n',
    front: function () { return '<img alt="" src="' + PIC + '">'; },
    // The same sheet round a photo of any shape: the picture is cut in nine, so the corners and the seal keep theirs.
    photo: { pad: .026, css: '.np-photo { background: none; box-shadow: none; filter: drop-shadow(.2vmin .7vmin .8vmin rgba(14,10,24,.6)); } .lite .np-photo { filter: none; }\n.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; border: 1px solid transparent; border-image: url(' + PIC + ') 29% / calc(var(--pb) * 2.5) stretch; }\n.np-photo-img { border-radius: 0; }\n' }
  });
})();
