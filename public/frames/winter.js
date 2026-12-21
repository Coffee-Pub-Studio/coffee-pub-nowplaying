// Album art frame: Winter Wonderland: a frosted, ice-blue glass frame with snow piled along the top, icicles hanging
// from it, a drift in the bottom corners and a few snowflakes on the sides. Original design.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  var P = 'calc(var(--art) * 0.085)';
  var css =
    '/* Winter Wonderland: frosted ice-blue glass with snow and icicles. */\n' +
    'html.np-std.af-winter #art-wrap { padding: ' + P + '; border-radius: calc(var(--art) * 0.035);\n' +
    '  background: linear-gradient(165deg, rgba(232,246,255,0.42), rgba(170,205,235,0.22)), var(--glass-bg);\n' +
    '  -webkit-backdrop-filter: blur(var(--glass-blur)); backdrop-filter: blur(var(--glass-blur));\n' +
    '  box-shadow: inset 0 0 0 0.2vmin rgba(255,255,255,0.55), inset 0 0 2.5vmin rgba(200,230,255,0.45), 0 1vmin 2.4vmin rgba(0,20,50,0.35), 0 3vmin 7vmin rgba(0,10,30,0.45); }\n' +
    'html.lite.np-std.af-winter #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none;\n' +
    '  background: linear-gradient(165deg, rgba(220,238,252,0.85), rgba(150,190,225,0.75)); }\n' +
    'html.np-std.af-winter #art, html.np-std.af-winter #artph { border-radius: calc(var(--art) * 0.012); box-shadow: 0 0 0 0.25vmin rgba(255,255,255,0.8), 0 0.6vmin 1.4vmin rgba(0,30,60,0.35); }\n' +
    'html.np-std.af-winter #artph { inset: ' + P + '; overflow: hidden; }\n' +
    'html.np-std.af-winter #affront { display: block; inset: 0; pointer-events: none; }\n' +
    'html.np-std.af-winter #affront svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n' +
    'html.np-std.af-winter #art-wrap::after { border-radius: calc(var(--art) * 0.035); box-shadow: none;\n' +
    '  background: linear-gradient(130deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 30%, rgba(255,255,255,0) 48%); }\n';
  function flake(x, y, r) {
    var s = '';
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
      s += '<path d="M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'L' + ex.toFixed(2) + ' ' + ey.toFixed(2) + '"/>';
      var bx = x + Math.cos(a) * r * 0.6, by = y + Math.sin(a) * r * 0.6;
      [-0.6, 0.6].forEach(function (d) { s += '<path d="M' + bx.toFixed(2) + ' ' + by.toFixed(2) + 'L' + (bx + Math.cos(a + d) * r * 0.32).toFixed(2) + ' ' + (by + Math.sin(a + d) * r * 0.32).toFixed(2) + '"/>'; });
    }
    return '<g stroke="#ffffff" stroke-width="0.32" stroke-linecap="round" opacity="0.9">' + s + '</g>';
  }
  function front() {
    // Snow cap: a lumpy white band over the top rail, overhanging the sides a little.
    var cap = 'M-1.5 6.5 Q-2 1.2 3 0.8 Q10 -1.2 18 0.4 Q26 -1 34 0.6 Q44 -1.4 54 0.5 Q64 -1 74 0.6 Q84 -1.2 93 0.4 Q101.5 0.6 101.5 6' +
      ' Q99 9 95 8 Q91 10.4 86 8.4 Q80 10.8 73 8.6 Q66 10 60 8.2 Q53 10.6 46 8.4 Q39 10.2 32 8.4 Q25 10.8 18 8.5 Q11 10.2 6 8.2 Q1.5 9.6 -1.5 6.5Z';
    var ic = '', xs = [9, 15, 24, 31, 40, 47, 57, 63, 71, 79, 88];
    xs.forEach(function (x, i) { var len = 2.2 + ((i * 37) % 5) * 0.9, w = 0.9 + ((i * 13) % 3) * 0.25, y = 8.6 + ((i * 7) % 3) * 0.5;
      ic += '<path d="M' + (x - w) + ' ' + y + ' Q' + x + ' ' + (y + len * 0.6) + ' ' + x + ' ' + (y + len) + ' Q' + x + ' ' + (y + len * 0.6) + ' ' + (x + w) + ' ' + y + 'Z" fill="url(#wwIce)"/>'; });
    var drift = 'M-1.5 101.5 L-1.5 92 Q3 90.5 7 92.5 Q11 91 14 94.5 Q17 97 19 101.5Z M101.5 101.5 L101.5 91 Q97 89.6 93 92 Q89 91 86.5 94.5 Q84 97.5 82 101.5Z';
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="wwIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a9d4f2" stop-opacity="0.55"/></linearGradient>' +
      '<linearGradient id="wwSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbeaf6"/></linearGradient></defs>' +
      ic + '<path d="' + cap + '" fill="url(#wwSnow)" stroke="rgba(150,185,215,0.6)" stroke-width="0.25"/>' +
      '<path d="' + drift + '" fill="url(#wwSnow)" stroke="rgba(150,185,215,0.6)" stroke-width="0.25"/>' +
      flake(4.2, 30, 1.8) + flake(95.8, 46, 1.5) + flake(4.4, 66, 1.3) + flake(95.6, 74, 1.9) + flake(50, 95.5, 1.4) +
      '</svg>';
  }
  // Round photos (Photo widget, Photos background): see the photo contract in frames/engine.js.
  var photo = { pad: 0.02, css:
    // Frosted ice-blue glass with a bright frozen edge; the photo has a white rim.
    '.np-photo { background: linear-gradient(165deg, rgba(232,246,255,0.42), rgba(170,205,235,0.22)), var(--glass-bg); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur);' +
    ' box-shadow: inset 0 0 0 0.2vmin rgba(255,255,255,0.55), inset 0 0 2vmin rgba(200,230,255,0.45), 0 1vmin 2.4vmin rgba(0,20,50,0.35); }\n' +
    '.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(165deg, rgba(220,238,252,0.85), rgba(150,190,225,0.75)); }\n' +
    '.np-photo-img { box-shadow: 0 0 0 0.2vmin rgba(255,255,255,0.8), 0 0.5vmin 1.2vmin rgba(0,30,60,0.35); }\n' };
  NPFrame.register('winter', { css: css, front: front, photo: photo });
})();
