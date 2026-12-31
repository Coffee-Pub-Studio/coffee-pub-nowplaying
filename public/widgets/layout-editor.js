// The custom layout editor (Settings, a screen's Layout > Custom): drag slots around a 12 x 12 grid, over a live picture
// of the real screen. The rules (sizes, places, the upright version) are in layout-grid.js.
//
// NPLayoutEditor.open({
//   custom, tall        the layout to start with, and whether to open on the upright version
//   widgets:[[id,name]] what this screen can show; noRotate:[id]
//   presets:[[name,custom]], mine:[{name,...custom}]   what Start From offers
//   src                 the preview page; draft(custom) -> the display settings to show in it; screen 'np' | 'idle'
//   onMine(list), done(custom), closed()
// })
(function () {
  var G = window.NPLayoutGrid, N = G.N, MAX = G.MAX;
  var ICON = {
    art: 'M4 4h16v16H4zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', info: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-2.5-2.5M19 16a2.5 2.5 0 1 1-2.5-2.5', lyrics: 'M4 6h16M7 10h10M4 14h16M8 18h8',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2', facts: 'M5 4h14v16H5zM9 9h6M9 13h6', weather: 'M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11a3.5 3.5 0 0 0 1 7z',
    events: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', week: 'M3 5h18v14H3zM8 5v14M13 5v14M18 5v14', month: 'M4 5h16v15H4zM4 10h16M4 15h16M9 10v10M15 10v10',
    photo: 'M3 6h18v13H3zM3 16l5-5 4 4 3-3 6 6', artpic: 'M4 4h16v16H4zM7 7h10v10H7z', news: 'M4 5h16v14H4zM7 9h5v4H7zM15 9h2M15 13h2M7 16h10',
    sports: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3v18', stocks: 'M4 18l5-6 4 3 7-9M15 6h5v5', apps: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z' };
  ICON.photo2 = ICON.photo3 = ICON.photo;
  var CSS = `
.le{position:fixed;inset:0;z-index:70;background:var(--bg);overflow:auto;overscroll-behavior:contain;user-select:none;-webkit-user-select:none;--bad:#ff6b6f}
.le input{user-select:text;-webkit-user-select:text}
.le *{min-width:0}
.le-in{max-width:1500px;margin:auto;padding:16px 20px 40px}
.le-top{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;margin-bottom:14px}
.le-top h2{font-size:20px;color:var(--fg);letter-spacing:0;text-transform:none;margin:0}
.le h3{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:0 0 8px}
.le-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.le button{min-height:40px;font-size:14px}.le button:disabled{opacity:.4;cursor:default}
.le :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.le-picks{display:flex;gap:8px;margin-bottom:8px;overflow-x:auto;padding:8px 8px 6px 0}
.le-pick{position:relative;flex:none}
.le-pick>button:first-child{display:flex;flex-direction:column;align-items:center;gap:5px;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:7px 7px 5px;color:var(--muted);font-size:12px;width:106px}
.le-pick>button:first-child:hover{border-color:var(--accent)}
.le-pick .nm{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.le-th{position:relative;display:block;width:88px;height:50px;background:rgba(0,0,0,.4);border-radius:5px;overflow:hidden}
.le-th i,.lpick .th.custom i{position:absolute;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.07);border-radius:2px}
.le-x{position:absolute;top:-7px;right:-7px;width:26px;min-height:26px!important;height:26px;border-radius:50%;padding:0;background:#33333d;color:#fff;border:1px solid var(--line);line-height:1}
.le-ed{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;align-items:start}
.le-tools{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-bottom:10px}.le-tools .sp{flex:1 1 0}
.le-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.le-seg button{border-radius:0;background:var(--panel2);color:var(--fg)}.le-seg button[aria-pressed=true]{background:var(--accent);color:#1a1300}
.le-well{display:flex;justify-content:center;background:#050506;border:1px solid var(--line);border-radius:12px;padding:10px}
.le-stage{position:relative;width:min(100%,calc((100vh - 480px)*16/9));min-width:min(100%,560px);aspect-ratio:16/9;background:#000;overflow:hidden;border-radius:3px;user-select:none;-webkit-user-select:none}
.le-stage.tall{width:min(100%,400px,max(290px,calc((100vh - 480px)*9/16)));min-width:0;aspect-ratio:9/16}
.le-stage iframe{position:absolute;left:0;top:0;width:1920px;height:1080px;border:0;transform-origin:0 0;pointer-events:none}
.le-stage.tall iframe{width:1080px;height:1920px}
.le-area{position:absolute;inset:2% 1.125%}.tall>.le-area{inset:1.125% 2%}
.le-grid{position:absolute;inset:0;opacity:0;transition:opacity .15s;pointer-events:none;background-image:linear-gradient(to right,rgba(255,255,255,.22) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.22) 1px,transparent 1px);background-size:calc(100%/12) calc(100%/12);border:solid rgba(255,255,255,.22);border-width:0 1px 1px 0}
.busy .le-grid{opacity:1}
.le-slot{position:absolute;z-index:2;cursor:grab;touch-action:none}
.le-slot::after{content:"";position:absolute;inset:2px;border:1.5px dashed rgba(255,255,255,.7);border-radius:5px;pointer-events:none;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.le-slot.back{z-index:0;cursor:default;touch-action:auto}.le-slot.back::after{display:none}
.le-slot.sel{z-index:3}.le-slot.back.sel{z-index:0}
.le-slot.sel::after{display:block;border:2px solid var(--accent)}.le-slot.small::after{border-color:var(--bad)}
.le-slot:focus-visible{outline:3px solid #fff;outline-offset:-3px}
.le-slot.lift{opacity:.4}
.le-slot.none{background:rgba(0,0,0,.35)}
.le-tag{position:absolute;left:6px;top:6px;z-index:2;background:rgba(8,8,10,.88);color:#fff;border-radius:5px;padding:1px 7px;font-size:12px;font-weight:600;line-height:1.5;pointer-events:none;white-space:nowrap;max-width:calc(100% - 12px);overflow:hidden;text-overflow:ellipsis}
.sel>.le-tag{background:var(--accent);color:#1a1300;left:14px;top:14px;max-width:calc(100% - 28px)}.thin>.le-tag{top:50%;transform:translateY(-50%)}
.view .le-area{display:none}
.le-h{position:absolute;z-index:4;touch-action:none}
.le-h::before{content:"";position:absolute;inset:0;margin:auto;background:var(--accent);border:1.5px solid #1a1300;border-radius:4px}
.le-h.n,.le-h.s{left:20px;right:20px;height:18px;cursor:ns-resize}.le-h.n{top:-4px}.le-h.s{bottom:-4px}
.le-h.e,.le-h.w{top:20px;bottom:20px;width:18px;cursor:ew-resize}.le-h.w{left:-4px}.le-h.e{right:-4px}
.le-h.n::before,.le-h.s::before{width:34px;max-width:100%;height:8px}.le-h.e::before,.le-h.w::before{height:34px;max-height:100%;width:8px}
.le-h.ne,.le-h.nw,.le-h.se,.le-h.sw{width:22px;height:22px;z-index:5}.le-h.ne::before,.le-h.nw::before,.le-h.se::before,.le-h.sw::before{width:12px;height:12px}
.le-h.nw{left:-4px;top:-4px;cursor:nwse-resize}.le-h.se{right:-4px;bottom:-4px;cursor:nwse-resize}.le-h.ne{right:-4px;top:-4px;cursor:nesw-resize}.le-h.sw{left:-4px;bottom:-4px;cursor:nesw-resize}
@media(pointer:coarse){.le-h.n,.le-h.s{height:28px}.le-h.e,.le-h.w{width:28px}.le-h.ne,.le-h.nw,.le-h.se,.le-h.sw{width:32px;height:32px}}
.le-ghost{position:absolute;z-index:6;border:2px solid var(--accent);background:rgba(240,180,41,.32);border-radius:5px;pointer-events:none;display:none;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:14px;line-height:1.2;color:#fff;text-shadow:0 1px 3px #000}
.le-ghost.no{border-color:var(--bad);background:rgba(229,72,77,.36)}
.le-say{min-height:22px;margin:8px 0 10px;font-size:14px;color:var(--muted)}.le-say.no{color:var(--bad)}
.le-tray{display:flex;flex-wrap:wrap;gap:8px}
.le-chip{display:flex;align-items:center;gap:8px;touch-action:none;cursor:grab;padding:6px 12px 6px 9px!important;background:var(--panel2);color:var(--fg);border:1px solid var(--line)!important;user-select:none;-webkit-user-select:none}
.le-chip:hover{border-color:var(--accent)!important}
.le-chip svg{width:20px;height:20px;fill:none;stroke:var(--accent);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.le-chip.used{opacity:.45;cursor:pointer}
.le-fly{position:fixed;z-index:90;pointer-events:none;display:none;background:var(--accent);color:#1a1300;border-radius:8px;padding:6px 12px;font-weight:700;font-size:14px}
.le-side .f{margin-top:14px}.le-side .le-bar button{flex:1 1 120px}
.le-rot{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin-top:8px;max-height:250px;overflow:auto}.le-rot .chk{display:flex;min-height:32px}
.le-side .chk input:disabled{opacity:.5}
.le-keep{display:flex;gap:8px;flex-wrap:wrap}.le-keep input{flex:1 1 140px;width:auto!important}
@media(max-width:920px){.le-ed{grid-template-columns:minmax(0,1fr)}.le-in{padding:12px 12px 40px}.le-well{padding:6px}
.le-tray,.le-picks{flex-wrap:nowrap;overflow-x:auto;padding:8px 0 6px}.le-chip,.le-pick{flex:none}.le-chip{touch-action:pan-x}.le-stage{min-width:0;width:100%}.le-stage.tall{width:min(100%,320px)}
.le-top{position:sticky;top:0;z-index:20;background:var(--bg);margin:0 -12px 10px;padding:10px 12px}}
@media(prefers-reduced-motion:reduce){.le *{transition:none!important}}`;
  var css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  // The editor works on a list of slots; layout-grid.js on three arrays.
  function toList(p) { return p.slots.map(function (w, i) { var r = p.at && p.at[i]; return r && { w: w, list: (p.rotate && p.rotate[i] || []).slice(), x: r[0], y: r[1], ww: r[2], h: r[3], back: !!r[4] }; }).filter(Boolean); }
  function toPart(L) { return { slots: L.map(function (s) { return s.w; }), rotate: L.map(function (s) { return s.w === 'rotate' ? s.list.slice() : []; }), at: L.map(function (s) { return s.back ? [0, 0, N, N, 1] : [s.x, s.y, s.ww, s.h]; }) }; }
  function pct(r) { return 'left:' + r.x / N * 100 + '%;top:' + r.y / N * 100 + '%;width:' + r.ww / N * 100 + '%;height:' + r.h / N * 100 + '%'; }
  function thumb(c, tall) { return toList(G.pick(c, tall)).map(function (s) { return '<i style="' + pct(s) + '"></i>'; }).join(''); }

  function open(o) {
    var NAME = {}; o.widgets.forEach(function (w) { NAME[w[0]] = w[1]; });
    var KEYS = o.widgets.map(function (w) { return w[0]; }), noRot = o.noRotate || [];
    function name1(k) { return NAME[k] || k; }
    function nm(s) { return s.w === 'rotate' ? 'Rotate: ' + (s.list.map(name1).join(', ') || 'nothing yet') : s.w === 'none' ? 'Empty' : name1(s.w); }
    // Leaves out what this screen can't show (Album Art on an Idle screen, say).
    function only(L) { return L.map(function (s) { var t = copy(s); t.list = t.list.filter(function (k) { return NAME[k]; }); return t; }).filter(function (s) { return s.w === 'none' || (s.w === 'rotate' ? s.list.length : NAME[s.w]); }); }
    function load(c) { return { wide: only(toList(c)), tall: c.tall ? only(toList(c.tall)) : null }; }
    function out(s) { s = s || st; var c = toPart(s.wide); c.tall = s.tall ? toPart(s.tall) : null; return c; }
    var st = load(o.custom), mine = copy(o.mine || []), tall = !!o.tall, sel = -1, view = false, link = true, past = [], next = [], drag = null, swallow = false, ready = false;
    var cur = function () { return !tall ? st.wide : st.tall || toList(G.makeTall(toPart(st.wide))); };

    /* ---- the page ---- */
    var box = document.createElement('div'); box.className = 'le'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Custom layout');
    box.innerHTML = '<div class="le-in"><div class="le-top"><h2>' + esc(o.title || 'Custom layout') + '</h2><div class="le-bar"><button type="button" class="btn" data-b="cancel">Cancel</button><button type="button" class="btn primary" data-b="done">Done</button></div></div>'
      + '<h3>Start From</h3><div class="le-picks"></div>'
      + '<div class="le-tools"><div class="le-seg" role="group" aria-label="Screen shape"><button type="button" data-b="wide">Wide</button><button type="button" data-b="tall">Tall</button></div>'
      + '<button type="button" class="btn" data-b="undo">Undo</button><button type="button" class="btn" data-b="redo">Redo</button><button type="button" class="btn" data-b="clear">Clear</button><span class="sp"></span>'
      + '<label class="chk"><input type="checkbox" class="le-link" checked>Neighbors resize together</label><button type="button" class="btn" data-b="view"></button></div>'
      + '<div class="le-ed"><div><div class="le-well"><div class="le-stage"><iframe title="Preview" tabindex="-1"></iframe><div class="le-area"><div class="le-grid"></div><div class="le-slots"></div><div class="le-ghost"></div></div></div></div>'
      + '<p class="le-say" role="status"></p><h3>Widgets</h3><p class="muted" style="margin-bottom:8px">Drag one onto the screen, or tap it to add it. Drop it near a slot\'s edge to split that slot, or in the middle to replace what\'s there.</p><div class="le-tray"></div></div>'
      + '<div><div class="le-side"></div><div style="margin-top:22px;border-top:1px solid var(--line);padding-top:16px"><h3>My Layouts</h3><form class="le-keep"><input type="text" maxlength="40" aria-label="Layout name" placeholder="Name"><button class="btn">Add</button></form><p class="dim" style="margin-top:6px">Keeps this arrangement under Start From, for any of your screens.</p></div></div></div></div><div class="le-fly"></div>';
    var q = function (s) { return box.querySelector(s); };
    var stage = q('.le-stage'), area = q('.le-area'), slots = q('.le-slots'), tray = q('.le-tray'), side = q('.le-side'), ghostEl = q('.le-ghost'), fly = q('.le-fly'), frame = q('iframe');
    var before = document.activeElement, scroll = document.body.style.overflow, off = [];
    function on(t, ev, fn) { t.addEventListener(ev, fn); off.push(function () { t.removeEventListener(ev, fn); }); }
    document.body.appendChild(box); document.body.style.overflow = 'hidden';
    function close() { off.forEach(function (f) { f(); }); if (ro) ro.disconnect(); box.remove(); document.body.style.overflow = scroll; if (before && before.focus) before.focus(); if (o.closed) o.closed(); }

    /* ---- the live picture behind the slots: the display page itself, with this layout in it ---- */
    function fitFrame() { if (stage.clientWidth) frame.style.transform = 'scale(' + stage.clientWidth / (tall ? 1080 : 1920) + ')'; }
    function post() { if (ready) try { frame.contentWindow.postMessage({ np: 'preview', display: o.draft(out()), screen: o.screen }, location.origin); } catch (e) { /* not there yet */ } }
    on(window, 'message', function (e) { if (e.origin === location.origin && e.source === frame.contentWindow && e.data && e.data.np === 'preview-ready') { ready = true; post(); } });
    var ro = window.ResizeObserver ? new ResizeObserver(fitFrame) : null; if (ro) ro.observe(stage); else on(window, 'resize', fitFrame);

    /* ---- rules ---- */
    function arr(r) { return [r.x, r.y, r.ww, r.h]; }
    function okW(k, r) { return G.fitsOne(k, arr(r), tall); }
    function fits(s, r) { return !!s.back || G.fits(s.w, s.list, arr(r), tall); }
    function isShort(s) { return !s.back && G.short(arr(s), tall); }
    function hit(a, b) { return G.hit(arr(a), arr(b)); }
    function inside(r) { return r.x >= 0 && r.y >= 0 && r.ww > 0 && r.h > 0 && r.x + r.ww <= N && r.y + r.h <= N; }
    function free(r, L, skip) { return inside(r) && !L.some(function (s) { return s !== skip && !s.back && hit(s, r); }); }
    function usedIn(L) { var u = []; L.forEach(function (s) { if (s.w === 'rotate') u = u.concat(s.list); else if (s.w !== 'none') u.push(s.w); }); return u; }
    function pockets(L, skip, ok) {
      var res = [];
      for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) for (var ww = 1; x + ww <= N; ww++) for (var h = 1; y + h <= N; h++) { var r = { x: x, y: y, ww: ww, h: h }; if (ok(r) && free(r, L, skip)) res.push(r); }
      return res.sort(function (a, b) { return b.ww * b.h - a.ww * a.h; });
    }
    function mk(w, r) { return { w: w, list: [], x: r.x, y: r.y, ww: r.ww, h: r.h, back: false }; }
    function put(L, s, r) { return L.map(function (t) { return t === s ? Object.assign({}, t, { x: r.x, y: r.y, ww: r.ww, h: r.h }) : t; }); }
    // Dragging an edge moves everything that shares it, directly or through a neighbor, like a divider between windows.
    function edgeMove(L, i, edge, d) {
      var hor = edge === 'e' || edge === 'w', p = hor ? 'x' : 'y', z = hor ? 'ww' : 'h', a = hor ? 'y' : 'x', c = hor ? 'h' : 'ww', far = edge === 'e' || edge === 's';
      var now = L, n = Math.abs(d), dir = d < 0 ? -1 : 1, stop = '';
      function over(s, t) { return s[a] < t[a] + t[c] && t[a] < s[a] + s[c]; }
      while (n--) {
        var T = copy(now), me = T[i], line = far ? me[p] + me[z] : me[p], A = [], B = [], more = link; (far ? A : B).push(me);
        while (more) {
          more = false;
          T.forEach(function (s) {
            if (s.back || A.indexOf(s) >= 0 || B.indexOf(s) >= 0) return;
            if (s[p] + s[z] === line && B.some(function (b) { return over(b, s); })) { A.push(s); more = true; }
            else if (s[p] === line && A.some(function (b) { return over(b, s); })) { B.push(s); more = true; }
          });
        }
        A.forEach(function (s) { s[z] += dir; }); B.forEach(function (s) { s[p] += dir; s[z] -= dir; });
        var all = A.concat(B), bad = null;
        all.forEach(function (s) { var was = now[T.indexOf(s)]; if (!bad && (!inside(s) || (!fits(s, s) && (fits(was, was) || s[z] < was[z])))) bad = s; });   // one that is too small already may only grow
        if (bad) { if (inside(bad)) stop = nm(bad) + ' is as small as it can go.'; break; }
        if (all.some(function (s) { return !free(s, T, s); })) { stop = 'Something is in the way.'; break; }
        now = T;
      }
      return { L: now, stop: stop };
    }

    /* ---- where would this land? ---- */
    function pocketAt(it, cx, cy, L, skip) {
      var P = pockets(L, skip, function (r) { return cx >= r.x && cx < r.x + r.ww && cy >= r.y && cy < r.y + r.h && fits(it, r); })[0]; if (!P) return null;
      var ww = Math.min(it.ww, P.ww), h = Math.min(it.h, P.h); if (!fits(it, { x: 0, y: 0, ww: ww, h: h })) { ww = P.ww; h = P.h; }
      function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
      return { x: cl(Math.round(cx + .5 - ww / 2), P.x, P.x + P.ww - ww), y: cl(Math.round(cy + .5 - h / 2), P.y, P.y + P.h - h), ww: ww, h: h };
    }
    function fresh(k) { var m = G.MIN[k] || [360, 260]; return { w: k, list: [], ww: Math.min(N, Math.ceil(m[0] * 1.2 * N / (tall ? 1080 : 1920))), h: Math.min(N, Math.ceil(m[1] * 1.2 * N / (tall ? 1920 : 1080))) }; }
    function slotAt(L, fx, fy, skip) { return L.filter(function (s) { return s !== skip && !s.back && fx * N >= s.x && fx * N < s.x + s.ww && fy * N >= s.y && fy * N < s.y + s.h; })[0]; }
    function split(s, edge) {
      var hor = edge === 'w' || edge === 'e', z = hor ? 'ww' : 'h', p = hor ? 'x' : 'y'; if (s[z] < 2) return null;
      var n = Math.floor(s[z] / 2), a = mk('', s), b = mk('', s); a[z] = n; b[z] = s[z] - n; if (edge === 'w' || edge === 'n') b[p] += n; else a[p] += s[z] - n;
      return { a: a, b: b };
    }
    function dropNew(k, fx, fy) {
      var L = cur(), cx = Math.min(N - 1, Math.floor(fx * N)), cy = Math.min(N - 1, Math.floor(fy * N)), it = fresh(k), t = slotAt(L, fx, fy);
      if (!t) {
        if (L.length >= MAX) return { r: { x: cx, y: cy, ww: 1, h: 1 }, bad: 'A layout can hold ' + MAX + ' slots' };
        var r = pocketAt(it, cx, cy, L); return r ? { r: r, t: name1(k), go: function () { return L.concat(mk(k, r)); } } : { r: { x: cx, y: cy, ww: 1, h: 1 }, bad: 'The space is too small for ' + name1(k) };
      }
      var u = (fx * N - t.x) / t.ww, v = (fy * N - t.y) / t.h, e = [['w', u], ['e', 1 - u], ['n', v], ['s', 1 - v]].sort(function (a, b) { return a[1] - b[1]; })[0];
      if (t.w !== 'none' && e[1] < .3 && L.length < MAX) { var sp = split(t, e[0]); if (sp && fits(it, sp.a) && fits(t, sp.b)) return { r: sp.a, t: 'Split: ' + name1(k) + ' here', go: function () { return put(L, t, sp.b).concat(mk(k, sp.a)); } }; }
      if (fits(it, t)) return { r: t, t: t.w === 'none' ? name1(k) + ' here' : 'Replace ' + nm(t), go: function () { return L.map(function (s) { return s === t ? mk(k, s) : s; }); } };
      return { r: t, bad: 'Too small for ' + name1(k) };
    }
    function dropMove(i, dx, dy, fx, fy) {
      var L = cur(), s = L[i]; function cl(v, m) { return Math.max(0, Math.min(m, v)); }
      var r = { x: cl(Math.round(s.x + dx), N - s.ww), y: cl(Math.round(s.y + dy), N - s.h), ww: s.ww, h: s.h };
      if (free(r, L, s)) return { r: r, go: function () { return put(L, s, r); } };
      var t = slotAt(L, fx, fy, s);
      if (t) return fits(s, t) && fits(t, s) ? { r: t, t: 'Swap with ' + nm(t), go: function () { return L.map(function (x) { return x === s ? put([s], s, t)[0] : x === t ? put([t], t, s)[0] : x; }); } } : { r: t, bad: fits(s, t) ? nm(t) + ' needs more room than this slot has' : 'Too small for ' + nm(s) };
      var p = fx >= 0 && fy >= 0 && fx < 1 && fy < 1 && pocketAt(s, Math.floor(fx * N), Math.floor(fy * N), L, s);
      return p ? { r: p, go: function () { return put(L, s, p); } } : { r: r, bad: 'No room here' };
    }
    function add(k) {
      var L = cur(), it = fresh(k), e = L.filter(function (s, i) { return i === sel && s.w === 'none' && fits(it, s); })[0] || L.filter(function (s) { return s.w === 'none' && fits(it, s); })[0];
      if (e) { sel = L.indexOf(e); return commit(L.map(function (s) { return s === e ? Object.assign({}, s, { w: k }) : s; }), name1(k) + ' added.'); }
      if (L.length >= MAX) return say('A layout can hold ' + MAX + ' slots. Remove one first.', 1);
      var p = pockets(L, null, function (r) { return fits(it, r); })[0];
      if (p) { var r = { x: p.x, y: p.y, ww: Math.min(p.ww, it.ww), h: Math.min(p.h, it.h) }; if (!fits(it, r)) r = p; sel = L.length; return commit(L.concat(mk(k, r)), name1(k) + ' added.'); }
      var big = L.filter(function (s) { return !s.back; }).sort(function (a, b) { return b.ww * b.h - a.ww * a.h; });
      for (var i = 0; i < big.length; i++) {
        var z = G.size(arr(big[i]), tall), edges = z[0] > z[1] ? ['e', 's'] : ['s', 'e'];
        for (var j = 0; j < 2; j++) { var sp = split(big[i], edges[j]); if (sp && fits(it, sp.a) && fits(big[i], sp.b)) { sel = L.length; return commit(put(L, big[i], sp.b).concat(mk(k, sp.a)), name1(k) + ' added by splitting ' + nm(big[i]) + '.'); } }
      }
      say('No room for ' + name1(k) + '. Remove or shrink something first.', 1);
    }

    /* ---- changes and undo ---- */
    function keep() { past.push(copy(st)); if (past.length > 80) past.shift(); next = []; st = copy(st); }
    function commit(L, msg) { keep(); st[tall ? 'tall' : 'wide'] = copy(L); if (sel >= L.length) sel = -1; say(msg || ''); draw(); post(); }
    function step(a, b) { if (!a.length) return; b.push(copy(st)); st = a.pop(); if (sel >= cur().length) sel = -1; say(''); draw(); post(); }
    function say(t, no) { var e = q('.le-say'); e.textContent = t; e.classList.toggle('no', !!no && !!t); }

    /* ---- drawing ---- */
    function draw() {
      var L = cur(), used = usedIn(L), foc = document.activeElement && document.activeElement.classList.contains('le-slot');
      stage.className = 'le-stage' + (tall ? ' tall' : '') + (view ? ' view' : ''); fitFrame();
      slots.innerHTML = L.map(function (s, i) {
        var isSel = i === sel;
        return '<div class="le-slot' + (isSel ? ' sel' : '') + (s.back ? ' back' : '') + (fits(s, s) ? '' : ' small') + (s.h < 2 ? ' thin' : '') + (s.w === 'none' ? ' none' : '') + '" data-i="' + i + '" style="' + pct(s) + '" tabindex="0" role="group" aria-label="' + esc(nm(s) + ', ' + s.ww + ' by ' + s.h + (s.back ? ', behind the other slots' : '')) + '">'
          + (s.back && !isSel ? '' : '<span class="le-tag">' + esc(nm(s)) + (isSel && !s.back ? ', ' + s.ww + ' \u00d7 ' + s.h : '') + '</span>')
          + (isSel && !s.back ? ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(function (h) { return '<span class="le-h ' + h + '" data-h="' + h + '"></span>'; }).join('') : '') + '</div>';
      }).join('');
      if (foc && sel >= 0) slots.querySelector('[data-i="' + sel + '"]').focus({ preventScroll: true });
      q('[data-b=wide]').setAttribute('aria-pressed', !tall); q('[data-b=tall]').setAttribute('aria-pressed', tall);
      q('[data-b=view]').textContent = view ? 'Back to editing' : 'Show as on screen'; q('[data-b=undo]').disabled = !past.length; q('[data-b=redo]').disabled = !next.length;
      tray.innerHTML = KEYS.map(function (k) { var u = used.indexOf(k) >= 0; return '<button type="button" class="le-chip' + (u ? ' used' : '') + '" data-k="' + k + '"' + (u ? ' aria-label="' + esc(name1(k)) + ', already on this screen"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICON[k] || '') + '"/></svg>' + esc(name1(k)) + '</button>'; }).join('');
      panel(L, used);
    }
    function picks() {
      q('.le-picks').innerHTML = o.presets.map(function (p, i) { return '<div class="le-pick"><button type="button" data-p="' + i + '"><span class="le-th">' + thumb(p[1]) + '</span><span class="nm">' + esc(p[0]) + '</span></button></div>'; }).join('')
        + mine.map(function (m, i) { return '<div class="le-pick"><button type="button" data-m="' + i + '"><span class="le-th">' + thumb(m) + '</span><span class="nm">' + esc(m.name) + '</span></button><button type="button" class="le-x" data-x="' + i + '" aria-label="Delete ' + esc(m.name) + ' from My Layouts">\u00d7</button></div>'; }).join('');
    }
    function panel(L, used) {
      if (view) { side.innerHTML = '<p class="muted">This is how the screen looks, with your saved widgets, theme and settings.</p>'; return; }
      var s = L[sel], h = '';
      if (tall) {
        var wide = usedIn(st.wide), miss = st.tall ? wide.filter(function (k) { return used.indexOf(k) < 0; }) : [];
        h += '<p class="muted" style="margin-bottom:14px">' + (st.tall ? 'Tall has its own arrangement.' + (miss.length ? ' On Wide but not here: ' + esc(miss.map(name1).join(', ')) + '.' : '') : 'Tall follows Wide for now. Move anything and it keeps its own arrangement.')
          + (st.tall ? '<br><button type="button" class="btn" data-a="follow" style="margin-top:8px">Follow Wide again</button>' : '') + '</p>';
      }
      if (L.some(function (t) { return !fits(t, t); })) h += '<p class="muted" style="margin-bottom:14px">A slot outlined in red is smaller than its widget needs to read well.</p>';
      if (!s) h += '<h3>Slot</h3><p class="muted">' + (L.length ? 'Pick a slot on the screen to change it.' : 'The screen is empty. Add a widget, or start from a layout above.') + '</p>';
      else {
        var mineToo = function (k) { return used.indexOf(k) < 0 || s.w === k || s.list.indexOf(k) >= 0; };
        h += '<h3>Slot</h3><label class="lbl" for="leW">Widget</label><select id="leW">' + KEYS.map(function (k) { var f = s.back || okW(k, s); return '<option value="' + k + '"' + (s.w === k ? ' selected' : '') + (f || s.w === k ? '' : ' disabled') + '>' + esc(name1(k)) + (!f ? ' (needs a bigger slot)' : mineToo(k) ? '' : ' (swap)') + '</option>'; }).join('')
          + '<option value="rotate"' + (s.w === 'rotate' ? ' selected' : '') + '>Rotate\u2026</option><option value="none"' + (s.w === 'none' ? ' selected' : '') + '>Empty</option></select>';
        if (s.w === 'rotate') h += '<div class="le-rot">' + KEYS.filter(function (k) { return noRot.indexOf(k) < 0; }).map(function (k) { var m = mineToo(k), f = s.back || okW(k, s), c = s.list.indexOf(k) >= 0; return '<label class="chk"><input type="checkbox" data-r="' + k + '"' + (c ? ' checked' : '') + (c || (m && f) ? '' : ' disabled') + '>' + esc(name1(k)) + (!m ? ' (in another slot)' : !f ? ' (needs a bigger slot)' : '') + '</label>'; }).join('') + '</div>'
          + '<p class="dim" style="margin-top:6px">' + (s.list.length < 2 ? 'Tick two or more. ' : '') + (KEYS.indexOf('lyrics') >= 0 ? 'Lyrics can\u2019t rotate.' : '') + '</p>';
        if (isShort(s) && G.CRAWL.some(function (k) { return s.w === k || s.list.indexOf(k) >= 0; })) h += '<p class="muted" style="margin-top:8px">This slot is short, so it shows as a ticker.</p>';
        h += '<label class="chk f"><input type="checkbox" id="leB"' + (s.back ? ' checked' : '') + (!s.back && L.some(function (t) { return t.back; }) ? ' disabled' : '') + '>Fill the screen behind the other slots</label>';
        if (!s.back) h += '<div class="f le-bar"><button type="button" class="btn" data-a="grow">Fill the space</button><button type="button" class="btn" data-a="v">Split side by side</button><button type="button" class="btn" data-a="hz">Split top and bottom</button></div>';
        h += '<div class="f le-bar"><button type="button" class="btn danger" data-a="del">Remove slot</button></div>';
      }
      side.innerHTML = h;
    }

    /* ---- buttons ---- */
    function setW(v) {
      var L = copy(cur()), s = L[sel], was = s.w, t = L.filter(function (x) { return x !== s && (x.w === v || x.list.indexOf(v) >= 0); })[0];
      if (v === 'rotate') { if (was !== 'rotate') s.list = was !== 'none' && noRot.indexOf(was) < 0 ? [was] : []; s.w = 'rotate'; }
      else {
        if (t && v !== 'none') { if (t.w === 'rotate') t.list = t.list.filter(function (k) { return k !== v; }); else t.w = was !== 'rotate' && fits({ w: was, list: [] }, t) ? was : 'none'; }
        s.w = v; s.list = [];
      }
      commit(L);
    }
    function del() { var L = cur(), s = L[sel]; if (!s) return; sel = -1; commit(L.filter(function (t) { return t !== s; }), nm(s) + ' removed.'); }
    function cut(edge) {
      var L = cur(), s = L[sel], sp = split(s, edge);
      if (L.length >= MAX) return say('A layout can hold ' + MAX + ' slots.', 1);
      if (!sp || !fits(s, sp.b)) return say(nm(s) + ' would be too small if this slot were split.', 1);
      sel = L.length; commit(put(L, s, sp.b).concat(mk('none', sp.a)), 'Split. Tap a widget to fill the empty half.');
    }
    function grow() {
      var L = cur(), s = L[sel], p = pockets(L, s, function (r) { return r.x <= s.x && r.y <= s.y && r.x + r.ww >= s.x + s.ww && r.y + r.h >= s.y + s.h; })[0];
      if (!p || (p.ww === s.ww && p.h === s.h)) return say('There is no empty space next to this slot.'); commit(put(L, s, p));
    }
    function start(c) { keep(); st = load(c); sel = -1; say(''); draw(); post(); }
    function shape(t) { if (t === tall) return; tall = t; sel = -1; say(''); draw(); }   // the frame's new size turns the page itself
    on(box, 'click', function (e) {
      var b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
      if (d.b === 'cancel') return close();
      if (d.b === 'done') { if (!st.wide.length) { shape(false); return say('Add a widget first. An empty layout can\u2019t be used.', 1); } var c = out(); if (c.tall && !c.tall.slots.length) c.tall = null; o.done(c); return close(); }
      if (d.b === 'wide' || d.b === 'tall') return shape(d.b === 'tall');
      if (d.b === 'undo') return step(past, next); if (d.b === 'redo') return step(next, past);
      if (d.b === 'clear') { sel = -1; return commit([], 'Cleared. Undo brings it back.'); }
      if (d.b === 'view') { view = !view; say(''); return draw(); }
      if (d.a === 'del') return del(); if (d.a === 'v') return cut('e'); if (d.a === 'hz') return cut('s'); if (d.a === 'grow') return grow();
      if (d.a === 'follow') { keep(); st.tall = null; sel = -1; say('Tall follows Wide again.'); draw(); return post(); }
      if (d.p) return start(o.presets[d.p][1]); if (d.m) { q('.le-keep input').value = mine[d.m].name; return start(mine[d.m]); }
      if (d.x) { var gone = mine.splice(+d.x, 1)[0]; o.onMine(copy(mine)); picks(); return say('Deleted "' + gone.name + '" from My Layouts.'); }
      if (d.k) {
        if (swallow) return; if (view) view = false;
        var L = cur(), i = L.findIndex(function (s) { return s.w === d.k || s.list.indexOf(d.k) >= 0; });
        if (i >= 0) { sel = i; say(name1(d.k) + ' is already on this screen, so it is selected.'); draw(); } else add(d.k);
        var c2 = tray.querySelector('[data-k="' + d.k + '"]'); if (c2) c2.focus({ preventScroll: true });
      }
    });
    on(q('.le-link'), 'change', function (e) { link = e.target.checked; });
    on(q('.le-keep'), 'submit', function (e) {
      e.preventDefault(); var n = q('.le-keep input').value.trim(); if (!n) return say('Give the layout a name first.', 1); if (!st.wide.length) return say('Add a widget first.', 1);
      var m = Object.assign({ name: n }, out()), i = mine.findIndex(function (x) { return x.name === n; });
      if (i < 0 && mine.length >= 20) return say('My Layouts can hold 20. Delete one first.', 1);
      if (i < 0) mine.push(m); else mine[i] = m; o.onMine(copy(mine)); picks(); say((i < 0 ? 'Added "' : 'Updated "') + n + '" in My Layouts.');
    });
    on(side, 'change', function (e) {
      var t = e.target, L = copy(cur()), s = L[sel];
      if (t.id === 'leW') setW(t.value);
      else if (t.dataset.r) { var y = q('.le-rot').scrollTop; s.list = KEYS.filter(function (k) { return k === t.dataset.r ? t.checked : s.list.indexOf(k) >= 0; }); commit(L); q('.le-rot').scrollTop = y; q('[data-r="' + t.dataset.r + '"]').focus(); }
      else if (t.id === 'leB') {
        if (t.checked) { L.splice(sel, 1); s.back = true; s.x = s.y = 0; s.ww = s.h = N; L.unshift(s); sel = 0; commit(L, nm(s) + ' fills the screen behind the others.'); }
        else { var as = Object.assign({}, s, { back: false }), r = pockets(L, s, function (r) { return fits(as, r); })[0]; if (!r) { say('There is no empty space to put it in front. Remove or shrink something first.', 1); return draw(); } Object.assign(s, r, { back: false }); commit(L); }
      }
    });

    /* ---- dragging ---- */
    function ghost(d) { if (!d) { ghostEl.style.display = 'none'; return; } ghostEl.style.cssText = pct(d.r) + ';display:flex'; ghostEl.classList.toggle('no', !!d.bad); ghostEl.textContent = d.bad || d.t || ''; }
    function frac(e) { var b = area.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, b]; }
    on(slots, 'pointerdown', function (e) {
      if (e.button || drag) return; var el = e.target.closest('.le-slot'); if (!el) return;
      var i = +el.dataset.i, h = e.target.dataset.h, f = frac(e); if (i !== sel) { sel = i; say(''); draw(); } if (cur()[i].back) return;
      drag = { id: e.pointerId, t: h ? 'size' : 'move', h: h, i: i, x: f[0], y: f[1], base: copy(cur()) };
    });
    on(area, 'pointerdown', function (e) { if (!e.target.closest('.le-slot') && sel >= 0) { sel = -1; draw(); } });
    on(tray, 'pointerdown', function (e) { var c = e.target.closest('.le-chip'); if (!c || e.button || drag || view || usedIn(cur()).indexOf(c.dataset.k) >= 0) return; drag = { id: e.pointerId, t: 'new', k: c.dataset.k, sx: e.clientX, sy: e.clientY }; });
    on(window, 'pointermove', function (e) {
      var d = drag; if (!d || e.pointerId !== d.id) return; var f = frac(e), x = f[0], y = f[1], b = f[2];
      if (d.t === 'new') {
        if (!d.on && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return; d.on = true; stage.classList.add('busy');
        fly.textContent = name1(d.k); fly.style.cssText = 'display:block;left:' + (e.clientX + 12) + 'px;top:' + (e.clientY + 12) + 'px';
        d.res = x >= 0 && y >= 0 && x < 1 && y < 1 ? dropNew(d.k, x, y) : null; return ghost(d.res);
      }
      var mx = (x - d.x) * N, my = (y - d.y) * N;
      if (!d.on && Math.hypot((x - d.x) * b.width, (y - d.y) * b.height) < 5) return; d.on = true; stage.classList.add('busy');
      if (d.t === 'move') { d.res = dropMove(d.i, mx, my, x, y); slots.children[d.i].classList.add('lift'); ghost(d.res); return say(d.res.bad || '', 1); }
      var L = d.base, stop = '';
      d.h.split('').forEach(function (c) { var r = edgeMove(L, d.i, c, Math.round(c === 'e' || c === 'w' ? mx : my)); L = r.L; stop = r.stop || stop; });
      d.L = L; d.stop = stop; say(stop, 1);
      L.forEach(function (s, i) { slots.children[i].style.cssText = pct(s); if (i === sel) slots.children[i].querySelector('.le-tag').textContent = nm(s) + ', ' + s.ww + ' \u00d7 ' + s.h; });
    });
    function end(e, cancel) {
      var d = drag; if (!d || e.pointerId !== d.id) return; drag = null; ghost(); fly.style.display = 'none'; stage.classList.remove('busy');
      if (!d.on) return; swallow = true; setTimeout(function () { swallow = false; }, 0);
      if (cancel) { say(''); return draw(); }
      if (d.t === 'size') { if (d.L && JSON.stringify(d.L) !== JSON.stringify(d.base)) commit(d.L); else draw(); return say(d.stop || '', 1); }
      var r = d.res; if (!r) return draw(); if (r.bad) { say(r.bad + '.', 1); return draw(); }
      var L = r.go(); if (d.t === 'new') sel = L.findIndex(function (s) { return s.w === d.k; });
      if (JSON.stringify(L) === JSON.stringify(cur())) return draw(); commit(L);
    }
    on(window, 'pointerup', function (e) { end(e); }); on(window, 'pointercancel', function (e) { end(e, true); });
    on(document, 'keydown', function (e) {
      if (e.key === 'Escape' && drag) return end({ pointerId: drag.id }, true);
      if (e.key === 'Tab') {   // stay inside the editor
        var f = [].filter.call(box.querySelectorAll('button,input,select,[tabindex="0"]'), function (x) { return !x.disabled && x.getClientRects().length; }), a = document.activeElement;
        if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } return;
      }
      if ((e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') || e.target.tagName === 'SELECT') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return e.shiftKey ? step(next, past) : step(past, next); }
      var el = e.target.closest && e.target.closest('.le-slot'); if (!el) return;
      var i = +el.dataset.i, D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = i; return draw(); }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); sel = i; return del(); }
      if (!D) return; e.preventDefault(); sel = i; var L = cur(), s = L[i]; if (s.back) return draw();
      if (e.shiftKey) { var c = D[0] ? (s.x + s.ww < N || s.x === 0 ? 'e' : 'w') : (s.y + s.h < N || s.y === 0 ? 's' : 'n'), r = edgeMove(L, i, c, D[0] + D[1]); if (r.L === L) { draw(); say(r.stop || 'It is at the edge of the screen.', 1); } else commit(r.L); }
      else { var m = { x: s.x + D[0], y: s.y + D[1], ww: s.ww, h: s.h }; if (free(m, L, s)) commit(put(L, s, m)); else { draw(); say('No room to move that way.', 1); } }
    });

    picks(); draw(); frame.src = o.src; q('[data-b=done]').focus({ preventScroll: true });
  }
  window.NPLayoutEditor = { open: open, thumb: thumb };
})();
