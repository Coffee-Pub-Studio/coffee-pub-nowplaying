// Album art frame: Laser Show. Midnight glass with polished corners, a cyan neon line round the edge and a pink one round the art.
// Picture: public/themes/art/laser-frame.webp, made by tools/rock-art; the neon is drawn here.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var PIC = window.NPRock.art('laser-frame'), N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, S = 'html.np-std.af-laser ', P = N(.104);
  function neon(w, c, g, k) { return 'border: ' + N(w) + ' solid ' + c + '; box-shadow: 0 0 ' + N(k) + ' ' + g + ', 0 0 ' + N(k * 2.8) + ' ' + g + ', inset 0 0 ' + N(k) + ' ' + g + ', inset 0 0 ' + N(k * 2.4) + ' ' + g + (w > .004 ? ', 0 ' + N(.02) + ' ' + N(.045) + ' rgba(1,2,16,.7)' : '') + '; '; }
  NPFrame.register('laser', {
    css: S + '#art-wrap { padding: ' + P + '; } ' + S + '#artph { inset: ' + P + '; } ' + S + '#art { box-shadow: none; border-radius: 0; } ' + S + '#art-wrap::after { inset: ' + P + '; box-shadow: inset 0 0 ' + N(.02) + ' rgba(2,3,20,.6); }\n' +
      S + '#affront { display: block; inset: -2%; } ' + S + '#affront img { width: 100%; height: 100%; display: block; } ' + S + '#affront i { position: absolute; box-sizing: border-box; } ' +
      S + '.lz1 { inset: 1.7%; border-radius: ' + N(.036) + '; ' + neon(.0042, '#a8fff4', 'rgba(46,230,210,.6)', .011) + '} ' + S + '.lz2 { inset: 10.6%; ' + neon(.0036, '#ffb4e4', 'rgba(255,63,184,.75)', .01) + '}\n',
    front: function () { return '<img alt="" src="' + PIC + '"><i class="lz1"></i><i class="lz2"></i>'; },
    photo: { pad: .026, css: '.np-photo { background: #0a1030; border-radius: .6vmin; box-shadow: 0 0 0 .16vmin #a8fff4, 0 0 .9vmin rgba(46,230,210,.75), 0 0 2.6vmin rgba(46,230,210,.45), .3vmin 1vmin 2.6vmin rgba(1,2,16,.7); }\n.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; border: 1px solid transparent; border-image: url(' + PIC + ') 10.4% / calc(var(--pb) * 1.06) stretch; }\n.np-photo::after { content: ""; position: absolute; inset: calc(var(--pb) * 1.02); z-index: 1; pointer-events: none; box-shadow: 0 0 0 .13vmin #ffb4e4, 0 0 .7vmin rgba(255,63,184,.9), inset 0 0 .7vmin rgba(255,63,184,.6); }\n.np-photo-img { border-radius: 0; }\n' }
  });
})();
