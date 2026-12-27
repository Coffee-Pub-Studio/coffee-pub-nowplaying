// Album art frame: Spell Book. The cover of the book held round the picture: tooled oxblood leather, gold braid, brass corners with rubies.
// Picture: public/themes/art/spellbook-frame.webp, made by tools/spellbook-art.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var PIC = window.NPSpellKit.art('frame'), N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, S = 'html.np-std.af-spellbook ', P = N(.088);
  NPFrame.register('spellbook', {
    css: S + '#art-wrap { padding: ' + P + '; } ' + S + '#artph { inset: ' + P + '; } ' + S + '#art { box-shadow: none; border-radius: 0; } ' + S + '#art-wrap::after { inset: ' + P + '; box-shadow: inset 0 ' + N(.008) + ' ' + N(.022) + ' rgba(8,3,0,.6); }\n' +
      S + '#affront { display: block; inset: -3.5%; filter: drop-shadow(' + N(.008) + ' ' + N(.016) + ' ' + N(.02) + ' rgba(2,2,12,.75)); } ' + S + '#affront img { width: 100%; height: 100%; display: block; } html.lite.np-std.af-spellbook #affront { filter: none; }\n',
    front: function () { return '<img alt="" src="' + PIC + '">'; },
    // The same cover round a photo of any shape: the picture is cut in nine, so the brass corners keep theirs.
    photo: { pad: .026, css: '.np-photo { background: #2c0f0a; box-shadow: .4vmin 1vmin 2.6vmin rgba(2,2,12,.65); }\n.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; border: 1px solid transparent; border-image: url(' + PIC + ') 27% / calc(var(--pb) * 2.35) stretch; }\n.np-photo-img { border-radius: 0; }\n' }
  });
})();
