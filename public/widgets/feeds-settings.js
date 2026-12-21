/* public/widgets/feeds-settings.js: Connections > News, Sports and Stocks (where the News, Sports and Stocks widgets
 * get their headlines, scores and quotes). config.html adds the empty sections (#newsSec, #sportsSec, #stocksSec), their
 * nav links, and calls NPFeedSettings.show(profile, me, setStatus) whenever the picked profile changes.
 * Everything here saves as soon as it changes, straight to /api/feeds/* (feeds.js on the server), not through the main
 * Save. How each widget looks (style, panel) is set on the screen that uses it.
 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var PROF = null, ST = function () {}, V = null, ME = { role: 'user' }, TEAMS = {}, Q = Promise.resolve();
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getJson(url) { return fetch(url, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.json(); }); }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Network error' }; });
  }
  var HEAD = { news: '<h2><span class="grp">Connections</span>News</h2>', sports: '<h2><span class="grp">Connections</span>Sports</h2>', stocks: '<h2><span class="grp">Connections</span>Stocks</h2>' };
  function secs() { return { news: $('#newsSec'), sports: $('#sportsSec'), stocks: $('#stocksSec') }; }
  function all(html) { var S = secs(); Object.keys(S).forEach(function (k) { if (S[k]) S[k].innerHTML = HEAD[k] + html; }); }

  function show(u, me, setStatus) {
    ST = setStatus || ST; ME = me || ME;
    if (!secs().news) return;
    if (!u || !u.id) { PROF = null; V = null; all('<div class="card dim">Save this profile first.</div>'); return; }
    if (PROF && PROF.id === u.id && V) { PROF = u; draw(); return; }
    PROF = u; V = null;
    all('<div class="card dim">Loading…</div>');
    var id = u.id;
    getJson('/api/feeds/settings?user=' + encodeURIComponent(id)).then(function (v) {
      if (!PROF || PROF.id !== id) return;
      if (v && v.ok) { V = v; draw(); } else all('<div class="card dim">' + esc((v && v.error) || 'Could not load') + '</div>');
    }).catch(function () { all('<div class="card dim">Could not load</div>'); });
  }
  // Saves one part (news | sports | stocks) as soon as it changes, one request at a time, in order.
  function save(part) {
    var id = PROF && PROF.id, body = { user: id }; body[part] = V[part];
    Q = Q.then(function () {
      return postJson('/api/feeds/settings', body).then(function (r) {
        if (!PROF || PROF.id !== id) return;
        if (r && r.ok) { V = r; draw(); ST('Saved.', 'ok'); } else ST((r && r.error) || 'Could not save', 'err');
      });
    });
  }

  function draw() { drawNews(); drawSports(); drawStocks(); }

  // ---- News ----
  function drawNews() {
    var sec = $('#newsSec'); if (!sec || !V) return;
    var feeds = V.news.feeds, urls = feeds.map(function (f) { return f.url; }), full = feeds.length >= V.max.feeds;
    var pre = V.presets.map(function (p) {
      var on = urls.indexOf(p.url) >= 0;
      return '<label class="chk" style="display:flex;margin:6px 0"><input type="checkbox" data-pre="' + esc(p.id) + '"' + (on ? ' checked' : '') + (!on && full ? ' disabled' : '') + '> ' + esc(p.label) + '</label>';
    }).join('');
    var own = feeds.filter(function (f) { return !V.presets.some(function (p) { return p.url === f.url; }); });
    var h = '<div class="card"><div class="dim" style="margin-bottom:8px">Headlines for the News widget, newest first, taking turns between the feeds you pick (up to ' + V.max.feeds + '). Feeds are free and need no sign-in.</div>' +
      '<label class="lbl">Feeds</label><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:0 18px">' + pre + '</div></div>';
    h += '<div class="card"><label class="lbl">Other feeds</label>' +
      (own.length ? own.map(function (f) {
        return '<div class="row" style="align-items:center;gap:10px;margin:6px 0"><div class="f" style="min-width:0"><b>' + esc(f.label || 'Feed') + '</b> <span class="dim" style="word-break:break-all">' + esc(f.url) + '</span></div>' +
          '<div class="f" style="flex:0 0 auto"><button class="btn danger" type="button" data-rmfeed="' + esc(f.url) + '">Remove</button></div></div>';
      }).join('') : '<div class="dim" style="margin:4px 0 8px">None yet.</div>') +
      '<div class="row" style="align-items:flex-end;margin-top:10px"><div class="f"><label class="lbl">Feed address (RSS or Atom)</label><input type="text" id="fdUrl" placeholder="https://www.yourlocalpaper.com/rss" autocomplete="off" spellcheck="false"' + (full ? ' disabled' : '') + '></div>' +
      '<div class="f" style="flex:0 1 200px"><label class="lbl">Name (optional)</label><input type="text" id="fdLabel" maxlength="60" placeholder="Local news"' + (full ? ' disabled' : '') + '></div>' +
      '<div class="f" style="flex:0 0 auto"><button class="btn" type="button" id="fdAdd"' + (full ? ' disabled' : '') + '>Add feed</button></div></div>' +
      '<div class="dim" style="margin-top:8px">Most news sites have a feed: look for "RSS" at the bottom of the site. For a topic or your town, try a Google News search feed: https://news.google.com/rss/search?q=your+town</div></div>';
    sec.innerHTML = HEAD.news + h;
    sec.querySelectorAll('input[data-pre]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var p = V.presets.filter(function (x) { return x.id === cb.getAttribute('data-pre'); })[0]; if (!p) return;
        V.news.feeds = V.news.feeds.filter(function (f) { return f.url !== p.url; });
        if (cb.checked) V.news.feeds.push({ url: p.url, label: p.label });
        save('news');
      });
    });
    sec.querySelectorAll('[data-rmfeed]').forEach(function (b) {
      b.addEventListener('click', function () { var url = b.getAttribute('data-rmfeed'); V.news.feeds = V.news.feeds.filter(function (f) { return f.url !== url; }); save('news'); });
    });
    var add = $('#fdAdd', sec);
    function addFeed() {
      var url = $('#fdUrl', sec).value.trim(), label = $('#fdLabel', sec).value.trim();
      if (!/^https?:\/\/\S+$/i.test(url)) { ST('Paste the feed\u2019s full address, starting with https://', 'err'); return; }
      V.news.feeds.push({ url: url, label: label }); save('news');
    }
    if (add) add.addEventListener('click', addFeed);
    var ui = $('#fdUrl', sec); if (ui) ui.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addFeed(); } });
  }

  // ---- Sports ----
  function drawSports() {
    var sec = $('#sportsSec'); if (!sec || !V) return;
    var sp = V.sports;
    var h = '<div class="card"><div class="dim" style="margin-bottom:8px">Scores and schedules for the Sports widget, from ESPN\u2019s public scoreboards (free, no sign-in; ESPN can change them without warning). Live games come first, then today\u2019s and tomorrow\u2019s games.</div>' +
      '<label class="lbl">Leagues</label><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0 18px">' +
      V.leagues.map(function (l) { return '<label class="chk" style="display:flex;margin:6px 0"><input type="checkbox" data-lg="' + esc(l.id) + '"' + (sp.leagues.indexOf(l.id) >= 0 ? ' checked' : '') + '> ' + esc(l.label) + '</label>'; }).join('') + '</div></div>';
    if (sp.leagues.length) {
      h += '<div class="card"><label class="lbl">Teams to follow</label><div class="dim" style="margin-bottom:8px">Pick teams to see only their games, plus each one\u2019s next game when it isn\u2019t playing today, and yesterday\u2019s result. Leave a league with no teams to see every game in it.</div>';
      sp.leagues.forEach(function (lg) {
        var L = V.leagues.filter(function (x) { return x.id === lg; })[0] || { label: lg }, picked = sp.teams[lg] || [], list = TEAMS[lg];
        var nm = function (ab) { var t = (list || []).filter(function (x) { return x.abbr === ab; })[0]; return t ? t.name : ab; };
        h += '<div class="row" style="align-items:center;gap:8px;margin:10px 0;flex-wrap:wrap"><div class="f" style="flex:0 0 180px"><b>' + esc(L.label) + '</b></div>' +
          '<div class="f" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-width:0">' +
          (picked.length ? picked.map(function (ab) { return '<button class="btn ghost" type="button" data-rmteam="' + esc(lg + '|' + ab) + '" title="Stop following">' + esc(nm(ab)) + ' \u00d7</button>'; }).join('') : '<span class="dim">Every game</span>') +
          (picked.length < V.max.teams ? '<select data-addteam="' + esc(lg) + '" style="max-width:260px"><option value="">' + (list ? 'Add a team\u2026' : 'Loading teams\u2026') + '</option>' +
            (list || []).filter(function (t) { return picked.indexOf(t.abbr) < 0; }).map(function (t) { return '<option value="' + esc(t.abbr) + '">' + esc(t.name) + '</option>'; }).join('') + '</select>' : '') +
          '</div></div>';
        if (!list && !TEAMS['_' + lg]) loadTeams(lg);
      });
      var ND = [[0, 'Never'], [3, 'Within 3 days'], [7, 'Within a week'], [14, 'Within 2 weeks'], [30, 'Within a month']];
      h += '<div class="row" style="margin-top:14px"><div class="f" style="flex:0 1 320px"><label class="lbl">Show a Team\u2019s Next Game</label><select id="spNext">' +
        ND.map(function (o) { return '<option value="' + o[0] + '"' + (+sp.nextDays === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
        '</select></div></div><div class="dim" style="margin-top:6px">When a team you follow has no game today or tomorrow, its next game shows only if it\u2019s this soon, so a team in its off-season doesn\u2019t show a game months away.</div>';
      h += '</div>';
    }
    sec.innerHTML = HEAD.sports + h;
    var nd = $('#spNext', sec); if (nd) nd.addEventListener('change', function () { sp.nextDays = +nd.value; save('sports'); });
    sec.querySelectorAll('input[data-lg]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var lg = cb.getAttribute('data-lg');
        sp.leagues = sp.leagues.filter(function (x) { return x !== lg; }); if (cb.checked) sp.leagues.push(lg);
        save('sports');
      });
    });
    sec.querySelectorAll('[data-rmteam]').forEach(function (b) {
      b.addEventListener('click', function () { var p = b.getAttribute('data-rmteam').split('|'); sp.teams[p[0]] = (sp.teams[p[0]] || []).filter(function (x) { return x !== p[1]; }); save('sports'); });
    });
    sec.querySelectorAll('select[data-addteam]').forEach(function (se) {
      se.addEventListener('change', function () { var lg = se.getAttribute('data-addteam'); if (!se.value) return; sp.teams[lg] = (sp.teams[lg] || []).concat([se.value]); save('sports'); });
    });
  }
  function loadTeams(lg) {
    TEAMS['_' + lg] = 1;
    getJson('/api/feeds/teams?league=' + encodeURIComponent(lg)).then(function (r) {
      if (r && r.ok) { TEAMS[lg] = r.teams; drawSports(); } else { TEAMS['_' + lg] = 0; ST((r && r.error) || 'Could not load teams', 'err'); }
    }).catch(function () { TEAMS['_' + lg] = 0; });
  }

  // ---- Stocks ----
  function pickK(r) { return { stocksReady: r.stocksReady, finnhubKey: r.finnhubKey, stocksSource: r.stocksSource, usingYahoo: r.usingYahoo, keyFromEnv: r.keyFromEnv }; }
  function drawStocks() {
    var sec = $('#stocksSec'); if (!sec || !V) return;
    var syms = V.stocks.symbols, full = syms.length >= V.max.symbols;
    var SRC = { auto: 'Automatic (Finnhub when there\u2019s a key, else Yahoo)', finnhub: 'Finnhub (free key)', yahoo: 'Yahoo Finance (no key)' };
    var h = '<div class="card"><div class="dim" style="margin-bottom:8px">Quotes for the Stocks widget. Finnhub\u2019s free plan needs a key; Yahoo Finance needs none and also has market indexes, but it\u2019s unofficial, so Yahoo can change or block it without warning. Prices can run a few minutes behind either way.' +
      (V.admin ? '' : ' Right now quotes come from ' + (V.usingYahoo ? 'Yahoo Finance' : 'Finnhub') + ' (the admin picks).') + '</div>';
    if (V.admin) {
      h += '<div class="row"><div class="f" style="flex:0 1 380px"><label class="lbl">Quotes From (admin, every profile)</label><select id="fkSrc">' +
        ['auto', 'finnhub', 'yahoo'].map(function (k) { return '<option value="' + k + '"' + (V.stocksSource === k ? ' selected' : '') + (k === 'finnhub' && !V.finnhubKey ? ' disabled' : '') + '>' + esc(SRC[k]) + (k === 'finnhub' && !V.finnhubKey ? ' \u2014 add a key first' : '') + '</option>'; }).join('') +
        '</select></div></div><div class="dim" style="margin:6px 0 14px">Using ' + (V.usingYahoo ? 'Yahoo Finance' : 'Finnhub') + ' now.</div>';
      h += '<label class="lbl">Finnhub key (admin, shared by every profile)</label>' +
        (V.finnhubKey ? '<div class="dim" style="margin:4px 0 8px">' + (V.keyFromEnv ? 'Set on the server (FINNHUB_KEY).' : 'Connected.') + '</div>' : '<div class="dim" style="margin:4px 0 8px">Get a free key: sign up at finnhub.io, then copy the API key from your dashboard and paste it here.</div>') +
        '<div class="row" style="align-items:flex-end"><div class="f"><input type="password" id="fkKey" placeholder="' + (V.finnhubKey ? 'Paste a new key to replace it' : 'Paste your Finnhub API key') + '" autocomplete="off" spellcheck="false"></div>' +
        '<div class="f" style="flex:0 0 auto;display:flex;gap:8px"><button class="btn" type="button" id="fkSave">Connect</button>' + (V.finnhubKey && !V.keyFromEnv ? '<button class="btn danger" type="button" id="fkOff">Remove key</button>' : '') + '</div></div>';
    }
    h += '</div><div class="card"><label class="lbl">Symbols</label><div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px">' +
      (syms.length ? syms.map(function (s) { return '<button class="btn ghost" type="button" data-rmsym="' + esc(s) + '" title="Remove">' + esc(s) + ' \u00d7</button>'; }).join('') : '<span class="dim">None yet.</span>') + '</div>' +
      '<div class="row" style="align-items:flex-end"><div class="f" style="flex:0 1 260px"><input type="text" id="fkSym" maxlength="24" placeholder="AAPL" autocomplete="off" spellcheck="false" style="text-transform:uppercase"' + (full ? ' disabled' : '') + '></div>' +
      '<div class="f" style="flex:0 0 auto"><button class="btn" type="button" id="fkAdd"' + (full ? ' disabled' : '') + '>Add</button></div></div>' +
      '<div class="dim" style="margin-top:8px">Stock and fund symbols (up to ' + V.max.symbols + '). Crypto: BTC-USD, ETH-USD. Market indexes work with Yahoo only: ^GSPC (S&amp;P 500), ^DJI (Dow), ^IXIC (Nasdaq); with Finnhub use the funds that follow them: SPY, DIA, QQQ.</div></div>';
    sec.innerHTML = HEAD.stocks + h;
    var ks = $('#fkSave', sec);
    if (ks) ks.addEventListener('click', function () {
      var k = $('#fkKey', sec).value.trim(); if (!k) { ST('Paste the key first', 'err'); return; }
      ST('Checking the key\u2026'); postJson('/api/feeds/key', { key: k }).then(function (r) {
        if (r && r.ok) { Object.assign(V, pickK(r)); drawStocks(); ST('Finnhub connected.', 'ok'); } else ST((r && r.error) || 'Could not save the key', 'err');
      });
    });
    var sr = $('#fkSrc', sec);
    if (sr) sr.addEventListener('change', function () {
      postJson('/api/feeds/key', { source: sr.value }).then(function (r) { if (r && r.ok) { Object.assign(V, pickK(r)); drawStocks(); ST('Saved.', 'ok'); } else { ST((r && r.error) || 'Could not save', 'err'); drawStocks(); } });
    });
    var ko = $('#fkOff', sec);
    if (ko) ko.addEventListener('click', function () {
      if (!confirm('Remove the Finnhub key? Stocks switch to Yahoo Finance unless the source is set to Finnhub.')) return;
      postJson('/api/feeds/key', { key: '' }).then(function (r) { if (r && r.ok) { Object.assign(V, pickK(r)); drawStocks(); ST('Key removed.', 'ok'); } });
    });
    sec.querySelectorAll('[data-rmsym]').forEach(function (b) {
      b.addEventListener('click', function () { var s = b.getAttribute('data-rmsym'); V.stocks.symbols = V.stocks.symbols.filter(function (x) { return x !== s; }); save('stocks'); });
    });
    function addSym() {
      var s = $('#fkSym', sec).value.trim().toUpperCase(); if (!s) return;
      if (V.stocks.symbols.indexOf(s) < 0) V.stocks.symbols.push(s); save('stocks');
    }
    var ad = $('#fkAdd', sec); if (ad) ad.addEventListener('click', addSym);
    var si = $('#fkSym', sec); if (si) si.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addSym(); } });
  }

  window.NPFeedSettings = { show: show };
})();
