/* News, Sports and Stocks widgets: headlines, scores and quotes for the display's profile.
 *
 * Like every widget, the slot only gives it a place: the widget fills the box it is mounted in and centres itself
 * there. Where the data comes from is the profile's Settings > Connections > News / Sports / Stocks (served by
 * feeds.js through /api/news, /api/sports, /api/stocks). How it looks is the widget's own setting per screen:
 *   style: 'list' (as many as fit) | 'one' (one at a time, bigger) | 'ticker' (one scrolling line)
 *   bg: panel id ('' = the panel of the profile's theme), secs: seconds per item for 'one', img (News): show pictures.
 *
 *   var w = NPFeedW.mount(hostEl, { kind: 'news' | 'sports' | 'stocks', api: fn, token: fn, look: {...}, lite: bool });
 *   w.update(look); w.unmount();
 */
(function () {
  'use strict';
  var CSS = '' +
    '.npfd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;color:#f3eee8;font-family:inherit;--u:8px;--up:#6fdc8c;--down:#ff7a6b}' +
    '.npfd-card{position:relative;box-sizing:border-box;width:100%;max-height:100%;overflow:hidden;padding:calc(var(--u)*3) calc(var(--u)*3.4);border-radius:calc(var(--u)*2.2);min-width:0;display:flex;flex-direction:column}' +
    '.npfd.bg-glass .npfd-card{background-color:var(--glass-bg,rgba(16,12,12,.34));background-image:var(--glass-sheen,none);-webkit-backdrop-filter:var(--glass-blur,blur(14px));backdrop-filter:var(--glass-blur,blur(14px));box-shadow:var(--glass-shadow,none)}' +
    '.npfd.bg-holiday .npfd-card{background-color:var(--holiday-base,#123b2a);background-image:var(--holiday-paper,none);box-shadow:var(--holiday-shadow,none);overflow:visible}' +
    '.npfd.bg-holiday .npfd-card::after{content:"";position:absolute;left:50%;top:0;width:calc(var(--u)*10);height:calc(var(--u)*7);transform:translate(-50%,-58%);background:var(--holiday-bow,none) center/contain no-repeat;pointer-events:none}' +
    '.lite .npfd.bg-glass .npfd-card{-webkit-backdrop-filter:none;backdrop-filter:none;background-color:var(--glass-bg-lite,rgba(16,12,12,.6))}' +
    '.npfd.bg-none .npfd-card{padding:0;text-shadow:0 2px 10px rgba(0,0,0,.6)}' +
    '.npfd-h{display:flex;align-items:baseline;gap:calc(var(--u)*1.4);margin:0 0 calc(var(--u)*1.4);font-size:calc(var(--u)*1.9);letter-spacing:.16em;text-transform:uppercase;font-weight:600;flex:none}' +
    '.npfd-h b{opacity:.6;font-weight:600}.npfd-h span{opacity:.4;font-weight:600;letter-spacing:.1em}' +
    '.npfd-list{display:flex;flex-direction:column;flex:none}' +
    '.npfd-note{font-size:calc(var(--u)*2.2);opacity:.6;text-align:center;padding:calc(var(--u)*1) 0;line-height:1.35}' +
    '.npfd-fade{animation:npfdIn .7s ease both}@keyframes npfdIn{from{opacity:0;transform:translateY(calc(var(--u)*.8))}to{opacity:1;transform:none}}' +
    '.lite .npfd-fade{animation:none}' +
    // News
    '.nw-row{display:flex;gap:calc(var(--u)*1.6);align-items:center;padding:calc(var(--u)*1.15) 0;border-top:1px solid rgba(255,255,255,.08);min-width:0;flex:none}' +
    '.nw-row:first-child{border-top:0;padding-top:0}' +
    '.nw-tx{flex:1;min-width:0}' +
    '.nw-meta{font-size:calc(var(--u)*1.55);opacity:.55;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:calc(var(--u)*.35)}' +
    '.nw-t{font-size:calc(var(--u)*2.45);line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.nw-img{flex:none;width:calc(var(--u)*13);height:calc(var(--u)*8.2);border-radius:calc(var(--u)*.9);background:rgba(255,255,255,.06) center/cover no-repeat}' +
    '.nw-one{display:flex;flex-direction:column;gap:calc(var(--u)*1.4);min-height:0}' +
    '.nw-one .nw-pic{width:100%;aspect-ratio:16/9;max-height:55%;flex:0 1 auto;border-radius:calc(var(--u)*1.4);background:rgba(255,255,255,.06) center/cover no-repeat;min-height:calc(var(--u)*9)}' +
    '.nw-one .nw-meta,.nw-one .nw-t{flex:none}.nw-one .nw-meta{font-size:calc(var(--u)*1.9)}' +
    '.nw-one .nw-t{font-size:calc(var(--u)*3.8);line-height:1.18;-webkit-line-clamp:4;font-weight:500}' +
    // Ticker (all three)
    '.npfd.tick .npfd-card{padding:calc(var(--u)*1.6) calc(var(--u)*2.2);flex-direction:row;align-items:center;gap:calc(var(--u)*1.6)}' +
    '.npfd.tick.bg-none .npfd-card{padding:0}' +
    '.npfd.tick .npfd-h{margin:0}' +
    '.tk-lbl{flex:none;font-size:calc(var(--u)*1.7);letter-spacing:.16em;text-transform:uppercase;font-weight:700;padding:calc(var(--u)*.5) calc(var(--u)*1.1);border-radius:calc(var(--u)*.7);background:rgba(255,255,255,.12)}' +
    '.tk-win{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent);mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)}' +
    '.tk-run{display:inline-flex;white-space:nowrap;will-change:transform;animation:npfdTick var(--dur,60s) linear infinite}' +
    '.tk-run>span{display:inline-flex;align-items:center;gap:calc(var(--u)*2.4);padding-right:calc(var(--u)*2.4)}' +
    '.tk-it{font-size:calc(var(--u)*2.6);display:inline-flex;align-items:center;gap:calc(var(--u)*.8)}.tk-it em{font-style:normal;opacity:.55;font-size:.75em;letter-spacing:.06em}' +
    '.tk-sep{opacity:.35}' +
    '@keyframes npfdTick{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
    // Sports
    '.sp-grid{display:grid;grid-template-columns:repeat(var(--cols,1),minmax(0,1fr));gap:calc(var(--u)*1.1) calc(var(--u)*2.4)}' +
    '.sp-g{display:grid;grid-template-columns:1fr auto;align-items:center;gap:0 calc(var(--u)*1.6);padding:calc(var(--u)*1) calc(var(--u)*1.2);border-radius:calc(var(--u)*1.1);background:rgba(255,255,255,.05);min-width:0}' +
    '.sp-g.live{box-shadow:inset 0 0 0 calc(var(--u)*.18) rgba(255,90,80,.75)}' +
    '.sp-tm{display:flex;align-items:center;gap:calc(var(--u)*1);font-size:calc(var(--u)*2.3);line-height:1.5;min-width:0}' +
    '.sp-tm img,.sp-big img{object-fit:contain;flex:none}.sp-tm img{width:calc(var(--u)*2.8);height:calc(var(--u)*2.8)}' +
    '.sp-tm .n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sp-tm .n small{opacity:.5;font-size:.7em;margin-left:calc(var(--u)*.6)}' +
    '.sp-tm .s{font-variant-numeric:tabular-nums;font-weight:600;min-width:calc(var(--u)*3.6);text-align:right}' +
    '.sp-tm.lose{opacity:.6}' +
    '.sp-st{grid-column:2;grid-row:1/span 2;font-size:calc(var(--u)*1.6);opacity:.7;text-align:right;white-space:nowrap;letter-spacing:.03em;max-width:calc(var(--u)*17);overflow:hidden;text-overflow:ellipsis}' +
    '.sp-g.live .sp-st{opacity:1;color:#ff8f86;font-weight:600}' +
    '.sp-st small{display:block;font-size:.8em;letter-spacing:.14em;text-transform:uppercase;opacity:.6;font-weight:600;margin-bottom:calc(var(--u)*.3)}' +
    '.sp-one{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1.2);text-align:center}' +
    '.sp-big{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:calc(var(--u)*2.4);width:100%}' +
    '.sp-big .tm{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*.6);min-width:0;overflow:hidden}' +
    '.sp-big img{width:calc(var(--u)*9);height:calc(var(--u)*9);max-width:100%}' +
    '.sp-big .ab{font-size:calc(var(--u)*2.8);font-weight:600;white-space:nowrap}.sp-big .rc{font-size:calc(var(--u)*1.6);opacity:.5}' +
    '.sp-big .sc{font-size:calc(var(--u)*6.4);font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;line-height:1}' +
    '.sp-big .sc i{font-style:normal;opacity:.35;margin:0 calc(var(--u)*1.2)}.sp-big .sc .lose{opacity:.55}' +
    '.sp-one .st{font-size:calc(var(--u)*2.3);opacity:.75}.sp-one.live .st{color:#ff8f86;opacity:1;font-weight:600}' +
    '.sp-one .nt{font-size:calc(var(--u)*1.7);opacity:.5}' +
    // Stocks
    '.sk-row{display:grid;grid-template-columns:1fr auto auto;align-items:baseline;gap:calc(var(--u)*2);padding:calc(var(--u)*1) 0;border-top:1px solid rgba(255,255,255,.08);font-size:calc(var(--u)*2.6);font-variant-numeric:tabular-nums;flex:none}' +
    '.sk-row:first-child{border-top:0;padding-top:0}' +
    '.sk-row b{font-weight:600;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.sk-ch{text-align:right;min-width:calc(var(--u)*11);font-size:.85em}' +
    '.up{color:var(--up)}.down{color:var(--down)}' +
    '.sk-one{display:flex;flex-direction:column;align-items:center;text-align:center;gap:calc(var(--u)*.8);font-variant-numeric:tabular-nums}' +
    '.sk-one .sy{font-size:calc(var(--u)*3);font-weight:600;letter-spacing:.08em}' +
    '.sk-one .pr{font-size:calc(var(--u)*8);font-weight:500;line-height:1}' +
    '.sk-one .ch{font-size:calc(var(--u)*2.8)}' +
    '.sk-rg{width:80%;margin-top:calc(var(--u)*1.4);font-size:calc(var(--u)*1.6);opacity:.75}' +
    '.sk-bar{position:relative;height:calc(var(--u)*.6);border-radius:9px;background:rgba(255,255,255,.15);margin:calc(var(--u)*.7) 0}' +
    '.sk-bar i{position:absolute;top:50%;width:calc(var(--u)*1.5);height:calc(var(--u)*1.5);border-radius:50%;background:#f3eee8;transform:translate(-50%,-50%)}' +
    '.sk-rg div:last-child{display:flex;justify-content:space-between}';
  function injectCss() {
    if (document.getElementById('npfd-css')) return;
    var s = document.createElement('style'); s.id = 'npfd-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function img(src, cls) { var i = el('img', cls); i.alt = ''; i.decoding = 'async'; i.referrerPolicy = 'no-referrer'; i.onerror = function () { i.style.visibility = 'hidden'; }; if (src) i.src = src; else i.style.visibility = 'hidden'; return i; }
  function bgImg(e, src) { if (src) e.style.backgroundImage = 'url("' + String(src).replace(/["\\\n\r]/g, '') + '")'; return e; }
  function ago(ms) {
    if (!ms) return ''; var m = Math.round((Date.now() - ms) / 60000);
    if (m < 1) return 'just now'; if (m < 60) return m + 'm ago'; var h = Math.round(m / 60); if (h < 24) return h + 'h ago'; return Math.round(h / 24) + 'd ago';
  }
  function fmt(tz, o) { try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: tz || undefined }, o)); } catch (e) { return new Intl.DateTimeFormat('en-US', o); } }
  function dayKey(ms, tz) { return fmt(tz, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)); }
  function when(ms, tz) {
    var t = fmt(tz, { hour: 'numeric', minute: '2-digit' }).format(new Date(ms)).replace(':00', '').replace(/\s?([AP])M/, function (m, a) { return a.toLowerCase() === 'a' ? 'am' : 'pm'; });
    var k = dayKey(ms, tz), now = Date.now();
    if (k === dayKey(now, tz)) return t;
    if (k === dayKey(now + 864e5, tz)) return 'Tomorrow ' + t;
    if (k === dayKey(now - 864e5, tz)) return 'Yesterday';
    return fmt(tz, ms - now < 6 * 864e5 ? { weekday: 'short' } : { month: 'short', day: 'numeric' }).format(new Date(ms)) + ' ' + t;
  }
  function money(v) {
    if (typeof v !== 'number') return '\u2014';
    var d = Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 1 ? 2 : 4;
    return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function pctStr(q) { if (typeof q.pct !== 'number') return ''; return (q.pct >= 0 ? '\u25B2 ' : '\u25BC ') + Math.abs(q.pct).toFixed(2) + '%'; }
  function dir(q) { return typeof q.chg === 'number' ? (q.chg > 0 ? 'up' : q.chg < 0 ? 'down' : '') : ''; }

  var KIND = {
    news: { title: 'News', poll: 5 * 60000, setup: 'News: pick feeds in Settings \u203a Connections \u203a News' },
    sports: { title: 'Scores', poll: 2 * 60000, setup: 'Sports: pick leagues in Settings \u203a Connections \u203a Sports' },
    stocks: { title: 'Markets', poll: 60000, setup: 'Stocks: add symbols in Settings \u203a Connections \u203a Stocks' },
  };
  // What each kind shows: a list of items, one item big, or one ticker entry.
  function itemsOf(kind, d) { return !d ? [] : kind === 'news' ? d.items || [] : kind === 'sports' ? d.games || [] : (d.quotes || []).filter(function (q) { return q.price != null; }); }
  function subOf(kind, d) {
    if (kind === 'stocks' && d && d.market) { var m = d.market; return m.holiday ? 'Closed: ' + m.holiday : m.open === true ? 'Market open' : m.open === false ? (m.session === 'pre-market' ? 'Pre-market' : m.session === 'post-market' ? 'After hours' : 'Market closed') : ''; }
    if (kind === 'sports' && d && Array.isArray(d.leagues) && d.leagues.length < 3) return d.leagues.join(' \u00b7 ');
    return '';
  }

  // ---- News ----
  function newsRow(x, look) {
    var r = el('div', 'nw-row'), t = el('div', 'nw-tx');
    t.appendChild(el('div', 'nw-meta', [x.source, ago(x.at)].filter(Boolean).join(' \u00b7 ')));
    t.appendChild(el('div', 'nw-t', x.title)); r.appendChild(t);
    if (look.img && x.img) r.appendChild(bgImg(el('div', 'nw-img'), x.img));
    return r;
  }
  function newsOne(x, look) {
    var c = el('div', 'nw-one npfd-fade');
    if (look.img && x.img) c.appendChild(bgImg(el('div', 'nw-pic'), x.img));
    c.appendChild(el('div', 'nw-meta', [x.source, ago(x.at)].filter(Boolean).join(' \u00b7 ')));
    c.appendChild(el('div', 'nw-t', x.title));
    return c;
  }
  // ---- Sports ----
  function stOf(g, tz) { return g.state === 'pre' ? when(g.at, tz) : g.state === 'post' ? (g.detail || 'Final') + (dayKey(g.at, tz) !== dayKey(Date.now(), tz) ? ' \u00b7 ' + when(g.at, tz) : '') : g.detail || 'Live'; }
  function lost(g, t, o) { return g.state === 'post' && t.score != null && o.score != null && (t.winner ? false : o.winner || Number(t.score) < Number(o.score)); }
  function teamLine(g, t, o) {
    var r = el('div', 'sp-tm' + (lost(g, t, o) ? ' lose' : ''));
    r.appendChild(img(t.logo));
    var n = el('span', 'n', (t.rank ? t.rank + ' ' : '') + (t.name || t.abbr)); if (t.record && g.state !== 'in') n.appendChild(el('small', '', t.record)); r.appendChild(n);
    if (g.state !== 'pre' && t.score != null) r.appendChild(el('span', 's', t.score));
    return r;
  }
  function sportsCard(g, tz, many) {
    var c = el('div', 'sp-g' + (g.state === 'in' ? ' live' : ''));
    var a = teamLine(g, g.away, g.home), h = teamLine(g, g.home, g.away), st = el('div', 'sp-st');
    if (many) st.appendChild(el('small', '', g.leagueShort || g.leagueLabel));
    st.appendChild(document.createTextNode(stOf(g, tz)));
    c.appendChild(a); c.appendChild(st); c.appendChild(h);
    return c;
  }
  function sportsOne(g, tz) {
    var c = el('div', 'sp-one npfd-fade' + (g.state === 'in' ? ' live' : '')), b = el('div', 'sp-big');
    function tm(t) { var e = el('div', 'tm'); e.appendChild(img(t.logo)); e.appendChild(el('div', 'ab', (t.rank ? t.rank + ' ' : '') + (t.abbr || t.name))); if (t.record) e.appendChild(el('div', 'rc', t.record)); return e; }
    b.appendChild(tm(g.away));
    var sc = el('div', 'sc');
    if (g.state !== 'pre' && g.away.score != null) { sc.appendChild(el('span', lost(g, g.away, g.home) ? 'lose' : '', g.away.score)); sc.appendChild(el('i', '', '\u2013')); sc.appendChild(el('span', lost(g, g.home, g.away) ? 'lose' : '', g.home.score)); }
    else sc.appendChild(el('i', '', '@'));
    b.appendChild(sc); b.appendChild(tm(g.home)); c.appendChild(b);
    c.appendChild(el('div', 'st', stOf(g, tz)));
    var nt = [g.leagueLabel, g.note, g.state === 'pre' ? g.tv : ''].filter(Boolean).join(' \u00b7 '); if (nt) c.appendChild(el('div', 'nt', nt));
    return c;
  }
  // ---- Stocks ----
  function stockRow(q) {
    var r = el('div', 'sk-row'), dd = dir(q);
    r.appendChild(el('b', '', q.label || q.sym)); r.appendChild(el('span', '', money(q.price))); r.appendChild(el('span', 'sk-ch ' + dd, pctStr(q)));
    return r;
  }
  function stockOne(q) {
    var c = el('div', 'sk-one npfd-fade'), dd = dir(q);
    c.appendChild(el('div', 'sy', q.label || q.sym)); c.appendChild(el('div', 'pr', money(q.price)));
    c.appendChild(el('div', 'ch ' + dd, (typeof q.chg === 'number' ? (q.chg >= 0 ? '+' : '\u2212') + money(Math.abs(q.chg)) + '  ' : '') + pctStr(q)));
    if (typeof q.low === 'number' && typeof q.high === 'number' && q.high > q.low) {
      var rg = el('div', 'sk-rg'), bar = el('div', 'sk-bar'), dot = el('i'), lab = el('div');
      dot.style.left = Math.max(0, Math.min(100, (q.price - q.low) / (q.high - q.low) * 100)).toFixed(1) + '%';
      bar.appendChild(dot); rg.appendChild(el('div', '', "Today's range")); rg.appendChild(bar);
      lab.appendChild(el('span', '', money(q.low))); lab.appendChild(el('span', '', money(q.high))); rg.appendChild(lab); c.appendChild(rg);
    }
    return c;
  }
  // ---- Ticker entries ----
  function tickItem(kind, x, tz) {
    var s = el('span', 'tk-it');
    if (kind === 'news') { if (x.source) s.appendChild(el('em', '', x.source)); s.appendChild(document.createTextNode(x.title)); }
    else if (kind === 'sports') {
      var sc = x.state !== 'pre' && x.away.score != null;
      s.appendChild(el('em', '', x.leagueShort || x.leagueLabel));
      s.appendChild(document.createTextNode(x.away.abbr + (sc ? ' ' + x.away.score : '') + (sc ? '  ' : ' @ ') + x.home.abbr + (sc ? ' ' + x.home.score : '')));
      s.appendChild(el('em', '', stOf(x, tz)));
    } else { s.appendChild(el('b', '', x.label || x.sym)); s.appendChild(document.createTextNode(money(x.price))); s.appendChild(el('span', dir(x), pctStr(x))); }
    return s;
  }

  function mount(host, opts) {
    opts = opts || {}; injectCss();
    var kind = KIND[opts.kind] ? opts.kind : 'news', K = KIND[kind];
    var root = el('div', 'npfd ' + kind), card = el('div', 'npfd-card'); root.appendChild(card); host.appendChild(root);
    var look = norm(opts.look), data = null, pollT = 0, rotT = 0, agoT = 0, dead = false, idx = 0, lite = !!opts.lite;
    function norm(l) { l = l || {}; return { style: ['list', 'one', 'ticker'].indexOf(l.style) >= 0 ? l.style : 'list', bg: l.bg || '', secs: Math.max(5, +l.secs || 12), img: l.img !== false }; }
    function head(sub) {
      var h = el('div', 'npfd-h'); h.appendChild(el('b', '', K.title)); if (sub) h.appendChild(el('span', '', sub)); return h;
    }
    function note(t) { card.appendChild(head('')); card.appendChild(el('div', 'npfd-note', t)); }
    function draw() {
      card.textContent = ''; card.className = 'npfd-card' + (look.style === 'ticker' ? ' tk' : '');
      var pnl = window.NPPanelOf ? window.NPPanelOf(look.bg) : (look.bg === 'none' || look.bg === 'holiday' ? look.bg : 'glass');
      root.className = 'npfd ' + kind + ' bg-' + (window.NPPanel ? window.NPPanel.layout(pnl) : pnl) + (window.NPPanel ? ' ' + window.NPPanel.cls(pnl) : '') + (look.style === 'ticker' ? ' tick' : '');
      var d = data;
      if (!d) { note('Loading\u2026'); return; }
      if (d.status === 'locked') { note('Give this display its profile in Settings \u203a Displays'); return; }
      if (d.status === 'setup') { note(K.setup); return; }
      if (d.status === 'nokey') { note('Stocks: the admin adds the Finnhub key in Settings \u203a Connections \u203a Stocks, or picks Yahoo Finance'); return; }
      var list = itemsOf(kind, d);
      if (!list.length) { note(d.status === 'empty' ? 'No games today or tomorrow' : (d.error || (d.errors && d.errors[0]) || 'Nothing to show right now')); return; }
      var tz = d.tz || '';
      if (look.style === 'ticker') {
        card.appendChild(el('div', 'tk-lbl', K.title));
        var win = el('div', 'tk-win'), run = el('div', 'tk-run');
        for (var k = 0; k < 2; k++) {
          var half = el('span');
          list.slice(0, 25).forEach(function (x, i) { if (i) half.appendChild(el('span', 'tk-sep', '\u2022')); half.appendChild(tickItem(kind, x, tz)); });
          half.appendChild(el('span', 'tk-sep', '\u2022')); run.appendChild(half);
        }
        win.appendChild(run); card.appendChild(win);
        requestAnimationFrame(function () { var w = run.scrollWidth / 2, u = parseFloat(root.style.getPropertyValue('--u')) || 8; run.style.setProperty('--dur', Math.max(20, w / (u * 9)).toFixed(1) + 's'); });
        return;
      }
      card.appendChild(head(subOf(kind, d)));
      if (look.style === 'one') {
        var x = list[idx % list.length];
        card.appendChild(kind === 'news' ? newsOne(x, look) : kind === 'sports' ? sportsOne(x, tz) : stockOne(x));
        return;
      }
      if (kind === 'sports') {
        var grid = el('div', 'sp-grid npfd-list'), many = (d.leagues || []).length > 1;
        list.forEach(function (g) { grid.appendChild(sportsCard(g, tz, many)); });
        card.appendChild(grid);
      } else {
        var box = el('div', 'npfd-list');
        list.forEach(function (x) { box.appendChild(kind === 'news' ? newsRow(x, look) : stockRow(x)); });
        card.appendChild(box);
      }
    }
    // The height the card wants, bottom margin included (scrollHeight alone can leave that margin out).
    function tall() {
      var l = card.lastElementChild; if (!l) return card.scrollHeight;
      return Math.max(card.scrollHeight, l.offsetTop + Math.max(l.offsetHeight, l.scrollHeight) + (parseFloat(getComputedStyle(card).paddingBottom) || 0));
    }
    // Size to the slot from its box; a list then drops what doesn't fit (a short slot shows fewer rows, not tiny text).
    function size() {
      var r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
      var u, tick = look.style === 'ticker';
      if (tick) u = Math.min(r.width / 60, r.height / 7);
      else if (look.style === 'one') u = Math.min(r.width / (kind === 'news' ? 52 : kind === 'sports' ? 58 : 44), r.height / (kind === 'news' ? 40 : 30));
      else u = Math.min(r.width / (kind === 'sports' ? 48 : 54), r.height / 34);
      u = Math.max(3, u);
      root.style.setProperty('--u', u.toFixed(2) + 'px');
      var grid = card.querySelector('.sp-grid');
      if (grid) grid.style.setProperty('--cols', String(Math.max(1, Math.min(3, Math.floor(r.width / (u * 46))))));
      if (look.style === 'one') {
        // Shrink until it fits both ways (a long team name or a big price in a narrow slot).
        var over = function () { var b = card.querySelector('.sp-big, .sk-one, .nw-one'); return tall() > r.height + 1 || (b && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1)); };
        for (var i = 0; i < 10 && over() && u > 3; i++) {
          var b = card.querySelector('.sp-big, .sk-one, .nw-one'), f = Math.min(.95, r.height / tall(), b && b.scrollWidth > b.clientWidth ? b.clientWidth / b.scrollWidth : 1, b && b.scrollHeight > b.clientHeight ? Math.sqrt(b.clientHeight / b.scrollHeight) : 1);
          u = Math.max(3, u * f); root.style.setProperty('--u', u.toFixed(2) + 'px');
        }
        return;
      }
      if (tick) return;
      // A list first gets a little smaller (not below 80%, so it stays readable from the couch), then drops rows.
      var floor = u * 0.8;
      for (var j = 0; j < 4 && tall() > r.height + 1 && u > floor; j++) {
        u = Math.max(floor, u * Math.min(.97, r.height / tall())); root.style.setProperty('--u', u.toFixed(2) + 'px');
        if (grid) grid.style.setProperty('--cols', String(Math.max(1, Math.min(3, Math.floor(r.width / (u * 46))))));
      }
      for (var n = 0; n < 80 && tall() > r.height + 1; n++) {
        var rows = card.querySelectorAll('.nw-row, .sk-row, .sp-g'); if (rows.length < 2) break;
        rows[rows.length - 1].remove();
      }
    }
    function redraw() { draw(); size(); }
    var ro = window.ResizeObserver ? new ResizeObserver(redraw) : null; if (ro) ro.observe(host); else window.addEventListener('resize', redraw);
    function rotate() {
      clearInterval(rotT); rotT = 0;
      if (look.style !== 'one') return;
      rotT = setInterval(function () { var n = itemsOf(kind, data).length; if (n > 1) { idx = (idx + 1) % n; redraw(); } }, look.secs * 1000);
    }
    function url() { var p = '/api/' + kind; return opts.api ? opts.api(p) : p; }
    function poll() {
      if (dead) return;
      var hdr = {}; try { var t = opts.token && opts.token(); if (t) hdr['X-Device-Token'] = t; } catch (e) {}
      fetch(url(), { cache: 'no-store', credentials: 'same-origin', headers: hdr })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (dead) return; data = d; redraw(); })
        .catch(function () { if (!data) { data = { status: 'error', error: 'Could not reach the server' }; redraw(); } })
        .then(function () {
          if (dead) return;
          var live = kind === 'sports' && data && (data.games || []).some(function (g) { return g.state === 'in'; });
          pollT = setTimeout(poll, live ? 30000 : (data && data.status === 'ok' ? K.poll : 60000));
        });
    }
    redraw(); poll(); rotate();
    // "12m ago" and game times move on by themselves (not in ticker mode, which would restart the scroll).
    agoT = setInterval(function () { if (data && look.style !== 'ticker') redraw(); }, 60000);
    return {
      el: root,
      update: function (l, lt) { look = norm(l); if (lt != null) lite = !!lt; idx = 0; redraw(); rotate(); },
      refresh: function () { clearTimeout(pollT); poll(); },
      unmount: function () { dead = true; clearTimeout(pollT); clearInterval(rotT); clearInterval(agoT); if (ro) ro.disconnect(); else window.removeEventListener('resize', redraw); root.remove(); },
    };
  }
  window.NPFeedW = { mount: mount };
})();
