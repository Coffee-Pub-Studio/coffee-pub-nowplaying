// Album art frame and panel: Winter Wonderland: the stock frosted glass, iced. The background shows through; fern frost grows
// in from the corners, with snow crystals in two of them and a spray of frosted spruce, snowberries and pine cones in the
// other two. Original design. Built-in; one file for both, see public/frames/engine.js and
// public/panels/engine.js for the contracts. Drawn with the shared kit in public/scenes/frost.js.
(function () {
  var F = window.NPFrost, f = F.f, defs = F.defs, use = F.use, berries = F.berries, frond = F.frond;
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' + defs('p') + '<radialGradient id="h" cx="0" cy="0" r="1"><stop offset="0" stop-color="#e6f3fd" stop-opacity=".5"/><stop offset=".4" stop-color="#cfe5f7" stop-opacity=".16"/><stop offset="1" stop-color="#cfe5f7" stop-opacity="0"/></radialGradient></defs>' + s + '</svg>') + '")'; }
  // One iced corner, as a background image. Everything hugs the two edges, so the text in the middle and the times at the foot stay clear.
  function corner(rot, big, small) {
    var F = [[-4, 4, -4, 62, 22], [30, -3, 14, 58, -26], [-3, 14, 8, 30, 58], [4, -4, 94, 62, -22], [-3, 30, 76, 58, 26], [14, -3, 82, 30, -58], [2, 2, 45, 26, 10]].map(function (a) { return frond(a[0], a[1], a[2], a[3], a[4]); });
    return uri('<g transform="rotate(' + rot + ' 50 50)"><rect width="100" height="100" fill="url(#h)"/><g fill="none" stroke="#f3faff" stroke-linecap="round"><path d="' + F.map(function (x) { return x.barbs; }).join('') + '" stroke-opacity=".62" stroke-width=".5"/><path d="' + F.map(function (x) { return x.stem; }).join('') + '" stroke-opacity=".95" stroke-width=".85"/></g>' +
      use('p', big, 15, 15, 0, 2.3) + use('p', small, 40, 8, 10, 1) + use('p', 'f2', 8, 40, 0, 1) + '</g>');
  }
  // ---- frame ----
  var P = 'calc(var(--art) * 0.1)', S = 'html.np-std.af-winter ', id = 'wg';
  var EDGE = 'inset 0 0 0 0.16vmin rgba(255,255,255,0.6), inset 0 0.35vmin 0.5vmin rgba(255,255,255,0.35), inset 0 0 2.6vmin rgba(205,232,255,0.4)';
  var css =
    S + '#art-wrap { padding: ' + P + '; overflow: visible; border-radius: calc(var(--art) * 0.045); background: linear-gradient(135deg, rgba(240,249,255,0.34), rgba(190,220,246,0.12) 42%, rgba(225,242,255,0.26)); -webkit-backdrop-filter: blur(14px) saturate(1.15); backdrop-filter: blur(14px) saturate(1.15); box-shadow: ' + EDGE + ', 0 0.8vmin 1.8vmin rgba(0,15,40,0.3), 0 3vmin 7vmin rgba(0,10,30,0.45); }\n' +
    'html.lite.np-std.af-winter #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(135deg, rgba(120,160,200,0.85), rgba(70,110,155,0.8)); }\n' +
    S + '#art, ' + S + '#artph { position: relative; border-radius: calc(var(--art) * 0.012); box-shadow: 0 0 0 calc(var(--art) * 0.004) rgba(255,255,255,0.85), 0 0.6vmin 1.8vmin rgba(0,20,50,0.45); }\n' +
    S + '#artph { position: absolute; inset: ' + P + '; overflow: hidden; }\n' + S + '#art-wrap::after { display: none; }\n' +
    S + '#affront { display: block; inset: 0; }\n' + S + '#affront svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n';
  function frost(rot) {
    var F = [[-1, 2.6, 0, 34, 6], [12, -1, 24, 30, -34], [2.6, -1, 90, 34, -6], [-1, 12, 66, 30, 34], [1, 1, 45, 11, 8]].map(function (a) { return frond(a[0], a[1], a[2], a[3], a[4]); });
    return '<g transform="rotate(' + rot + ' 50 50)"><path d="M0 0H48V10H10V48H0Z" fill="url(#wgh)" stroke="none"/><path d="' + F.map(function (x) { return x.barbs; }).join('') + '" stroke-opacity=".7" stroke-width=".2"/><path d="' + F.map(function (x) { return x.stem; }).join('') + '" stroke-width=".32"/></g>';
  }
  function spray(rot) {   // out of the bottom left corner, along both edges
    var s = '', i, u = function (n, x, y, r, k) { s += use(id, n, x, y, r, k); };
    for (i = 3; i >= 0; i--) { u(i % 2 ? 'sa' : 'sb', 6 + i * 4.4, 95 - (i % 2) * .8, i % 2 ? -14 : 12, .98 - i * .07); u(i % 2 ? 'sb' : 'sa', 5 + (i % 2) * .8, 94 - i * 4.4, i % 2 ? -76 : -102, .98 - i * .07); }
    u('sb', 6, 94, -45, .8); u('cone', 7.6, 91.4, -28, 1.05); u('cone', 5, 90.8, 16, 1);
    return '<g transform="rotate(' + rot + ' 50 50)">' + s + berries(id, 13.6, 93.6, 1.05) + berries(id, 4.6, 84.6, 1.05) + berries(id, 21, 95, .8) + '</g>';
  }
  function front() {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>' + defs(id) + '<radialGradient id="wgh" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="44"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="wgc"><path clip-rule="evenodd" d="M4.5 0H95.5Q100 0 100 4.5V95.5Q100 100 95.5 100H4.5Q0 100 0 95.5V4.5Q0 0 4.5 0ZM9.6 9.6V90.4H90.4V9.6Z"/></clipPath><filter id="wgs" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy=".35" stdDeviation=".35" flood-color="#04142e" flood-opacity=".5"/></filter></defs>' +
      '<g clip-path="url(#wgc)" fill="none" stroke="#fff" stroke-linecap="round">' + frost(0) + frost(90) + frost(180) + frost(270) + '</g><g filter="url(#wgs)">' + spray(0) + spray(180) + use(id, 'f0', 6.4, 6.4, 0, 1.3) + use(id, 'f2', 16.6, 4.8, 10, .62) + use(id, 'f1', 4.8, 17, 0, .62) + use(id, 'f1', 93.6, 93.6, 0, 1.3) + use(id, 'f2', 83.4, 95.2, 10, .62) + use(id, 'f0', 95.2, 83, 0, .62) + '</g></svg>';
  }
  // Round photos: the same iced glass, with frost and a crystal in two corners.
  var ice = function (rot) { return corner(rot, 'f0', 'f1'); };
  var photo = { pad: 0.022, css:
    '.np-photo { background: linear-gradient(135deg, rgba(240,249,255,0.34), rgba(190,220,246,0.12) 42%, rgba(225,242,255,0.26)); -webkit-backdrop-filter: blur(14px) saturate(1.15); backdrop-filter: blur(14px) saturate(1.15); box-shadow: ' + EDGE + ', 0 1vmin 2.4vmin rgba(0,20,50,0.4); }\n' +
    '.np-photo::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: ' + ice(0) + ' left top no-repeat, ' + ice(180) + ' right bottom no-repeat; background-size: calc(var(--pb) * 4 + 2vmin) calc(var(--pb) * 4 + 2vmin); }\n' +
    '.np-photo-img { box-shadow: 0 0 0 0.18vmin rgba(255,255,255,0.85), 0 0.5vmin 1.2vmin rgba(0,30,60,0.4); }\n' +
    '.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(135deg, rgba(120,160,200,0.85), rgba(70,110,155,0.8)); }\n' };
  NPFrame.register('winter', { css: css, front: front, photo: photo });
  // The tint is a cool blue, dark enough for light text even over snow.
  NPPanel.register('winter', { css:
    '.np-panel { border: 0; background-color: rgba(14,50,104,0.64); background-image: ' + corner(180, 'f0', 'f1') + ', ' + corner(0, 'f1', 'f0') + ', linear-gradient(135deg, rgba(235,247,255,0.2), rgba(235,247,255,0.03) 38%, rgba(235,247,255,0.1));' +
    ' background-repeat: no-repeat; background-size: 16vmin 16vmin, 16vmin 16vmin, auto; background-position: right bottom, left top, 0 0; -webkit-backdrop-filter: blur(14px) saturate(1.15); backdrop-filter: blur(14px) saturate(1.15);' +
    ' box-shadow: ' + EDGE + ', 0 2vmin 5vmin rgba(0,12,35,0.45); }\n.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(18,48,88,0.82); }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background-image: linear-gradient(135deg, rgba(235,247,255,0.34), rgba(235,247,255,0.05) 45%, rgba(235,247,255,0.24)); background-size: auto; }\n' });
})();
