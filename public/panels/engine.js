// Panels: the surface behind a widget (the clock's backing, Song Info, Lyrics, Weather, each Fact Card, each Events
// card). Frosted Glass ('glass') and Christmas Village ('holiday') are drawn by the core; every other panel lives in its
// own file, listed in the theme registry (window.NP_THEMES, kind 'panel'), loaded on first use, and calls
//
//   NPPanel.register(id, {
//     css: '.np-panel { background: ...; border: ...; box-shadow: ...; }'
//   });
//
// Write the CSS against the placeholder class .np-panel: the engine rewrites it to every surface that uses the panel
// (#clockface, #info, #lyrw, #awx, each Fact Card, each Events card, the News / Sports / Stocks cards), so one rule styles them all. Pseudo-elements
// (.np-panel::after) and Lite rules (.lite .np-panel) work too. The surface already has the Frosted Glass layout
// (padding, rounded corners, a round clock): a panel sets how it LOOKS (background, border, shadow, blur, text colour),
// not its size. Shared CSS variables: --glass-bg, --glass-bg-lite, --glass-blur, --glass-sheen, --glass-shadow.
// A theme pack's id is "<pack>/<item>"; in class names the "/" becomes "--" (pnl-spooky--web).
(function () {
  'use strict';
  var DEFS = {}, LOADING = {}, CSS_DONE = {}, BUILD = window.NP_BUILD || '';
  var CORE = ['none', 'glass', 'holiday'];
  // Some surfaces (Weather, Events cards) have no position of their own, so a panel's ::before / ::after would
  // be placed against the whole screen. This keeps them inside the panel, and z-index: -1 above the panel's background.
  var BASE = '.np-panel { position: relative; isolation: isolate; }\n';
  function entry(id) {
    var L = window.NP_THEMES || [];
    for (var i = 0; i < L.length; i++) if (L[i].kind === 'panel' && L[i].id === id) return L[i];
    return null;
  }
  function cssId(id) { return String(id).replace(/\//g, '--'); }
  // The surfaces a panel styles. The class is repeated so a panel's rules beat the core's Frosted Glass rules.
  function targets(id) {
    var c = '.pnl-' + cssId(id), k = c + c + c + c + c;
    return ['#clockface' + k, '#info' + k, '#lyrw' + k, '#awx' + k, '#afacts' + k + ' .fcard', '.npev' + k + ' .npev-card', '.npfd' + k + ' .npfd-card', '.npapps' + k + ' .npapps-card'];
  }
  // Rewrites ".np-panel" in every top-level selector (and inside @media) to the real surfaces.
  function scope(css, id) {
    var T = targets(id), out = '';
    function selectors(sel) {
      if (sel.indexOf('.np-panel') < 0) return sel;
      var list = [];
      sel.split(',').forEach(function (s) {
        if (s.indexOf('.np-panel') < 0) { list.push(s); return; }
        T.forEach(function (t) { list.push(s.split('.np-panel').join(t)); });
      });
      return list.join(',');
    }
    function block(depthCss) {   // returns css with selectors rewritten, recursing into @media
      var r = '', j = 0, m = depthCss.length;
      while (j < m) {
        var open = depthCss.indexOf('{', j); if (open < 0) { r += depthCss.slice(j); break; }
        var head = depthCss.slice(j, open), d = 1, k = open + 1;
        while (k < m && d) { if (depthCss[k] === '{') d++; else if (depthCss[k] === '}') d--; k++; }
        var body = depthCss.slice(open + 1, k - 1), h = head.trim();
        if (/^@media|^@supports/.test(h)) r += head + '{' + block(body) + '}';
        else if (h.charAt(0) === '@') r += head + '{' + body + '}';
        else r += selectors(head) + '{' + body + '}';
        j = k;
      }
      return r;
    }
    out = block(css); return out;
  }
  function inject(id) {
    var def = DEFS[id]; if (!def || CSS_DONE[id]) return;
    var st = document.createElement('style'); st.id = 'nppanel-' + cssId(id); st.textContent = scope(BASE + String(def.css || ''), id);
    document.head.appendChild(st); CSS_DONE[id] = true;
  }
  function load(id) {
    var e = entry(id); if (!e || !e.src || LOADING[id]) return;
    LOADING[id] = true;
    var s = document.createElement('script');
    s.src = e.src + (e.src.indexOf('?') < 0 ? '?v=' : '&v=') + encodeURIComponent(BUILD);
    s.onerror = function () { console.warn('[panel] could not load ' + e.src); };
    document.head.appendChild(s);
  }
  // Is it a panel this page knows (core or registry)?
  function known(id) { return CORE.indexOf(id) >= 0 || !!entry(id); }
  // The core look a surface gets underneath: theme panels sit on the Frosted Glass layout.
  function layout(id) { return id === 'none' || id === 'holiday' ? id : 'glass'; }
  // Marks element el with panel id (removing any other panel class) and makes sure that panel's CSS is in.
  function mark(el, id) {
    if (!el) return;
    var cls = (el.getAttribute('class') || '').split(/\s+/).filter(function (c) { return c && c.indexOf('pnl-') !== 0; });
    if (id && CORE.indexOf(id) < 0 && entry(id)) { cls.push('pnl-' + cssId(id)); if (DEFS[id]) inject(id); else load(id); }
    el.setAttribute('class', cls.join(' '));
  }
  function cls(id) { if (!id || CORE.indexOf(id) >= 0 || !entry(id)) return ''; if (DEFS[id]) inject(id); else load(id); return 'pnl-' + cssId(id); }
  function register(id, def) { DEFS[id] = def || {}; inject(id); }
  function list() { return (window.NP_THEMES || []).filter(function (x) { return x.kind === 'panel'; }); }
  window.NPPanel = { register: register, mark: mark, cls: cls, layout: layout, known: known, list: list, cssId: cssId, scope: scope };
})();
