// Album art frame + photo look: Photos. The picture seen through a camera's viewfinder: a clear pane of coated glass that
// lets the background through, with white bright-line corners round the cover and the faint violet and green sheen a lens
// has. A single full-screen photo stays edge to edge (photo.edge).
(function () {
  'use strict';
  var S = 'html.np-std.af-photos ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'background: radial-gradient(70% 60% at 6% 0, rgba(168,108,255,.24), rgba(168,108,255,0)), radial-gradient(60% 60% at 98% 100%, rgba(60,214,164,.2), rgba(60,214,164,0)), linear-gradient(150deg, rgba(38,43,54,.5), rgba(14,17,23,.52)); -webkit-backdrop-filter: blur(12px) saturate(1.25); backdrop-filter: blur(12px) saturate(1.25);';
  function br(x, y, a) { return 'M' + (x + a) + ' ' + y + 'H' + x + 'V' + (y + Math.abs(a) * (y > 50 ? -1 : 1)); }
  NPFrame.register('photos', {
    css: S + '#art-wrap { padding: ' + N(.092) + '; border-radius: ' + N(.036) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(0,0,0,.5); }\n' +
      'html.lite.np-std.af-photos #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(24,27,34,.9); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.092) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.006) + '; box-shadow: 0 0 0 ' + N(.0022) + ' rgba(0,0,0,.55), 0 ' + N(.008) + ' ' + N(.03) + ' rgba(0,0,0,.45); }\n' +
      S + '#art-wrap::before { display: none; }\n' +
      // the polished edge of the pane and a reflection across its corner
      S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.12), rgba(255,255,255,0) 28%); box-shadow: inset 0 0 0 ' + N(.0028) + ' rgba(255,255,255,.4), inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.3), inset ' + N(-.005) + ' ' + N(-.006) + ' ' + N(.01) + ' rgba(0,0,0,.45); }\n' +
      S + '#affront { display: block; inset: 0; }\n',
    front: function () {
      var a = 4.6, b = 95.4, l = 12, d = br(a, a, l) + br(b, a, -l) + br(a, b, l) + br(b, b, -l), t = 'M50 3.3V5.9M50 94.1V96.7M3.3 50H5.9M94.1 50H96.7';
      return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><g fill="none"><path d="' + d + '" stroke="#000" stroke-opacity=".4" stroke-width="1.5"/><path d="' + d + '" stroke="#fff" stroke-opacity=".94" stroke-width=".72"/><path d="' + t + '" stroke="#ff9a3c" stroke-width=".72"/></g></svg>';
    },
    photo: { pad: .017, edge: true, css: '.np-photo { ' + GLASS + ' box-shadow: 0 1vmin 2.6vmin rgba(0,0,0,.45), inset 0 0 0 .14vmin rgba(255,255,255,.42); }\n' +
      // bright-line corners in the glass border
      '.np-photo::before { content: ""; position: absolute; inset: calc(var(--pb) * .46); pointer-events: none; --l: calc(var(--pb) * 1.9); --w: max(1px, calc(var(--pb) * .13)); background: linear-gradient(#fff, #fff) 0 0/var(--l) var(--w), linear-gradient(#fff, #fff) 0 0/var(--w) var(--l), linear-gradient(#fff, #fff) 100% 0/var(--l) var(--w), linear-gradient(#fff, #fff) 100% 0/var(--w) var(--l), linear-gradient(#fff, #fff) 0 100%/var(--l) var(--w), linear-gradient(#fff, #fff) 0 100%/var(--w) var(--l), linear-gradient(#fff, #fff) 100% 100%/var(--l) var(--w), linear-gradient(#fff, #fff) 100% 100%/var(--w) var(--l); background-repeat: no-repeat; }\n' +
      '.np-photo-img { border-radius: 2px; }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(24,27,34,.92); }\n' }
  });
})();
