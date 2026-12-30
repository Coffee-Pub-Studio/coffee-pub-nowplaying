/* Events widget (Idle Mode): upcoming calendar events for the display's profile.
 *
 * A widget owns its own look. A slot only gives it a place: the widget sizes itself to the box it is mounted in and
 * centres itself there. Its style (Next up / Agenda / Both / Ticker), range, glass background, colour dots and clock
 * format come from the profile's Settings > Idle Mode > Events page, delivered with the events by /api/calendar.
 *
 *   var w = NPEvents.mount(hostEl, { user: 'thomas', token: function(){ return deviceToken; }, api: function(path){ return url; } });
 *   w.unmount();
 *
 * Privacy is decided by the server: a display that isn't allowed gets nothing; "Busy" mode sends no titles at all.
 */
(function () {
  'use strict';
  var CSS = '' +
    '.npev{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;color:#f3eee8;font-family:inherit;--u:8px}' +
    '.npev-in{width:100%;max-height:100%;display:flex;flex-direction:column;gap:calc(var(--u)*2.4);box-sizing:border-box}' +
    '.npev-card{box-sizing:border-box;padding:calc(var(--u)*3.2) calc(var(--u)*3.6);border-radius:calc(var(--u)*2.2);min-width:0}' +
    // Frosted Glass comes from the page's shared --glass-* values, so it matches the clock and the fact cards.
    '.npev.bg-glass .npev-card{background-color:var(--glass-bg,rgba(16,12,12,.34));background-image:var(--glass-sheen,none);-webkit-backdrop-filter:var(--glass-blur,blur(14px));backdrop-filter:var(--glass-blur,blur(14px));box-shadow:var(--glass-shadow,none)}' +
    // Holiday comes from the page's shared --holiday-* values (the same present as the clock and the fact cards).
    '.npev.bg-holiday .npev-card{position:relative;background-color:var(--holiday-base,#123b2a);background-image:var(--holiday-paper,none);box-shadow:var(--holiday-shadow,none)}' +
    '.npev.bg-holiday .npev-card:first-child::after{content:"";position:absolute;left:50%;top:0;width:calc(var(--u)*10);height:calc(var(--u)*7);transform:translate(-50%,-58%);background:var(--holiday-bow,none) center/contain no-repeat;pointer-events:none}' +
    '.npev.bg-holiday .npev-row.now{background:rgba(241,207,115,.14)}' +
    '.lite .npev.bg-glass .npev-card{-webkit-backdrop-filter:none;backdrop-filter:none;background-color:var(--glass-bg-lite,rgba(16,12,12,.6))}' +
    '.npev.bg-none .npev-card{text-shadow:0 2px 10px rgba(0,0,0,.55)}' +
    '.npev-h{margin:0 0 calc(var(--u)*1.3);font-size:calc(var(--u)*1.9);letter-spacing:.16em;text-transform:uppercase;opacity:.55;font-weight:600}' +
    '.npev-h+.npev-h,.npev-row+.npev-h{margin-top:calc(var(--u)*2.2)}' +
    '.npev-big{font-size:calc(var(--u)*4.2);line-height:1.1;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.npev-sub{font-size:calc(var(--u)*2.3);opacity:.6;margin-top:calc(var(--u)*.5)}' +
    '.npev-row{display:grid;grid-template-columns:calc(var(--u)*10.5) calc(var(--u)*1.1) 1fr;align-items:center;gap:calc(var(--u)*1.5);padding:calc(var(--u)*1.05) 0;border-top:1px solid rgba(255,255,255,.08);font-size:calc(var(--u)*2.7);min-width:0}' +
    '.npev-h+.npev-row{border-top:0}' +
    '.npev.nodots .npev-row{grid-template-columns:calc(var(--u)*10.5) 1fr}.npev.nodots .npev-dot{display:none}' +
    '.npev-tm{opacity:.65;font-variant-numeric:tabular-nums;font-size:calc(var(--u)*2.4);white-space:nowrap}' +
    '.npev-dot{width:calc(var(--u)*1.1);height:calc(var(--u)*1.1);border-radius:50%}' +
    '.npev-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.npev-t small{display:block;font-size:.66em;opacity:.5}' +
    '.npev-row.now{background:rgba(255,200,120,.12);border-radius:calc(var(--u)*1.2);padding-left:calc(var(--u)*1.2);padding-right:calc(var(--u)*1.2);margin:0 calc(var(--u)*-1.2);border-top-color:transparent}' +
    '.npev-busy{font-style:italic;opacity:.6}' +
    '.npev-empty{font-size:calc(var(--u)*2.6);opacity:.6}' +
    '.npev-tick{display:flex;align-items:center;gap:calc(var(--u)*1.6);font-size:calc(var(--u)*3);white-space:nowrap;overflow:hidden}' +
    '.npev-tick .npev-tm{font-size:calc(var(--u)*2.6)}' +
    '.npev-note{font-size:calc(var(--u)*2);opacity:.5;text-align:center}';
  function injectCss() {
    if (document.getElementById('npev-css')) return;
    var s = document.createElement('style'); s.id = 'npev-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function fmt(tz, opts) { try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: tz }, opts)); } catch (e) { return new Intl.DateTimeFormat('en-US', opts); } }
  function dayKeyOf(ms, tz) { var p = {}; fmt(tz, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; }); return p.year + '-' + p.month + '-' + p.day; }
  function addDayKey(k, n) { var a = k.split('-').map(Number), t = new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)); return t.toISOString().slice(0, 10); }
  function timeStr(ms, tz, h24, ampm) {
    var s = fmt(tz, h24 ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : { hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
    return ampm || h24 ? s : s.replace(/\s?[AP]M$/i, '');
  }
  function dayLabel(k, today, tz) {
    if (k === today) return 'Today';
    if (k === addDayKey(today, 1)) return 'Tomorrow';
    var a = k.split('-').map(Number);
    return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(a[0], a[1] - 1, a[2])));
  }
  function untilStr(ms) {
    var m = Math.round(ms / 60000);
    if (m < 1) return 'now'; if (m < 60) return 'in ' + m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    if (h < 6) return 'in ' + h + ' h' + (r >= 5 ? ' ' + r + ' min' : '');
    return '';
  }

  // Events per day (an event spanning days shows on each of them), from today on.
  function byDay(d, now) {
    var tz = d.tz, today = dayKeyOf(now, tz), out = {}, order = [];
    var days = d.settings.range === 'today' ? 1 : d.settings.range === '2d' ? 2 : 7;
    for (var i = 0; i < days; i++) { var k = addDayKey(today, i); out[k] = []; order.push(k); }
    (d.events || []).forEach(function (e) {
      var sk = e.allDay ? e.sd : dayKeyOf(e.start, tz), ek = e.allDay ? addDayKey(e.ed, -1) : dayKeyOf(Math.max(e.start, e.end - 1), tz);
      for (var k = sk < today ? today : sk, n = 0; k <= ek && n < 8; k = addDayKey(k, 1), n++) if (out[k]) out[k].push(e);
    });
    return { today: today, order: order, out: out };
  }
  function nextEvent(d, now) {
    var ev = (d.events || []).filter(function (e) { return !e.allDay && e.start > now; });
    return ev[0] || null;
  }

  function rowFor(e, d, now, todayKey, dayK) {
    var r = el('div', 'npev-row'), s = d.settings, tz = d.tz;
    var live = !e.allDay && e.start <= now && e.end > now;
    if (live) r.classList.add('now');
    var started = !e.allDay && dayKeyOf(e.start, tz) < dayK;
    r.appendChild(el('span', 'npev-tm', e.allDay || started ? 'All day' : (live ? 'Now' : timeStr(e.start, tz, s.clock24))));
    var dot = el('span', 'npev-dot'); dot.style.background = e.color || '#8fa8f0'; r.appendChild(dot);
    var t = el('span', 'npev-t' + (e.busy ? ' npev-busy' : ''), e.title);
    if (live) t.appendChild(el('small', null, 'until ' + timeStr(e.end, tz, s.clock24)));
    r.appendChild(t);
    return r;
  }
  function agendaCard(d, now, skip) {
    var c = el('div', 'npev-card'), g = byDay(d, now), max = d.settings.max || 6, shown = 0;
    g.order.forEach(function (k) {
      var list = g.out[k].filter(function (e) { return e !== skip && (e.allDay || e.end > now); });
      if (!list.length && k !== g.today) return;
      if (shown >= max) return;
      c.appendChild(el('div', 'npev-h', dayLabel(k, g.today, d.tz)));
      if (!list.length) { c.appendChild(el('div', 'npev-empty', skip ? 'Nothing else today' : 'Nothing on the calendar')); return; }
      list.forEach(function (e) { if (shown++ < max) c.appendChild(rowFor(e, d, now, g.today, k)); });
    });
    return c;
  }
  function nextCard(d, now, e) {
    var c = el('div', 'npev-card'), s = d.settings;
    if (!e) { c.appendChild(el('div', 'npev-h', 'Next up')); c.appendChild(el('div', 'npev-empty', 'Nothing coming up')); return c; }
    var u = untilStr(e.start - now), k = dayKeyOf(e.start, d.tz), today = dayKeyOf(now, d.tz);
    c.appendChild(el('div', 'npev-h', 'Next up' + (u ? ' \u00b7 ' + u : '')));
    c.appendChild(el('div', 'npev-big' + (e.busy ? ' npev-busy' : ''), e.title));
    c.appendChild(el('div', 'npev-sub', (k === today ? '' : dayLabel(k, today, d.tz) + ', ') + timeStr(e.start, d.tz, s.clock24, true) + (e.cal ? ' \u00b7 ' + e.cal : '')));
    return c;
  }
  function tickerCard(d, now) {
    var c = el('div', 'npev-card tk'), row = el('div', 'npev-tick'), e = nextEvent(d, now) || (d.events || []).filter(function (x) { return x.end > now; })[0];
    if (!e) { row.appendChild(el('span', 'npev-empty', 'Nothing on the calendar')); c.appendChild(row); return c; }
    var today = dayKeyOf(now, d.tz), k = e.allDay ? e.sd : dayKeyOf(e.start, d.tz);
    row.appendChild(el('span', 'npev-tm', (k === today ? '' : dayLabel(k, today, d.tz) + ' ') + (e.allDay ? 'All day' : timeStr(e.start, d.tz, d.settings.clock24, true))));
    if (d.settings.dots) { var dot = el('span', 'npev-dot'); dot.style.background = e.color || '#8fa8f0'; row.appendChild(dot); }
    row.appendChild(el('span', 'npev-t' + (e.busy ? ' npev-busy' : ''), e.title));
    c.appendChild(row); return c;
  }

  function render(root, inner, d) {
    inner.textContent = '';
    var s = (d && d.settings) || {};
    var pnl = window.NPPanelOf ? window.NPPanelOf(s.bg) : (s.bg === 'none' || s.bg === 'holiday' ? s.bg : 'glass');
    root.className = 'npev bg-' + (window.NPPanel ? window.NPPanel.layout(pnl) : pnl) + (window.NPPanel ? ' ' + window.NPPanel.cls(pnl) : '') + (s.dots === false ? ' nodots' : '');
    if (!d || d.status === 'off' || d.status === 'hidden' || d.status === 'unknown') { root.style.display = 'none'; return; }
    root.style.display = '';
    if (d.status === 'locked') { inner.appendChild(el('div', 'npev-note', 'Calendar: give this display its profile in Settings \u203a Displays')); return; }
    if (d.status === 'setup') { inner.appendChild(el('div', 'npev-note', 'Calendar: connect one in Settings \u203a General \u203a Calendar')); return; }
    var now = Date.now(), st = s.style || 'both';
    if (st === 'ticker') { inner.appendChild(tickerCard(d, now)); return; }
    var nx = nextEvent(d, now);
    if (st === 'next' || st === 'both') inner.appendChild(nextCard(d, now, nx));
    if (st === 'agenda' || st === 'both') inner.appendChild(agendaCard(d, now, st === 'both' ? nx : null));
  }

  function mount(host, opts) {
    opts = opts || {}; injectCss();
    var root = el('div', 'npev'), inner = el('div', 'npev-in'); root.appendChild(inner); host.appendChild(root);
    var data = null, pollT = 0, drawT = 0, dead = false;
    // Size to the slot: start from its box, shrink until everything fits, but not below a readable size; past that,
    // drop the last rows (a short slot shows fewer events rather than tiny text).
    function size() {
      var r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
      var tick = !!inner.querySelector('.npev-tick');
      var u = Math.max(3, tick ? Math.min(r.width / 40, r.height / 8) : Math.min(r.width / 62, r.height / 38)), floor = Math.min(u, Math.max(4, r.width / 95));
      root.style.setProperty('--u', u.toFixed(2) + 'px');
      for (var i = 0; i < 4 && inner.scrollHeight > r.height + 1 && u > floor; i++) {
        u = Math.max(floor, u * Math.min(0.97, (r.height / inner.scrollHeight) * 0.99));
        root.style.setProperty('--u', u.toFixed(2) + 'px');
      }
      for (var n = 0; n < 40 && inner.scrollHeight > r.height + 1; n++) {
        var rows = inner.querySelectorAll('.npev-row'); if (rows.length < 2) break;
        var last = rows[rows.length - 1], prev = last.previousElementSibling; last.remove();
        if (prev && prev.classList.contains('npev-h') && !(prev.nextElementSibling && prev.nextElementSibling.classList.contains('npev-row'))) prev.remove();
      }
    }
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(host); else window.addEventListener('resize', size); size();
    function url() {
      var p = '/api/calendar' + (opts.user ? '?user=' + encodeURIComponent(opts.user) : '');
      return opts.api ? opts.api(p) : p;
    }
    function poll() {
      if (dead) return;
      var hdr = {}; try { var t = opts.token && opts.token(); if (t) hdr['X-Device-Token'] = t; } catch (e) {}
      fetch(url(), { cache: 'no-store', credentials: 'same-origin', headers: hdr })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (dead) return; data = d; draw(data); size(); })
        .catch(function () { /* keep showing the last events */ })
        .then(function () { if (!dead) pollT = setTimeout(poll, (data && data.status === 'loading') ? 5000 : 60000); });
    }
    // opts.override: settings that win over the profile's (Now Playing's own copy of the Events settings).
    var ovr = opts.override || null;
    // ovr.cals (calendar keys) = show only those calendars; empty or missing = all.
    function draw(d) {
      if (!(ovr && d)) return render(root, inner, d);
      var cals = Array.isArray(ovr.cals) && ovr.cals.length ? ovr.cals : null;
      var evs = cals && Array.isArray(d.events) ? d.events.filter(function (x) { return !x.ck || cals.indexOf(x.ck) >= 0; }) : d.events;
      render(root, inner, Object.assign({}, d, { events: evs, settings: Object.assign({}, d.settings || {}, ovr) }));
    }
    if (opts.data) { data = opts.data; draw(data); size(); } else poll();
    drawT = setInterval(function () { if (data) { draw(data); size(); } }, 30000); // "in 12 min", Now highlight
    return {
      el: root,
      refresh: function () { clearTimeout(pollT); poll(); },
      setOverride: function (o) { ovr = o || null; if (data) { draw(data); size(); } },
      unmount: function () { dead = true; clearTimeout(pollT); clearInterval(drawT); if (ro) ro.disconnect(); else window.removeEventListener('resize', size); root.remove(); },
    };
  }
  window.NPEvents = { mount: mount };
})();
