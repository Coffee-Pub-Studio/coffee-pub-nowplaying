// Album art frames (display.npArtFrame) that live in their own files, listed in the theme registry (window.NP_THEMES,
// kind 'frame'). index.html calls NPFrame.apply(id) from applyDisplay; the frame's file is loaded on first use and calls
//
//   NPFrame.register(id, {
//     css: '...',          // every rule scoped to html.af-<id> (Lite: .lite.af-<id> / html.lite.af-<id>)
//     front: function (K) { return '<svg ...>'; },   // optional markup for #affront (over the cover)
//     back:  function (K) { return '<svg ...>'; }    // optional markup for #afback (under the cover)
//   });
//
// The frame is drawn with CSS on #art-wrap and its layers:
//   #art-wrap  the square the cover sits in; --art is its size, so size everything off var(--art)
//   #art / #artph  the cover image / its placeholder
//   #afback, #affront  decoration layers (display:none until the frame's CSS shows them)
//   #afcap     holds the album title as text (the core fills it); a frame may show and style it (Polaroid) or use the
//              box as a plain layer with font-size:0 (Wooden Frame)
//   #art-wrap::before / ::after  free for the frame (::after carries the default sheen)
// Frames apply only to the Album Cover style, so start selectors with html.np-std.af-<id> (a theme pack's
// "pack/item" id is written pack--item there).
// Shared CSS variables a frame may use: --glass-bg, --glass-bg-lite, --glass-blur, --glass-sheen, --glass-shadow
// (Frosted Glass), --holiday-* (Holiday), --woodH / --woodV (walnut grain), --artglow (the cover's average colour, r,g,b).
// K = { id, lite, rng(seed) }.
(function () {
  'use strict';
  var DEFS = {}, LOADING = {}, CSS_DONE = {}, CUR = '', PAINTED = '';
  var BUILD = window.NP_BUILD || '';
  function entry(id) {
    var L = window.NP_THEMES || [];
    for (var i = 0; i < L.length; i++) if (L[i].kind === 'frame' && L[i].id === id) return L[i];
    return null;
  }
  // A theme pack's ids are "<pack>/<item>"; in class names the "/" becomes "--" (html.af-spooky--pumpkin).
  function cssId(id) { return String(id).replace(/\//g, '--'); }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function layer(n) { return document.getElementById(n); }
  function clearLayers() { ['afback', 'affront'].forEach(function (n) { var e = layer(n); if (e) e.innerHTML = ''; }); }
  function paint(id) {
    var def = DEFS[id]; if (!def || PAINTED === id) return;
    if (def.css && !CSS_DONE[id]) {
      var st = document.createElement('style'); st.id = 'npframe-' + id; st.textContent = def.css;
      document.head.appendChild(st); CSS_DONE[id] = true;
    }
    clearLayers();
    var K = { id: id, lite: document.documentElement.classList.contains('lite'), rng: rng };
    try {
      if (def.back) { var b = layer('afback'); if (b) b.innerHTML = def.back(K) || ''; }
      if (def.front) { var f = layer('affront'); if (f) f.innerHTML = def.front(K) || ''; }
    } catch (e) { console.warn('[frame] ' + id + ' failed to draw', e); }
    PAINTED = id;
  }
  function load(id) {
    var e = entry(id); if (!e || !e.src || LOADING[id]) return;
    LOADING[id] = true;
    var s = document.createElement('script');
    s.src = e.src + (e.src.indexOf('?') < 0 ? '?v=' : '&v=') + encodeURIComponent(BUILD);
    s.onerror = function () { console.warn('[frame] could not load ' + e.src); };
    document.head.appendChild(s);
  }
  // Show frame id (unknown ids and 'clean' = no frame).
  function apply(id) {
    id = entry(id) ? id : 'clean';
    var cl = document.documentElement.classList;
    if (CUR && CUR !== id) cl.remove('af-' + cssId(CUR));
    if (id !== 'clean') cl.add('af-' + cssId(id));
    if (CUR !== id) { CUR = id; if (PAINTED && PAINTED !== id) { clearLayers(); PAINTED = ''; } }
    if (id === 'clean') return;
    if (DEFS[id]) paint(id); else load(id);
  }
  function register(id, def) {
    DEFS[id] = def || {};
    if (id === CUR) paint(id);
  }
  function list() { return (window.NP_THEMES || []).filter(function (x) { return x.kind === 'frame'; }); }
  window.NPFrame = { register: register, apply: apply, list: list, has: function (id) { return !!entry(id); } };
})();
