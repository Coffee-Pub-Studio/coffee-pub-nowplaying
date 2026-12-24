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
//
// The same frames go round photos too (the Photo widget and the Photos background). A frame says how with `photo`:
//
//   photo: {
//     css: '.np-photo { ... }',   // one framed photo. Write it against the placeholder classes .np-photo (the print:
//                                 // its padding IS the border, set by the core) and .np-photo-img (the picture inside);
//                                 // .np-photo::before / ::after are free. Lite: '.lite .np-photo { ... }'.
//     pad: 0.02,                  // border width as a share of the screen's short side (default 0.012), the same on
//                                 // every photo whatever its size
//     bottom: 1,                  // bottom border as a multiple of pad (Polaroid-style prints use about 3.4)
//     edge: false                 // true = no frame round a single photo that fills the whole screen (Photos background)
//   }
//
// Inside .np-photo, var(--pb) is the border width and var(--rad) a corner radius that suits the photo's size.
// A frame without `photo` gets the plain Soft Corners look on photos. None, Soft Corners, Thin Dark Border, Polaroid,
// Frosted Glass and Gallery Mat are drawn by the photo wall itself (public/widgets/photos.js).
(function () {
  'use strict';
  var DEFS = {}, LOADING = {}, CSS_DONE = {}, PHOTO_DONE = {}, WAIT = {}, CUR = '', PAINTED = '';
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
    if (WAIT[id]) { var w = WAIT[id]; delete WAIT[id]; photoCss(id); w.forEach(function (f) { try { f(); } catch (e) {} }); }
  }
  // ---- photos ----
  // Rewrites .np-photo-img / .np-photo in every selector (and inside @media) to the photo wall's own elements.
  function photoScope(css, id) {
    var box = '.npph.pfr-' + cssId(id);
    function selectors(sel) {
      return sel.split(',').map(function (s) {
        if (s.indexOf('.np-photo') < 0) return s;
        return s.split('.np-photo-img').join(box + ' .pf .pi').split('.np-photo').join(box + ' .pf');
      }).join(',');
    }
    function block(c) {
      var r = '', j = 0, m = c.length;
      while (j < m) {
        var open = c.indexOf('{', j); if (open < 0) { r += c.slice(j); break; }
        var head = c.slice(j, open), d = 1, k = open + 1;
        while (k < m && d) { if (c[k] === '{') d++; else if (c[k] === '}') d--; k++; }
        var body = c.slice(open + 1, k - 1), h = head.trim();
        if (/^@media|^@supports/.test(h)) r += head + '{' + block(body) + '}';
        else if (h.charAt(0) === '@') r += head + '{' + body + '}';
        else r += selectors(head) + '{' + body + '}';
        j = k;
      }
      return r;
    }
    return block(String(css || ''));
  }
  function photoCss(id) {
    var def = DEFS[id]; if (!def || !def.photo || !def.photo.css || PHOTO_DONE[id]) return;
    var st = document.createElement('style'); st.id = 'npframe-photo-' + cssId(id); st.textContent = photoScope(def.photo.css, id);
    document.head.appendChild(st); PHOTO_DONE[id] = true;
  }
  // The photo look of frame id: { pad, bottom, css: true } once its file is in (its CSS added to the page), { fallback:
  // true } when the frame has no photo look, or null while the file loads (ready() is called once it has).
  function photo(id, ready) {
    var e = entry(id); if (!e) return { fallback: true };
    var def = DEFS[id];
    if (!def && !e.src) return { fallback: true };
    if (!def) { if (ready) { WAIT[id] = WAIT[id] || []; if (WAIT[id].indexOf(ready) < 0) WAIT[id].push(ready); } load(id); return null; }
    if (!def.photo || !def.photo.css) return { fallback: true };
    photoCss(id);
    var pad = Number(def.photo.pad), bottom = Number(def.photo.bottom);
    return { pad: isFinite(pad) && pad >= 0 ? Math.min(pad, 0.06) : 0.012, bottom: isFinite(bottom) && bottom >= 1 ? Math.min(bottom, 6) : 1, css: true, edge: !!def.photo.edge, cls: 'pfr-' + cssId(id) };
  }
  function list() { return (window.NP_THEMES || []).filter(function (x) { return x.kind === 'frame'; }); }
  window.NPFrame = { register: register, apply: apply, list: list, photo: photo, cssId: cssId, has: function (id) { return !!entry(id); } };
})();
