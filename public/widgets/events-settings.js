/* public/widgets/events-settings.js: Connections > Calendar (connection, calendars, privacy), Idle Mode > Events (the widget's
 * look) and the admin's Google Calendar page.
 * Kept out of config.html's main script: config.html only adds the two pages' empty sections, their nav links and one
 * call, NPCalSettings.show(profile, me, setStatus), whenever the picked profile changes.
 * Everything here saves straight to /api/calendar/* as soon as it changes (no Save button of its own), not through the
 * main Save settings button.
 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ME = { role: 'user' }, PROF = null, ST = function () {}, V = null, preview = null, appInfo = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getJson(url) { return fetch(url, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.json(); }); }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Network error' }; });
  }
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function ago(ms) { if (!ms) return 'never'; var m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; }

  // ---------------- Connections > Calendar (connection, calendars, privacy) and Idle Mode > Events (the widget's look) ----
  var HEAD_CAL = '<h2><span class="grp">Connections</span>Calendar</h2>', HEAD_EV = '<h2><span class="grp">Idle Mode</span>Events</h2>';
  function profilePages() {
    var cs = $('#calSec'), es = $('#eventsSec'); if (!cs || !es) return;
    if (!PROF || !PROF.id) { cs.innerHTML = HEAD_CAL + '<div class="card dim">Save this profile first.</div>'; es.innerHTML = HEAD_EV + '<div class="card dim">Save this profile first.</div>'; return; }
    cs.innerHTML = HEAD_CAL + '<div class="card dim">Loading…</div>'; es.innerHTML = HEAD_EV + '<div class="card dim">Loading…</div>';
    getJson('/api/calendar/settings?user=' + encodeURIComponent(PROF.id)).then(function (v) { if (v && v.ok) { V = v; draw(); } else { cs.querySelector('.card').textContent = es.querySelector('.card').textContent = (v && v.error) || 'Could not load'; } })
      .catch(function () { cs.querySelector('.card').textContent = 'Could not load'; });
  }
  function status() {
    if (!V.google.connected && !(V.ical || []).length) return 'No calendar connected yet.';
    return (V.lastRefresh ? V.count + ' event(s) around this month, checked ' + ago(V.lastRefresh) + '.' : '') + (V.error ? ' Problem: ' + esc(V.error) : '');
  }
  function draw() { drawCal(); drawEvents(); drawCalViews(); }
  function drawCal() {
    var sec = $('#calSec'), s = V.settings, g = V.google, h = HEAD_CAL;
    h += '<div class="card"><div class="dim" style="margin-bottom:6px">This profile\'s calendar, for the Events widget (put Events in a slot on a screen\'s Layout, under Screens). You sign in to Google once here; the displays never do.</div>' +
      '<div class="sh">Google Calendar</div>';
    if (!g.ready) h += '<div class="dim">' + (ME.role === 'admin' ? 'Set up Google sign-in once under <a href="#gcal" style="color:var(--accent)">Admin &gt; Google Calendar</a> first. Or use an iCal address below.' : 'The admin needs to set up Google sign-in first. You can use an iCal address below meanwhile.') + '</div>';
    else if (!g.connected) h += '<div class="gperson" style="border-top:0"><span class="dim st">' + esc(g.error || 'Not connected.') + '</span><button class="btn" type="button" id="evConnect">Connect Google Calendar</button></div>';
    else {
      h += '<div class="gperson" style="border-top:0"><span class="st">Connected' + (g.email ? ' as <b>' + esc(g.email) + '</b>' : '') + '</span><button class="btn ghost" type="button" id="evConnect">Reconnect</button><button class="btn danger" type="button" id="evDisconnect">Disconnect</button></div>';
      if (g.error) h += '<div class="dim" style="color:#e5a54b">' + esc(g.error) + '</div>';
      h += '<div class="lbl" style="margin-top:10px">Calendars to show</div>' + ((g.calendars || []).length ? (g.calendars || []).map(function (c) {
        return '<label class="chk" style="display:flex;margin:6px 0"><input type="checkbox" data-cal="' + esc(c.id) + '"' + (c.on ? ' checked' : '') + '> <span style="width:10px;height:10px;border-radius:50%;background:' + esc(c.color) + '"></span> ' + esc(c.summary) + (c.primary ? ' <span class="dim">(main)</span>' : '') + '</label>';
      }).join('') : '<div class="dim">Press Refresh now to list your calendars.</div>');
      h += '<label class="chk" style="margin-top:8px"><input type="checkbox" data-k="hideDeclined"' + (s.hideDeclined ? ' checked' : '') + '> Hide events I declined</label>';
    }
    h += '<div class="sh">iCal addresses</div><div class="dim">Any calendar app\'s private iCal (.ics) link. In Google Calendar: Settings › your calendar › Integrate calendar › <b>Secret address in iCal format</b>. Google updates these links slowly (sometimes hours), so Connect Google Calendar is fresher. Keep the link secret: anyone with it can read that calendar.</div>' +
      '<div id="evIcal" style="margin-top:10px">' + (V.ical || []).map(function (c, i) {
        return '<div class="row" data-ical="' + esc(c.id) + '" style="align-items:flex-end;margin-top:8px"><div class="f" style="flex:0 1 200px"><label class="lbl">Name</label><input type="text" data-f="label" maxlength="60" value="' + esc(c.label) + '"></div>' +
          '<div class="f" style="flex:0 0 70px"><label class="lbl">Colour</label><input type="color" data-f="color" value="' + esc(c.color || ['#f4b860', '#7cc4a8', '#8fa8f0', '#e58b9b', '#c49cf0', '#6cc7e0'][i % 6]) + '"></div>' +
          '<div class="f"><label class="lbl">Address</label><input type="text" data-f="url" placeholder="' + esc(c.hint) + ' (saved; paste to replace)"></div>' +
          '<div style="flex:0 0 auto"><button class="btn danger" type="button" data-rm="1">Remove</button></div>' +
          (c.error ? '<div class="dim" style="flex-basis:100%;color:#e5a54b">' + esc(c.error) + '</div>' : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="row" style="align-items:flex-end;margin-top:12px"><div class="f" style="flex:0 1 200px"><label class="lbl">Name (optional)</label><input type="text" id="evNewLabel" maxlength="60"></div>' +
      '<div class="f"><label class="lbl">New iCal address</label><input type="text" id="evNewUrl" placeholder="https://calendar.google.com/calendar/ical/…/basic.ics" autocomplete="off" spellcheck="false"></div></div></div>';
    // Privacy
    h += '<div class="card"><div class="sh" style="margin-top:0;padding-top:0;border-top:0">Privacy</div>' +
      '<div class="dim">Events never show on a public link. They only show on displays given this profile in Admin &gt; Displays, displays paired for remote control, and browsers signed in here. Events marked private in the calendar always show as “Busy”.</div>' +
      '<div class="row" style="margin-top:12px"><div class="f" style="flex:0 1 340px"><label class="lbl">On this profile\'s displays, show</label><select data-k="privacy">' +
      opt('full', 'Event titles', s.privacy) + opt('busy', 'Times only (“Busy”)', s.privacy) + opt('off', 'Nothing', s.privacy) + '</select></div></div>';
    if ((V.displays || []).length) {
      h += '<div style="margin-top:12px">' + V.displays.map(function (d) {
        return '<div class="gperson"><span class="nm">' + esc(d.name) + '</span><span class="dim st">' + (d.assigned ? 'Given this profile' : 'Showing this profile, not assigned: events stay hidden here until it is') + '</span>' +
          '<select data-disp="' + esc(d.id) + '">' + opt('', 'Same as above', d.privacy) + opt('full', 'Event titles', d.privacy) + opt('busy', 'Busy only', d.privacy) + opt('off', 'Nothing', d.privacy) + '</select></div>';
      }).join('') + '</div>';
    }
    h += '</div>' + saveBar('cal');
    sec.innerHTML = h; wire(sec, 'cal');
  }
  function drawEvents() {
    var sec = $('#eventsSec'), s = V.settings, h = HEAD_EV;
    h += '<div class="card"><div class="dim">How the Events widget looks. This look is shared by every screen except Now Playing. Which calendars this screen shows is just below. Connecting calendars and privacy are under <a href="#calendar" style="color:var(--accent)">Connections &gt; Calendar</a>.</div>' +
      '<div class="row" style="margin-top:14px">' +
      '<div class="f"><label class="lbl">Style</label><select data-k="style">' + opt('both', 'Next up + Agenda', s.style) + opt('next', 'Next up', s.style) + opt('agenda', 'Agenda', s.style) + opt('ticker', 'One line', s.style) + '</select></div>' +
      '<div class="f"><label class="lbl">Show</label><select data-k="range">' + opt('today', 'Today', s.range) + opt('2d', 'Today and tomorrow', s.range) + opt('7d', 'Next 7 days', s.range) + '</select></div>' +
      '<div class="f" style="flex:0 1 140px"><label class="lbl">Most events</label><select data-k="max">' + [3, 4, 5, 6, 8, 10, 12].map(function (n) { return opt(String(n), String(n), String(s.max)); }).join('') + '</select></div>' +
      '<div class="f" style="flex:0 1 200px"><label class="lbl">Panel</label><select data-k="bg">' + opt('', 'Same as profile', s.bg || '') + (window.NP_PANEL_OPTS || [['none', 'None'], ['glass', 'Frosted Glass']]).map(function (o) { return opt(o[0], o[1], s.bg); }).join('') + '</select></div>' +
      '</div><div class="row" style="margin-top:12px;gap:22px">' +
      '<label class="chk"><input type="checkbox" data-k="dots"' + (s.dots ? ' checked' : '') + '> Calendar colour dots</label>' +
      '<label class="chk"><input type="checkbox" data-k="clock24"' + (s.clock24 ? ' checked' : '') + '> 24-hour times</label>' +
      '<label class="chk"><input type="checkbox" data-k="showAllDay"' + (s.showAllDay ? ' checked' : '') + '> All-day events</label>' +
      '</div>' +
      '<div class="sh">Preview</div><div id="evPrev" style="position:relative;height:360px;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 30% 30%,#3b2a4a,#12101a 70%)"><div id="evPrevBox" style="position:absolute;inset:24px 18%"></div></div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px"><button class="btn ghost" type="button" data-refresh="ev">Refresh now</button>' +
      '<span class="dim" data-msg="ev">' + status() + '</span></div>' +
      '<div class="dim" style="margin-top:6px">Shows this profile\'s real events, in its time zone (' + esc(V.tz) + '). Changes here save as soon as you make them.</div></div>';
    sec.innerHTML = h; wire(sec, 'ev');
    mountPreview();
  }
  // Week and Month calendars: their own widgets ("Week calendar" / "Month calendar" in a slot), one look for every
  // screen, in its own section (page cal-views) so it shows on any screen whose layout uses either. Saves on change.
  function drawCalViews() {
    var sec = $('#cvSec'); if (!sec || !V) return;
    var s = V.settings, ws = String(s.weekStart || 0), h = '<h2><span class="grp">Widgets</span>Week and Month calendars</h2>';
    h += '<div class="card"><div class="dim">How the Week calendar and Month calendar widgets look. For a month and today side by side, use a two-slot layout with Month calendar in one slot and Events in the other. Which calendars show is set per screen with Events.</div>' +
      '<div class="row" style="margin-top:14px">' +
      '<div class="f" style="flex:0 1 200px"><label class="lbl">Week starts on</label><select data-k="weekStart">' + opt('0', 'Sunday', ws) + opt('1', 'Monday', ws) + '</select></div>' +
      '<div class="f" style="flex:0 1 240px"><label class="lbl">Week calendar shows</label><select data-k="weekMode">' + opt('next7', 'Today and the next 6 days', s.weekMode || 'next7') + opt('cal', 'This week (' + (ws === '1' ? 'Mon' : 'Sun') + ' to ' + (ws === '1' ? 'Sun' : 'Sat') + ')', s.weekMode || 'next7') + '</select></div>' +
      '<div class="f" style="flex:0 1 220px"><label class="lbl">Panel</label><select data-k="calBg">' + opt('same', 'Same as Events', s.calBg || 'same') + opt('', 'Same as profile', s.calBg == null ? 'same' : s.calBg) + (window.NP_PANEL_OPTS || [['none', 'None'], ['glass', 'Frosted Glass']]).map(function (o) { return opt(o[0], o[1], s.calBg); }).join('') + '</select></div>' +
      '</div><div class="row" style="margin-top:12px;gap:22px"><label class="chk"><input type="checkbox" data-k="calTimes"' + (s.calTimes !== false ? ' checked' : '') + '> Show start times</label></div>' +
      '<div class="sh">Preview</div><div style="display:flex;gap:12px;flex-wrap:wrap">' +
      '<div style="position:relative;flex:1 1 420px;height:300px;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 30% 30%,#3b2a4a,#12101a 70%)"><div id="cvPrevMonth" style="position:absolute;inset:14px"></div></div>' +
      '<div style="position:relative;flex:1 1 420px;height:300px;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 30% 30%,#2a3b4a,#10121a 70%)"><div id="cvPrevWeek" style="position:absolute;inset:14px"></div></div>' +
      '</div><div class="dim" data-msg="cv" style="margin-top:6px">Changes here save as soon as you make them.</div></div>';
    sec.innerHTML = h;
    var msg = $('[data-msg="cv"]', sec);
    sec.querySelectorAll('[data-k]').forEach(function (e) {
      e.addEventListener('change', function () {
        msg.textContent = 'Saving…';
        postJson('/api/calendar/settings', collect(sec)).then(function (v) {
          if (v && v.ok) { V = v; drawCalViews(); var m = $('[data-msg="cv"]'); if (m) m.textContent = 'Saved ✓'; } else msg.textContent = (v && v.error) || 'Could not save';
        });
      });
    });
    mountCalPreview();
  }
  var cvPrev = [];
  function mountCalPreview() {
    cvPrev.forEach(function (w) { w.unmount(); }); cvPrev = [];
    if (window.NPCalView) [['month', '#cvPrevMonth'], ['week', '#cvPrevWeek']].forEach(function (x) { var b = $(x[1]); if (b) cvPrev.push(window.NPCalView.mount(b, { view: x[0], user: PROF.id })); });
  }
  function saveBar(k) {
    return '<div class="card"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn ghost" type="button" data-refresh="' + k + '">Refresh now</button>' +
      '<span class="dim" data-msg="' + k + '">' + status() + '</span></div></div>';
  }
  function collect(sec) {
    var s = {}, b = { user: PROF.id, settings: s };
    sec.querySelectorAll('[data-k]').forEach(function (e) { var k = e.getAttribute('data-k'); s[k] = e.type === 'checkbox' ? e.checked : e.value; });
    var ds = sec.querySelectorAll('[data-disp]'); if (ds.length) { b.displays = {}; ds.forEach(function (e) { b.displays[e.getAttribute('data-disp')] = e.value; }); }
    var cals = sec.querySelectorAll('[data-cal]'); if (cals.length) { b.cals = []; cals.forEach(function (e) { if (e.checked) b.cals.push(e.getAttribute('data-cal')); }); }
    if ($('#evIcal', sec)) {
      b.ical = [];
      sec.querySelectorAll('[data-ical]').forEach(function (r) { b.ical.push({ id: r.getAttribute('data-ical'), label: r.querySelector('[data-f=label]').value, color: r.querySelector('[data-f=color]').value, url: r.querySelector('[data-f=url]').value.trim() }); });
      var nu = $('#evNewUrl', sec).value.trim(); if (nu) b.ical.push({ url: nu, label: $('#evNewLabel', sec).value });
    }
    return b;
  }
  function wire(sec, k) {
    var msg = $('[data-msg="' + k + '"]', sec);
    var c = $('#evConnect', sec); if (c) c.onclick = function () { location.href = '/calendar/connect?user=' + encodeURIComponent(PROF.id); };
    var d = $('#evDisconnect', sec); if (d) d.onclick = function () {
      if (!confirm('Disconnect Google Calendar from this profile? Its displays stop showing those events.')) return;
      postJson('/api/calendar/disconnect', { user: PROF.id }).then(function (v) { if (v && v.ok) { V = v; draw(); ST('Google Calendar disconnected', 'ok'); } else ST((v && v.error) || 'Could not disconnect', 'err'); });
    };
    // The Events look saves as soon as it changes, like the rest of Settings appears to: picking a Background (or
    // style, range...) and then using the page's main Save button used to lose it, because that button only saves
    // the profile, not the calendar settings.
    if (k === 'ev') sec.querySelectorAll('[data-k]').forEach(function (e) {
      e.addEventListener('change', function () {
        msg.textContent = 'Saving…';
        postJson('/api/calendar/settings', collect(sec)).then(function (v) {
          if (v && v.ok) { V = v; msg.textContent = 'Saved ✓'; mountPreview(); }
          else msg.textContent = (v && v.error) || 'Could not save';
        });
      });
    });
    // Connections > Calendar: ticking a calendar, Hide declined and the privacy picks save at once too. They used to
    // wait for this section's own Save button, so ticking one and then pressing the page's main Save settings lost it
    // (that button only saves the profile).
    if (k === 'cal') {
      var seq = 0;
      sec.querySelectorAll('[data-cal],[data-k],[data-disp]').forEach(function (e) {
        e.addEventListener('change', function () {
          var b = collect(sec), n = ++seq; delete b.ical;
          msg.textContent = 'Saving…';
          postJson('/api/calendar/settings', b).then(function (v) {
            if (n !== seq) return;
            if (v && v.ok) { V = v; msg.textContent = 'Saved ✓ ' + status(); drawEvents(); drawCalViews(); if (window.NP_EVCAL_SET) window.NP_EVCAL_SET(v); }
            else msg.textContent = (v && v.error) || 'Could not save';
          }).catch(function () { if (n === seq) msg.textContent = 'Could not save'; });
        });
      });
    }
    // iCal addresses save as soon as a name, colour or address changes, or one is removed (this section used to have its
    // own Save button for them). A new address saves when its box loses focus; the list then redraws with it in.
    if (k === 'cal' && $('#evIcal', sec)) {
      var saveIcal = function (redraw) {
        msg.textContent = 'Saving…';
        postJson('/api/calendar/settings', collect(sec)).then(function (v) {
          if (v && v.ok) {
            V = v; if (window.NP_EVCAL_SET) window.NP_EVCAL_SET(v);
            if (redraw) { draw(); ST('Calendar saved ✓', 'ok'); } else { msg.textContent = 'Saved ✓ ' + status(); drawEvents(); drawCalViews(); }
          } else { msg.textContent = (v && v.error) || 'Could not save'; ST((v && v.error) || 'Could not save', 'err'); }
        });
      };
      sec.querySelectorAll('[data-ical] [data-f]').forEach(function (e) {
        e.addEventListener('change', function () { saveIcal(e.getAttribute('data-f') === 'url' && !!e.value.trim()); });
      });
      sec.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { b.closest('[data-ical]').remove(); saveIcal(true); }; });
      var nu = $('#evNewUrl', sec), nl = $('#evNewLabel', sec);
      nu.addEventListener('change', function () { if (nu.value.trim()) saveIcal(true); });
      nl.addEventListener('change', function () { if (nu.value.trim()) saveIcal(true); });
    }
    $('[data-refresh="' + k + '"]', sec).onclick = function () {
      msg.textContent = 'Checking…';
      postJson('/api/calendar/refresh', { user: PROF.id }).then(function (v) { if (v && v.ok) { V = v; draw(); var m = $('[data-msg="' + k + '"]'); if (m) m.textContent = v.message || ''; } else msg.textContent = (v && (v.message || v.error)) || 'Could not refresh'; });
    };
  }
  function mountPreview() {
    if (preview) { preview.unmount(); preview = null; }
    var box = $('#evPrevBox'); if (!box || !window.NPEvents) return;
    preview = window.NPEvents.mount(box, { user: PROF.id });
  }

  // ---------------- Admin > Google Calendar ----------------
  function adminPage() {
    var sec = $('#gcalSec'); if (!sec || ME.role !== 'admin') return;
    getJson('/api/calendar/app').then(function (a) { appInfo = a; drawAdmin(); }).catch(function () {});
  }
  function drawAdmin() {
    var sec = $('#gcalSec'), a = appInfo || {}, redir = a.redirectUri || (location.origin + '/calendar/callback');
    var httpBad = !a.redirectUri && location.protocol === 'http:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    sec.innerHTML = '<h2>Google Calendar</h2><div class="card">' +
      '<div class="muted">Lets each profile connect its Google Calendar for the Idle Mode Events widget. This server uses its own free Google Cloud project, set up once, about 10 minutes. You don\'t need Google\'s app review for a household: people just see a “Google hasn\'t verified this app” screen once when they connect. No Google project? Each profile can paste a private iCal address on its Events page instead.</div>' +
      '<div class="dim" style="margin-top:8px">' + (a.ready ? 'Ready. ' + ((a.connected || []).length ? (a.connected || []).length + ' profile(s) connected: ' + (a.connected || []).map(function (c) { return esc(c.label) + (c.email ? ' (' + esc(c.email) + ')' : ''); }).join(', ') + '.' : 'No profile connected yet: each person connects on their Connections › Calendar page.') : 'Not set up yet.') + '</div>' +
      '<div class="sh">1. The address Google sends people back to</div><div class="urlbar"><code id="gcRedir">' + esc(redir) + '</code><button class="btn ghost" type="button" id="gcCopy">Copy</button></div>' +
      (httpBad ? '<div class="dim" style="color:#e5a54b;margin-top:8px">You opened Settings over plain http. Google only accepts https addresses (or localhost), so open Settings from your https address, or set GOOGLE_REDIRECT_URI on the server.</div>' : '') +
      '<div class="sh">2. Make the Google Cloud project</div><ol class="gsteps dim">' +
      '<li>Open <a href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noopener">console.cloud.google.com</a>, sign in with any Google account and create a project, for example “Now Playing”.</li>' +
      '<li>Open <a href="https://console.cloud.google.com/apis/library/calendar-json.googleapis.com" target="_blank" rel="noopener">Google Calendar API</a> (with that project picked at the top) and press <b>Enable</b>.</li>' +
      '<li>For picking photos from Google Photos (Connections › Photos), also open <a href="https://console.cloud.google.com/apis/library/photospicker.googleapis.com" target="_blank" rel="noopener">Google Photos Picker API</a> and press <b>Enable</b>. Already set up? Just do this step; nothing else changes.</li>' +
      '<li>Open <a href="https://console.cloud.google.com/auth/overview" target="_blank" rel="noopener">Google Auth Platform</a> and press <b>Get started</b>. App name: “Mantel”. Support email: yours. Audience: <b>External</b>. Contact email: yours. Agree and <b>Create</b>.</li>' +
      '<li>Go to <b>Audience</b> and press <b>Publish app</b>, then <b>Confirm</b>. This matters: in “Testing”, Google ends every sign-in after 7 days. Leave it unverified; that\'s fine for your household.</li>' +
      '<li>Go to <b>Clients</b> › <b>Create client</b>. Application type: <b>Web application</b>. Name: anything. Under <b>Authorized redirect URIs</b> press <b>Add URI</b> and paste the address from step 1. Press <b>Create</b>.</li>' +
      '<li>Copy the <b>Client ID</b> and <b>Client secret</b> it shows.</li></ol>' +
      '<div class="sh">3. Paste them here</div><div class="row" style="align-items:flex-end">' +
      '<div class="f"><label class="lbl">Client ID</label><input type="text" id="gcId" autocomplete="off" spellcheck="false" value="' + esc(a.clientId || '') + '"' + (a.fromEnv ? ' disabled' : '') + '></div>' +
      '<div class="f"><label class="lbl">Client secret</label><input type="password" id="gcSecret" autocomplete="new-password" spellcheck="false" placeholder="' + (a.hasSecret ? 'Saved (paste a new one to replace it)' : '') + '"' + (a.fromEnv ? ' disabled' : '') + '></div>' +
      '</div>' +
      '<div class="dim" id="gcMsg" style="margin-top:8px">' + (a.fromEnv ? 'Set on the server with GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET.' : 'Saves as soon as you paste them.') + '</div>' +
      '<div class="sh">4. Connect each person</div><div class="dim">Each person opens their profile\'s <b>Connections › Calendar</b> page and presses <b>Connect Google Calendar</b>. On “Google hasn\'t verified this app”, press <b>Advanced</b> › <b>Go to Now Playing</b>, then allow it to see calendars. It only gets read access, and the displays never sign in.</div>' +
      '</div>';
    $('#gcCopy').onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(redir); ST('Redirect URI copied', 'ok'); };
    // The keys save as soon as either box changes (no Save button). A new Client ID waits for its secret.
    var saveKeys = function () {
      var id = $('#gcId').value.trim(), sec2 = $('#gcSecret').value.trim();
      if (id === (a.clientId || '') && !sec2) return;
      if (id && !sec2 && !a.hasSecret) { $('#gcMsg').textContent = 'Now paste the Client secret. It saves as soon as you do.'; return; }
      if (a.clientId && id !== a.clientId && !confirm('Changing the Client ID disconnects everyone\'s Google Calendar. Continue?')) { $('#gcId').value = a.clientId; return; }
      $('#gcMsg').textContent = 'Saving…';
      postJson('/api/calendar/app', { clientId: id, clientSecret: sec2 }).then(function (r) {
        if (r && r.ok) { adminPage(); ST(id ? 'Google keys saved ✓' : 'Google keys removed', 'ok'); } else $('#gcMsg').textContent = (r && r.error) || 'Could not save';
      });
    };
    if (!a.fromEnv) ['#gcId', '#gcSecret'].forEach(function (k) { $(k).addEventListener('change', saveKeys); });
  }

  // Back from Google's sign-in: ?gcal=ok|denied|expired|failed|nokeys|noscope
  var GQ = { ok: ['Google Calendar connected ✓', 'ok'], denied: ['Google sign-in was cancelled', 'err'], expired: ['Google sign-in took too long or was opened in another browser; try again', 'err'],
    failed: ['Google sign-in failed. Check the redirect address and keys under Admin › Google Calendar', 'err'], nokeys: ['Set up Admin › Google Calendar first', 'err'],
    noscope: ['Google didn\'t give calendar access. Connect again and tick “See your calendars”', 'err'] };
  var pending = new URLSearchParams(location.search).get('gcal');
  if (pending) history.replaceState(null, '', location.pathname + location.hash);

  window.NPCalSettings = {
    show: function (profile, me, setStatus) {
      PROF = profile; ME = me || ME; ST = setStatus || ST;
      profilePages();
      if (ME.role === 'admin' && !appInfo) adminPage(); else if (ME.role === 'admin') drawAdmin();
      if (pending && GQ[pending]) { var m = GQ[pending]; pending = null; setTimeout(function () { ST(m[0], m[1]); }, 50); }
    },
  };
})();
