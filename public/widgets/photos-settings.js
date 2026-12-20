/* public/widgets/photos-settings.js: Connections > Photos (where a profile's photos come from, and the uploaded photos).
 * config.html adds the page's empty section (#photoSec), its nav link and calls NPPhotoSettings.show(profile, me,
 * setStatus) whenever the picked profile changes. The Background pages ask NPPhotoSettings.fillSets(select, value) for
 * the "Photos" choices (All photos, Uploaded photos, each Plex library ticked here).
 * Everything here saves straight to /api/photos/* (photos.js on the server), not through the main Save.
 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var PROF = null, ST = function () {}, V = null, WAIT = [], busy = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getJson(url) { return fetch(url, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.json(); }); }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Network error' }; });
  }
  var HEAD = '<h2><span class="grp">Connections</span>Photos</h2>';

  function show(u, me, setStatus) {
    ST = setStatus || ST;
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
  function thumb(f) {
    return '<div class="phth" data-id="' + esc(f.id) + '"><img loading="lazy" alt="" src="/api/photo?user=' + encodeURIComponent(PROF.id) + '&id=' + encodeURIComponent(f.id) + '&w=320"><button type="button" class="phdel" title="Delete this photo" aria-label="Delete">×</button></div>';
  }
  function draw() {
    var sec = $('#photoSec'); if (!sec || !V) return;
    var h = HEAD + '<div class="card"><div class="dim" style="margin-bottom:6px">Photos for the Photos background and the Photo widget. Pick which photos each screen shows on its Background page (All photos, Uploaded photos, or one Plex library). Only displays allowed to show this profile get them.</div>';
    h += '<div class="sh">Plex photo libraries</div>';
    if (!V.plexReady) h += '<div class="dim">This server is not connected to Plex.</div>';
    else if (!V.libraries.length) h += '<div class="dim">' + (V.plexError ? 'Could not read Plex: ' + esc(V.plexError) : 'Plex has no photo libraries.') + ' <a href="#" id="phRefresh" style="color:var(--accent)">Look again</a></div>';
    else h += V.libraries.map(function (l) {
      return '<label class="chk" style="display:flex;margin:6px 0"><input type="checkbox" data-lib="' + esc(l.key) + '"' + (l.on ? ' checked' : '') + '> ' + esc(l.title) +
        (l.on && l.count != null ? ' <span class="dim">(' + l.count + ' photo' + (l.count === 1 ? '' : 's') + ')</span>' : '') + (l.error ? ' <span class="dim" style="color:#e5a54b">' + esc(l.error) + '</span>' : '') + '</label>';
    }).join('');
    h += '<div class="sh">Uploaded photos</div>';
    if (!V.canUpload) h += '<div class="dim">Uploads need a data folder (DATA_DIR) on the server.</div>';
    else {
      h += '<label class="chk" style="margin-bottom:10px"><input type="checkbox" id="phUseUp"' + (V.uploads ? ' checked' : '') + '> Include them in “All photos”</label>' +
        '<div class="row" style="align-items:center;gap:10px"><button class="btn" type="button" id="phAdd">Add photos…</button><input type="file" id="phFiles" accept="image/jpeg,image/png,image/webp,image/heic,image/*" multiple style="display:none">' +
        '<span class="dim" id="phProg">' + V.files.length + ' uploaded. Photos are shrunk to 2560 pixels before they are sent.</span></div>' +
        '<div class="phgrid">' + V.files.slice().reverse().map(thumb).join('') + '</div>';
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
    var uu = $('#phUseUp', sec); if (uu) uu.addEventListener('change', function () {
      postJson('/api/photos/settings', { user: PROF.id, uploads: uu.checked }).then(function (v) { if (v && v.ok) { V = v; ST('Saved'); } else ST((v && v.error) || 'Could not save'); });
    });
    var pa = $('#phAdd', sec); if (pa) pa.addEventListener('click', function () { var f = $('#phFiles', sec); if (f) f.click(); });
    var fi = $('#phFiles', sec); if (fi) fi.addEventListener('change', function () { var list = [].slice.call(fi.files || []); fi.value = ''; upload(list); });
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

  // ---- The "Photos" choice on the Background pages ----
  function sets() {
    var out = [['all', 'All photos'], ['uploads', 'Uploaded photos']];
    if (V) V.libraries.forEach(function (l) { if (l.on) out.push(['plex-' + l.key, 'Plex: ' + l.title]); });
    return out;
  }
  function fillSets(sel, value) {
    function fill() {
      var list = sets(); if (value && !list.some(function (x) { return x[0] === value; })) list.push([value, 'A Plex library no longer ticked']);
      sel.innerHTML = list.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join('');
      sel.value = value || 'all';
    }
    fill(); if (!V) WAIT.push(fill);
  }
  function flush() { var w = WAIT; WAIT = []; w.forEach(function (f) { try { f(); } catch (e) {} }); }

  window.NPPhotoSettings = { show: show, fillSets: fillSets };
})();
