// Built-in theme items: clock faces and album art frames that ship with the app.
// The server merges this list with the background scenes (public/scenes/manifest.js) into one registry and serves it to
// the pages as /themes/registry.js (window.NP_THEMES). Every hard-coded list of faces / frames reads that registry:
// server validation, the Settings dropdowns, the display and the remote overlay.
//
// Entry: { kind: 'face' | 'frame', id, label, group?, src? }
//   id    = the saved setting value (display.clockFace / display.npArtFrame); never rename one, saved settings use it.
//   group = the optgroup it sits in on the Settings dropdown.
//   src   = the file that registers it (NPFrame.register / NPFace.register), loaded on first use. No src = drawn by
//           the core (index.html).
//   chimes = (faces) true when the face has clock chimes (Settings shows the chime options for it).
(function (root) {
  var BUILTIN = [
    // Clock faces (public/faces/<id>.js). Album Covers and the time faces (Flip, Digital, LED) are drawn by index.html.
    { kind: 'face', id: 'classic', label: 'Classic', group: 'Analog', src: '/faces/classic.js', chimes: true },
    { kind: 'face', id: 'sunburst', label: 'Sunburst', group: 'Analog', src: '/faces/sunburst.js', chimes: true },
    { kind: 'face', id: 'ball', label: 'Ball', group: 'Analog', src: '/faces/ball.js', chimes: true },
    { kind: 'face', id: 'modern', label: 'Modern', group: 'Analog', src: '/faces/modern.js', chimes: true },
    { kind: 'face', id: 'covers', label: 'Album Covers', group: 'Analog', chimes: true },
    { kind: 'face', id: 'xmas', label: 'Christmas', group: 'Analog', src: '/faces/xmas.js', chimes: true },
    { kind: 'face', id: 'rock', label: 'Rock & Roll', group: 'Analog', src: '/faces/rock.js', chimes: true },
    { kind: 'face', id: 'funnies', label: 'Sunday Strip', group: 'Sunday Funnies', src: '/faces/funnies.js', chimes: true },
    { kind: 'face', id: 'pond', label: 'Skating Pond', group: 'Sunday Funnies', src: '/faces/funnies.js', chimes: true },
    { kind: 'face', id: 'panels', label: 'Four Panels', group: 'Sunday Funnies', src: '/faces/funnies.js', chimes: true },
    { kind: 'face', id: 'flip', label: 'Flip', group: 'Digital' },
    { kind: 'face', id: 'digital', label: 'Digital', group: 'Digital' },
    { kind: 'face', id: 'led', label: 'LED', group: 'Digital' },
    // Album art frames (public/frames/<id>.js). Clean = no frame, the default.
    { kind: 'frame', id: 'clean', label: 'Clean' },
    { kind: 'frame', id: 'glass', label: 'Frosted Glass', src: '/frames/glass.js' },
    { kind: 'frame', id: 'wood', label: 'Wooden Frame', src: '/frames/wood.js' },
    { kind: 'frame', id: 'shadow', label: 'Shadow Box', src: '/frames/shadow.js' },
    { kind: 'frame', id: 'polaroid', label: 'Polaroid', src: '/frames/polaroid.js' },
    { kind: 'frame', id: 'holiday', label: 'Holiday', src: '/frames/holiday.js' },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = BUILTIN;
  else root.NP_BUILTIN_THEMES = BUILTIN;
})(this);
