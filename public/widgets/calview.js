/* Week and Month calendar widgets: the profile's calendar as a wall calendar.
 *
 * Like every widget, the slot only gives it a place: it fills the box it is mounted in. Its look (panel, first day of
 * the week, event times) comes from Settings > Events ("Week and Month calendars"), delivered by /api/calendar.
 * Month + Day on one screen = Month in one slot and Events (Agenda) in another.
 *
 *   var w = NPCalView.mount(hostEl, { view: 'month' | 'week', token: fn, api: fn, override: { cals: [...] } });
 *   w.unmount();
 *
 * A wide slot shows the week as seven columns; a tall, narrow one as seven rows. A small Month slot shows dots
 * instead of titles. A day with more than fits ends in "+2 more".
 */
(function () {
  'use strict';
  var CSS = '' +
    '.npcv{position:absolute;inset:0;display:flex;align-items:stretch;justify-content:stretch;pointer-events:none;color:#f3eee8;font-family:inherit;--u:8px}' +
    '.npcv-card{position:relative;flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;box-sizing:border-box;padding:calc(var(--u)*2.6) calc(var(--u)*2.8);border-radius:calc(var(--u)*2.2)}' +
    '.npcv.bg-glass .npcv-card{background-color:var(--glass-bg,rgba(16,12,12,.34));background-image:var(--glass-sheen,none);-webkit-backdrop-filter:var(--glass-blur,blur(14px));backdrop-filter:var(--glass-blur,blur(14px));box-shadow:var(--glass-shadow,none)}' +
    '.npcv.bg-holiday .npcv-card{background-color:var(--holiday-base,#123b2a);background-image:var(--holiday-paper,none);box-shadow:var(--holiday-shadow,none)}' +
    '.npcv.bg-holiday .npcv-card::after{content:"";position:absolute;left:50%;top:0;width:calc(var(--u)*10);height:calc(var(--u)*7);transform:translate(-50%,-58%);background:var(--holiday-bow,none) center/contain no-repeat}' +
    '.lite .npcv.bg-glass .npcv-card{-webkit-backdrop-filter:none;backdrop-filter:none;background-color:var(--glass-bg-lite,rgba(16,12,12,.6))}' +
    '.npcv.bg-none .npcv-card{padding:0;text-shadow:0 2px 10px rgba(0,0,0,.6)}' +
    '.npcv-top{display:flex;align-items:baseline;gap:calc(var(--u)*1.6);margin:0 0 calc(var(--u)*1.6) calc(var(--u)*.4);flex:none}' +
    '.npcv-ttl{font-size:calc(var(--u)*3.6);font-weight:500;line-height:1.05;white-space:nowrap}' +
    '.npcv-sub{font-size:calc(var(--u)*2);opacity:.55;letter-spacing:.14em;text-transform:uppercase;font-weight:600;white-space:nowrap}' +
    '.npcv-wd{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));flex:none;margin-bottom:calc(var(--u)*.6)}' +
    '.npcv-wd span{font-size:calc(var(--u)*1.55);letter-spacing:.16em;text-transform:uppercase;opacity:.5;font-weight:600;padding-left:calc(var(--u)*.9)}' +
    '.npcv-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:calc(var(--u)*.45)}' +
    '.npcv-day{position:relative;min-width:0;min-height:0;overflow:hidden;border-radius:calc(var(--u)*1);background:rgba(255,255,255,.045);padding:calc(var(--u)*.7) calc(var(--u)*.8);display:flex;flex-direction:column;gap:calc(var(--u)*.35)}' +
    '.npcv-day.out{opacity:.38}.npcv-day.past .npcv-ev{opacity:.55}' +
    '.npcv-day.today{background:rgba(255,214,150,.13);box-shadow:inset 0 0 0 calc(var(--u)*.18) var(--accent,#f1cf73)}' +
    '.npcv-num{font-size:calc(var(--u)*1.9);font-weight:600;line-height:1;opacity:.85;flex:none;display:flex;align-items:center;gap:calc(var(--u)*.6)}' +
    '.npcv-day.today .npcv-num b{background:var(--accent,#f1cf73);color:#1b1410;border-radius:999px;padding:calc(var(--u)*.25) calc(var(--u)*.6);margin-left:calc(var(--u)*-.3)}' +
    '.npcv-num b{font-weight:700}.npcv-num small{font-size:.72em;letter-spacing:.12em;text-transform:uppercase;opacity:.6;font-weight:600}' +
    '.npcv-ev{display:flex;align-items:center;gap:calc(var(--u)*.55);font-size:calc(var(--u)*1.55);line-height:1.25;white-space:nowrap;overflow:hidden;min-width:0;flex:none}' +
    '.npcv-ev i{flex:none;width:calc(var(--u)*.75);height:calc(var(--u)*.75);border-radius:50%;background:var(--c,#8fa8f0)}' +
    '.npcv-ev em{font-style:normal;opacity:.6;font-variant-numeric:tabular-nums;flex:none}' +
    '.npcv-ev span{overflow:hidden;text-overflow:ellipsis;min-width:0}' +
    '.npcv-ev.ad{background:color-mix(in srgb,var(--c,#8fa8f0) 30%,transparent);border-radius:calc(var(--u)*.5);padding:0 calc(var(--u)*.5)}' +
    '.npcv-ev.ad i{display:none}' +
    '.npcv.notimes .npcv-ev em{display:none}' +
    '.npcv-ev.busy span{font-style:italic;opacity:.6}' +
    '.npcv-more{font-size:calc(var(--u)*1.4);opacity:.55;flex:none;padding-left:calc(var(--u)*.2)}' +
    '.npcv-dots{display:flex;flex-wrap:wrap;gap:calc(var(--u)*.4)}.npcv-dots i{width:calc(var(--u)*.8);height:calc(var(--u)*.8);border-radius:50%;background:var(--c,#8fa8f0)}' +
    // Week: seven columns, each a short agenda for its day; bigger type than Month.
    '.npcv.week .npcv-day{padding:calc(var(--u)*1.1) calc(var(--u)*1.1);gap:calc(var(--u)*.7)}' +
    '.npcv.week .npcv-num{font-size:calc(var(--u)*2.6);flex-direction:column;align-items:flex-start;gap:calc(var(--u)*.3);margin-bottom:calc(var(--u)*.5)}' +
    '.npcv.week .npcv-num small{font-size:calc(var(--u)*1.5)}' +
    '.npcv.week .npcv-day.today .npcv-num b{margin-left:calc(var(--u)*-.5)}' +
    '.npcv.week .npcv-ev{flex-direction:column;align-items:stretch;gap:0;white-space:normal;font-size:calc(var(--u)*1.75);border-left:calc(var(--u)*.4) solid var(--c,#8fa8f0);padding:calc(var(--u)*.3) 0 calc(var(--u)*.3) calc(var(--u)*.8);background:rgba(255,255,255,.05);border-radius:0 calc(var(--u)*.6) calc(var(--u)*.6) 0}' +
    '.npcv.week .npcv-ev i{display:none}.npcv.week .npcv-ev em{font-size:.78em}' +
    '.npcv.week .npcv-ev span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;white-space:normal}' +
    '.npcv.week .npcv-ev.ad{background:color-mix(in srgb,var(--c,#8fa8f0) 30%,transparent)}' +
    '.npcv.week .npcv-ev.now{background:rgba(255,214,150,.2)}' +
    '.npcv.week .npcv-none{font-size:calc(var(--u)*1.6);opacity:.35}' +
    // Week in a tall, narrow slot: seven rows, the date on the left and the events across.
    '.npcv.week.rows .npcv-grid{grid-template-columns:1fr;grid-auto-rows:minmax(0,1fr)}' +
    '.npcv.week.rows .npcv-day{flex-direction:row;align-items:flex-start;gap:calc(var(--u)*1.2)}' +
    '.npcv.week.rows .npcv-num{width:calc(var(--u)*7);flex:none}' +
    '.npcv.week.rows .npcv-evs{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(var(--u)*.5);overflow:hidden}' +
    '.npcv.week:not(.rows) .npcv-evs{display:flex;flex-direction:column;gap:calc(var(--u)*.7);min-height:0;overflow:hidden}' +
    '.npcv.week.rows .npcv-ev{flex-direction:row;align-items:baseline;gap:calc(var(--u)*.8)}' +
    '.npcv.week.rows .npcv-ev span{-webkit-line-clamp:1}' +
    '.npcv.mini .npcv-day{align-items:center;padding:calc(var(--u)*.6) calc(var(--u)*.3)}.npcv.mini .npcv-num{justify-content:center}.npcv.mini .npcv-dots{justify-content:center}' +
    '.npcv.mini .npcv-wd span{text-align:center;padding:0;letter-spacing:.05em}' +
    '.npcv.month .npcv-evs{display:flex;flex-direction:column;gap:calc(var(--u)*.35);min-height:0;overflow:hidden}' +
    '.npcv-note{margin:auto;font-size:calc(var(--u)*2.2);opacity:.6;text-align:center}';
  function injectCss() {
    if (document.getElementById('npcv-css')) return;
    var s = document.createElement('style'); s.id = 'npcv-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fmt(tz, opts) { try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: tz }, opts)); } catch (e) { return new Intl.DateTimeFormat('en-US', opts); } }
  function dayKeyOf(ms, tz) { var p = {}; fmt(tz, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; }); return p.year + '-' + p.month + '-' + p.day; }
  function kd(k) { var a = k.split('-').map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2])); }
  function addDayKey(k, n) { var t = kd(k); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function U(k, o) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'UTC' }, o)).format(kd(k)); }
  function timeStr(ms, tz, h24) {
    var s = fmt(tz, h24 ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : { hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
    return h24 ? s : s.replace(/:00(?=\s?[AP]M)/i, '').replace(/\s?([AP])M$/i, function (m, a) { return a.toLowerCase(); });
  }

  // Events per day key over [from, to] (inclusive); an event spanning days shows on each of them.
  function byDay(events, tz, from, to) {
    var out = {}, k;
    for (k = from; k <= to; k = addDayKey(k, 1)) out[k] = [];
    (events || []).forEach(function (e) {
      var sk = e.allDay ? e.sd : dayKeyOf(e.start, tz), ek = e.allDay ? addDayKey(e.ed, -1) : dayKeyOf(Math.max(e.start, e.end - 1), tz);
      for (var d = sk < from ? from : sk, n = 0; d <= ek && d <= to && n < 45; d = addDayKey(d, 1), n++) if (out[d]) out[d].push(e);
    });
    Object.keys(out).forEach(function (d) { out[d].sort(function (a, b) { return (b.allDay - a.allDay) || a.start - b.start; }); });
    return out;
  }
  function evEl(e, d, k, now, times) {
    var s = d.settings || {}, started = !e.allDay && dayKeyOf(e.start, d.tz) < k;
    var r = el('div', 'npcv-ev' + (e.allDay ? ' ad' : '') + (e.busy ? ' busy' : '') + (!e.allDay && e.start <= now && e.end > now ? ' now' : ''));
    r.style.setProperty('--c', e.color || '#8fa8f0');
    r.appendChild(el('i'));
    if (times && !e.allDay) r.appendChild(el('em', null, started ? 'cont.' : timeStr(e.start, d.tz, s.clock24)));
    r.appendChild(el('span', null, e.title));
    return r;
  }
  function dayCell(k, list, d, now, today, view, outMonth) {
    var s = d.settings || {}, c = el('div', 'npcv-day' + (k === today ? ' today' : '') + (k < today ? ' past' : '') + (outMonth ? ' out' : ''));
    var num = el('div', 'npcv-num');
    if (view === 'week') { num.appendChild(el('small', null, U(k, { weekday: 'short' }))); num.appendChild(el('b', null, U(k, { day: 'numeric' }))); }
    else num.appendChild(el('b', null, U(k, { day: 'numeric' }) === '1' ? U(k, { month: 'short', day: 'numeric' }) : U(k, { day: 'numeric' })));
    c.appendChild(num);
    var evs = el('div', 'npcv-evs'); c.appendChild(evs);
    list.forEach(function (e) { evs.appendChild(evEl(e, d, k, now, s.calTimes !== false)); });
    if (!list.length && view === 'week') evs.appendChild(el('div', 'npcv-none', '\u2014'));
    c._n = list.length; c._list = list;
    return c;
  }

  function render(root, d, view, wide) {
    root.textContent = '';
    var s = (d && d.settings) || {}, bgKey = s.calBg == null || s.calBg === 'same' ? s.bg : s.calBg;
    var pnl = window.NPPanelOf ? window.NPPanelOf(bgKey) : (bgKey === 'none' || bgKey === 'holiday' ? bgKey : 'glass');
    root.className = 'npcv ' + view + (view === 'week' && !wide ? ' rows' : '') + ' bg-' + (window.NPPanel ? window.NPPanel.layout(pnl) : pnl) + (window.NPPanel ? ' ' + window.NPPanel.cls(pnl) : '');
    var card = el('div', 'npcv-card'); root.appendChild(card);
    if (!d || d.status === 'off' || d.status === 'hidden' || d.status === 'unknown') { root.style.display = 'none'; return; }
    root.style.display = '';
    if (d.status === 'locked') { card.appendChild(el('div', 'npcv-note', 'Calendar: give this display its profile in Settings \u203a Displays')); return; }
    if (d.status === 'setup') { card.appendChild(el('div', 'npcv-note', 'Calendar: connect one in Settings \u203a Connections \u203a Calendar')); return; }
    var now = Date.now(), tz = d.tz, today = dayKeyOf(now, tz), ws = s.weekStart === 1 ? 1 : 0;
    var dow = kd(today).getUTCDay(), wk0 = addDayKey(today, -((dow - ws + 7) % 7));
    var top = el('div', 'npcv-top'); card.appendChild(top);
    var from, to, month = today.slice(0, 7);
    if (view === 'month') {
      var first = month + '-01', fd = (kd(first).getUTCDay() - ws + 7) % 7;
      from = addDayKey(first, -fd);
      var last = addDayKey(addDayKey(first, 32).slice(0, 7) + '-01', -1), rows = Math.ceil((fd + Number(last.slice(8))) / 7);
      to = addDayKey(from, rows * 7 - 1);
      top.appendChild(el('div', 'npcv-ttl', U(first, { month: 'long' })));
      top.appendChild(el('div', 'npcv-sub', U(first, { year: 'numeric' })));
    } else {
      var cal = s.weekMode === 'cal';
      from = cal ? wk0 : today; to = addDayKey(from, 6);
      top.appendChild(el('div', 'npcv-ttl', cal ? 'This week' : 'Next 7 days'));
      top.appendChild(el('div', 'npcv-sub', U(from, { month: 'short', day: 'numeric' }) + ' \u2013 ' + (from.slice(5, 7) === to.slice(5, 7) ? U(to, { day: 'numeric' }) : U(to, { month: 'short', day: 'numeric' }))));
    }
    if (view === 'month' || wide) {
      var wd = el('div', 'npcv-wd'); if (view === 'week') wd.style.display = 'none';
      for (var i = 0; i < 7; i++) wd.appendChild(el('span', null, U(addDayKey(from, i), { weekday: 'short' })));
      card.appendChild(wd);
    }
    var g = el('div', 'npcv-grid'), days = byDay(d.events, tz, from, to);
    if (view === 'month') g.style.gridTemplateRows = 'repeat(' + Math.round((kd(to) - kd(from)) / 864e5 + 1) / 7 + ',minmax(0,1fr))';
    else if (wide) g.style.gridTemplateRows = 'minmax(0,1fr)';
    for (var k = from; k <= to; k = addDayKey(k, 1)) g.appendChild(dayCell(k, days[k], d, now, today, view, view === 'month' && k.slice(0, 7) !== month));
    card.appendChild(g);
  }

  // A day with more events than fit: hide the rest and end with "+N more" (in a tiny Month cell, coloured dots).
  function fit(root) {
    [].forEach.call(root.querySelectorAll('.npcv-day'), function (c) {
      var evs = c.querySelector('.npcv-evs'); if (!evs || !c._n) return;
      var items = [].slice.call(evs.querySelectorAll('.npcv-ev')), lim = evs.clientHeight + 1;
      if (evs.scrollHeight <= lim && !c.closest('.mini')) return;
      var more = el('div', 'npcv-more'); evs.appendChild(more);
      for (var n = items.length - 1; n >= 0 && evs.scrollHeight > lim; n--) { items[n].style.display = 'none'; more.textContent = '+' + (items.length - n) + ' more'; }
      var shown = items.filter(function (x) { return x.style.display !== 'none'; }).length;
      if (!shown || c.closest('.mini')) { // too small for even one title: dots
        evs.textContent = ''; var dots = el('div', 'npcv-dots');
        c._list.slice(0, 8).forEach(function (e) { var i = el('i'); i.style.setProperty('--c', e.color || '#8fa8f0'); dots.appendChild(i); });
        evs.appendChild(dots);
      }
    });
  }

  function mount(host, opts) {
    opts = opts || {}; injectCss();
    var view = opts.view === 'week' ? 'week' : 'month';
    var root = el('div', 'npcv'); host.appendChild(root);
    var data = null, pollT = 0, drawT = 0, dead = false, ovr = opts.override || null, wide = true;
    function draw() {
      var r = host.getBoundingClientRect(); if (!r.width || !r.height) { render(root, shaped(), view, wide); return; }
      wide = r.width >= r.height * 1.1;
      // Type scales with the slot: a full screen reads from across the room, a small slot still fits its grid.
      // A Month in a tall, narrow slot keeps a calendar's shape (centred) instead of stretching its rows.
      var h = view === 'month' ? Math.min(r.height, r.width * 0.95) : r.height;
      var mini = view === 'month' && r.width < 760;
      var u = view === 'month' ? (mini ? Math.min(r.width / 48, h / 50) : Math.min(r.width / 80, h / 62)) : (wide ? Math.min(r.width / 145, h / 72) : Math.min(r.width / 46, h / 92));
      root.style.setProperty('--u', Math.max(3, u).toFixed(2) + 'px');
      render(root, shaped(), view, wide);
      // Too narrow for titles (a side slot): every day shows coloured dots instead.
      root.classList.toggle('mini', mini);
      // Narrow day cells (a portrait screen): the title matters more than the time.
      root.classList.toggle('notimes', view === 'month' && r.width < 1150);
      var card = root.firstChild; if (card) card.style.flex = h < r.height - 1 ? '0 0 ' + h.toFixed(0) + 'px' : '';
      root.style.flexDirection = 'column'; root.style.justifyContent = 'center';
      fit(root);
    }
    function shaped() {
      if (!(ovr && data)) return data;
      var cals = Array.isArray(ovr.cals) && ovr.cals.length ? ovr.cals : null;
      var evs = cals && Array.isArray(data.events) ? data.events.filter(function (x) { return !x.ck || cals.indexOf(x.ck) >= 0; }) : data.events;
      return Object.assign({}, data, { events: evs });
    }
    var lastW = 0, lastH = 0;
    function resized() { var r = host.getBoundingClientRect(); if (Math.abs(r.width - lastW) < 1 && Math.abs(r.height - lastH) < 1) return; lastW = r.width; lastH = r.height; if (data) draw(); }
    var ro = window.ResizeObserver ? new ResizeObserver(resized) : null; if (ro) ro.observe(host); else window.addEventListener('resize', resized);
    function url() { var p = '/api/calendar?view=grid' + (opts.user ? '&user=' + encodeURIComponent(opts.user) : ''); return opts.api ? opts.api(p) : p; }
    function poll() {
      if (dead) return;
      var hdr = {}; try { var t = opts.token && opts.token(); if (t) hdr['X-Device-Token'] = t; } catch (e) {}
      fetch(url(), { cache: 'no-store', credentials: 'same-origin', headers: hdr })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (dead) return; data = d; draw(); })
        .catch(function () {})
        .then(function () { if (!dead) pollT = setTimeout(poll, (data && data.status === 'loading') ? 5000 : 120000); });
    }
    if (opts.data) { data = opts.data; draw(); } else poll();
    drawT = setInterval(function () { if (data) draw(); }, 60000); // today moves at midnight; the Now highlight
    return {
      el: root,
      refresh: function () { clearTimeout(pollT); poll(); },
      setOverride: function (o) { ovr = o || null; if (data) draw(); },
      unmount: function () { dead = true; clearTimeout(pollT); clearInterval(drawT); if (ro) ro.disconnect(); else window.removeEventListener('resize', resized); root.remove(); },
    };
  }
  window.NPCalView = { mount: mount };
})();
