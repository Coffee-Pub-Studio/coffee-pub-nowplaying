// Album art frame: Space Opera. A viewport: smoked glass with the stars showing through, a bright inner lip, and four worn steel
// clamps holding the corners.
// Pictures: public/themes/art/spaceopera-frame.webp, made by tools/spaceopera-art.py.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var S = 'html.np-std.af-spaceopera ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, P = N(.086);
  NPFrame.register('spaceopera', {
    css: S + '#art-wrap { padding: ' + P + '; border-radius: ' + N(.045) + '; background: linear-gradient(140deg, rgba(190,214,222,.26), rgba(60,82,94,.2) 36%, rgba(14,20,26,.36) 72%, rgba(255,176,90,.16)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,.55), inset 0 0 0 ' + N(.0022) + ' rgba(255,255,255,.34), inset 0 ' + N(.004) + ' ' + N(.012) + ' rgba(255,255,255,.18); }\n' +
      S + '#art { border-radius: ' + N(.012) + '; box-shadow: 0 0 0 ' + N(.005) + ' #14110e, 0 0 0 ' + N(.0072) + ' rgba(255,190,110,.6), 0 0 ' + N(.035) + ' rgba(0,0,0,.6); }\n' + S + '#artph { inset: ' + P + '; } ' + S + '#art-wrap::after { inset: ' + P + '; }\n' +
      S + '#affront { display: block; inset: 0; filter: drop-shadow(0 ' + N(.006) + ' ' + N(.008) + ' rgba(0,0,0,.55)); } ' + S + '#affront img { width: 100%; height: 100%; display: block; }\n' +
      'html.lite.np-std.af-spaceopera #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(26,34,41,.92); } html.lite.np-std.af-spaceopera #affront { filter: none; }\n',
    front: function () { return '<img alt="" src="' + '/themes/art/spaceopera-frame.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + '">'; },
    photo: { pad: .014, css: '.np-photo { background: linear-gradient(140deg, rgba(190,214,222,.3), rgba(30,42,50,.5) 60%, rgba(255,176,90,.2)); box-shadow: 0 1vmin 3vmin rgba(0,0,0,.5), inset 0 0 0 1px rgba(255,255,255,.35); }' }
  });
})();
