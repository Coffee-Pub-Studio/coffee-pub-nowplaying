'use strict';

/**
 * Calendar events for the Idle Mode Events widget.
 *
 * Each profile can show events from:
 *   * Google Calendar: the person signs in once from Settings (normal web OAuth, read-only scope). The refresh token
 *     stays in DATA_DIR/calendar.json on this server; displays never sign in. The admin pastes the Google Cloud
 *     project's OAuth client ID and secret (Settings > Google Calendar, or GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).
 *   * Secret iCal addresses (any calendar app's private .ics link). No Google project needed, but Google refreshes
 *     those feeds slowly (minutes to hours). Recurring events are expanded here (RRULE, EXDATE, RDATE, RECURRENCE-ID).
 *
 * Privacy: unlike weather, events are never public. /api/calendar answers only a signed-in browser (the profile's own
 * sign-in or admin), a display paired to the profile, or a display the admin gave this profile in Settings > Displays.
 * Each profile picks what its displays show (full titles / "Busy" only / off), and can override that per display.
 * Events marked private in the calendar always show as "Busy".
 *
 * Endpoints (wired from server.js):
 *   GET  /api/calendar?user=             events for the Events widget (gated, see above)
 *   GET  /api/calendar/settings?user=    the profile's Events settings, sources and displays (sign-in)
 *   POST /api/calendar/settings          save them (sign-in; a person only their own profile)
 *   POST /api/calendar/refresh           fetch a profile's events now and report what was found (sign-in)
 *   POST /api/calendar/app               Google OAuth client ID / secret (admin)
 *   GET  /calendar/connect?user=, /calendar/callback   connect a profile's Google account (sign-in)
 *   POST /api/calendar/disconnect        forget a profile's Google account (sign-in)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const GOOGLE_AUTH = process.env.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN = process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token';
const GOOGLE_REVOKE = process.env.GOOGLE_REVOKE_URL || 'https://oauth2.googleapis.com/revoke';
const GCAL_API = process.env.GOOGLE_CALENDAR_API_URL || 'https://www.googleapis.com/calendar/v3';
const GCAL_SCOPE = 'https://www.googleapis.com/auth/calendar.readonly';
// Google Photos Picker (photos.js): a one-off sign-in with this scope, through the same Google app and callback.
const GPHOTOS_SCOPE = 'https://www.googleapis.com/auth/photospicker.mediaitems.readonly';
const REFRESH_MS = Math.max(120000, parseInt(process.env.CALENDAR_REFRESH_MS || '600000', 10)); // 10 min (+ jitter)
const ICAL_REFRESH_MS = Math.max(300000, parseInt(process.env.ICAL_REFRESH_MS || '900000', 10)); // 15 min
const WINDOW_DAYS = 8;          // today + the next 7 days
const MAX_ICAL = 6, MAX_ICS_BYTES = 5 * 1024 * 1024;
const COLORS = ['#f4b860', '#7cc4a8', '#8fa8f0', '#e58b9b', '#c49cf0', '#6cc7e0', '#e0a46c', '#a3c76c'];

const STYLES = ['next', 'agenda', 'both', 'ticker'];
const RANGES = ['today', '2d', '7d'];
const PRIVACY = ['full', 'busy', 'off'];
// Events panel: '' = the profile's Panel Style, or an override ('none', 'glass', a theme panel id).
const BGS = ['', 'glass', 'none', 'holiday'];
function defaultSettings() {
  return { enabled: false, style: 'both', range: '2d', max: 6, bg: '', dots: true, clock24: false, privacy: 'full', hideDeclined: true, showAllDay: true,
    weekStart: 0, weekMode: 'next7', calBg: 'same', calTimes: true };
}
function normSettings(s) {
  const d = defaultSettings(); s = (s && typeof s === 'object') ? s : {};
  return {
    enabled: s.enabled == null ? d.enabled : !!s.enabled,
    style: STYLES.includes(s.style) ? s.style : d.style,
    range: RANGES.includes(s.range) ? s.range : d.range,
    max: Math.max(1, Math.min(12, parseInt(s.max, 10) || d.max)),
    // Saved before panels (no bgV): Frosted Glass was the default, so it now follows the profile's Panel Style.
    bg: s.bgV == null && (s.bg === 'glass' || s.bg == null) ? '' : (BGS.includes(s.bg) || /^[a-z0-9-]+\/[a-z0-9-]+$/.test(s.bg || '') ? s.bg : d.bg), bgV: 2,
    dots: s.dots == null ? d.dots : !!s.dots,
    clock24: !!s.clock24,
    privacy: PRIVACY.includes(s.privacy) ? s.privacy : d.privacy,
    hideDeclined: s.hideDeclined == null ? d.hideDeclined : !!s.hideDeclined,
    showAllDay: s.showAllDay == null ? d.showAllDay : !!s.showAllDay,
    // Week and Month calendars: first day of the week (0 = Sunday, 1 = Monday), panel ('same' = the Events panel), times.
    weekStart: String(s.weekStart) === '1' ? 1 : 0,
    // Week calendar: 'next7' = today and the next six days; 'cal' = the calendar week holding today.
    weekMode: s.weekMode === 'cal' ? 'cal' : 'next7',
    calBg: BGS.includes(s.calBg) || /^[a-z0-9-]+\/[a-z0-9-]+$/.test(s.calBg || '') ? s.calBg : 'same',
    calTimes: s.calTimes == null ? d.calTimes : !!s.calTimes,
  };
}
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const color = (c, i) => (/^#[0-9a-fA-F]{6}$/.test(String(c || '')) ? String(c).toLowerCase() : COLORS[(i || 0) % COLORS.length]);

// ---------------------------------------------------------------------------------------------------------------
// Time zones (Intl only, no tz database of our own)
// ---------------------------------------------------------------------------------------------------------------
const fmtCache = new Map();
function zoneFmt(tz) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    fmtCache.set(tz, f);
  }
  return f;
}
function validZone(tz) { try { zoneFmt(tz); return true; } catch (e) { return false; } }
// Wall-clock fields of a UTC instant in a zone.
function partsIn(ms, tz) {
  const o = {};
  for (const p of zoneFmt(tz).formatToParts(new Date(ms))) if (p.type !== 'literal') o[p.type] = parseInt(p.value, 10);
  return { y: o.year, mo: o.month, d: o.day, h: o.hour === 24 ? 0 : o.hour, mi: o.minute, s: o.second };
}
function offsetAt(ms, tz) { const p = partsIn(ms, tz); return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000; }
// A wall-clock time in a zone -> UTC ms (a time skipped by DST moves forward, like calendar apps do).
function zonedToUtc(y, mo, d, h, mi, s, tz) {
  const guess = Date.UTC(y, mo - 1, d, h, mi, s);
  if (tz === 'UTC') return guess;
  const a = guess - offsetAt(guess - 43200000, tz), b = guess - offsetAt(guess + 43200000, tz);
  const fits = (t) => { const p = partsIn(t, tz); return p.h === h && p.mi === mi && p.d === d; };
  const fa = fits(a), fb = fits(b);
  if (fa && fb) return Math.min(a, b); // repeated hour (clocks go back): the first one
  if (fa) return a; if (fb) return b;
  return Math.max(a, b);               // skipped hour (clocks go forward): later, like calendar apps
}
function dayKey(y, mo, d) { return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
// The span the Week/Month calendars can show: a week before the 1st of today's month to 7 weeks after it.
function grid(t) { return { from: addDays(t.y, t.mo, 1, -7), to: addDays(t.y, t.mo, 1, 49) }; }
function todayIn(tz, now) { const p = partsIn(now, tz); return { y: p.y, mo: p.mo, d: p.d }; }
function addDays(y, mo, d, n) { const t = new Date(Date.UTC(y, mo - 1, d + n)); return { y: t.getUTCFullYear(), mo: t.getUTCMonth() + 1, d: t.getUTCDate() }; }

// Outlook / Exchange feeds use Windows zone names; map the common ones.
const WIN_TZ = {
  'Pacific Standard Time': 'America/Los_Angeles', 'Mountain Standard Time': 'America/Denver', 'US Mountain Standard Time': 'America/Phoenix',
  'Central Standard Time': 'America/Chicago', 'Eastern Standard Time': 'America/New_York', 'Alaskan Standard Time': 'America/Anchorage',
  'Hawaiian Standard Time': 'Pacific/Honolulu', 'Atlantic Standard Time': 'America/Halifax', 'Newfoundland Standard Time': 'America/St_Johns',
  'Canada Central Standard Time': 'America/Regina', 'GMT Standard Time': 'Europe/London', 'Greenwich Standard Time': 'Atlantic/Reykjavik',
  'W. Europe Standard Time': 'Europe/Berlin', 'Romance Standard Time': 'Europe/Paris', 'Central Europe Standard Time': 'Europe/Budapest',
  'Central European Standard Time': 'Europe/Warsaw', 'E. Europe Standard Time': 'Europe/Chisinau', 'FLE Standard Time': 'Europe/Kiev',
  'GTB Standard Time': 'Europe/Bucharest', 'Russian Standard Time': 'Europe/Moscow', 'India Standard Time': 'Asia/Kolkata',
  'China Standard Time': 'Asia/Shanghai', 'Tokyo Standard Time': 'Asia/Tokyo', 'Korea Standard Time': 'Asia/Seoul', 'Singapore Standard Time': 'Asia/Singapore',
  'AUS Eastern Standard Time': 'Australia/Sydney', 'E. Australia Standard Time': 'Australia/Brisbane', 'Cen. Australia Standard Time': 'Australia/Adelaide',
  'W. Australia Standard Time': 'Australia/Perth', 'New Zealand Standard Time': 'Pacific/Auckland', 'UTC': 'UTC', 'Coordinated Universal Time': 'UTC',
};
function resolveZone(tzid, fallback) {
  if (!tzid) return fallback;
  let z = String(tzid).replace(/^"|"$/g, '').trim();
  if (WIN_TZ[z]) return WIN_TZ[z];
  if (validZone(z)) return z;
  const m = z.match(/([A-Za-z]+\/[A-Za-z_+-]+(?:\/[A-Za-z_+-]+)?)$/); // "/mozilla.org/20050126_1/America/New_York"
  if (m && validZone(m[1])) return m[1];
  return fallback;
}

// ---------------------------------------------------------------------------------------------------------------
// iCalendar (RFC 5545) parsing and recurrence expansion: the parts calendar apps actually produce.
// ---------------------------------------------------------------------------------------------------------------
function unescapeText(v) { return String(v).replace(/\\([\\;,nN])/g, (m, c) => (c === 'n' || c === 'N') ? '\n' : c); }
function parseLine(line) {
  // NAME;P1=a;P2="b:c":value
  let i = 0, inQ = false;
  for (; i < line.length; i++) { const c = line[i]; if (c === '"') inQ = !inQ; else if (c === ':' && !inQ) break; }
  const head = line.slice(0, i), value = line.slice(i + 1);
  const parts = head.match(/(?:[^;"]+|"[^"]*")+/g) || [''];
  const params = {};
  for (const p of parts.slice(1)) { const k = p.indexOf('='); if (k > 0) params[p.slice(0, k).toUpperCase()] = p.slice(k + 1).replace(/^"|"$/g, ''); }
  return { name: parts[0].toUpperCase(), params, value };
}
// Returns the VEVENTs as arrays of { name, params, value }, plus the calendar's own name / zone.
function parseIcs(text) {
  const lines = String(text).replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const events = []; let cur = null, depth = 0, calName = '', calTz = '';
  for (const raw of lines) {
    if (!raw) continue;
    const ln = parseLine(raw);
    if (ln.name === 'BEGIN') { if (ln.value.toUpperCase() === 'VEVENT' && !cur) { cur = []; depth = 0; } else if (cur) depth++; continue; }
    if (ln.name === 'END') { if (cur && depth === 0 && ln.value.toUpperCase() === 'VEVENT') { events.push(cur); cur = null; } else if (cur) depth--; continue; }
    if (cur) { if (depth === 0) cur.push(ln); }
    else if (ln.name === 'X-WR-CALNAME') calName = unescapeText(ln.value);
    else if (ln.name === 'X-WR-TIMEZONE') calTz = ln.value.trim();
  }
  return { events, calName, calTz };
}
// A DATE / DATE-TIME value -> { allDay, y, mo, d, h, mi, s, tz } (tz 'UTC' for ...Z, the TZID's zone, else floating).
function parseDateVal(value, params, fallbackTz) {
  const v = String(value || '').trim();
  let m = v.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m || (params && params.VALUE === 'DATE' && (m = v.match(/^(\d{4})(\d{2})(\d{2})/)))) return { allDay: true, y: +m[1], mo: +m[2], d: +m[3], h: 0, mi: 0, s: 0, tz: fallbackTz };
  m = v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/);
  if (!m) return null;
  const tz = m[7] ? 'UTC' : resolveZone(params && params.TZID, fallbackTz);
  return { allDay: false, y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5], s: +(m[6] || 0), tz };
}
function dvMs(dv) { return zonedToUtc(dv.y, dv.mo, dv.d, dv.h, dv.mi, dv.s, dv.tz); }
function parseDuration(v) {
  const m = String(v || '').match(/^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!m) return null;
  const ms = ((+(m[2] || 0) * 7 + +(m[3] || 0)) * 86400 + +(m[4] || 0) * 3600 + +(m[5] || 0) * 60 + +(m[6] || 0)) * 1000;
  return m[1] === '-' ? -ms : ms;
}
const WD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
function parseRrule(v) {
  const r = {};
  for (const kv of String(v || '').split(';')) { const i = kv.indexOf('='); if (i > 0) r[kv.slice(0, i).toUpperCase()] = kv.slice(i + 1); }
  const ints = (s) => String(s || '').split(',').map((x) => parseInt(x, 10)).filter((n) => isFinite(n) && n !== 0);
  const out = {
    freq: String(r.FREQ || '').toUpperCase(), interval: Math.max(1, parseInt(r.INTERVAL, 10) || 1),
    count: r.COUNT ? Math.max(0, parseInt(r.COUNT, 10) || 0) : 0, until: r.UNTIL || '',
    byday: String(r.BYDAY || '').split(',').map((s) => { const m = s.trim().toUpperCase().match(/^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/); return m ? { n: m[1] ? parseInt(m[1], 10) : 0, wd: WD[m[2]] } : null; }).filter(Boolean),
    bymonthday: ints(r.BYMONTHDAY), bymonth: ints(r.BYMONTH).filter((n) => n >= 1 && n <= 12), bysetpos: ints(r.BYSETPOS),
    wkst: WD[String(r.WKST || 'MO').toUpperCase()] != null ? WD[String(r.WKST || 'MO').toUpperCase()] : 1,
    unsupported: !!(r.BYYEARDAY || r.BYWEEKNO || r.BYHOUR || r.BYMINUTE || r.BYSECOND),
  };
  return ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(out.freq) ? out : null;
}
const dim = (y, mo) => new Date(Date.UTC(y, mo, 0)).getUTCDate();
const wdOf = (y, mo, d) => new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
const dayNum = (y, mo, d) => Math.floor(Date.UTC(y, mo - 1, d) / 86400000);
// Candidate days of one month for MONTHLY / YEARLY rules.
function monthDays(y, mo, rr, startD, ordinalScope) {
  const n = dim(y, mo); let days;
  const md = rr.bymonthday.map((x) => (x > 0 ? x : n + 1 + x)).filter((x) => x >= 1 && x <= n);
  if (rr.byday.length) {
    days = [];
    for (const b of rr.byday) {
      const all = []; for (let d = 1; d <= n; d++) if (wdOf(y, mo, d) === b.wd) all.push(d);
      if (!b.n || ordinalScope !== 'month') days.push(...all);
      else { const pick = b.n > 0 ? all[b.n - 1] : all[all.length + b.n]; if (pick) days.push(pick); }
    }
    if (rr.bymonthday.length) days = days.filter((d) => md.includes(d));
  } else if (rr.bymonthday.length) days = md;
  else days = startD <= n ? [startD] : [];
  days = [...new Set(days)].sort((a, b) => a - b);
  return days;
}
function applySetpos(list, rr) {
  if (!rr.bysetpos.length || !list.length) return list;
  const out = []; for (const p of rr.bysetpos) { const x = p > 0 ? list[p - 1] : list[list.length + p]; if (x != null) out.push(x); }
  return [...new Set(out)].sort((a, b) => (a.y - b.y) || (a.mo - b.mo) || (a.d - b.d));
}
// Days (y, mo, d) of a rule's occurrences, in order, from the start until a day after `endDay` (a day number).
// Calls visit(day) for each; visit returns false to stop. Skips ahead when the rule has no COUNT.
function eachRuleDay(start, rr, endDay, fromDay, visit) {
  const sDay = dayNum(start.y, start.mo, start.d);
  const SAFE = 4000; let guard = 0;
  const ok = (c) => dayNum(c.y, c.mo, c.d) >= sDay;
  if (rr.freq === 'DAILY') {
    let k = 0;
    if (!rr.count && fromDay > sDay) k = Math.max(0, Math.floor((fromDay - sDay) / rr.interval) - 1);
    for (; guard++ < SAFE * 10; k++) {
      const c = addDays(start.y, start.mo, start.d, k * rr.interval);
      if (dayNum(c.y, c.mo, c.d) > endDay) return;
      if (rr.bymonth.length && !rr.bymonth.includes(c.mo)) continue;
      if (rr.bymonthday.length && !rr.bymonthday.map((x) => (x > 0 ? x : dim(c.y, c.mo) + 1 + x)).includes(c.d)) continue;
      if (rr.byday.length && !rr.byday.some((b) => b.wd === wdOf(c.y, c.mo, c.d))) continue;
      if (visit(c) === false) return;
    }
  } else if (rr.freq === 'WEEKLY') {
    const back = (wdOf(start.y, start.mo, start.d) - rr.wkst + 7) % 7;
    const w0 = addDays(start.y, start.mo, start.d, -back);
    const wds = rr.byday.length ? rr.byday.map((b) => b.wd) : [wdOf(start.y, start.mo, start.d)];
    const offs = [...new Set(wds.map((wd) => (wd - rr.wkst + 7) % 7))].sort((a, b) => a - b);
    let k = 0;
    if (!rr.count && fromDay > sDay) k = Math.max(0, Math.floor((fromDay - dayNum(w0.y, w0.mo, w0.d)) / (7 * rr.interval)) - 1);
    for (; guard++ < SAFE * 4; k++) {
      const ws = addDays(w0.y, w0.mo, w0.d, k * 7 * rr.interval);
      if (dayNum(ws.y, ws.mo, ws.d) > endDay) return;
      let list = offs.map((o) => addDays(ws.y, ws.mo, ws.d, o)).filter((c) => !rr.bymonth.length || rr.bymonth.includes(c.mo));
      list = applySetpos(list, rr);
      for (const c of list) { if (!ok(c)) continue; if (dayNum(c.y, c.mo, c.d) > endDay) return; if (visit(c) === false) return; }
    }
  } else if (rr.freq === 'MONTHLY') {
    let k = 0;
    if (!rr.count && fromDay > sDay) { const f = new Date(fromDay * 86400000); k = Math.max(0, Math.floor(((f.getUTCFullYear() - start.y) * 12 + (f.getUTCMonth() + 1 - start.mo)) / rr.interval) - 1); }
    for (; guard++ < SAFE; k++) {
      const mi = start.mo - 1 + k * rr.interval, y = start.y + Math.floor(mi / 12), mo = (mi % 12) + 1;
      if (dayNum(y, mo, 1) > endDay) return;
      if (rr.bymonth.length && !rr.bymonth.includes(mo)) continue;
      const list = applySetpos(monthDays(y, mo, rr, start.d, 'month').map((d) => ({ y, mo, d })), rr);
      for (const c of list) { if (!ok(c)) continue; if (dayNum(c.y, c.mo, c.d) > endDay) return; if (visit(c) === false) return; }
    }
  } else if (rr.freq === 'YEARLY') {
    let k = 0;
    if (!rr.count && fromDay > sDay) k = Math.max(0, Math.floor((new Date(fromDay * 86400000).getUTCFullYear() - start.y) / rr.interval) - 1);
    for (; guard++ < SAFE; k++) {
      const y = start.y + k * rr.interval;
      if (dayNum(y, 1, 1) > endDay) return;
      const months = rr.bymonth.length ? rr.bymonth.slice().sort((a, b) => a - b) : [start.mo];
      let list = [];
      // BYDAY with an ordinal and no BYMONTH counts within the year (e.g. 20MO); with BYMONTH, within each month.
      if (rr.byday.some((b) => b.n) && !rr.bymonth.length) {
        for (const b of rr.byday) {
          const all = []; for (let mo = 1; mo <= 12; mo++) for (let d = 1; d <= dim(y, mo); d++) if (wdOf(y, mo, d) === b.wd) all.push({ y, mo, d });
          const pick = b.n > 0 ? all[b.n - 1] : all[all.length + b.n]; if (pick) list.push(pick);
        }
        list.sort((a, b) => (a.mo - b.mo) || (a.d - b.d));
      } else {
        for (const mo of months) list.push(...monthDays(y, mo, rr, start.d, 'month').map((d) => ({ y, mo, d })));
      }
      list = applySetpos(list, rr);
      for (const c of list) { if (!ok(c)) continue; if (dayNum(c.y, c.mo, c.d) > endDay) return; if (visit(c) === false) return; }
    }
  }
}

// Expand one feed's VEVENTs into instances overlapping [fromMs, toMs).
function expandIcs(text, opts) {
  const tz = opts.tz, fromMs = opts.from, toMs = opts.to;
  const { events, calName, calTz } = parseIcs(text);
  const feedTz = resolveZone(calTz, tz);
  const masters = new Map(), overrides = [], singles = [];
  for (const props of events) {
    const get = (n) => props.find((p) => p.name === n);
    const all = (n) => props.filter((p) => p.name === n);
    const ds = get('DTSTART'); if (!ds) continue;
    const start = parseDateVal(ds.value, ds.params, feedTz); if (!start) continue;
    const de = get('DTEND'), du = get('DURATION');
    let durMs = 0, durDays = 0;
    if (start.allDay) {
      const end = de && parseDateVal(de.value, de.params, feedTz);
      durDays = end ? Math.max(1, dayNum(end.y, end.mo, end.d) - dayNum(start.y, start.mo, start.d)) : (du ? Math.max(1, Math.round(parseDuration(du.value) / 86400000)) : 1);
    } else {
      const end = de && parseDateVal(de.value, de.params, feedTz);
      durMs = end ? Math.max(0, dvMs(end) - dvMs(start)) : (du ? Math.max(0, parseDuration(du.value) || 0) : 0);
    }
    const st = (get('STATUS') || {}).value || '';
    const cls = String((get('CLASS') || {}).value || '').toUpperCase();
    const ev = {
      uid: str((get('UID') || {}).value || crypto.randomBytes(6).toString('hex'), 200),
      title: unescapeText((get('SUMMARY') || {}).value || '').trim().slice(0, 200) || '(No title)',
      start, durMs, durDays, cancelled: /^CANCELLED$/i.test(st), priv: cls === 'PRIVATE' || cls === 'CONFIDENTIAL',
      rrule: get('RRULE') ? parseRrule(get('RRULE').value) : null,
      exdates: all('EXDATE').flatMap((p) => p.value.split(',').map((v) => parseDateVal(v, p.params, start.tz)).filter(Boolean)),
      rdates: all('RDATE').filter((p) => p.params.VALUE !== 'PERIOD').flatMap((p) => p.value.split(',').map((v) => parseDateVal(v, p.params, start.tz)).filter(Boolean)),
    };
    const rid = get('RECURRENCE-ID');
    if (rid) { ev.rid = parseDateVal(rid.value, rid.params, start.tz); overrides.push(ev); }
    else if (ev.rrule || ev.rdates.length) masters.set(ev.uid, ev);
    else singles.push(ev);
  }
  const out = [];
  const keyOf = (dv) => (dv.allDay ? 'd' + dayKey(dv.y, dv.mo, dv.d) : 't' + dvMs(dv));
  const instance = (ev, dv) => {
    if (dv.allDay) {
      const e = addDays(dv.y, dv.mo, dv.d, ev.durDays);
      return { title: ev.title, allDay: true, sd: dayKey(dv.y, dv.mo, dv.d), ed: dayKey(e.y, e.mo, e.d),
        start: zonedToUtc(dv.y, dv.mo, dv.d, 0, 0, 0, tz), end: zonedToUtc(e.y, e.mo, e.d, 0, 0, 0, tz), priv: ev.priv, uid: ev.uid };
    }
    const s = dvMs(dv); return { title: ev.title, allDay: false, start: s, end: s + ev.durMs, priv: ev.priv, uid: ev.uid };
  };
  const overlaps = (x) => x.end > fromMs && x.start < toMs || (x.start === x.end && x.start >= fromMs && x.start < toMs);
  for (const ev of singles) { if (ev.cancelled) continue; const x = instance(ev, ev.start); if (overlaps(x)) out.push(x); }
  const replaced = new Set();
  for (const o of overrides) {
    if (o.rid) replaced.add(o.uid + '|' + keyOf(o.rid));
    if (o.cancelled) continue;
    const x = instance(o, o.start); if (overlaps(x)) out.push(x);
  }
  // Day window to walk, padded so multi-day events and time zone edges are not missed.
  const fromDay = Math.floor(fromMs / 86400000) - 2, endDay = Math.floor(toMs / 86400000) + 2;
  for (const ev of masters.values()) {
    if (ev.cancelled) continue;
    const ex = new Set(ev.exdates.map(keyOf));
    const seen = new Set();
    const take = (dv) => {
      const k = keyOf(dv); if (seen.has(k)) return; seen.add(k);
      if (ex.has(k) || replaced.has(ev.uid + '|' + k)) return;
      const x = instance(ev, dv); if (overlaps(x)) out.push(x);
    };
    const rr = ev.rrule;
    if (rr) {
      let untilMs = Infinity, untilDay = Infinity;
      if (rr.until) { const u = parseDateVal(rr.until, {}, ev.start.tz); if (u) { untilMs = u.allDay ? zonedToUtc(u.y, u.mo, u.d, 23, 59, 59, ev.start.tz) : dvMs(u); untilDay = dayNum(u.y, u.mo, u.d); } }
      let n = 0;
      const durDaysPad = ev.start.allDay ? ev.durDays : Math.ceil(ev.durMs / 86400000);
      eachRuleDay(ev.start, rr, Math.min(endDay, untilDay + 1), fromDay - durDaysPad, (c) => {
        const dv = Object.assign({}, ev.start, c);
        if (!dv.allDay && dvMs(dv) > untilMs) return false;
        if (dv.allDay && dayNum(c.y, c.mo, c.d) > untilDay) return false;
        n++; if (rr.count && n > rr.count) return false;
        take(dv);
        return true;
      });
      if (!rr.count || rr.count > 0) take(ev.start); // DTSTART is always the first instance
    } else take(ev.start);
    for (const r of ev.rdates) take(r);
  }
  out.sort((a, b) => a.start - b.start || (b.allDay - a.allDay));
  return { events: out, calName };
}

// ---------------------------------------------------------------------------------------------------------------
// The module wired into server.js
// ---------------------------------------------------------------------------------------------------------------
function createCalendar(h) {
  // h: { DATA_DIR, cfgUser, users(), getSession, pairedDevice, deviceToken, sha256, displays (Map), json, readJson, redirect,
  //      isHttps, audit, clientIp, profileTz(id) }
  let store = { google: { clientId: '', clientSecret: '' }, users: {}, displays: {} };
  const live = new Map(); // userId -> { events, at, nextAt, icalAt, busy, error, token, tokenExp, cals: [{id,summary,color,primary}] }
  const authReqs = new Map();
  const file = () => (h.DATA_DIR ? path.join(h.DATA_DIR, 'calendar.json') : '');
  function load() {
    const p = file(); if (!p) return;
    try {
      const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
      store = { google: Object.assign({ clientId: '', clientSecret: '' }, raw.google || {}), users: (raw.users && typeof raw.users === 'object') ? raw.users : {}, displays: (raw.displays && typeof raw.displays === 'object') ? raw.displays : {} };
    } catch (e) { /* not set up yet */ }
  }
  function save() {
    const p = file(); if (!p) return;
    try { fs.writeFileSync(p, JSON.stringify(store, null, 2), { mode: 0o600 }); }
    catch (e) { console.warn('[nowplaying] could not save calendar.json:', e.message || e); }
  }
  load();
  function rec(id) {
    let r = store.users[id];
    if (!r) r = store.users[id] = { settings: defaultSettings(), google: null, cals: [], ical: [] };
    r.settings = normSettings(r.settings); r.cals = Array.isArray(r.cals) ? r.cals : []; r.ical = Array.isArray(r.ical) ? r.ical : [];
    return r;
  }
  function lv(id) { let l = live.get(id); if (!l) live.set(id, l = { events: [], at: 0, nextAt: 0, error: '', cals: null }); return l; }

  // ---- Google OAuth ----
  function app() {
    const envId = (process.env.GOOGLE_CLIENT_ID || '').trim(), envSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
    return { clientId: envId || store.google.clientId, clientSecret: envSecret || store.google.clientSecret, fromEnv: !!(envId && envSecret) };
  }
  const ready = () => { const a = app(); return !!(a.clientId && a.clientSecret); };
  function redirectUri(req) {
    if (process.env.GOOGLE_REDIRECT_URI) return process.env.GOOGLE_REDIRECT_URI;
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    return (h.isHttps(req) ? 'https' : 'http') + '://' + host + '/calendar/callback';
  }
  async function tokenCall(params) {
    const a = app();
    const res = await fetch(GOOGLE_TOKEN, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(Object.assign({ client_id: a.clientId, client_secret: a.clientSecret }, params)).toString() });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(d.error_description || d.error || ('Google answered ' + res.status)); e.code = d.error || ''; throw e; }
    return d;
  }
  async function accessToken(id) {
    const r = rec(id), l = lv(id);
    if (!r.google || !r.google.refreshToken) throw new Error('Google is not connected');
    if (l.token && l.tokenExp > Date.now() + 60000) return l.token;
    try {
      const d = await tokenCall({ grant_type: 'refresh_token', refresh_token: r.google.refreshToken });
      l.token = d.access_token; l.tokenExp = Date.now() + (Number(d.expires_in) || 3600) * 1000;
      return l.token;
    } catch (e) {
      if (e.code === 'invalid_grant') { r.google.refreshToken = ''; r.google.error = 'Google sign-in expired or was removed. Connect again.'; save(); }
      throw e;
    }
  }
  async function gapi(id, apiPath, query) {
    const tok = await accessToken(id);
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10000);
    try {
      const res = await fetch(GCAL_API + apiPath + (query ? '?' + new URLSearchParams(query).toString() : ''), { headers: { Authorization: 'Bearer ' + tok, Accept: 'application/json' }, signal: ctl.signal });
      const d = await res.json().catch(() => ({}));
      if (res.status === 401) lv(id).token = '';
      if (!res.ok) { const e = new Error((d.error && d.error.message) || ('Google Calendar answered ' + res.status)); e.status = res.status; throw e; }
      return d;
    } finally { clearTimeout(t); }
  }
  async function googleCalendars(id) {
    const d = await gapi(id, '/users/me/calendarList', { maxResults: '100', minAccessRole: 'reader' });
    return (d.items || []).filter((c) => !c.deleted).map((c) => ({ id: str(c.id, 300), summary: str(c.summaryOverride || c.summary || c.id, 120), color: color(c.backgroundColor, 0), primary: !!c.primary }));
  }
  // Short stable key per calendar, so a screen can pick which calendars its Events widget shows.
  function ckOf(kind, id) { return crypto.createHash('sha1').update(kind + ':' + id).digest('hex').slice(0, 10); }
  async function googleEvents(id, cal, from, to, s) {
    const out = []; let pageToken = '';
    for (let page = 0; page < 5; page++) {
      const q = { singleEvents: 'true', orderBy: 'startTime', timeMin: new Date(from).toISOString(), timeMax: new Date(to).toISOString(), maxResults: '250' };
      if (pageToken) q.pageToken = pageToken;
      const d = await gapi(id, '/calendars/' + encodeURIComponent(cal.id) + '/events', q);
      for (const e of d.items || []) {
        if (e.status === 'cancelled' || e.eventType === 'workingLocation') continue;
        const me = (e.attendees || []).find((a) => a.self);
        if (s.hideDeclined && me && me.responseStatus === 'declined') continue;
        const priv = e.visibility === 'private' || e.visibility === 'confidential';
        const tz = h.profileTz(id);
        if (e.start && e.start.date) {
          const [y, mo, dd] = e.start.date.split('-').map(Number), [y2, mo2, d2] = String((e.end && e.end.date) || e.start.date).split('-').map(Number);
          out.push({ title: str(e.summary || '(No title)', 200), allDay: true, sd: e.start.date, ed: (e.end && e.end.date) || e.start.date,
            start: zonedToUtc(y, mo, dd, 0, 0, 0, tz), end: zonedToUtc(y2, mo2, d2, 0, 0, 0, tz), priv, cal: cal.summary, ck: ckOf('g', cal.id), color: cal.color, gcal: true });
        } else if (e.start && e.start.dateTime) {
          out.push({ title: str(e.summary || '(No title)', 200), allDay: false, start: Date.parse(e.start.dateTime), end: Date.parse((e.end && e.end.dateTime) || e.start.dateTime), priv, cal: cal.summary, ck: ckOf('g', cal.id), color: cal.color, gcal: true });
        }
      }
      if (!d.nextPageToken) break; pageToken = d.nextPageToken;
    }
    return out;
  }
  async function fetchIcal(url) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
    try {
      const u = String(url).replace(/^webcal:\/\//i, 'https://');
      const res = await fetch(u, { headers: { Accept: 'text/calendar, */*', 'User-Agent': 'coffee-pub-nowplaying' }, signal: ctl.signal, redirect: 'follow' });
      if (!res.ok) throw new Error('the calendar address answered ' + res.status + (res.status === 404 ? ' (was it reset?)' : ''));
      const len = Number(res.headers.get('content-length') || 0); if (len > MAX_ICS_BYTES) throw new Error('that calendar is too big (over 5 MB)');
      const text = await res.text(); if (text.length > MAX_ICS_BYTES) throw new Error('that calendar is too big (over 5 MB)');
      if (!/BEGIN:VCALENDAR/i.test(text)) throw new Error('that address did not return a calendar (.ics)');
      return text;
    } finally { clearTimeout(t); }
  }

  // ---- Refresh one profile ----
  function windowFor(id, now) {
    const tz = h.profileTz(id), t = todayIn(tz, now);
    // Today + the next 7 days for Events, widened to the whole month grid (and the next month's first weeks) for the
    // Week and Month calendars: from a week before the 1st of this month to seven weeks after it.
    const g = grid(t), e = addDays(t.y, t.mo, t.d, WINDOW_DAYS), ee = e.y * 400 + e.mo * 32 + e.d > g.to.y * 400 + g.to.mo * 32 + g.to.d ? e : g.to;
    return { tz, from: zonedToUtc(g.from.y, g.from.mo, g.from.d, 0, 0, 0, tz), to: zonedToUtc(ee.y, ee.mo, ee.d, 0, 0, 0, tz) };
  }
  async function refresh(id, why) {
    const cu = h.cfgUser(id); if (!cu) return null;
    const r = rec(id), l = lv(id);
    if (l.busy) return l.busy;
    l.busy = (async () => {
      const now = Date.now(), w = windowFor(id, now), errs = [], evs = [], report = { google: null, ical: [] };
      if (r.google && r.google.refreshToken && ready()) {
        try {
          const cals = await googleCalendars(id); l.cals = cals;
          let on = r.cals.length ? cals.filter((c) => r.cals.includes(c.id)) : cals.filter((c) => c.primary);
          for (const c of on) { const list = await googleEvents(id, c, w.from, w.to, r.settings); evs.push(...list); }
          report.google = { calendars: on.length, events: evs.length };
          if (r.google.error) { r.google.error = ''; save(); }
        } catch (e) { errs.push('Google: ' + (e.message || e)); report.google = { error: String(e.message || e) }; }
      }
      for (let i = 0; i < r.ical.length; i++) {
        const c = r.ical[i];
        try {
          const ex = expandIcs(await fetchIcal(c.url), { tz: w.tz, from: w.from, to: w.to });
          if (!c.label && ex.calName) { c.label = str(ex.calName, 60); save(); }
          const col = color(c.color, i + 2), lab = c.label || 'Calendar';
          for (const x of ex.events) { x.cal = lab; x.ck = ckOf('i', c.id); x.color = col; delete x.uid; evs.push(x); }
          c.error = ''; report.ical.push({ label: lab, events: ex.events.length });
        } catch (e) { c.error = String(e.message || e).slice(0, 200); errs.push((c.label || 'iCal') + ': ' + c.error); report.ical.push({ label: c.label || 'iCal', error: c.error }); }
      }
      evs.sort((a, b) => a.start - b.start || (b.allDay - a.allDay));
      l.events = evs; l.at = Date.now(); l.error = errs.join(' · ');
      l.nextAt = Date.now() + (r.ical.length && !(r.google && r.google.refreshToken) ? ICAL_REFRESH_MS : REFRESH_MS) * (0.85 + Math.random() * 0.3);
      if (why) h.audit(`calendar refreshed for ${id} (${why}): ${evs.length} events${l.error ? ' errors: ' + l.error : ''}`);
      return report;
    })().finally(() => { l.busy = null; });
    return l.busy;
  }
  function hasSource(id) { const r = store.users[id]; return !!(r && ((r.google && r.google.refreshToken) || (r.ical && r.ical.length))); }
  function tick() {
    const now = Date.now();
    for (const cu of h.users()) {
      if (!hasSource(cu.id)) continue; // a connected calendar is kept fresh; the display only asks while a slot shows Events
      const l = lv(cu.id); if (!l.busy && now >= l.nextAt) refresh(cu.id).catch(() => {});
    }
    for (const id of Object.keys(store.users)) if (!h.cfgUser(id)) { delete store.users[id]; live.delete(id); save(); }
  }

  // ---- Who may read a profile's events ----
  function displayOf(req) { const tok = h.deviceToken(req); return tok ? h.displays.get(h.sha256(tok).slice(0, 12)) || null : null; }
  function allowed(req, cu) {
    const s = h.getSession(req); if (s && (s.role === 'admin' || s.user === cu.id)) return 'session';
    if (h.pairedDevice(cu, req)) return 'paired';
    const d = displayOf(req);
    if (d && d.assigned === cu.id) return 'display';
    return '';
  }
  function privacyFor(req, cu) {
    const r = rec(cu.id), d = displayOf(req);
    const o = d && store.displays[d.id] && store.displays[d.id][cu.id];
    return PRIVACY.includes(o) ? o : r.settings.privacy;
  }
  const canEdit = (s, cu) => !!(s && cu && (s.role === 'admin' || s.user === cu.id));

  function settingsView(cu) {
    const r = rec(cu.id), l = lv(cu.id), g = r.google || null;
    const myDisplays = [...h.displays.values()].filter((d) => d.assigned === cu.id || d.user === cu.id)
      .map((d) => ({ id: d.id, name: d.name || d.autoName || d.id, assigned: d.assigned === cu.id, privacy: (store.displays[d.id] || {})[cu.id] || '' }));
    return {
      ok: true, user: cu.id, settings: r.settings, tz: h.profileTz(cu.id),
      google: { ready: ready(), connected: !!(g && g.refreshToken), email: (g && g.email) || '', error: (g && g.error) || '',
        calendars: (l.cals || []).map((c) => Object.assign({}, c, { ck: ckOf('g', c.id), on: r.cals.length ? r.cals.includes(c.id) : c.primary })) },
      ical: r.ical.map((c) => ({ id: c.id, ck: ckOf('i', c.id), label: c.label || '', color: c.color || '', hint: maskUrl(c.url), error: c.error || '' })),
      displays: myDisplays, lastRefresh: l.at || 0, error: l.error || '', count: l.events.length,
    };
  }
  function maskUrl(u) { try { const x = new URL(String(u).replace(/^webcal:/i, 'https:')); return x.host + x.pathname.replace(/[^/]{12,}/g, (s) => s.slice(0, 4) + '…'); } catch (e) { return '…'; } }
  function adminView() { const a = app(); return { ready: ready(), fromEnv: a.fromEnv, clientId: a.fromEnv ? '' : store.google.clientId, hasSecret: !!store.google.clientSecret, redirectUri: process.env.GOOGLE_REDIRECT_URI || '' }; }

  // What a display gets.
  function feed(req, cu, u) {
    const r = rec(cu.id), l = lv(cu.id), s = r.settings, now = Date.now();
    const tz = h.profileTz(cu.id);
    const base = { tz, now, settings: { style: s.style, range: s.range, max: s.max, bg: s.bg, dots: s.dots, clock24: s.clock24, showAllDay: s.showAllDay,
      weekStart: s.weekStart, weekMode: s.weekMode, calBg: s.calBg, calTimes: s.calTimes } };
    // ?view=grid: the Week and Month calendars want every event of the month grid, past days included, not the range.
    const gridView = u && u.searchParams.get('view') === 'grid';
    if (!hasSource(cu.id)) return Object.assign(base, { status: 'setup', events: [] });
    const privacy = privacyFor(req, cu);
    if (privacy === 'off') return Object.assign(base, { status: 'hidden', events: [] });
    if (!l.at && !l.busy) refresh(cu.id).catch(() => {});
    const t = todayIn(tz, now), days = s.range === 'today' ? 1 : s.range === '2d' ? 2 : 7, e = addDays(t.y, t.mo, t.d, days);
    const until = zonedToUtc(e.y, e.mo, e.d, 0, 0, 0, tz), gw = gridView ? windowFor(cu.id, now) : null;
    const events = l.events.filter((x) => (gw ? x.end > gw.from && x.start < gw.to : (x.end > now || (x.start === x.end && x.start >= now - 60000)) && x.start < until) && (s.showAllDay || !x.allDay)).slice(0, gw ? 600 : 60)
      .map((x) => {
        const busy = privacy === 'busy' || x.priv;
        const o = { title: busy ? 'Busy' : x.title, start: x.start, end: x.end, allDay: !!x.allDay, color: x.color || '', busy: !!busy, ck: x.ck || '' };
        if (x.allDay) { o.sd = x.sd; o.ed = x.ed; }
        if (!busy) o.cal = x.cal || '';
        return o;
      });
    return Object.assign(base, { status: l.at ? 'ok' : 'loading', privacy, updated: l.at || 0, events });
  }

  // ---- HTTP ----
  async function handle(req, res, u, p) {
    if (p === '/api/calendar') {
      const id = String(u.searchParams.get('user') || '');
      const cu = h.cfgUser(id) || (id ? null : h.cfgUser(h.defaultUserId())); if (!cu) return h.json(res, { status: 'unknown' }, 404), true;
      if (!allowed(req, cu)) return h.json(res, { status: 'locked', events: [] }, 403), true;
      return h.json(res, feed(req, cu, u)), true;
    }
    if (p === '/api/calendar/settings') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      if (req.method !== 'POST') {
        const cu = h.cfgUser(String(u.searchParams.get('user') || ''));
        if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
        const v = settingsView(cu); if (s.role === 'admin') v.app = adminView();
        return h.json(res, v), true;
      }
      const b = await h.readJson(req, res); if (!b) return true;
      const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      const r = rec(cu.id);
      if (b.settings) r.settings = normSettings(Object.assign({}, r.settings, b.settings));
      if (Array.isArray(b.cals)) r.cals = b.cals.map((x) => str(x, 300)).filter(Boolean).slice(0, 30);
      if (Array.isArray(b.ical)) {
        const next = [];
        for (const it of b.ical.slice(0, MAX_ICAL)) {
          const old = it.id && r.ical.find((c) => c.id === it.id);
          let url = String(it.url || '').trim();
          if (!url && old) url = old.url;
          if (!url) continue;
          if (!/^(https?|webcal):\/\/[^\s]+$/i.test(url) || url.length > 2000) return h.json(res, { ok: false, error: 'That calendar address does not look right. Paste the full https:// or webcal:// link.' }, 400), true;
          next.push({ id: (old && old.id) || crypto.randomBytes(5).toString('hex'), url, label: str(it.label, 60).trim(), color: /^#[0-9a-f]{6}$/i.test(it.color || '') ? it.color : '', error: (old && old.url === url && old.error) || '' });
        }
        r.ical = next;
      }
      if (b.displays && typeof b.displays === 'object') {
        for (const [did, mode] of Object.entries(b.displays)) {
          if (!h.displays.has(did)) continue;
          const m = store.displays[did] || (store.displays[did] = {});
          if (PRIVACY.includes(mode)) m[cu.id] = mode; else delete m[cu.id];
          if (!Object.keys(m).length) delete store.displays[did];
        }
      }
      save(); h.audit(`calendar settings saved for ${cu.id} by ${s.user} ip=${h.clientIp(req)}`);
      lv(cu.id).nextAt = 0;
      if (hasSource(cu.id)) await Promise.race([refresh(cu.id).catch(() => {}), new Promise((ok) => setTimeout(ok, 8000))]);
      return h.json(res, settingsView(cu)), true;
    }
    if (p === '/api/calendar/refresh' && req.method === 'POST') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      const b = await h.readJson(req, res); if (!b) return true;
      const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      if (!hasSource(cu.id)) return h.json(res, Object.assign(settingsView(cu), { message: 'Add a calendar first: connect Google or paste an iCal address.' })), true;
      const rep = await refresh(cu.id, 'test').catch((e) => ({ error: String(e.message || e) }));
      const v = settingsView(cu), l = lv(cu.id), next = l.events.find((x) => x.end > Date.now());
      v.report = rep;
      v.message = l.error ? 'Problem: ' + l.error : `Found ${l.events.length} event(s) around this month.` + (next ? ` Next: ${next.title}.` : '');
      return h.json(res, v), true;
    }
    if (p === '/api/calendar/app' && req.method !== 'POST') {
      const s = h.getSession(req); if (!s || s.role !== 'admin') return h.json(res, { ok: false, error: 'Admin sign-in required' }, 401), true;
      const connected = h.users().filter((cu) => { const r = store.users[cu.id]; return r && r.google && r.google.refreshToken; }).map((cu) => ({ id: cu.id, label: cu.label || cu.id, email: store.users[cu.id].google.email || '' }));
      return h.json(res, Object.assign({ ok: true, connected }, adminView())), true;
    }
    if (p === '/api/calendar/app' && req.method === 'POST') {
      const s = h.getSession(req); if (!s || s.role !== 'admin') return h.json(res, { ok: false, error: 'Admin sign-in required' }, 401), true;
      const b = await h.readJson(req, res); if (!b) return true;
      if (app().fromEnv) return h.json(res, { ok: false, error: 'The Google keys are set with GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET on the server.' }, 400), true;
      const id = String(b.clientId || '').trim(), sec = String(b.clientSecret || '').trim();
      if (id && !/^[\w.-]{10,200}\.apps\.googleusercontent\.com$/.test(id)) return h.json(res, { ok: false, error: 'That does not look like a Google OAuth Client ID (it ends in .apps.googleusercontent.com).' }, 400), true;
      if (sec && !/^[\w-]{10,100}$/.test(sec)) return h.json(res, { ok: false, error: 'That does not look like a Google client secret.' }, 400), true;
      const changed = id !== store.google.clientId;
      store.google.clientId = id; if (sec) store.google.clientSecret = sec; if (!id) store.google.clientSecret = '';
      if (changed) for (const r of Object.values(store.users)) if (r.google) r.google.refreshToken = '';
      if (changed) for (const l of live.values()) l.token = '';
      save(); h.audit(`google calendar keys ${id ? 'saved' : 'cleared'} by ${s.user} ip=${h.clientIp(req)}`);
      return h.json(res, { ok: true, app: adminView() }), true;
    }
    if (p === '/calendar/connect') {
      const s = h.getSession(req); if (!s) return h.redirect(res, '/login?next=/config'), true;
      const cu = h.cfgUser(String(u.searchParams.get('user') || ''));
      if (!canEdit(s, cu)) { res.writeHead(403); res.end('not allowed'); return true; }
      const forPhotos = u.searchParams.get('for') === 'photos' && !!photoHook;
      if (!ready()) return h.redirect(res, forPhotos ? '/config?gphotos=nokeys#photos' : '/config?gcal=nokeys#calendar'), true;
      const state = crypto.randomBytes(18).toString('base64url'), redir = redirectUri(req);
      for (const [k, v] of authReqs) if (Date.now() - v.at > 600000) authReqs.delete(k);
      authReqs.set(state, { user: cu.id, by: s.user, at: Date.now(), redirect: redir, kind: forPhotos ? 'photos' : 'cal' });
      // Photos: no refresh token kept; the picked photos are copied right away while the hour-long access token lasts.
      const q = new URLSearchParams(forPhotos
        ? { response_type: 'code', client_id: app().clientId, scope: GPHOTOS_SCOPE, redirect_uri: redir, state, access_type: 'online', prompt: 'select_account', include_granted_scopes: 'false' }
        : { response_type: 'code', client_id: app().clientId, scope: GCAL_SCOPE, redirect_uri: redir, state, access_type: 'offline', prompt: 'consent select_account', include_granted_scopes: 'false' });
      return h.redirect(res, GOOGLE_AUTH + '?' + q.toString()), true;
    }
    if (p === '/calendar/callback') {
      const s = h.getSession(req), st = String(u.searchParams.get('state') || ''), ar = authReqs.get(st);
      authReqs.delete(st);
      if (ar && ar.kind === 'photos') {
        if (!s || ar.by !== s.user || Date.now() - ar.at > 600000) return h.redirect(res, '/config?gphotos=expired#photos'), true;
        if (u.searchParams.get('error') || !u.searchParams.get('code')) return h.redirect(res, '/config?gphotos=denied#photos'), true;
        try {
          const d = await tokenCall({ grant_type: 'authorization_code', code: String(u.searchParams.get('code')), redirect_uri: ar.redirect });
          if (!String(d.scope || GPHOTOS_SCOPE).split(' ').includes(GPHOTOS_SCOPE)) return h.redirect(res, '/config?gphotos=noscope#photos'), true;
          await photoHook(ar.user, d.access_token, Number(d.expires_in) || 3600);
          h.audit(`google photos picker started for ${ar.user} by ${s.user} ip=${h.clientIp(req)}`);
          return h.redirect(res, '/config?gphotos=ok#photos'), true;
        } catch (e) {
          console.warn('[nowplaying] google photos sign-in failed:', e.message || e);
          return h.redirect(res, '/config?gphotos=failed#photos'), true;
        }
      }
      if (!s || !ar || ar.by !== s.user || Date.now() - ar.at > 600000) return h.redirect(res, '/config?gcal=expired#calendar'), true;
      if (u.searchParams.get('error') || !u.searchParams.get('code')) return h.redirect(res, '/config?gcal=denied#calendar'), true;
      if (!String(u.searchParams.get('scope') || GCAL_SCOPE).split(' ').includes(GCAL_SCOPE)) return h.redirect(res, '/config?gcal=noscope#calendar'), true;
      try {
        const d = await tokenCall({ grant_type: 'authorization_code', code: String(u.searchParams.get('code')), redirect_uri: ar.redirect });
        if (!d.refresh_token) throw new Error('Google sent no refresh token');
        const r = rec(ar.user), l = lv(ar.user);
        r.google = { refreshToken: d.refresh_token, email: '', connectedAt: Date.now(), error: '' };
        l.token = d.access_token; l.tokenExp = Date.now() + (Number(d.expires_in) || 3600) * 1000;
        try { const cals = await googleCalendars(ar.user); l.cals = cals; const pr = cals.find((c) => c.primary); if (pr) r.google.email = pr.id; } catch (e) { /* listed on next refresh */ }
        save(); h.audit(`google calendar connected for ${ar.user} by ${s.user} ip=${h.clientIp(req)}`);
        l.nextAt = 0; refresh(ar.user).catch(() => {});
        return h.redirect(res, '/config?gcal=ok#calendar'), true;
      } catch (e) {
        console.warn('[nowplaying] google calendar connect failed:', e.message || e);
        return h.redirect(res, '/config?gcal=failed#calendar'), true;
      }
    }
    if (p === '/api/calendar/disconnect' && req.method === 'POST') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      const b = await h.readJson(req, res); if (!b) return true;
      const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
      const r = rec(cu.id), tok = r.google && r.google.refreshToken;
      r.google = null; r.cals = []; const l = lv(cu.id); l.token = ''; l.cals = null; l.events = l.events.filter((x) => !x.gcal);
      save(); h.audit(`google calendar disconnected for ${cu.id} by ${s.user} ip=${h.clientIp(req)}`);
      if (tok) fetch(GOOGLE_REVOKE + '?token=' + encodeURIComponent(tok), { method: 'POST' }).catch(() => {});
      l.nextAt = 0; if (hasSource(cu.id)) refresh(cu.id).catch(() => {}); else { l.events = []; l.at = 0; }
      return h.json(res, settingsView(cu)), true;
    }
    return false;
  }

  let photoHook = null;
  return { handle, tick, adminView, refresh, _store: () => store, googleReady: () => ready(), setPhotoHook: (f) => { photoHook = f; } };
}

module.exports = { createCalendar, expandIcs, parseRrule, zonedToUtc, normSettings };
