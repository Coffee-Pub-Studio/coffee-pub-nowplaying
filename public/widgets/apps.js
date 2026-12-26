/* Apps widget: the apps picked for this TV (Settings > My Displays > Apps), opened with the TV remote.
 *
 * Only the Android TV app can open other apps, so index.html mounts this only there (and in Settings' preview, with
 * made-up apps). Like every widget it fills the box it is mounted in and centres itself there; its look is its own:
 *   style: 'tiles' (icon with the name under it) | 'list' (icon with the name beside it) | 'icons' (icons only)
 *   bg: panel id ('' = the panel of the profile's theme)
 *
 *   var w = NPApps.mount(hostEl, { look, apps: [{id, name, icon}] or null while loading, open: fn(app) });
 *   w.update({ look, apps }); w.unmount();
 *   w.focus(fromBelow)   highlight an app (the last one used, or the bottom row coming up from the menu); false = nothing to highlight
 *   w.move(dr, dc)       move the highlight; false when it is already at the edge on that side
 *   w.press(); w.blur(); w.focused()
 */
(function () {
  'use strict';
  var CSS = '' +
    '.npapps{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#f3eee8;font-family:inherit;--u:8px}' +
    '.npapps-card{position:relative;box-sizing:border-box;max-width:100%;max-height:100%;padding:calc(var(--u)*2);border-radius:calc(var(--u)*2.4)}' +
    '.npapps.bg-glass .npapps-card{background-color:var(--glass-bg,rgba(16,12,12,.34));background-image:var(--glass-sheen,none);-webkit-backdrop-filter:var(--glass-blur,blur(14px));backdrop-filter:var(--glass-blur,blur(14px));box-shadow:var(--glass-shadow,none)}' +
    '.npapps.bg-holiday .npapps-card{background-color:var(--holiday-base,#123b2a);background-image:var(--holiday-paper,none);box-shadow:var(--holiday-shadow,none)}' +
    '.npapps.bg-holiday .npapps-card::after{content:"";position:absolute;left:50%;top:0;width:calc(var(--u)*10);height:calc(var(--u)*7);transform:translate(-50%,-58%);background:var(--holiday-bow,none) center/contain no-repeat;pointer-events:none}' +
    '.lite .npapps.bg-glass .npapps-card{-webkit-backdrop-filter:none;backdrop-filter:none;background-color:var(--glass-bg-lite,rgba(16,12,12,.6))}' +
    '.npapps.bg-none .npapps-card{padding:0;text-shadow:0 2px 10px rgba(0,0,0,.6)}' +
    '.npapps-grid{display:grid;gap:calc(var(--u)*1)}' +
    '.npapps-t{font:inherit;color:inherit;text-shadow:inherit;background:none;border:0;margin:0;cursor:pointer;outline:none;box-sizing:border-box;min-width:0;overflow:hidden;border-radius:calc(var(--u)*1.8);display:flex;align-items:center;justify-content:center;transition:background .15s ease,box-shadow .15s ease,transform .15s ease}' +
    '.npapps-t .i{flex:none;width:calc(var(--u)*10);height:calc(var(--u)*10);object-fit:contain;border-radius:calc(var(--u)*2);display:flex;align-items:center;justify-content:center}' +
    '.npapps-t span.i{background:rgba(255,255,255,.14);font-size:calc(var(--u)*5);font-weight:700}' +
    '.npapps-t .n{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}' +
    '.npapps.tiles .npapps-t{flex-direction:column;gap:calc(var(--u)*1);width:calc(var(--u)*17);height:calc(var(--u)*17);padding:calc(var(--u)*1)}' +
    '.npapps.tiles .n{font-size:calc(var(--u)*2.3);line-height:1.3}' +
    '.npapps.icons .npapps-t{width:calc(var(--u)*13);height:calc(var(--u)*13)}' +
    '.npapps.list .npapps-t{justify-content:flex-start;gap:calc(var(--u)*2);width:calc(var(--u)*38);height:calc(var(--u)*11);padding:0 calc(var(--u)*1.6)}' +
    '.npapps.list .i{width:calc(var(--u)*8);height:calc(var(--u)*8)}.npapps.list span.i{font-size:calc(var(--u)*4)}' +
    '.npapps.list .n{font-size:calc(var(--u)*3.4);line-height:1.3}' +
    '.npapps-t.f{background:rgba(255,255,255,.18);box-shadow:inset 0 0 0 max(3px,calc(var(--u)*.4)) var(--accent,#e5a00d)}' +
    '.npapps-note{font-size:calc(var(--u)*2.6);line-height:1.4;opacity:.75;text-align:center;max-width:calc(var(--u)*44);padding:calc(var(--u)*1)}';
  // Each style's tile, in units of --u (as in the CSS above).
  var TILE = { tiles: [17, 17], icons: [13, 13], list: [38, 11] }, GAP = 1, PAD = 2;
  var cssIn = false;
  function injectCss() { if (cssIn) return; cssIn = true; var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

  function mount(host, opts) {
    injectCss();
    var root = document.createElement('div'), card = document.createElement('div');
    card.className = 'npapps-card'; root.appendChild(card); host.appendChild(root);
    var look = {}, apps = null, tiles = [], cols = 1, foc = -1, last = '';
    function set(o) {
      if (o.look) look = { style: TILE[o.look.style] ? o.look.style : 'tiles', bg: o.look.bg || '' };
      if (o.apps !== undefined) apps = o.apps;
    }
    function draw() {
      var keep = foc >= 0 && tiles[foc] ? tiles[foc].app.id : '';
      card.textContent = ''; tiles = []; foc = -1;
      var pnl = window.NPPanelOf ? window.NPPanelOf(look.bg) : (look.bg === 'none' ? 'none' : 'glass');
      root.className = 'npapps ' + look.style + ' bg-' + (window.NPPanel ? window.NPPanel.layout(pnl) + ' ' + window.NPPanel.cls(pnl) : pnl);
      card.style.display = apps ? '' : 'none';   // still asking the TV: show nothing rather than a flash of the note
      if (!apps) return;
      if (!apps.length) {
        var nt = document.createElement('div'); nt.className = 'npapps-note';
        nt.textContent = 'Pick this TV\u2019s apps in Settings \u203a My Displays'; card.appendChild(nt); return;
      }
      var grid = document.createElement('div'); grid.className = 'npapps-grid';
      apps.forEach(function (a) {
        var b = document.createElement('button'), i; b.type = 'button'; b.tabIndex = -1; b.className = 'npapps-t'; b.setAttribute('aria-label', 'Open ' + a.name);
        if (a.icon) { i = document.createElement('img'); i.alt = ''; i.src = a.icon; } else { i = document.createElement('span'); i.textContent = a.name.charAt(0).toUpperCase(); }
        i.className = 'i'; b.appendChild(i);
        if (look.style !== 'icons') { var n = document.createElement('span'); n.className = 'n'; n.textContent = a.name; b.appendChild(n); }
        b.addEventListener('click', function (e) { e.stopPropagation(); last = a.id; opts.open(a); });
        grid.appendChild(b); tiles.push({ app: a, el: b });
        if (a.id === keep) foc = tiles.length - 1;
      });
      card.appendChild(grid); mark();
    }
    // Tiles and icons fill the slot in rows, left to right then down: as many columns as fit while an icon stays close
    // to the biggest it could be here (up to a size that suits the couch). A list is a column, and gets a second one
    // only when the slot is too short.
    function size() {
      var r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
      var most = Math.min(window.innerWidth, window.innerHeight) / 100 * (look.style === 'icons' ? 1.6 : 1.25), u = 0, n = tiles.length;
      if (!n) u = Math.min(r.width / 50, r.height / 14, most);
      else {
        var t = TILE[look.style], pad = root.classList.contains('bg-none') ? 0 : 2 * PAD;
        var sizes = tiles.map(function (x, i) {
          var c = i + 1, rows = Math.ceil(n / c);
          return Math.min(most, r.width / (c * (t[0] + GAP) - GAP + pad), r.height / (rows * (t[1] + GAP) - GAP + pad));
        }), top = Math.max.apply(null, sizes), i;
        if (look.style === 'list') { for (i = 0; sizes[i] < top - 0.01; i++); }
        else { for (i = n - 1; sizes[i] < top * 0.8; i--); }
        u = sizes[i]; cols = i + 1;
        card.querySelector('.npapps-grid').style.gridTemplateColumns = 'repeat(' + cols + ',auto)';
      }
      root.style.setProperty('--u', u.toFixed(2) + 'px');
    }
    function mark() { tiles.forEach(function (t, i) { t.el.classList.toggle('f', i === foc); }); }
    function redraw() { draw(); size(); }
    set(opts); redraw();
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(host); else window.addEventListener('resize', size);
    return {
      update: function (o) { set(o); redraw(); },
      focus: function (fromBelow) {
        if (!tiles.length) return false;
        foc = 0; tiles.forEach(function (t, i) { if (t.app.id === last) foc = i; });
        if (fromBelow) { var row = Math.floor((tiles.length - 1) / cols) * cols; if (foc < row) foc = Math.min(tiles.length - 1, row + foc % cols); }
        mark(); return true;
      },
      move: function (dr, dc) {
        if (foc < 0) return false;
        var r = Math.floor(foc / cols), c = foc % cols, n = tiles.length, lastRow = Math.floor((n - 1) / cols);
        if (dc) { if (c + dc < 0 || c + dc >= cols || foc + dc >= n) return false; foc += dc; }
        if (dr) { if (r + dr < 0 || r + dr > lastRow) return false; foc = Math.min(n - 1, (r + dr) * cols + c); }
        last = tiles[foc].app.id; mark(); return true;
      },
      press: function () { if (foc >= 0) { last = tiles[foc].app.id; opts.open(tiles[foc].app); } },
      blur: function () { if (foc >= 0) { foc = -1; mark(); } },
      focused: function () { return foc >= 0; },
      unmount: function () { if (ro) ro.disconnect(); else window.removeEventListener('resize', size); root.remove(); },
    };
  }
  window.NPApps = { mount: mount };
})();
