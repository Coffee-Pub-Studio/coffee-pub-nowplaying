// Album art frame: Rock & Roll: an amp-cabinet frame. Black tolex, chrome corner protectors with screws, chrome piping
// round the cover with a neon-pink stage glow, and a lightning-bolt badge on the bottom rail (the bolt from the
// Rock & Roll clock). Original design. Built-in frame; see public/frames/engine.js for the contract.
(function () {
  var P = 'calc(var(--art) * 0.095)';
  var css =
    '/* Rock & Roll: amp-cabinet frame. */\n' +
    'html.np-std.af-rock #art-wrap { padding: ' + P + '; border-radius: calc(var(--art) * 0.035);\n' +
    '  background: radial-gradient(rgba(255,255,255,0.055) 0.06vmin, transparent 0.12vmin) 0 0 / 0.42vmin 0.42vmin,\n' +
    '    radial-gradient(rgba(0,0,0,0.5) 0.08vmin, transparent 0.14vmin) 0.21vmin 0.21vmin / 0.42vmin 0.42vmin,\n' +
    '    linear-gradient(160deg, #26242a, #0d0c10 60%, #050507);\n' +
    '  box-shadow: inset 0 0 0 0.18vmin rgba(255,255,255,0.08), 0 1vmin 2vmin rgba(0,0,0,0.45), 0 3vmin 7vmin rgba(0,0,0,0.6); }\n' +
    'html.np-std.af-rock #art, html.np-std.af-rock #artph { border-radius: 0.2vmin;\n' +
    '  box-shadow: 0 0 0 0.45vmin #d9d9df, 0 0 0 0.7vmin #4a4a52, 0 0 2.4vmin 0.9vmin rgba(255,61,139,0.45); }\n' +
    'html.np-std.af-rock #artph { inset: ' + P + '; overflow: hidden; }\n' +
    'html.np-std.af-rock #affront { display: block; inset: 0; pointer-events: none; }\n' +
    'html.np-std.af-rock #affront svg { position: absolute; inset: 0; width: 100%; height: 100%; }\n' +
    'html.np-std.af-rock #art-wrap::after { border-radius: calc(var(--art) * 0.035); box-shadow: none;\n' +
    '  background: linear-gradient(125deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 30%, rgba(255,255,255,0) 46%); }\n' +
    'html.lite.np-std.af-rock #art, html.lite.np-std.af-rock #artph { box-shadow: 0 0 0 0.45vmin #d9d9df, 0 0 0 0.7vmin #4a4a52; }\n';
  // One chrome corner protector (drawn for the top-left corner, rotated for the others) with two screws.
  function corner(rot) {
    return '<g transform="rotate(' + rot + ' 50 50)">' +
      '<path d="M0 3.2 Q0 0 3.2 0 L13 0 Q14.2 0 13.6 1.1 L11.2 4.6 Q10.6 5.6 9.4 5.6 L7.4 5.6 Q5.6 5.6 5.6 7.4 L5.6 9.4 Q5.6 10.6 4.6 11.2 L1.1 13.6 Q0 14.2 0 13 Z" fill="url(#rkfChrome)" stroke="#2a2a30" stroke-width="0.25"/>' +
      '<circle cx="9.4" cy="2.7" r="0.9" fill="#8d8d96" stroke="#3a3a40" stroke-width="0.15"/><path d="M8.8 2.7 H10" stroke="#3a3a40" stroke-width="0.25"/>' +
      '<circle cx="2.7" cy="9.4" r="0.9" fill="#8d8d96" stroke="#3a3a40" stroke-width="0.15"/><path d="M2.7 8.8 V10" stroke="#3a3a40" stroke-width="0.25"/></g>';
  }
  function front() {
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="rkfChrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/>' +
      '<stop offset=".45" stop-color="#b9b9c2"/><stop offset=".7" stop-color="#e9e9ee"/><stop offset="1" stop-color="#6d6d76"/></linearGradient>' +
      '<linearGradient id="rkfGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#c98a10"/></linearGradient></defs>' +
      corner(0) + corner(90) + corner(180) + corner(270) +
      // Badge on the bottom rail: a chrome plate with a gold lightning bolt.
      '<rect x="42" y="92.1" width="16" height="5.4" rx="1.2" fill="url(#rkfChrome)" stroke="#2a2a30" stroke-width="0.25"/>' +
      '<rect x="42.7" y="92.8" width="14.6" height="4" rx="0.8" fill="#121116"/>' +
      '<path d="M51.2 93.1 L47.6 95.2 L49.8 95.2 L48.6 97.2 L52.4 94.8 L50.2 94.8 Z" fill="url(#rkfGold)"/>' +
      '<circle cx="44.4" cy="94.8" r="0.45" fill="#ff3d8b"/><circle cx="55.6" cy="94.8" r="0.45" fill="#3fd6ff"/>' +
      '</svg>';
  }
  // Round photos (Photo widget, Photos background): see the photo contract in frames/engine.js.
  var photo = { pad: 0.02, css:
    // Black amp tolex with chrome piping and a neon-pink glow round the photo.
    '.np-photo { background: radial-gradient(rgba(255,255,255,0.055) 0.06vmin, transparent 0.12vmin) 0 0 / 0.42vmin 0.42vmin,' +
    ' radial-gradient(rgba(0,0,0,0.5) 0.08vmin, transparent 0.14vmin) 0.21vmin 0.21vmin / 0.42vmin 0.42vmin, linear-gradient(160deg, #26242a, #0d0c10 60%, #050507);' +
    ' box-shadow: inset 0 0 0 0.18vmin rgba(255,255,255,0.08), 0 0.8vmin 2vmin rgba(0,0,0,0.55); }\n' +
    '.np-photo-img { border-radius: 0.2vmin; box-shadow: 0 0 0 0.35vmin #d9d9df, 0 0 0 0.55vmin #4a4a52, 0 0 1.6vmin 0.5vmin rgba(255,61,139,0.45); }\n' +
    '.lite .np-photo-img { box-shadow: 0 0 0 0.35vmin #d9d9df, 0 0 0 0.55vmin #4a4a52; }\n' };
  NPFrame.register('rock', { css: css, front: front, photo: photo });
})();
