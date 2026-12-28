/* public/widgets/art-settings.js: Sources > Art (museum collections and pictures kept from links).
 * config.html has the page's empty section (#artSec), its nav link and calls NPArtSettings.show(profile, me, setStatus)
 * whenever the picked profile changes. NPArtSettings.fill(select, value) fills a "Which art" select on a
 * screen or a theme's card; picking art that isn't turned on yet turns it on. Everything here saves straight to
 * /api/art/* (art.js on the server), not through Save.
 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var PROF = null, ST = function () {}, V = null, OPEN = '', PICS = null, POLL = 0, MSG = null, ADDING = '', TYPED = {};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getJson(url) { return fetch(url, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.json(); }); }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Network error' }; });
  }
  function size(b) { b = Number(b) || 0; return b >= 1073741824 ? (b / 1073741824).toFixed(1) + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'; }
  function count(n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); }
  var HEAD = '<h2><span class="grp">Sources</span>Art</h2>';
  var CSS = '.artchips{display:flex;flex-wrap:wrap;gap:8px}.artchips .chk{padding:7px 12px;border:1px solid var(--line);border-radius:999px;background:var(--panel2)}' +
    '#artSec .artpics{max-height:520px;overflow-y:auto;margin-bottom:14px;padding-right:4px}.artchips .chk.on{border-color:var(--accent)}.artsub{font-weight:600;margin:14px 0 8px;font-size:14px}' +
    '#artSec .phth.off img{opacity:.25}#artSec .phth .arteye{position:absolute;right:4px;bottom:4px;padding:3px 8px;border:0;border-radius:6px;background:rgba(0,0,0,.7);color:#fff;font-size:12px;cursor:pointer}' +
    '#artSec .phgrid{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}#artSec .artcap{font-size:12px;color:var(--muted);margin-top:4px;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}';

  function show(u, me, setStatus) {
    ST = setStatus || ST;
    var sec = $('#artSec'); if (!sec) return;
    if (!$('#artCss')) { var st = document.createElement('style'); st.id = 'artCss'; st.textContent = CSS; document.head.appendChild(st); }
    if (!u || !u.id) { PROF = null; V = null; refresh(); sec.innerHTML = HEAD + '<div class="card dim">Save this profile first.</div>'; return; }
    if (PROF && PROF.id === u.id && V) { PROF = u; draw(); return; }
    PROF = u; V = null; OPEN = ''; PICS = null; MSG = null; ADDING = ''; TYPED = {}; refresh();
    sec.innerHTML = HEAD + '<div class="card dim">Loading…</div>';
    load();
  }
  function fail(t) { var c = $('#artSec .card'); if (c && !V) c.textContent = t; }
  function load() {
    var id = PROF && PROF.id; if (!id) return;
    getJson('/api/art/settings?user=' + encodeURIComponent(id)).then(function (v) {
      if (!PROF || PROF.id !== id) return;
      if (v && v.ok) got(v); else fail((v && v.error) || 'Could not load');
    }).catch(function () { fail('Could not load'); });
  }
  // A new answer from the server: draw it, bring the screens' Which Art choices up to date, and look again while a list is being read.
  function got(v) {
    V = v; draw();
    refresh();
    clearTimeout(POLL); if (V.collections.some(function (c) { return c.on && c.busy; })) POLL = setTimeout(load, 2500);
  }
  // Saves something. The answer is dropped if another profile was picked meanwhile.
  function send(url, body, ok, where) {
    var id = PROF.id; body.user = id;
    return postJson(url, body).then(function (v) {
      if (!PROF || PROF.id !== id) return null;
      if (v && v.ok) { MSG = null; got(v); if (ok) ST(ok); return v; }
      var t = (v && v.error) || 'Could not save'; if (where) MSG = { at: where, t: t }; draw(); ST(where ? 'Not added' : t, 'err'); return null;
    });
  }
  function chips(group) {
    return '<div class="artchips">' + V.collections.filter(function (c) { return c.group === group; }).map(function (c) {
      return '<label class="chk' + (c.on ? ' on' : '') + '"><input type="checkbox" data-art="' + esc(c.id) + '"' + (c.on ? ' checked' : '') + '> ' + esc(c.name) + '</label>';
    }).join('') + '</div>';
  }
  function note(where) { return MSG && MSG.at === where ? '<div class="dim" role="alert" style="color:#e5a54b;margin-top:8px">' + esc(MSG.t) + '</div>' : ''; }
  function draw() {
    var sec = $('#artSec'); if (!sec || !V) return;
    var act = document.activeElement, had = act && sec.contains(act) ? act.id || (act.getAttribute('data-art') ? '[data-art="' + act.getAttribute('data-art') + '"]' : '') : '';
    var box = $('.artpics', sec), top = box ? box.scrollTop : 0;
    var on = V.collections.filter(function (c) { return c.on; }), own = V.collections.some(function (c) { return c.group === 'own'; });
    var h = HEAD + '<div class="card"><div class="dim">Turn on the art you like here. To show it, pick <b>Art</b> under Shows on a theme such as Gallery, Polaroid or Sliding Tiles (<a href="#theme" style="color:var(--accent)">Profile &gt; Theme</a>), or as a screen\u2019s background or widget. Everything on this page saves as soon as you change it.</div>' +
      '<div class="sh">Museum collections</div><div class="dim">Free pictures from the Art Institute of Chicago, the Met and the Cleveland Museum of Art. They share only art that is out of copyright, so most artists of the last hundred years are missing.</div>' +
      '<div class="artsub">Artists</div>' + chips('artist') + '<div class="artsub">Styles and subjects</div>' + chips('style') + (own ? '<div class="artsub">Your searches</div>' + chips('own') : '') +
      '<div class="row" style="align-items:flex-end;margin-top:14px"><div class="f" style="flex:0 1 170px"><label class="lbl" for="artKind">Search for</label><select id="artKind"><option value="artist">An artist</option><option value="subject"' + (TYPED.kind === 'subject' ? ' selected' : '') + '>A style or subject</option></select></div><div class="f"><label class="lbl" for="artQ">' + (TYPED.kind === 'subject' ? 'Style or subject' : 'Artist') + '</label><input type="text" id="artQ" maxlength="60" placeholder="' + (TYPED.kind === 'subject' ? 'Cats, winter, posters' : 'Johannes Vermeer') + '" autocomplete="off" value="' + esc(TYPED.artQ) + '"></div><div class="f" style="flex:0 0 auto"><button class="btn" type="button" id="artAdd"' + (ADDING ? ' disabled' : '') + '>' + (ADDING === 'q' ? 'Searching…' : 'Search and add') + '</button></div></div>' + note('q');
    if (on.length) {
      h += '<div class="artsub">Turned on</div>' + on.map(function (c) {
        return '<div class="gperson"><span class="st"><b>' + esc(c.name) + '</b> <span class="dim">' + (c.busy && !c.count ? 'reading the museums…' : count(c.count || 0, 'picture')) + '</span>' + (c.error && !c.busy ? ' <span class="dim" style="color:#e5a54b">Some are missing (' + esc(c.error) + '). It tries again by itself.</span>' : '') + '</span>' +
          '<button class="btn ghost" type="button" data-see="' + esc(c.id) + '" aria-expanded="' + (OPEN === c.id) + '">' + (OPEN === c.id ? 'Hide pictures' : 'See pictures') + '</button>' +
          (c.group === 'own' ? '<button class="btn danger" type="button" data-rm="' + esc(c.id) + '">Remove</button>' : '') + '</div>' + (OPEN === c.id ? pictures() : '');
      }).join('');
    }
    h += '<div style="margin-top:14px"><label class="chk" style="display:flex;margin:6px 0"><input type="checkbox" id="artNudes"' + (V.nudes ? ' checked' : '') + '> Include nudes</label><div class="dim">Off leaves out works whose title or museum label says so. One may still slip through; hide it under See pictures.</div></div></div>';

    h += '<div class="card"><div class="sh" style="margin-top:0;padding-top:0;border-top:0">Your own finds</div>';
    if (!V.canKeep) h += '<div class="dim">Keeping pictures needs a data folder (DATA_DIR) on the server.</div>';
    else {
      h += '<div class="dim">Paste a link to a picture you like, or to the page it is on. Mantel keeps a copy for this profile, so it stays even if the website changes.</div>' +
        '<div class="row" style="align-items:flex-end;margin-top:10px"><div class="f"><label class="lbl" for="artUrl">Link</label><input type="text" inputmode="url" id="artUrl" placeholder="https://…" autocomplete="off" spellcheck="false" value="' + esc(TYPED.artUrl) + '"></div><div class="f" style="flex:0 0 auto"><button class="btn" type="button" id="artGet"' + (ADDING ? ' disabled' : '') + '>' + (ADDING === 'url' ? 'Getting it…' : 'Add picture') + '</button></div></div>' + note('url') +
        (V.finds.length ? '<div class="phgrid">' + V.finds.slice().reverse().map(function (f) {
          return '<div><div class="phth" title="' + esc(f.name) + '"><img loading="lazy" alt="' + esc(f.name || 'Your picture') + '" src="' + esc(findSrc(f)) + '"><button type="button" class="phdel" data-del="' + esc(f.id) + '" title="Delete this picture" aria-label="Delete">×</button></div><div class="artcap">' + esc(f.name || f.from) + '</div></div>';
        }).join('') + '</div>' : '');
      var s = V.storage; if (s) h += '<div class="dim" style="margin-top:12px">Your finds use ' + size(s.art) + '.' + (s.cap ? ' With this profile\'s photo copies that is ' + size(s.used) + ' of ' + size(s.cap) + '.' : '') + ' Museum pictures don\'t count.</div>';
    }
    sec.innerHTML = h + '</div>';
    bind(sec);
    if (top && (box = $('.artpics', sec))) box.scrollTop = top;
    if (had) { var el = had[0] === '[' ? $(had, sec) : document.getElementById(had); if (el) { el.focus({ preventScroll: true }); if (el.type === 'text') el.setSelectionRange(el.value.length, el.value.length); } }
  }
  function findSrc(f) { return '/api/photo?user=' + encodeURIComponent(PROF.id) + '&id=' + encodeURIComponent(f.id) + '&w=320&v=' + f.size; }
  // The thumbnails come straight from the museums.
  function pictures() {
    if (!PICS) return '<div class="dim" style="padding:8px 0">Loading…</div>';
    if (!PICS.length) return '<div class="dim" style="padding:8px 0">No pictures.</div>';
    return '<div class="phgrid artpics" tabindex="0" aria-label="Pictures">' + PICS.map(function (p) {
      var cap = p.t + (p.by ? ', ' + p.by : '') + (p.d ? ' (' + p.d + ')' : '');
      return '<div><div class="phth' + (p.hidden ? ' off' : '') + '" title="' + esc(cap) + '"><img loading="lazy" referrerpolicy="no-referrer" alt="' + esc(cap) + '" src="' + esc(p.th) + '"><button type="button" class="arteye" data-hide="' + esc(p.id) + '">' + (p.hidden ? 'Show again' : 'Hide') + '</button></div><div class="artcap">' + esc(cap) + '</div></div>';
    }).join('') + '</div>';
  }
  function see(id) {
    var who = PROF.id; OPEN = id; PICS = null; draw(); if (!id) return;
    getJson('/api/art/pictures?user=' + encodeURIComponent(who) + '&id=' + encodeURIComponent(id)).then(function (v) {
      if (!PROF || PROF.id !== who || OPEN !== id) return; PICS = (v && v.pictures) || []; draw();
    }).catch(function () { if (OPEN === id) { OPEN = ''; draw(); ST('Could not load the pictures', 'err'); } });
  }
  function bind(sec) {
    all('input[data-art]', sec).forEach(function (cb) {
      cb.addEventListener('change', function () {
        var id = cb.getAttribute('data-art'), c = V.collections.filter(function (x) { return x.id === id; })[0]; c.on = cb.checked;
        if (!c.on && OPEN === id) OPEN = '';
        send('/api/art/settings', { on: V.collections.filter(function (x) { return x.on; }).map(function (x) { return x.id; }) }, 'Saved');
      });
    });
    all('[data-see]', sec).forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-see'); see(OPEN === id ? '' : id); }); });
    all('[data-rm]', sec).forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-rm'); if (OPEN === id) OPEN = ''; send('/api/art/remove', { id: id }, 'Removed'); }); });
    all('[data-hide]', sec).forEach(function (b) {
      b.addEventListener('click', function () {
        var p = (PICS || []).filter(function (x) { return x.id === b.getAttribute('data-hide'); })[0]; if (!p) return;
        var list = PICS; p.hidden = !p.hidden; send('/api/art/hide', { id: p.id, hide: p.hidden }, p.hidden ? 'Hidden' : 'Shown again').then(function (v) { if (!v) { p.hidden = !p.hidden; if (PICS === list) draw(); } });
      });
    });
    $('#artKind', sec).addEventListener('change', function (e) { TYPED.kind = e.target.value; draw(); });
    $('#artNudes', sec).addEventListener('change', function (e) { var o = OPEN; send('/api/art/settings', { nudes: e.target.checked }, 'Saved').then(function (v) { if (v && o && OPEN === o) see(o); }); });
    all('[data-del]', sec).forEach(function (b) { b.addEventListener('click', function () { if (confirm('Delete this picture? The copy on the server is removed.')) send('/api/art/find/delete', { id: b.getAttribute('data-del') }, 'Deleted'); }); });
    [['artQ', 'artAdd', add], ['artUrl', 'artGet', get]].forEach(function (x) {
      var i = document.getElementById(x[0]), b = document.getElementById(x[1]); if (!i) return;
      i.addEventListener('input', function () { TYPED[x[0]] = i.value; });
      b.addEventListener('click', x[2]);
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); x[2](); } });
    });
  }
  function add() {
    var t = (TYPED.artQ || '').trim(); if (!t || ADDING) return;
    ADDING = 'q'; MSG = null; draw(); ST('Searching the museums…');
    var id = PROF.id; send('/api/art/add', { text: t, kind: TYPED.kind || 'artist' }, 'Added', 'q').then(function (v) { if (!PROF || PROF.id !== id) return; ADDING = ''; if (v) TYPED.artQ = ''; draw(); });
  }
  function get() {
    var t = (TYPED.artUrl || '').trim(); if (!t || ADDING) return;
    ADDING = 'url'; MSG = null; draw(); ST('Getting the picture…');
    var id = PROF.id; send('/api/art/find', { url: t }, 'Picture added', 'url').then(function (v) {
      if (!PROF || PROF.id !== id) return; ADDING = ''; if (v) TYPED.artUrl = ''; draw();
      if (v) shrink(id, V.finds.filter(function (f) { return f.id === v.added; })[0]);
    });
  }
  // A picture bigger than any screen needs is made smaller here (2560 on the long side), like uploaded photos.
  function shrink(uid, f) {
    if (!f) return;
    var im = new Image();
    im.onload = function () {
      var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 2560 / Math.max(w, h)); if (k === 1 && f.size < 3000000) return;
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      c.toBlob(function (b) {
        if (!b || b.size >= f.size) return;
        fetch('/api/art/find/smaller?user=' + encodeURIComponent(uid) + '&id=' + encodeURIComponent(f.id) + '&w=' + c.width + '&h=' + c.height, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, credentials: 'same-origin', body: b })
          .then(function (r) { return r.json(); }).then(function (v) { if (v && v.ok && PROF && PROF.id === uid) got(v); }).catch(function () {});
      }, 'image/jpeg', 0.9);
    };
    im.src = findSrc(f);
  }
  // ---- The "Which art" selects ----
  function groupOf(label, list) { return list.length ? '<optgroup label="' + label + '">' + list.map(opt).join('') + '</optgroup>' : ''; }
  function opt(x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }
  // Turned-on art first, then the rest of the museums' collections.
  function options(value) {
    if (!V) return opt([value, PROF ? 'Loading…' : 'Save this profile first']);
    var row = function (c) { return ['art-' + c.id, c.name]; }, off = V.collections.filter(function (c) { return !c.on; });
    var on = V.collections.filter(function (c) { return c.on; }).map(row).concat(V.finds.length ? [['art-finds', 'Your own finds']] : []);
    var top = on.length ? [['art-all', 'All the art turned on']] : [['art-all', 'Pick some art…']];
    if (value !== 'art-all' && !on.some(function (x) { return x[0] === value; })) {
      var was = V.collections.filter(function (c) { return 'art-' + c.id === value; })[0];
      top.unshift([value, (was ? was.name : value === 'art-finds' ? 'Your own finds' : 'Removed art') + (value === 'art-finds' ? ' (none yet)' : ' (turned off)')]);
    }
    return top.map(opt).join('') + groupOf('Turned on', on) + groupOf('More artists', off.filter(function (c) { return c.group === 'artist'; }).map(row)) +
      groupOf('More styles and subjects', off.filter(function (c) { return c.group === 'style'; }).map(row)) + groupOf('Your searches', off.filter(function (c) { return c.group === 'own'; }).map(row));
  }
  var LIVE = [];   // the selects filled so far, so art turned on later shows up in them without a reload
  function live() { LIVE = LIVE.filter(function (x) { return x.fresh > Date.now() - 5000 || x.sel.isConnected; }); return LIVE; }
  function paint(sel, value) { sel.innerHTML = options(value); sel.value = value; }
  function fill(sel, value) {
    if (!sel.npArt) {
      sel.npArt = true; LIVE.push({ sel: sel, fresh: Date.now() });
      sel.addEventListener('change', function () {
        var c = V && V.collections.filter(function (x) { return 'art-' + x.id === sel.value; })[0]; if (!c || c.on) return;
        c.on = true; send('/api/art/settings', { on: V.collections.filter(function (x) { return x.on; }).map(function (x) { return x.id; }) }, c.name + ' turned on');
      });
    }
    paint(sel, value || 'art-all');
  }
  function refresh() { live().forEach(function (x) { paint(x.sel, x.sel.value || 'art-all'); }); }
  // Is there any art to show (yes while that isn't known yet)?
  function any() { return !V || !!V.finds.length || V.collections.some(function (c) { return c.on; }); }
  window.NPArtSettings = { show: show, fill: fill, any: any };
})();
