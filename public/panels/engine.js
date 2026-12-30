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
// A picture frame (border-image) thicker than the text's margins: write its size in calc(var(--k) * n) and add NPPanel.rim(v, h).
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
  // rim(v, h): CSS for a panel whose picture frame reaches in over its text's margins; put it after the panel's own rules.
  // The frame is drawn in units of --k: 1vmin round Song Info and Lyrics, and a share of the widget's own unit round the
  // small cards, so the frame gets thinner as a card gets smaller. v and h are how far the frame reaches in from the edge,
  // in --k; the cards' margins grow to clear it.
  function rim(v, h) {
    function pad(u, k, a, b, gv, gh) { return '--k: calc(var(' + u + ') * ' + k + '); padding: max(var(' + u + ') * ' + a + ', var(--k) * ' + v + ' + var(' + u + ') * ' + gv + ') max(var(' + u + ') * ' + b + ', var(--k) * ' + h + ' + var(' + u + ') * ' + gh + ');'; }
    return '.np-panel { --k: 1vmin; } .np-panel:empty::before { display: none; } .np-panel.npfd-card { overflow: visible; }\n' +
      '.np-panel.npfd-card, .np-panel.npev-card, .np-panel.npapps-card { ' + pad('--u', .72, 3, 3.4, 1.3, 1.6) + ' }\n' +
      '.np-panel.npfd-card.tk, .np-panel.npev-card.tk { ' + pad('--u', .4, 1.6, 2.2, .6, 1.2) + ' }\n' +
      '.np-panel#awx:not(:empty) { ' + pad('--fu', 1.4, 6, 8.5, 2.6, 3) + ' }\n' +
      '.np-panel.fcard { ' + pad('--fu', 1.4, 7, 7.6, 2.6, 3) + ' }\n' +
      '.np-panel.npfd-card::before, .np-panel.npev-card::before, .np-panel.npapps-card::before, .np-panel#awx::before, .np-panel.fcard::before { inset: 0; }\n';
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
  window.NPPanel = { register: register, rim: rim, mark: mark, cls: cls, layout: layout, known: known, list: list, cssId: cssId, scope: scope };
})();
