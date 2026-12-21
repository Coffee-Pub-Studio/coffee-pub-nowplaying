// Album art frame: Halloween: a dark, weathered frame with cobwebs in two corners, a spider hanging on its thread and
// an orange jack-o'-lantern glow round the cover. Original design. Built-in frame; see public/frames/engine.js.
(function () {
  var P = 'calc(var(--art) * 0.075)';
  var css =
    '/* Halloween: cobweb frame. */\n' +
    'html.np-std.af-halloween #art-wrap { padding: ' + P + '; border-radius: calc(var(--art) * 0.02);\n' +
    '  background: radial-gradient(120% 90% at 30% 20%, #2a1d33, #120b18 70%, #08050b);\n' +
    '  box-shadow: inset 0 0 0 0.25vmin #3b2a45, 0 1vmin 2vmin rgba(0,0,0,0.5), 0 3vmin 7vmin rgba(0,0,0,0.6); }\n' +
    'html.np-std.af-halloween #art, html.np-std.af-halloween #artph { border-radius: 0.2vmin;\n' +
    '  box-shadow: 0 0 0 0.3vmin #0a0610, 0 0 2.6vmin 0.8vmin rgba(255,128,24,0.5); }\n' +
    'html.lite.np-std.af-halloween #art, html.lite.np-std.af-halloween #artph { box-shadow: 0 0 0 0.3vmin #0a0610, 0 0 0 0.7vmin rgba(255,128,24,0.6); }\n' +
    'html.np-std.af-halloween #artph { inset: ' + P + '; overflow: hidden; }\n' +
    'html.np-std.af-halloween #affront { display: block; inset: 0; pointer-events: none; }\n' +
    'html.np-std.af-halloween #affront svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n' +
    'html.np-std.af-halloween #art-wrap::after { border-radius: calc(var(--art) * 0.02); box-shadow: none;\n' +
    '  background: linear-gradient(125deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 40%); }\n';
  // A corner web: spokes from the corner and sagging threads between them. rot turns it to another corner.
  function web(rot, size) {
    var s = '', spokes = [0, 15, 30, 45, 60, 75, 90], rings = [0.28, 0.5, 0.72, 0.94], i, j;
    spokes.forEach(function (a) { var r = a * Math.PI / 180; s += 'M0 0L' + (Math.cos(r) * size).toFixed(2) + ' ' + (Math.sin(r) * size).toFixed(2); });
    rings.forEach(function (k) {
      for (i = 0; i < spokes.length - 1; i++) {
        var a1 = spokes[i] * Math.PI / 180, a2 = spokes[i + 1] * Math.PI / 180, m = (a1 + a2) / 2, R = size * k;
        s += 'M' + (Math.cos(a1) * R).toFixed(2) + ' ' + (Math.sin(a1) * R).toFixed(2) + 'Q' + (Math.cos(m) * R * 0.86).toFixed(2) + ' ' + (Math.sin(m) * R * 0.86).toFixed(2) + ' ' + (Math.cos(a2) * R).toFixed(2) + ' ' + (Math.sin(a2) * R).toFixed(2);
      }
    });
    return '<g transform="rotate(' + rot + ' 50 50)"><path d="' + s + '" fill="none" stroke="rgba(235,230,245,0.75)" stroke-width="0.28"/></g>';
  }
  function front() {
    var spider = '<path d="M80 0 V16" stroke="rgba(235,230,245,0.7)" stroke-width="0.22"/>' +
      '<g transform="translate(80 18)" fill="#0b0710" stroke="#0b0710" stroke-linecap="round">' +
      '<ellipse cx="0" cy="0" rx="1.5" ry="1.9"/><circle cx="0" cy="-2.1" r="1"/>' +
      '<path d="M-1 -0.6 L-3.4 -2.4 L-4.4 -1 M-1.1 0.2 L-3.8 -0.2 L-4.6 1.4 M-1 0.9 L-3.4 2 L-3.9 3.6 M-0.7 1.5 L-2.4 3.4 L-2.6 4.8' +
      ' M1 -0.6 L3.4 -2.4 L4.4 -1 M1.1 0.2 L3.8 -0.2 L4.6 1.4 M1 0.9 L3.4 2 L3.9 3.6 M0.7 1.5 L2.4 3.4 L2.6 4.8" fill="none" stroke-width="0.4"/>' +
      '<circle cx="-0.35" cy="-2.3" r="0.22" fill="#ff8a1e" stroke="none"/><circle cx="0.35" cy="-2.3" r="0.22" fill="#ff8a1e" stroke="none"/></g>';
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      web(0, 24) + web(180, 18) + spider + '</svg>';
  }
  // Round photos (Photo widget, Photos background): see the photo contract in frames/engine.js.
  var photo = { pad: 0.02, css:
    // Dark weathered plate with a jack-o'-lantern glow round the photo and a cobweb in the top-left corner.
    '.np-photo { background: radial-gradient(120% 90% at 30% 20%, #2a1d33, #120b18 70%, #08050b); box-shadow: inset 0 0 0 0.25vmin #3b2a45, 0 0.8vmin 2vmin rgba(0,0,0,0.55); }\n' +
    '.np-photo-img { border-radius: 0.2vmin; box-shadow: 0 0 0 0.3vmin #0a0610, 0 0 1.8vmin 0.5vmin rgba(255,128,24,0.5); }\n' +
    '.lite .np-photo-img { box-shadow: 0 0 0 0.3vmin #0a0610, 0 0 0 0.6vmin rgba(255,128,24,0.6); }\n' +
    '.np-photo::after { content: ""; position: absolute; left: 0; top: 0; width: calc(var(--pb) * 5 + 3vmin); height: calc(var(--pb) * 5 + 3vmin); pointer-events: none;' +
    ' background: url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + web(0, 100).replace('stroke-width="0.28"', 'stroke-width="1.3"') + '</svg>') + '") 0 0 / 100% 100% no-repeat; }\n' };
  NPFrame.register('halloween', { css: css, front: front, photo: photo });
})();
