'use strict';
// News, Sports and Stocks widgets: the data behind them.
//
// Each profile picks its sources on Settings > Connections (News, Sports, Stocks); they live in DATA_DIR/feeds.json
// and save as they change (no Save button). The widgets' look (style, panel, timing) is a per-screen widget setting
// in the profile's display keys, like the Weather widget's.
//   - News: RSS or Atom feeds (no key). A few well-known feeds to tick, plus any feed address.
//   - Sports: ESPN's public scoreboard JSON (no key, unofficial: it can change without warning). Leagues, and
//     optionally teams to follow in each (none = every game in that league).
//   - Stocks: Finnhub quotes (free key, about 60 calls a minute; the admin pastes the key once, FINNHUB_KEY in the
//     environment works too) or Yahoo Finance (no key, unofficial: it can change or block without warning; also has
//     market indexes like ^GSPC). The admin picks the source: Automatic = Finnhub when there's a key, else Yahoo.
// Everything is fetched by the server only while a display asks for it, and cached so every display shares one fetch.
//
// Endpoints:
//   GET  /api/news?user=      -> { status, items: [{ title, source, at, link, img }] }          (display)
//   GET  /api/sports?user=    -> { status, tz, games: [{ league, state, detail, at, home, away }] } (display)
//   GET  /api/stocks?user=    -> { status, market, quotes: [{ sym, label, price, chg, pct, at }] } (display)
//   GET  /api/feeds/settings?user=                 -> the profile's sources + choices         (Settings)
//   POST /api/feeds/settings { user, news?, sports?, stocks? }
//   GET  /api/feeds/teams?league=                   -> [{ abbr, name, logo }]                  (Settings)
//   POST /api/feeds/key { key?, source? }           (admin: the Finnhub key, '' removes it; source auto|finnhub|yahoo)
const fs = require('fs');
const path = require('path');
const dns = require('dns').promises;
const net = require('net');

const UA = 'CoffeePubNowPlaying/1.0 (+https://github.com/Coffee-Pub-Studio/coffee-pub-nowplaying)';
const ESPN = process.env.ESPN_API_URL || 'https://site.api.espn.com/apis/site/v2/sports';
const FINNHUB = process.env.FINNHUB_API_URL || 'https://finnhub.io/api/v1';
const YAHOO = process.env.YAHOO_API_URL || 'https://query1.finance.yahoo.com';
const STOCK_SOURCES = ['auto', 'finnhub', 'yahoo'];
const NEWS_TTL = 15 * 60 * 1000;
const MAX_FEEDS = 8, MAX_TEAMS = 12, MAX_SYMBOLS = 12, MAX_ITEMS = 40;

// Feeds to tick. Google News sections need no key and cover most topics.
const GN = (t) => 'https://news.google.com/rss/headlines/section/topic/' + t + '?hl=en-US&gl=US&ceid=US:en';
const NEWS_PRESETS = [
  { id: 'gn-top', label: 'Google News: Top stories', url: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en' },
  { id: 'gn-us', label: 'Google News: U.S.', url: GN('NATION') },
  { id: 'gn-world', label: 'Google News: World', url: GN('WORLD') },
  { id: 'gn-business', label: 'Google News: Business', url: GN('BUSINESS') },
  { id: 'gn-tech', label: 'Google News: Technology', url: GN('TECHNOLOGY') },
  { id: 'gn-science', label: 'Google News: Science', url: GN('SCIENCE') },
  { id: 'gn-health', label: 'Google News: Health', url: GN('HEALTH') },
  { id: 'gn-sports', label: 'Google News: Sports', url: GN('SPORTS') },
  { id: 'gn-ent', label: 'Google News: Entertainment', url: GN('ENTERTAINMENT') },
  { id: 'bbc', label: 'BBC News: World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { id: 'npr', label: 'NPR: News', url: 'https://feeds.npr.org/1001/rss.xml' },
  { id: 'nyt', label: 'New York Times: Home page', url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml' },
  { id: 'guardian', label: 'The Guardian: World', url: 'https://www.theguardian.com/world/rss' },
];
// ESPN leagues: id -> [path, label, extra scoreboard query (college: every Division I game, not just the Top 25), short label].
const LEAGUES = {
  nfl: ['football/nfl', 'NFL', '', 'NFL'], nba: ['basketball/nba', 'NBA', '', 'NBA'], mlb: ['baseball/mlb', 'MLB', '', 'MLB'], nhl: ['hockey/nhl', 'NHL', '', 'NHL'],
  wnba: ['basketball/wnba', 'WNBA', '', 'WNBA'], mls: ['soccer/usa.1', 'MLS', '', 'MLS'], nwsl: ['soccer/usa.nwsl', 'NWSL', '', 'NWSL'],
  ncaaf: ['football/college-football', 'College Football', 'groups=80', 'NCAAF'], ncaam: ['basketball/mens-college-basketball', "Men's College Basketball", 'groups=50', 'NCAAM'],
  ncaaw: ['basketball/womens-college-basketball', "Women's College Basketball", 'groups=50', 'NCAAW'],
  epl: ['soccer/eng.1', 'Premier League', '', 'EPL'], laliga: ['soccer/esp.1', 'La Liga', '', 'La Liga'], bund: ['soccer/ger.1', 'Bundesliga', '', 'Bundesliga'],
  seriea: ['soccer/ita.1', 'Serie A', '', 'Serie A'], ucl: ['soccer/uefa.champions', 'Champions League', '', 'UCL'], wc: ['soccer/fifa.world', 'FIFA World Cup', '', 'World Cup'],
};

function createFeeds(h) {
  const file = h.DATA_DIR ? path.join(h.DATA_DIR, 'feeds.json') : '';
  let store = { users: {} };
  try { if (file && fs.existsSync(file)) store = JSON.parse(fs.readFileSync(file, 'utf8')) || store; } catch (e) { console.warn('[feeds] could not read feeds.json:', e.message); }
  if (!store.users || typeof store.users !== 'object') store.users = {};
  function save() {
    if (!file) return;
    try { fs.writeFileSync(file + '.tmp', JSON.stringify(store, null, 2)); fs.renameSync(file + '.tmp', file); } catch (e) { console.warn('[feeds] could not save:', e.message); }
  }
  function rec(id) {
    let r = store.users[id];
    if (!r || typeof r !== 'object') r = store.users[id] = {};
    r.news = normNews(r.news); r.sports = normSports(r.sports); r.stocks = normStocks(r.stocks);
    return r;
  }
  const finnhubKey = () => String(store.finnhubKey || process.env.FINNHUB_KEY || '').trim();
  const stockSource = () => (STOCK_SOURCES.includes(store.stocksSource) ? store.stocksSource : 'auto');
  const useYahoo = () => stockSource() === 'yahoo' || (stockSource() === 'auto' && !finnhubKey());

  // ---- What a profile may save ----
  function feedUrl(v) {
    const s = String(v || '').trim(); if (!s || s.length > 500) return '';
    try { const u = new URL(s); return (u.protocol === 'https:' || u.protocol === 'http:') && !u.username && !u.password ? u.href : ''; } catch (e) { return ''; }
  }
  function normNews(n) {
    n = (n && typeof n === 'object') ? n : {};
    const seen = new Set(), feeds = [];
    (Array.isArray(n.feeds) ? n.feeds : []).forEach((f) => {
      const url = feedUrl(f && f.url); if (!url || seen.has(url) || feeds.length >= MAX_FEEDS) return;
      seen.add(url); feeds.push({ url, label: String((f && f.label) || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60) });
    });
    return { feeds };
  }
  function normSports(s) {
    s = (s && typeof s === 'object') ? s : {};
    const leagues = (Array.isArray(s.leagues) ? s.leagues : []).filter((x, i, a) => LEAGUES[x] && a.indexOf(x) === i);
    const teams = {};
    leagues.forEach((lg) => {
      const t = (s.teams && Array.isArray(s.teams[lg])) ? s.teams[lg] : [];
      teams[lg] = t.map((x) => String(x || '').toUpperCase().replace(/[^A-Z0-9&.-]/g, '').slice(0, 8)).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, MAX_TEAMS);
    });
    // A followed team with no game in the three days shows its next one only when it's this close (days; 0 = never).
    // Off-season teams otherwise show next season's opener months away (MLB in December: a game in March).
    const nextDays = [0, 3, 7, 14, 30].includes(Number(s.nextDays)) ? Number(s.nextDays) : 7;
    return { leagues, teams, nextDays };
  }
  function normStocks(s) {
    s = (s && typeof s === 'object') ? s : {};
    const symbols = (Array.isArray(s.symbols) ? s.symbols : []).map((x) => String(x || '').toUpperCase().replace(/[^A-Z0-9.:^=-]/g, '').slice(0, 24))
      .filter((x, i, a) => x && a.indexOf(x) === i).slice(0, MAX_SYMBOLS);
    return { symbols };
  }

  async function getText(url, ms) {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, application/json;q=0.9, */*;q=0.5' }, redirect: 'follow', signal: AbortSignal.timeout(ms || 10000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const len = Number(res.headers.get('content-length') || 0); if (len > 5e6) throw new Error('too large');
    const t = await res.text(); if (t.length > 5e6) throw new Error('too large');
    return t;
  }
  async function getJson(url, ms) { return JSON.parse(await getText(url, ms)); }

  // ---- News: RSS 2.0 / Atom, read with a small hand-written parser ----
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
  function decode(s) {
    return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); try { return String.fromCodePoint(n); } catch (x) { return ''; } }
      return ENT[e.toLowerCase()] != null ? ENT[e.toLowerCase()] : m;
    });
  }
  function textOf(s) {
    s = String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
    return decode(s.replace(/<[^>]*>/g, ' ')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function tag(block, name) { const m = new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>', 'i').exec(block); return m ? m[1] : ''; }
  function attr(block, name, a) {
    const re = new RegExp('<' + name + '\\s[^>]*?' + a + '\\s*=\\s*["\']([^"\']+)["\'][^>]*>', 'ig'); const m = re.exec(block); return m ? decode(m[1]) : '';
  }
  function parseFeed(xml) {
    const chanTitle = textOf(tag(xml.replace(/<(item|entry)[\s>][\s\S]*$/i, ''), 'title'));
    const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
    return {
      title: chanTitle,
      items: blocks.slice(0, 60).map((b) => {
        let title = textOf(tag(b, 'title'));
        const source = textOf(tag(b, 'source')) || '';
        if (source && title.endsWith(' - ' + source)) title = title.slice(0, -3 - source.length).trim();
        let link = textOf(tag(b, 'link')) || attr(b, 'link', 'href');
        const when = textOf(tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date'));
        const at = Date.parse(when) || 0;
        let img = attr(b, 'media:content', 'url') || attr(b, 'media:thumbnail', 'url') || '';
        if (!img) { const en = /<enclosure\s[^>]*>/i.exec(b); if (en && /image\//i.test(en[0])) img = (/url\s*=\s*["']([^"']+)/i.exec(en[0]) || [])[1] || ''; }
        if (!img) { const im = /<img\s[^>]*src\s*=\s*["']([^"']+)/i.exec(decode(tag(b, 'description').replace(/<!\[CDATA\[|\]\]>/g, ''))); if (im) img = im[1]; }
        if (!/^https:\/\//i.test(img)) img = '';
        if (!/^https?:\/\//i.test(link)) link = '';
        return { title: title.slice(0, 300), source, at, link, img };
      }).filter((x) => x.title),
    };
  }
  // A feed someone typed in is fetched by the server: never let it point at the server's own network.
  function privateIp(ip) {
    if (net.isIPv4(ip)) { const [a, b2] = ip.split('.').map(Number); return a === 10 || a === 127 || a === 0 || (a === 169 && b2 === 254) || (a === 172 && b2 >= 16 && b2 <= 31) || (a === 192 && b2 === 168) || (a === 100 && b2 >= 64 && b2 <= 127); }
    const x = ip.toLowerCase(); return x === '::1' || x === '::' || x.startsWith('fc') || x.startsWith('fd') || x.startsWith('fe80') || x.startsWith('::ffff:') && privateIp(x.slice(7));
  }
  async function publicHost(url) {
    const host = new URL(url).hostname.replace(/^\[|\]$/g, '');
    if (/^localhost$|\.local$|\.internal$|\.lan$/i.test(host)) throw new Error('Not a public address');
    const list = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
    if (!list.length || list.some((x) => privateIp(x.address))) throw new Error('Not a public address');
  }
  const newsCache = new Map(); // url -> { at, title, items, error, busy }
  function loadFeed(url) {
    let c = newsCache.get(url);
    if (c && (c.busy || Date.now() - c.at < (c.error ? 2 * 60000 : NEWS_TTL))) return c.busy || Promise.resolve(c);
    c = c || { at: 0, title: '', items: [], error: '' }; newsCache.set(url, c);
    c.busy = publicHost(url).then(() => getText(url)).then((xml) => { const f = parseFeed(xml); c.title = f.title; c.items = f.items; c.error = f.items.length ? '' : 'No headlines in this feed'; })
      .catch((e) => { c.error = String(e.message || e).slice(0, 160); })
      .then(() => { c.at = Date.now(); c.busy = null; return c; });
    return c.busy;
  }
  async function newsFor(cu) {
    const r = rec(cu.id);
    if (!r.news.feeds.length) return { status: 'setup', items: [] };
    const res = await Promise.all(r.news.feeds.map((f) => loadFeed(f.url).then((c) => ({ f, c }))));
    // Newest first, taking turns between feeds so one busy feed doesn't fill the list.
    const lists = res.map(({ f, c }) => c.items.map((x) => Object.assign({}, x, { source: x.source || f.label || c.title || '' })).sort((a, b) => b.at - a.at));
    const out = [], seen = new Set();
    for (let i = 0; out.length < MAX_ITEMS && lists.some((l) => l.length > i); i++) {
      lists.map((l) => l[i]).filter(Boolean).sort((a, b) => b.at - a.at).forEach((x) => {
        const k = x.title.toLowerCase(); if (seen.has(k) || out.length >= MAX_ITEMS) return; seen.add(k); out.push(x);
      });
    }
    const errors = res.filter(({ c }) => c.error).map(({ f, c }) => (f.label || c.title || f.url) + ': ' + c.error);
    return { status: out.length ? 'ok' : 'error', items: out, errors };
  }

  // ---- Sports: ESPN scoreboards for yesterday, today and tomorrow ----
  const dayKey = (ms, tz) => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)).replace(/-/g, ''); } catch (e) { return new Date(ms).toISOString().slice(0, 10).replace(/-/g, ''); } };
  const sbCache = new Map(); // league|date -> { at, games, live, error, busy }
  function teamOf(c, lg) {
    const t = c.team || {}, sc = c.score;
    const logo = t.logo || (Array.isArray(t.logos) && t.logos[0] && t.logos[0].href) || '';
    const rec2 = Array.isArray(c.records) && c.records[0] ? c.records[0].summary || '' : (Array.isArray(c.record) && c.record[0] ? c.record[0].displayValue || '' : '');
    return { abbr: String(t.abbreviation || '').toUpperCase(), name: t.shortDisplayName || t.name || t.displayName || '', full: t.displayName || '', logo: /^https:/.test(logo) ? logo : '',
      color: /^[0-9a-f]{6}$/i.test(t.color || '') ? '#' + t.color : '', score: sc == null ? null : String(typeof sc === 'object' ? (sc.displayValue != null ? sc.displayValue : sc.value) : sc),
      winner: !!c.winner, record: rec2, rank: c.curatedRank && c.curatedRank.current && c.curatedRank.current < 99 ? c.curatedRank.current : 0, lg };
  }
  function gameOf(e, lg) {
    const comp = (e.competitions || [])[0] || {}, st = (comp.status || e.status || {}).type || {};
    const cs = comp.competitors || [], home = cs.find((x) => x.homeAway === 'home') || cs[0], away = cs.find((x) => x.homeAway === 'away') || cs[1];
    if (!home || !away) return null;
    return { id: lg + ':' + e.id, league: lg, leagueLabel: LEAGUES[lg][1], leagueShort: LEAGUES[lg][3], at: Date.parse(e.date) || 0, state: st.state || 'pre', detail: st.shortDetail || st.detail || '', completed: !!st.completed,
      home: teamOf(home, lg), away: teamOf(away, lg), note: (comp.notes && comp.notes[0] && comp.notes[0].headline) || '', tv: (comp.broadcasts && comp.broadcasts[0] && (comp.broadcasts[0].names || [])[0]) || '' };
  }
  function loadBoard(lg, date) {
    const k = lg + '|' + date; let c = sbCache.get(k);
    const ttl = !c ? 0 : c.error ? 2 * 60000 : c.live ? 45000 : c.soon ? 3 * 60000 : 15 * 60000;
    if (c && (c.busy || Date.now() - c.at < ttl)) return c.busy || Promise.resolve(c);
    c = c || { at: 0, games: [], error: '' }; sbCache.set(k, c);
    const L = LEAGUES[lg];
    c.busy = getJson(ESPN + '/' + L[0] + '/scoreboard?dates=' + date + '&limit=500' + (L[2] ? '&' + L[2] : ''))
      .then((d) => {
        c.games = (Array.isArray(d.events) ? d.events : []).map((e) => gameOf(e, lg)).filter(Boolean);
        c.live = c.games.some((g) => g.state === 'in');
        c.soon = c.games.some((g) => g.state === 'pre' && g.at - Date.now() < 30 * 60000 && g.at > Date.now() - 3 * 3600000);
        c.error = '';
      })
      .catch((e) => { c.error = String(e.message || e).slice(0, 160); })
      .then(() => { c.at = Date.now(); c.busy = null; return c; });
    return c.busy;
  }
  // A followed team with nothing in the three days: its next game from the team's schedule (cached for hours).
  const schedCache = new Map();
  function teamNext(lg, abbr) {
    const k = lg + '|' + abbr; let c = schedCache.get(k);
    if (c && (c.busy || Date.now() - c.at < (c.error ? 30 * 60000 : 6 * 3600000))) return c.busy || Promise.resolve(c);
    c = c || { at: 0, events: [], error: '' }; schedCache.set(k, c);
    c.busy = teamsOf(lg).catch(() => []).then((list) => { const t = list.find((x) => x.abbr === abbr); return getJson(ESPN + '/' + LEAGUES[lg][0] + '/teams/' + encodeURIComponent(t && t.id ? t.id : abbr.toLowerCase()) + '/schedule'); })
      .then((d) => { c.events = (Array.isArray(d.events) ? d.events : []).map((e) => gameOf(e, lg)).filter(Boolean); c.error = ''; })
      .catch((e) => { c.error = String(e.message || e).slice(0, 160); })
      .then(() => { c.at = Date.now(); c.busy = null; return c; });
    return c.busy;
  }
  async function sportsFor(cu) {
    const r = rec(cu.id), tz = h.profileTz(cu.id);
    if (!r.sports.leagues.length) return { status: 'setup', tz, games: [] };
    const now = Date.now(), days = [dayKey(now - 864e5, tz), dayKey(now, tz), dayKey(now + 864e5, tz)];
    const jobs = []; r.sports.leagues.forEach((lg) => days.forEach((d) => jobs.push(loadBoard(lg, d))));
    const boards = await Promise.all(jobs);
    const seen = new Set(); let games = [];
    boards.forEach((b) => b.games.forEach((g) => { if (!seen.has(g.id)) { seen.add(g.id); games.push(g); } }));
    const follow = (g) => { const t = r.sports.teams[g.league] || []; return !t.length || t.includes(g.home.abbr) || t.includes(g.away.abbr); };
    games = games.filter(follow);
    // Yesterday's finals only for followed teams' leagues; everything else is today's and tomorrow's.
    const today = days[1];
    games = games.filter((g) => { const k = dayKey(g.at, tz); return k >= today || (r.sports.teams[g.league] || []).length || g.state === 'in'; });
    // Followed teams with no game in the window: their next one.
    const extra = [];
    for (const lg of r.sports.leagues) for (const t of (r.sports.teams[lg] || [])) {
      if (games.some((g) => g.league === lg && (g.home.abbr === t || g.away.abbr === t))) continue;
      const s = await teamNext(lg, t);
      if (!r.sports.nextDays) continue;
      const nx = s.events.filter((g) => g.state !== 'post' && g.at > now - 4 * 3600000 && g.at < now + r.sports.nextDays * 864e5).sort((a, b) => a.at - b.at)[0];
      if (nx && !seen.has(nx.id)) { seen.add(nx.id); nx.later = true; extra.push(nx); }
    }
    // Live games first, then the followed teams' games, then the rest; upcoming by time, finals newest first.
    const order = { in: 0, pre: 1, post: 2 }, mine = (g) => ((r.sports.teams[g.league] || []).length ? 0 : 1); // 0 = a followed team's game
    const grp = (g) => (g.state === 'in' ? 0 : mine(g) ? 2 : 1);
    games.sort((a, b) => (grp(a) - grp(b)) || (order[a.state] - order[b.state]) || (a.state === 'post' ? b.at - a.at : a.at - b.at));
    games = games.concat(extra.sort((a, b) => a.at - b.at)).slice(0, 60);
    const errors = boards.filter((b) => b.error).map((b) => b.error);
    return { status: games.length ? 'ok' : (errors.length === boards.length ? 'error' : 'empty'), tz, games, errors: errors.slice(0, 3), leagues: r.sports.leagues.map((l) => LEAGUES[l][1]) };
  }
  const teamsCache = new Map();
  async function teamsOf(lg) {
    let c = teamsCache.get(lg);
    if (c && Date.now() - c.at < 24 * 3600000 && c.list.length) return c.list;
    const d = await getJson(ESPN + '/' + LEAGUES[lg][0] + '/teams?limit=1000');
    const raw = (((d.sports || [])[0] || {}).leagues || [])[0] || {};
    const list = (raw.teams || []).map((x) => x.team || {}).map((t) => ({ id: String(t.id || ''), abbr: String(t.abbreviation || '').toUpperCase(), name: t.displayName || t.name || '', logo: (Array.isArray(t.logos) && t.logos[0] && t.logos[0].href) || '' }))
      .filter((t) => t.abbr && t.name).sort((a, b) => a.name.localeCompare(b.name));
    teamsCache.set(lg, { at: Date.now(), list });
    return list;
  }

  // ---- Stocks: Finnhub quotes ----
  const qCache = new Map(); // symbol -> { at, q, error, busy }
  let market = { at: 0, open: null, session: '', busy: null };
  function marketStatus(key) {
    if (market.busy || Date.now() - market.at < 5 * 60000) return market.busy || Promise.resolve(market);
    market.busy = getJson(FINNHUB + '/stock/market-status?exchange=US&token=' + encodeURIComponent(key))
      .then((d) => { market.open = !!d.isOpen; market.session = String(d.session || ''); market.holiday = d.holiday || ''; })
      .catch(() => { market.open = null; })
      .then(() => { market.at = Date.now(); market.busy = null; return market; });
    return market.busy;
  }
  function quote(sym, key, open) {
    let c = qCache.get(sym);
    const ttl = !c ? 0 : c.error ? 5 * 60000 : open === false ? 15 * 60000 : 60000;
    if (c && (c.busy || Date.now() - c.at < ttl)) return c.busy || Promise.resolve(c);
    c = c || { at: 0, q: null, error: '' }; qCache.set(sym, c);
    c.busy = getJson(FINNHUB + '/quote?symbol=' + encodeURIComponent(sym) + '&token=' + encodeURIComponent(key))
      .then((d) => {
        if (!d || typeof d.c !== 'number' || (d.c === 0 && !d.t)) { c.error = 'Unknown symbol'; return; }
        c.q = { price: d.c, chg: d.d, pct: d.dp, open: d.o, high: d.h, low: d.l, prev: d.pc, at: (d.t || 0) * 1000 }; c.error = '';
      })
      .catch((e) => { c.error = /401|403/.test(String(e.message)) ? 'Finnhub key not accepted' : /429/.test(String(e.message)) ? 'Too many lookups; trying again soon' : String(e.message || e).slice(0, 120); })
      .then(() => { c.at = Date.now(); c.busy = null; return c; });
    return c.busy;
  }
  // Yahoo spells crypto BTC-USD where Finnhub says BINANCE:BTCUSDT; a symbol typed either way works with both.
  function forYahoo(s) { const m = /^[A-Z]+:([A-Z0-9]+?)(USDT|USD|BUSD)$/.exec(s); return m ? m[1] + '-USD' : s; }
  function forFinnhub(s) { const m = /^([A-Z0-9]+)-USD$/.exec(s); return m ? 'BINANCE:' + m[1] + 'USDT' : s; }
  const yCache = new Map(); // symbol -> { at, q, name, period, error, busy }
  function yQuote(sym) {
    let c = yCache.get(sym);
    const open = c && c.period && Date.now() >= c.period.start && Date.now() < c.period.end;
    const ttl = !c ? 0 : c.error ? 5 * 60000 : open || !c.period ? 60000 : 15 * 60000;
    if (c && (c.busy || Date.now() - c.at < ttl)) return c.busy || Promise.resolve(c);
    c = c || { at: 0, q: null, error: '' }; yCache.set(sym, c);
    c.busy = getText(YAHOO + '/v8/finance/chart/' + encodeURIComponent(forYahoo(sym)) + '?range=1d&interval=1d', 10000).then((t) => JSON.parse(t))
      .then((d) => {
        const m = d && d.chart && d.chart.result && d.chart.result[0] && d.chart.result[0].meta;
        if (!m || typeof m.regularMarketPrice !== 'number') { c.error = 'Unknown symbol'; return; }
        const prev = typeof m.chartPreviousClose === 'number' ? m.chartPreviousClose : m.previousClose, chg = typeof prev === 'number' ? m.regularMarketPrice - prev : null;
        c.q = { price: m.regularMarketPrice, chg, pct: typeof prev === 'number' && prev ? chg / prev * 100 : null, high: m.regularMarketDayHigh, low: m.regularMarketDayLow, prev, at: (m.regularMarketTime || 0) * 1000 };
        c.name = String(m.shortName || '').slice(0, 40); c.type = m.instrumentType || '';
        const tp = m.currentTradingPeriod || {};
        c.period = tp.regular ? { start: tp.regular.start * 1000, end: tp.regular.end * 1000, pre: tp.pre ? tp.pre.start * 1000 : 0, post: tp.post ? tp.post.end * 1000 : 0 } : null;
        c.error = '';
      })
      .catch((e) => { c.error = /404/.test(String(e.message)) ? 'Unknown symbol' : /429/.test(String(e.message)) ? 'Too many lookups; trying again soon' : 'Yahoo: ' + String(e.message || e).slice(0, 100); })
      .then(() => { c.at = Date.now(); c.busy = null; return c; });
    return c.busy;
  }
  function symLabel(s) { const i = s.indexOf(':'); let x = i >= 0 ? s.slice(i + 1) : s; if (i >= 0) x = x.replace(/(USDT|USD|BUSD)$/, ''); return x.replace(/-USD$/, '').replace(/^\^/, ''); }
  async function stocksFor(cu) {
    const r = rec(cu.id), key = finnhubKey();
    if (!r.stocks.symbols.length) return { status: 'setup', quotes: [] };
    if (useYahoo()) {
      const res = await Promise.all(r.stocks.symbols.map((s) => yQuote(s).then((c) => ({ s, c }))));
      // Market open / closed from a US stock's trading hours (crypto trades all the time).
      const eq = res.map((x) => x.c).find((c) => c.period && c.type !== 'CRYPTOCURRENCY'), now = Date.now();
      const market = eq ? { open: now >= eq.period.start && now < eq.period.end, session: now >= eq.period.pre && now < eq.period.start ? 'pre-market' : now >= eq.period.end && now < eq.period.post ? 'post-market' : '', holiday: '' } : { open: null, session: '', holiday: '' };
      const quotes = res.map(({ s, c }) => Object.assign({ sym: s, label: s.charAt(0) === '^' && c.name ? c.name : symLabel(s), error: c.q ? '' : c.error }, c.q || {}));
      const ok = quotes.filter((q) => q.price != null);
      return { status: ok.length ? 'ok' : 'error', source: 'yahoo', market, quotes, error: ok.length ? '' : (quotes[0] && quotes[0].error) || '' };
    }
    if (!key) return { status: 'nokey', quotes: [] };
    const m = await marketStatus(key);
    const res = await Promise.all(r.stocks.symbols.map((s) => quote(forFinnhub(s), key, m.open).then((c) => ({ s, c }))));
    const quotes = res.map(({ s, c }) => Object.assign({ sym: s, label: symLabel(s), error: c.q ? '' : c.error }, c.q || {}));
    const ok = quotes.filter((q) => q.price != null);
    return { status: ok.length ? 'ok' : 'error', market: { open: m.open, session: m.session, holiday: m.holiday || '' }, quotes, error: ok.length ? '' : (quotes[0] && quotes[0].error) || '' };
  }

  // ---- Who may do what ----
  function canEdit(s, cu) { return !!(s && cu && (s.role === 'admin' || s.user === cu.id)); }
  function settingsView(cu, s) {
    const r = rec(cu.id);
    return {
      ok: true, news: r.news, sports: r.sports, stocks: r.stocks, presets: NEWS_PRESETS.map((p) => ({ id: p.id, label: p.label, url: p.url })),
      leagues: Object.keys(LEAGUES).map((k) => ({ id: k, label: LEAGUES[k][1] })),
      stocksReady: !!finnhubKey() || useYahoo(), finnhubKey: !!finnhubKey(), stocksSource: stockSource(), usingYahoo: useYahoo(), keyFromEnv: !store.finnhubKey && !!process.env.FINNHUB_KEY, admin: !!(s && s.role === 'admin'),
      max: { feeds: MAX_FEEDS, teams: MAX_TEAMS, symbols: MAX_SYMBOLS },
    };
  }

  async function handle(req, res, u, p) {
    if (req.method === 'GET' && (p === '/api/news' || p === '/api/sports' || p === '/api/stocks')) {
      const id = h.pickViewId(req, String(u.searchParams.get('user') || ''));
      const cu = id && h.cfgUser(id);
      if (!cu) return h.json(res, { status: 'locked' }, 403), true;
      try {
        const out = p === '/api/news' ? await newsFor(cu) : p === '/api/sports' ? await sportsFor(cu) : await stocksFor(cu);
        return h.json(res, out), true;
      } catch (e) { return h.json(res, { status: 'error', error: String(e.message || e).slice(0, 160) }), true; }
    }
    if (p === '/api/feeds/settings') {
      const s = h.getSession(req); if (!s) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      if (req.method === 'GET') {
        const cu = h.cfgUser(String(u.searchParams.get('user') || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
        return h.json(res, settingsView(cu, s)), true;
      }
      if (req.method === 'POST') {
        const b = await h.readJson(req, res); if (!b) return true;
        const cu = h.cfgUser(String(b.user || '')); if (!canEdit(s, cu)) return h.json(res, { ok: false, error: 'Not allowed' }, 403), true;
        const r = rec(cu.id);
        if (b.news) r.news = normNews(b.news);
        if (b.sports) r.sports = normSports(b.sports);
        if (b.stocks) r.stocks = normStocks(b.stocks);
        save();
        return h.json(res, settingsView(cu, s)), true;
      }
    }
    if (p === '/api/feeds/teams' && req.method === 'GET') {
      if (!h.getSession(req)) return h.json(res, { ok: false, error: 'Sign in first' }, 401), true;
      const lg = String(u.searchParams.get('league') || ''); if (!LEAGUES[lg]) return h.json(res, { ok: false, error: 'Unknown league' }, 400), true;
      try { return h.json(res, { ok: true, teams: await teamsOf(lg) }), true; } catch (e) { return h.json(res, { ok: false, error: 'Could not load teams: ' + String(e.message || e).slice(0, 120) }), true; }
    }
    if (p === '/api/feeds/key' && req.method === 'POST') {
      const s = h.getSession(req); if (!s || s.role !== 'admin') return h.json(res, { ok: false, error: 'Admin sign-in required' }, 401), true;
      const b = await h.readJson(req, res); if (!b) return true;
      if (b.source !== undefined) {
        if (!STOCK_SOURCES.includes(b.source)) return h.json(res, { ok: false, error: 'Unknown source' }, 400), true;
        if (b.source === 'finnhub' && !finnhubKey()) return h.json(res, { ok: false, error: 'Add a Finnhub key first' }), true;
        store.stocksSource = b.source; save(); h.audit && h.audit('stocks source ' + b.source);
        return h.json(res, { ok: true, stocksSource: stockSource(), usingYahoo: useYahoo(), finnhubKey: !!finnhubKey(), stocksReady: true, keyFromEnv: !store.finnhubKey && !!process.env.FINNHUB_KEY }), true;
      }
      const key = String(b.key || '').trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
      if (key) {
        // Check it before keeping it.
        try { const d = await getJson(FINNHUB + '/quote?symbol=AAPL&token=' + encodeURIComponent(key), 8000); if (!d || typeof d.c !== 'number') throw new Error('bad answer'); }
        catch (e) { return h.json(res, { ok: false, error: /401|403/.test(String(e.message)) ? 'Finnhub did not accept that key' : 'Could not check the key: ' + String(e.message || e).slice(0, 100) }), true; }
        store.finnhubKey = key;
      } else { delete store.finnhubKey; if (store.stocksSource === 'finnhub' && !finnhubKey()) store.stocksSource = 'auto'; }
      qCache.clear(); market = { at: 0, open: null, session: '', busy: null };
      save(); h.audit && h.audit('finnhub key ' + (key ? 'set' : 'removed'));
      return h.json(res, { ok: true, stocksReady: !!finnhubKey() || useYahoo(), finnhubKey: !!finnhubKey(), stocksSource: stockSource(), usingYahoo: useYahoo(), keyFromEnv: !store.finnhubKey && !!process.env.FINNHUB_KEY }), true;
    }
    return false;
  }
  return { handle, parseFeed };
}

module.exports = { createFeeds, LEAGUES };
