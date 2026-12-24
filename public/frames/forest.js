// Album art frame: Forest. Clear forest-tinted glass that lets the background through, with the clock's garland
// growing up over it from the bottom left corner and down from the top right.
// Built-in frame; see public/frames/engine.js for the contract. Plants come from the kit in public/scenes/woodland.js.
(function () {
  var W = window.NPForest, S = 'html.np-std.af-forest ', N = 'calc(var(--art) * ', PAD = 8.5;
  var css =
    S + '#art-wrap { padding: ' + N + '0.085); overflow: visible; border-radius: ' + N + '0.05); background: linear-gradient(145deg, rgba(196,232,214,0.24), rgba(120,170,152,0.12) 45%, rgba(70,120,106,0.2)); -webkit-backdrop-filter: blur(9px) saturate(1.25) brightness(1.18); backdrop-filter: blur(9px) saturate(1.25) brightness(1.18); box-shadow: 0 1.8vmin 5vmin rgba(0,4,6,0.5); }\n' +
    'html.lite.np-std.af-forest #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(44,74,68,0.72); }\n' +
    S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N + '0.085); overflow: hidden; }\n' +
    S + '#art, ' + S + '#artph { border-radius: ' + N + '0.018); box-shadow: 0 0 0 ' + N + '0.0025) rgba(214,240,226,0.4), 0 ' + N + '0.008) ' + N + '0.025) rgba(0,6,8,0.55); }\n' +
    S + '#art-wrap::before { display: none; }\n' +
    // The polished edge: bright where the moon catches it, green in the thickness of the glass.
    S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0) 32%); box-shadow: inset 0 0 0 ' + N + '0.003) rgba(226,248,236,0.42), inset ' + N + '0.004) ' + N + '0.005) ' + N + '0.004) rgba(255,255,255,0.42), inset ' + N + '-0.005) ' + N + '-0.006) ' + N + '0.009) rgba(24,74,60,0.55), inset 0 0 ' + N + '0.022) rgba(178,226,202,0.2); }\n' +
    S + '#affront { display: block; inset: 0; z-index: 2; }\n' + S + '#affront svg { filter: drop-shadow(0.05vmin 0.25vmin 0.25vmin rgba(0,8,8,0.6)); }\nhtml.lite.np-std.af-forest #affront svg { filter: none; }\n';
  function front() {
    var c = PAD / 2, s = '', u = function (m, x, y, r, z) { s += W.use('fg', m, x, y, r, z); };
    // A trailing stem from a corner: dir = degrees of travel, len long, leaves thinning out to the tip.
    function trail(x, y, dir, len, seed) {
      var pts = [], n = Math.round(len * 2.4), t = dir * Math.PI / 180, i;
      for (i = 0; i <= n; i++) { var q = i / n * len, w = .75 * Math.sin(q * .24 + seed); pts.push({ x: x + Math.cos(t) * q - Math.sin(t) * w, y: y + Math.sin(t) * q + Math.cos(t) * w, a: dir, q: i / n }); }
      s += W.garland(pts, { id: 'fg', seed: seed, step: 8, leaf: 5, w: .27, twist: .22, skip: function (p) { return p.q < .06; } });
      var e = pts[n]; u('fa', e.x, e.y, dir, .42);
    }
    trail(c, 92, 270, 66, 921); trail(8, 100 - c, 0, 58, 417); trail(100 - c, 9, 90, 42, 77); trail(91, c, 180, 36, 233);
    // bottom left: the toadstools among ferns; top right: cone and flower
    u('fa', 8, 93, -68, .95); u('fb', 9, 94, -24, .95); u('fa', 7, 93, -104, .8); u('fb', 9, 96, 4, .8); u('oc', 11, 95, -12, .62); u('toad', 6.6, 92.6, 0, 1.12); u('bers', 15.5, 95.6, 0, .72);
    u('fa', 94, 6, 150, .8); u('fb', 95, 7, 116, .8); u('ob', 94, 6, 168, .62); u('oc', 95, 7, 98, .58); u('cone', 95, 5.2, 0, .88); u('ane7', 87, 4.6, 30, .62);
    u('ane7', c, 68, 20, .6); u('nuts', c, 45, 0, .6); u('ane7', 38, 100 - c, 50, .58); u('nuts', 56, 100 - c, 0, .56); u('bers', 100 - c, 26, 0, .58);
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>' + W.defs('fg') + '</defs>' + s + '</svg>';
  }
  // Round photos: the same glass, with a spray of leaves in two corners.
  function spray(flip) {
    var s = '', u = function (m, x, y, r, z) { s += W.use('fp', m, x, y, r, z); };
    u('fa', 9, 91, -84, 3.6); u('fb', 9, 91, -4, 3.6); u('fa', 9, 91, -44, 2.7); u('pin', 9, 91, -66, 2.5); u('pin', 9, 91, -22, 2.5); u(flip ? 'oc' : 'ob', 10, 90, -30, 1.7); u(flip ? 'cone' : 'bers', 13, 87, 0, flip ? 1.9 : 1.8);
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><defs>' + W.defs('fp') + '</defs><g transform="' + (flip ? 'rotate(180 30 30)' : '') + 'translate(0 -40)">' + s + '</g></svg>') + '")';
  }
  var photo = { pad: 0.022, css:
    '.np-photo { background: linear-gradient(145deg, rgba(196,232,214,0.26), rgba(120,170,152,0.13) 45%, rgba(70,120,106,0.22)); -webkit-backdrop-filter: blur(9px) saturate(1.25) brightness(1.18); backdrop-filter: blur(9px) saturate(1.25) brightness(1.18); box-shadow: inset 0 0 0 1px rgba(226,248,236,0.42), inset 0.2vmin 0.2vmin 0.2vmin rgba(255,255,255,0.35), inset -0.2vmin -0.25vmin 0.4vmin rgba(24,74,60,0.55), 0 1vmin 2.6vmin rgba(0,4,6,0.5); }\n' +
    '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: ' + spray(false) + ' left bottom no-repeat, ' + spray(true) + ' right top no-repeat; background-size: calc(var(--pb) * 3 + 2vmin) calc(var(--pb) * 3 + 2vmin); }\n' +
    '.np-photo-img { box-shadow: 0 0 0 1px rgba(214,240,226,0.4), 0 0.4vmin 1.2vmin rgba(0,6,8,0.5); }\n' +
    '.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(44,74,68,0.82); }\n' };
  NPFrame.register('forest', { css: css, front: front, photo: photo });
})();
