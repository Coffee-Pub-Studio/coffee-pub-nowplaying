/* public/widgets/photos-settings.js: Connections > Photos (where a profile's photos come from, and the uploaded photos).
 * config.html adds the page's empty section (#photoSec), its nav link and calls NPPhotoSettings.show(profile, me,
 * setStatus) whenever the picked profile changes. The Background pages ask NPPhotoSettings.fillSets(select, value) for
 * the "Photos" choices (All photos, Uploaded photos, each Plex library ticked here, and the art from Sources > Art).
 * Everything here saves straight to /api/photos/* (photos.js on the server), not through the main Save.
 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var PROF = null, ST = function () {}, V = null, WAIT = [], busy = false, ME = { role: 'user' }, GW = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getJson(url) { return fetch(url, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.json(); }); }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Network error' }; });
  }
  function size(b) { b = Number(b) || 0; var K = 1024, M = K * K, G = M * K, T = G * K; return b >= T ? (b / T).toFixed(1) + ' TB' : b >= G ? (b / G).toFixed(1) + ' GB' : b >= M ? (b / M).toFixed(1) + ' MB' : Math.max(0, Math.round(b / K)) + ' KB'; }
  var HEAD = '<h2><span class="grp">Connections</span>Photos</h2>';

  function show(u, me, setStatus) {
    ST = setStatus || ST; ME = me || ME;
    if (!u || !PROF || u.id !== PROF.id) SEL = {};
    if (ME.role === 'admin') adminFolders();
    if (pending && GQ[pending]) { var m = GQ[pending]; pending = null; setTimeout(function () { ST(m[0], m[1]); }, 60); }
    var sec = $('#photoSec'); if (!sec) return;
    if (!u || !u.id) { PROF = null; V = null; sec.innerHTML = HEAD + '<div class="card dim">Save this profile first.</div>'; return; }
    if (PROF && PROF.id === u.id && V) { PROF = u; draw(); return; }
    PROF = u; V = null;
    sec.innerHTML = HEAD + '<div class="card dim">Loading…</div>';
    load();
  }
  function load(refresh) {
    var id = PROF && PROF.id; if (!id) return;
    getJson('/api/photos/settings?user=' + encodeURIComponent(id) + (refresh ? '&refresh=1' : '')).then(function (v) {
      if (!PROF || PROF.id !== id) return;
      if (v && v.ok) { V = v; draw(); flush(); } else { var c = $('#photoSec .card'); if (c) c.textContent = (v && v.error) || 'Could not load'; }
    }).catch(function () { var c = $('#photoSec .card'); if (c) c.textContent = 'Could not load'; });
  }
  var SEL = {};   // uploaded photos ticked for deleting
  function thumb(f) {
    return '<div class="phth' + (SEL[f.id] ? ' sel' : '') + '" data-id="' + esc(f.id) + '"><label class="phpick" title="Select"><input type="checkbox"' + (SEL[f.id] ? ' checked' : '') + ' aria-label="Select this photo"></label><img loading="lazy" alt="" src="/api/photo?user=' + encodeURIComponent(PROF.id) + '&id=' + encodeURIComponent(f.id) + '&w=320"><button type="button" class="phdel" title="Delete this photo" aria-label="Delete">×</button></div>';
  }
  function draw() {
    var sec = $('#photoSec'); if (!sec || !V) return;
    var h = HEAD + '<div class="card"><div class="dim" style="margin-bottom:6px">Photos for the Photos background and the Photo widget. For paintings and pictures from the web, see <a href="#src-art" style="color:var(--accent)">Sources &gt; Art</a>. Each screen picks which photos it shows in its own Photos section (All photos, Uploaded photos, one Plex library...). Only displays allowed to show this profile get them.</div>';
    h += '<div class="sh">Plex photo libraries</div>';
    if (!V.plexReady) h += '<div class="dim">This server is not connected to Plex.</div>';
    else if (!V.libraries.length) h += '<div class="dim">' + (V.plexError ? 'Could not read Plex: ' + esc(V.plexError) : 'Plex has no photo libraries.') + ' <a href="#" id="phRefresh" style="color:var(--accent)">Look again</a></div>';
    else h += V.libraries.map(function (l) {
      return '<label class="chk" style="display:flex;margin:6px 0"><input type="checkbox" data-lib="' + esc(l.key) + '"' + (l.on ? ' checked' : '') + '> ' + esc(l.title) +
        (l.on && l.count != null ? ' <span class="dim">(' + l.count + ' photo' + (l.count === 1 ? '' : 's') + ')</span>' : '') + (l.error ? ' <span class="dim" style="color:#e5a54b">' + esc(l.error) + '</span>' : '') + '</label>';
    }).join('');
    // Folders on the server (the admin adds them under Admin > Photo Folders).
    h += '<div class="sh">Folders on the server</div>';
    if (!(V.folders || []).length) h += '<div class="dim">None for this profile. ' + (ME.role === 'admin' ? 'Add one under <a href="#photofolders" style="color:var(--accent)">Admin &gt; Photo Folders</a>.' : 'The admin can share a photo folder from the server with this profile.') + '</div>';
    else h += V.folders.map(function (f) {
      return '<label class="chk" style="display:flex;margin:6px 0"><input type="checkbox" data-fold="' + esc(f.id) + '"' + (f.on ? ' checked' : '') + '> ' + esc(f.name) +
        (f.on && f.count != null ? ' <span class="dim">(' + f.count + ' photo' + (f.count === 1 ? '' : 's') + ')</span>' : '') + (f.on && f.error ? ' <span class="dim" style="color:#e5a54b">' + esc(f.error) + '</span>' : '') + '</label>';
    }).join('');
    // Apple iCloud Shared Albums
    h += '<div class="sh">Apple shared albums</div><div class="dim">In the Photos app, open a Shared Album › People › turn on <b>Public Website</b> › Share Link, and paste that link here. Copies of its photos are kept on this server and checked every hour. (This uses iCloud\'s web page, which Apple doesn\'t officially offer to other apps, so it may stop working if Apple changes it.)</div>';
    h += (V.apple || []).map(function (a) {
      return '<div class="gperson" data-al="' + esc(a.id) + '"><span class="st"><b>' + esc(a.name) + '</b> <span class="dim">' + (a.busy ? 'copying…' : a.count + ' photo' + (a.count === 1 ? '' : 's')) + '</span>' + (a.error ? ' <span class="dim" style="color:#e5a54b">' + esc(a.error) + '</span>' : '') + '</span>' +
        '<button class="btn ghost" type="button" data-alsync="1">Check now</button><button class="btn danger" type="button" data-alrm="1">Remove</button></div>';
    }).join('');
    if (V.canUpload) h += '<div class="row" style="align-items:flex-end;margin-top:10px"><div class="f"><label class="lbl">Shared album link</label><input type="text" id="phApple" placeholder="https://www.icloud.com/sharedalbum/#B0aB…" autocomplete="off" spellcheck="false"></div><div class="f" style="flex:0 0 auto"><button class="btn" type="button" id="phAppleAdd">Add album</button></div></div>';
    // Google Photos: pick, then copied into the uploads
    h += '<div class="sh">Google Photos</div>';
    var g = V.google || { state: 'idle' };
    if (!V.googleReady) h += '<div class="dim">' + (ME.role === 'admin' ? 'Set up Google sign-in under <a href="#gcal" style="color:var(--accent)">Admin &gt; Google Calendar</a> first (and enable the Google Photos Picker API there).' : 'The admin needs to set up Google sign-in first.') + '</div>';
    else {
      h += '<div class="dim"><b>This copies photos onto this server.</b> The photos you pick in Google Photos are saved here as uploaded photos (made smaller, 2560 pixels on the long side) and use space on the server (see Storage below). It has to copy them: Google only lets an app see the photos you pick, and only for about an hour. Your photos in Google Photos are not changed. To add more later, do it again.</div><div class="row" style="align-items:center;gap:10px;margin-top:8px">';
      if (g.state === 'picking') h += '<button class="btn" type="button" id="phGOpen" data-u="' + esc(g.pickerUri) + '">Open Google Photos</button><span class="dim">Waiting for your picks. In Google Photos, tick the photos, then press <b>Done</b> at the top right. Inside an album, press ← first to get back to where Done is.</span><button class="btn ghost" type="button" id="phGCancel">Cancel</button>';
      else if (g.state === 'copying') h += '<span class="dim">Copying ' + g.copied + ' of ' + g.total + '…</span><button class="btn ghost" type="button" id="phGCancel">Stop</button>';
      else h += '<button class="btn" type="button" id="phGPick">Upload a copy from Google Photos</button>' +
        (g.state === 'done' ? '<span class="dim">Copied ' + g.copied + ' photo' + (g.copied === 1 ? '' : 's') + '.' + (g.error ? ' ' + esc(g.error) : '') + '</span>' : g.state === 'error' ? '<span class="dim" style="color:#e5a54b">' + esc(g.error) + '</span>' : '');
      h += '</div>';
    }
    h += '<div class="sh">Uploaded photos</div>';
    if (!V.canUpload) h += '<div class="dim">Uploads need a data folder (DATA_DIR) on the server.</div>';
    else {
      h += '<label class="chk" style="margin-bottom:10px"><input type="checkbox" id="phUseUp"' + (V.uploads ? ' checked' : '') + '> Include them in “All photos”</label>' +
        '<div class="row" style="align-items:center;gap:10px"><button class="btn" type="button" id="phAdd">Add photos…</button><input type="file" id="phFiles" accept="image/jpeg,image/png,image/webp,image/heic,image/*" multiple style="display:none">' +
        '<span class="dim" id="phProg">' + V.files.length + ' uploaded. Photos are made smaller (2560 pixels) before they are sent, and a copy is kept on the server.</span></div>' +
        (V.files.length ? '<div class="row phbar" style="align-items:center;gap:8px;margin-top:12px"><button class="btn ghost" type="button" id="phSelAll">Select all</button><button class="btn ghost" type="button" id="phSelNone">Clear</button>' +
          '<button class="btn danger" type="button" id="phDelSel" disabled>Delete selected</button><button class="btn danger" type="button" id="phDelAll">Delete all ' + V.files.length + '</button></div>' : '') +
        '<div class="phgrid">' + V.files.slice().reverse().map(thumb).join('') + '</div>';
    }
    // Storage: what this profile's copies use on the server, and what is left.
    var st = V.storage;
    if (st) {
      h += '<div class="sh">Storage</div><div class="dim">This profile\'s photo copies on the server use <b style="color:var(--text)">' + size(st.used) + '</b>' +
        ' (uploaded and from Google: ' + size(st.uploads) + ' in ' + st.uploadCount + ' photo' + (st.uploadCount === 1 ? '' : 's') + (st.appleCount ? '; Apple shared albums: ' + size(st.apple) + ' in ' + st.appleCount : '') + (st.artCount ? '; art you added: ' + size(st.art) + ' in ' + st.artCount : '') + ').' +
        (st.cap ? ' Limit set by the admin: <b style="color:var(--text)">' + size(st.cap) + '</b>' + (st.used >= st.cap ? ' <span style="color:#e5a54b">(full: delete some photos to add more)</span>' : ' (' + size(Math.max(0, st.cap - st.used)) + ' left)') + '.' : '') +
        (st.free != null ? ' Free space on the server\'s data disk: <b style="color:var(--text)">' + size(st.free) + '</b> of ' + size(st.total) + '.' : '') +
        ' Plex libraries and server folders are not copied and use no extra space.</div>';
    }
    h += '</div>';
    sec.innerHTML = h;
    bind(sec);
  }
  function bind(sec) {
    var rf = $('#phRefresh', sec); if (rf) rf.addEventListener('click', function (e) { e.preventDefault(); load(true); });
    [].slice.call(sec.querySelectorAll('input[data-lib]')).forEach(function (cb) {
      cb.addEventListener('change', function () {
        var keys = [].slice.call(sec.querySelectorAll('input[data-lib]')).filter(function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-lib'); });
        ST('Saving…');
        postJson('/api/photos/settings', { user: PROF.id, plex: keys }).then(function (v) { if (v && v.ok) { V = v; draw(); flush(); ST('Saved'); } else ST((v && v.error) || 'Could not save'); });
      });
    });
    [].slice.call(sec.querySelectorAll('input[data-fold]')).forEach(function (cb) {
      cb.addEventListener('change', function () {
        var ids = [].slice.call(sec.querySelectorAll('input[data-fold]')).filter(function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-fold'); });
        ST('Saving…');
        postJson('/api/photos/settings', { user: PROF.id, folders: ids }).then(function (v) { if (v && v.ok) { V = v; draw(); flush(); ST('Saved'); } else ST((v && v.error) || 'Could not save'); });
      });
    });
    var aa = $('#phAppleAdd', sec); if (aa) aa.addEventListener('click', function () {
      var url = ($('#phApple', sec) || {}).value || ''; if (!url.trim()) return;
      aa.disabled = true; ST('Reading the album…');
      postJson('/api/photos/apple', { user: PROF.id, url: url.trim() }).then(function (v) { aa.disabled = false; if (v && v.ok) { V = v; draw(); flush(); ST('Album added'); } else ST((v && v.error) || 'Could not add', 'err'); });
    });
    [].slice.call(sec.querySelectorAll('[data-al]')).forEach(function (row) {
      var id = row.getAttribute('data-al');
      $('[data-alsync]', row).addEventListener('click', function () { ST('Checking the album…'); postJson('/api/photos/apple/sync', { user: PROF.id, id: id }).then(function (v) { if (v && v.ok) { V = v; draw(); ST('Album checked'); } else ST((v && v.error) || 'Could not check', 'err'); }); });
      $('[data-alrm]', row).addEventListener('click', function () { postJson('/api/photos/apple/remove', { user: PROF.id, id: id }).then(function (v) { if (v && v.ok) { V = v; draw(); flush(); ST('Album removed'); } else ST((v && v.error) || 'Could not remove', 'err'); }); });
    });
    var gpk = $('#phGPick', sec); if (gpk) gpk.addEventListener('click', function () { location.href = '/calendar/connect?for=photos&user=' + encodeURIComponent(PROF.id); });
    // Google's picker page, in a new tab (/autoclose closes it when the person presses Done).
    var gop = $('#phGOpen', sec); if (gop) gop.addEventListener('click', function () { var u = gop.getAttribute('data-u'); if (/^https:\/\//.test(u)) window.open(u.replace(/\/$/, '') + '/autoclose', '_blank', 'noopener'); });
    var gcx = $('#phGCancel', sec); if (gcx) gcx.addEventListener('click', function () {
      postJson('/api/photos/google/cancel', { user: PROF.id }).then(function (v) { if (V) V.google = (v && v.ok) ? v : { state: 'idle' }; if (GW) { clearTimeout(GW); GW = 0; } draw(); ST('Cancelled'); });
    });
    // While a Google pick is on, watch it.
    var gs = (V.google || {}).state;
    if ((gs === 'picking' || gs === 'copying') && !GW) GW = setTimeout(function watch() {
      GW = 0; if (!PROF) return;
      getJson('/api/photos/google?user=' + encodeURIComponent(PROF.id)).then(function (g) {
        if (!g || !V) return;
        var was = (V.google || {}).state; V.google = g;
        if (g.state === 'done' && was !== 'done') return load();
        if (g.state !== was || g.state === 'copying') draw();
        if (g.state === 'picking' || g.state === 'copying') GW = setTimeout(watch, 3000);
      }).catch(function () {});
    }, 3000);
    var uu = $('#phUseUp', sec); if (uu) uu.addEventListener('change', function () {
      postJson('/api/photos/settings', { user: PROF.id, uploads: uu.checked }).then(function (v) { if (v && v.ok) { V = v; ST('Saved'); } else ST((v && v.error) || 'Could not save'); });
    });
    var pa = $('#phAdd', sec); if (pa) pa.addEventListener('click', function () { var f = $('#phFiles', sec); if (f) f.click(); });
    var fi = $('#phFiles', sec); if (fi) fi.addEventListener('change', function () { var list = [].slice.call(fi.files || []); fi.value = ''; upload(list); });
    // Several at once: tick photos (or Select all), then Delete selected; or Delete all. Both ask first.
    Object.keys(SEL).forEach(function (k) { if (!V.files.some(function (f) { return f.id === k; })) delete SEL[k]; });
    function selCount() { var n = Object.keys(SEL).length, b = $('#phDelSel', sec); if (b) { b.disabled = !n; b.textContent = n ? 'Delete ' + n + ' selected' : 'Delete selected'; } }
    function delIds(ids, what) {
      if (!ids.length || !confirm('Delete ' + what + '? This removes the copies from the server and cannot be undone.')) return;
      postJson('/api/photos/delete', { user: PROF.id, ids: ids }).then(function (v) { if (v && v.ok) { ids.forEach(function (k) { delete SEL[k]; }); V = v; draw(); ST('Deleted ' + ids.length + ' photo' + (ids.length === 1 ? '' : 's')); } else ST((v && v.error) || 'Could not delete'); });
    }
    [].slice.call(sec.querySelectorAll('.phpick input')).forEach(function (c) {
      c.addEventListener('change', function () { var t = c.closest('.phth'), id = t.getAttribute('data-id'); if (c.checked) SEL[id] = 1; else delete SEL[id]; t.classList.toggle('sel', c.checked); selCount(); });
    });
    var sa = $('#phSelAll', sec); if (sa) sa.addEventListener('click', function () { V.files.forEach(function (f) { SEL[f.id] = 1; }); draw(); });
    var sn = $('#phSelNone', sec); if (sn) sn.addEventListener('click', function () { SEL = {}; draw(); });
    var ds = $('#phDelSel', sec); if (ds) ds.addEventListener('click', function () { var ids = Object.keys(SEL); delIds(ids, ids.length + ' selected photo' + (ids.length === 1 ? '' : 's')); });
    var da = $('#phDelAll', sec); if (da) da.addEventListener('click', function () { delIds(V.files.map(function (f) { return f.id; }), 'all ' + V.files.length + ' uploaded photos'); });
    selCount();
    [].slice.call(sec.querySelectorAll('.phdel')).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.parentNode.getAttribute('data-id');
        postJson('/api/photos/delete', { user: PROF.id, id: id }).then(function (v) { if (v && v.ok) { V = v; draw(); } else ST((v && v.error) || 'Could not delete'); });
      });
    });
  }
  // Shrink in the browser (longest side 2560, JPEG) so a phone's 12 MB photo becomes a few hundred KB.
  function shrink(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 2560 / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
        var c = document.createElement('canvas'); c.width = cw; c.height = ch;
        c.getContext('2d').drawImage(im, 0, 0, cw, ch); URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? res({ blob: b, w: cw, h: ch }) : rej(new Error('could not read')); }, 'image/jpeg', 0.88);
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('not a photo this browser can read')); };
      im.src = u;
    });
  }
  function upload(files) {
    if (!files.length || busy || !PROF) return;
    busy = true; var done = 0, bad = [], id = PROF.id, prog = $('#phProg');
    function say() { if (prog) prog.textContent = 'Uploading ' + (done + 1) + ' of ' + files.length + '…'; }
    function next() {
      if (!files.length) {
        busy = false; ST(bad.length ? bad.length + ' photo(s) could not be added: ' + bad.join('; ') : 'Photos added');
        return load();
      }
      say();
      var f = files.shift(), d = f.lastModified ? new Date(f.lastModified) : null;
      var date = d ? d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) : '';
      shrink(f).then(function (s) {
        var q = '/api/photos/upload?user=' + encodeURIComponent(id) + '&w=' + s.w + '&h=' + s.h + '&name=' + encodeURIComponent(f.name || '') + '&date=' + date;
        return fetch(q, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, credentials: 'same-origin', body: s.blob }).then(function (r) { return r.json(); });
      }).then(function (v) { if (!v || !v.ok) bad.push((f.name || 'photo') + ': ' + ((v && v.error) || 'failed')); })
        .catch(function (e) { bad.push((f.name || 'photo') + ': ' + (e.message || e)); })
        .then(function () { done++; next(); });
    }
    next();
  }

  // Back from Google's sign-in: ?gphotos=ok|denied|expired|failed|nokeys|noscope
  var GQ = { ok: ['Signed in to Google. Now press Open Google Photos and pick.', 'ok'], denied: ['Google sign-in was cancelled', 'err'], expired: ['Google sign-in took too long; try again', 'err'],
    failed: ['Google Photos did not start. The reason is under Google Photos below.', 'err'], nokeys: ['Set up Admin › Google Calendar first', 'err'],
    noscope: ['Google did not give access to pick photos; try again', 'err'] };
  var pending = new URLSearchParams(location.search).get('gphotos');
  if (pending) history.replaceState(null, '', location.pathname + location.hash);

  // ---- Admin > Photo Folders: folders under PHOTOS_ROOT shared with profiles ----
  var AF = null;
  function adminFolders() {
    var sec = $('#photoFoldersSec'); if (!sec) return;
    var head = '<h2><span class="grp">Admin</span>Photo Folders</h2>';
    if (!AF) sec.innerHTML = head + '<div class="card dim">Loading…</div>';
    getJson('/api/photos/folders').then(function (v) { if (v && v.ok) { AF = v; drawFolders(); } else sec.innerHTML = head + '<div class="card dim">' + esc((v && v.error) || 'Could not load') + '</div>'; })
      .catch(function () { sec.innerHTML = head + '<div class="card dim">Could not load</div>'; });
  }
  function drawFolders() {
    var sec = $('#photoFoldersSec'); if (!sec || !AF) return;
    var h = '<h2><span class="grp">Admin</span>Photo Folders</h2><div class="card"><div class="dim">Photo folders on the server, for the Photos background and the Photo widget. Map a share into the app at <code>' + esc(AF.root) + '</code> (for example <code>- /share/Photos:' + esc(AF.root) + ':ro</code> under volumes in Container Station), then add folders here and pick which profiles may use each. Each profile turns its folders on under Connections › Photos. Photos are sent full size, so very large originals load slowly on a Pi.</div>';
    if (!AF.rootOk) h += '<div class="dim" style="color:#e5a54b;margin-top:10px">' + esc(AF.root) + ' is not mapped in this app yet.</div>';
    h += '<div id="pfList" style="margin-top:10px">' + AF.folders.map(function (f) { return folderRow(f); }).join('') + '</div>';
    if (AF.rootOk) h += '<div class="row" style="margin-top:10px;align-items:flex-end"><div class="f"><label class="lbl">Add a folder</label><select id="pfNew"><option value="">Pick a folder…</option><option value="">(' + esc(AF.root) + ' itself)</option>' +
      AF.dirs.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + '</option>'; }).join('') + '</select></div><div class="f" style="flex:0 0 auto"><button class="btn" type="button" id="pfAdd">Add</button></div></div>';
    h += '<div class="dim" id="pfMsg" style="margin-top:12px">Changes here save as soon as you make them.</div></div>';
    // Storage limit for copies (uploads, Google Photos picks, Apple shared albums), per profile.
    h += '<div class="card"><div class="sh" style="margin-top:0;padding-top:0;border-top:0">Photo storage limit</div><div class="dim">The most space each profile\'s photo copies may use on the server: uploaded photos, photos copied from Google Photos and Apple shared albums. Plex libraries and the folders above are not copied and don\'t count. 0 = no limit.</div>' +
      '<div class="row" style="margin-top:10px;align-items:flex-end"><div class="f" style="flex:0 0 200px"><label class="lbl">Limit per profile (MB)</label><input type="number" id="pfCap" min="0" step="100" value="' + esc(AF.capMB) + '"></div></div>' +
      '<div class="dim" style="margin-top:8px">In use now: ' + (AF.usage || []).map(function (x) { return esc(x.label) + ' ' + size(x.used); }).join(' · ') + '</div></div>';
    sec.innerHTML = h;
    // Everything here saves as soon as it changes: adding or removing a folder, its name, its profile ticks and the
    // storage limit (this page used to have its own Save folders and Save limit buttons).
    function saveFolders() {
      collect(); $('#pfMsg', sec).textContent = 'Saving and reading the folders…';
      postJson('/api/photos/folders', { folders: AF.folders }).then(function (v) { if (v && v.ok) { AF = v; drawFolders(); var m = $('#pfMsg'); if (m) m.textContent = 'Saved ✓'; ST('Photo folders saved'); if (PROF) load(); } else { var m2 = $('#pfMsg'); if (m2) m2.textContent = (v && v.error) || 'Could not save'; } });
    }
    var add = $('#pfAdd', sec); if (add) add.addEventListener('click', function () {
      var sel = $('#pfNew', sec), rel = sel.value; if (sel.selectedIndex === 0) return;
      collect(); AF.folders.push({ id: '', name: rel ? rel.split('/').pop() : 'Photos', path: rel, users: AF.profiles.map(function (x) { return x.id; }) }); saveFolders();
    });
    [].slice.call(sec.querySelectorAll('[data-pfrm]')).forEach(function (b) { b.addEventListener('click', function () { collect(); AF.folders.splice(+b.getAttribute('data-pfrm'), 1); drawFolders(); saveFolders(); }); });
    [].slice.call(sec.querySelectorAll('.pfrow input')).forEach(function (e) { e.addEventListener('change', saveFolders); });
    $('#pfCap', sec).addEventListener('change', function () {
      var v = parseInt($('#pfCap', sec).value, 10); if (!(v >= 0)) { ST('The limit must be a number of MB (0 = no limit)', 'err'); return; }
      collect();
      postJson('/api/photos/folders', { capMB: v }).then(function (r) { if (r && r.ok) { var keep = AF.folders; AF = r; AF.folders = keep; drawFolders(); ST('Photo storage limit saved'); if (PROF) load(); } else ST((r && r.error) || 'Could not save', 'err'); });
    });
  }
  function folderRow(f, i) {
    i = AF.folders.indexOf(f);
    return '<div class="pfrow" data-pf="' + i + '" style="border-top:1px solid var(--line);padding:10px 0"><div class="row" style="align-items:flex-end"><div class="f"><label class="lbl">Name</label><input type="text" data-k="name" maxlength="60" value="' + esc(f.name) + '"></div>' +
      '<div class="f"><label class="lbl">Folder</label><div class="dim" style="padding:10px 0">' + esc(AF.root + (f.path ? '/' + f.path : '')) + (f.count != null ? ' · ' + f.count + ' photos' : '') + (f.error ? ' <span style="color:#e5a54b">' + esc(f.error) + '</span>' : '') + '</div></div>' +
      '<div class="f" style="flex:0 0 auto"><button class="btn danger" type="button" data-pfrm="' + i + '">Remove</button></div></div>' +
      '<div class="dim" style="margin-top:4px">Profiles: ' + AF.profiles.map(function (pr) { return '<label class="chk" style="display:inline-flex;margin-right:12px"><input type="checkbox" data-u="' + esc(pr.id) + '"' + ((f.users || []).indexOf(pr.id) >= 0 ? ' checked' : '') + '> ' + esc(pr.label) + '</label>'; }).join('') + '</div></div>';
  }
  function collect(skipLast) {
    var sec = $('#photoFoldersSec'); if (!sec || !AF) return;
    [].slice.call(sec.querySelectorAll('.pfrow')).forEach(function (row) {
      var f = AF.folders[+row.getAttribute('data-pf')]; if (!f) return;
      f.name = $('[data-k="name"]', row).value;
      f.users = [].slice.call(row.querySelectorAll('input[data-u]')).filter(function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-u'); });
    });
  }

  // ---- The "Photos" choice on the Background pages ----
  function sets() {
    var out = [['all', 'All photos'], ['uploads', 'Uploaded photos']];
    if (V) V.libraries.forEach(function (l) { if (l.on) out.push(['plex-' + l.key, 'Plex: ' + l.title]); });
    if (V) (V.folders || []).forEach(function (f) { if (f.on) out.push(['folder-' + f.id, 'Folder: ' + f.name]); });
    if (V) (V.apple || []).forEach(function (a) { out.push(['apple-' + a.id, 'Apple: ' + a.name]); });
    if (window.NPArtSettings) out = out.concat(NPArtSettings.sets());
    return out;
  }
  var LIVE = [];   // the selects filled so far, so a source turned on later shows up in them without a reload
  function fillSets(sel, value) {
    function fill() {
      if (sel.options.length) value = sel.value || value;
      var list = sets(), art = /^art-/.test(value || ''), known = art ? !window.NPArtSettings || NPArtSettings.ready() : !!V;
      if (value && !list.some(function (x) { return x[0] === value; })) list.push([value, !known ? 'Loading…' : art ? 'Art no longer turned on' : 'A source no longer turned on']);
      sel.innerHTML = list.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join('');
      sel.value = value || 'all';
      sel.dispatchEvent(new Event('npsets'));
    }
    fill(); if (!V) WAIT.push(fill);
    LIVE = LIVE.filter(function (x) { return x.fresh > Date.now() - 5000 || x.sel.isConnected; }); LIVE.push({ sel: sel, fill: fill, fresh: Date.now() });
  }
  function flush() { var w = WAIT; WAIT = []; w.forEach(function (f) { try { f(); } catch (e) {} }); refresh(); }
  function refresh() { LIVE = LIVE.filter(function (x) { return x.fresh > Date.now() - 5000 || x.sel.isConnected; }); LIVE.forEach(function (x) { try { x.fill(); } catch (e) {} }); }

  window.NPPhotoSettings = { show: show, fillSets: fillSets, refresh: refresh };
})();
