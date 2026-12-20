'use strict';
// A profile's own Plex: "Sign in with Plex" and a server picker (Sources > Plex), next to the shared server set once
// for the whole install with PLEX_BASE_URL / PLEX_TOKEN. Profiles that don't connect their own keep using the shared one.
//
// Sign-in is Plex's PIN flow, so nobody pastes a token:
//   1. POST plex.tv/api/v2/pins (strong) -> { id, code }
//   2. the browser opens app.plex.tv/auth#?clientID=..&code=.. and the person signs in to Plex there
//   3. the Settings page asks us every couple of seconds; we ask GET plex.tv/api/v2/pins/<id> until it has authToken
// Then GET plex.tv/api/v2/resources lists the servers the account can use (its own and ones shared with it), each
// with its own access token and addresses. The person picks one; we try its addresses (local first, relay last) and
// keep the first that answers /identity.
//
// Tokens live only in DATA_DIR/plex.json (mode 600), never in config.json and never sent to a browser.
//
// Endpoints (the admin, or the profile itself), all POST { user, ... }:
//   /api/plex/pin                 start a sign-in -> { id, authUrl }
//   /api/plex/pin/check { id }    -> { done, info } once signed in (then the server list is in info.servers)
//   /api/plex/servers             list the signed-in account's servers again
//   /api/plex/server { id }       use that server (tests its addresses)
//   /api/plex/test                test the saved server
//   /api/plex/disconnect          forget this profile's Plex (it goes back to the shared server)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PLEX_TV = process.env.PLEX_TV_URL || 'https://plex.tv';
const PLEX_CLIENTS = process.env.PLEX_CLIENTS_URL || 'https://clients.plex.tv';
const PLEX_AUTH_APP = process.env.PLEX_AUTH_APP_URL || 'https://app.plex.tv/auth';
const PRODUCT = 'Coffee Pub Now Playing';
const PIN_TTL_MS = 15 * 60000;
const REPICK_MS = 5 * 60000;     // a server that stopped answering: try its other addresses at most this often

function createPlexAuth(h) {
  const file = h.DATA_DIR ? path.join(h.DATA_DIR, 'plex.json') : '';
  let store = { clientId: '', users: {} };
  try { if (file && fs.existsSync(file)) store = JSON.parse(fs.readFileSync(file, 'utf8')) || store; } catch (e) { console.warn('[plex] could not read plex.json:', e.message); }
  if (!store.users || typeof store.users !== 'object') store.users = {};
  if (!/^[a-z0-9-]{16,64}$/.test(store.clientId || '')) { store.clientId = 'cpnp-' + crypto.randomBytes(12).toString('hex'); save(); }
  function save() {
    if (!file) return;
    try { fs.writeFileSync(file + '.tmp', JSON.stringify(store, null, 2), { mode: 0o600 }); fs.renameSync(file + '.tmp', file); } catch (e) { console.warn('[plex] could not save:', e.message); }
  }
  const pins = new Map();     // pin id -> { user, at }
  const status = new Map();   // profile id -> { error, at, repickAt }
  const serverLists = new Map(); // profile id -> { at, list } (from the last resources call, with tokens; never sent out)

  function headers(token) {
    const o = { Accept: 'application/json', 'X-Plex-Product': PRODUCT, 'X-Plex-Client-Identifier': store.clientId, 'X-Plex-Device-Name': 'Now Playing server', 'X-Plex-Platform': 'Node.js', 'User-Agent': h.APP_UA };
    if (token) o['X-Plex-Token'] = token;
    return o;
  }
  async function tv(url, opts, ms) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms || 10000);
    try { return await fetch(url, Object.assign({ signal: ctl.signal }, opts)); }
    catch (e) { throw new Error(e.name === 'AbortError' ? 'Plex did not answer' : 'Could not reach Plex (' + ((e.cause && (e.cause.code || e.cause.message)) || e.message || e) + ')'); }
    finally { clearTimeout(t); }
  }

  // The profile's own server, ready to use: { url, token, username, title, accountId, name } or null.
  function conn(id) { const c = store.users[id]; return c && c.token && c.server && c.server.url && c.server.token ? c : null; }
  function info(u) {
    const c = store.users[u.id], st = status.get(u.id) || {};
    if (!c || !c.token) return { connected: false };
    const sl = serverLists.get(u.id);
    return {
      connected: !!conn(u.id), signedIn: true,
      account: c.title || c.username || '', username: c.username || '',
      server: c.server ? { id: c.server.id, name: c.server.name, owned: !!c.server.owned, local: !!c.server.local, relay: !!c.server.relay } : null,
      error: st.error || '',
      servers: sl ? sl.list.map((s) => ({ id: s.id, name: s.name, owned: s.owned, online: s.presence !== false })) : undefined,
    };
  }
  // server.js reports how polling this profile's server went; a failing one gets its other addresses tried now and then.
  function report(id, err) {
    const st = status.get(id) || {}; st.error = err ? String(err.message || err) : ''; st.at = Date.now(); status.set(id, st);
    const c = conn(id);
    if (err && c && (!st.repickAt || Date.now() - st.repickAt > REPICK_MS)) {
      st.repickAt = Date.now();
      pickAddress(c.server).then((url) => { if (url && url !== c.server.url) { console.log(`[plex] ${id}: server now answers at another address`); c.server.url = url; save(); } }).catch(() => {});
    }
  }
  function setAccountId(id, acct) { const c = store.users[id]; if (c && acct != null && String(c.accountId) !== String(acct)) { c.accountId = String(acct); save(); } }

  async function accountUser(token) {
    const r = await tv(PLEX_TV + '/api/v2/user', { headers: headers(token) });
    if (r.status === 401) throw new Error('Plex signed this account out. Sign in again.');
    if (!r.ok) throw new Error('Plex answered ' + r.status);
    const j = await r.json();
    return { username: String(j.username || ''), title: String(j.title || j.friendlyName || ''), uuid: String(j.uuid || '') };
  }
  async function listServers(id) {
    const c = store.users[id]; if (!c || !c.token) throw new Error('Sign in with Plex first.');
    const r = await tv(PLEX_CLIENTS + '/api/v2/resources?includeHttps=1&includeRelay=1&includeIPv6=0', { headers: headers(c.token) });
    if (r.status === 401) throw new Error('Plex signed this account out. Sign in again.');
    if (!r.ok) throw new Error('Plex answered ' + r.status);
    const j = await r.json();
    const list = (Array.isArray(j) ? j : []).filter((x) => x && /(^|,)server(,|$)/.test(String(x.provides || ''))).map((x) => ({
      id: String(x.clientIdentifier || ''), name: String(x.name || 'Plex server').slice(0, 80), owned: !!x.owned, presence: x.presence,
      token: String(x.accessToken || c.token), connections: Array.isArray(x.connections) ? x.connections : [],
    })).filter((x) => x.id);
    list.sort((a, b) => (b.owned - a.owned) || a.name.localeCompare(b.name));
    serverLists.set(id, { at: Date.now(), list });
    return list;
  }
  // Addresses to try, best first: on the home network, then over the internet, then Plex's relay (slow, capped).
  function candidates(srv) {
    const out = [], seen = new Set(), add = (uri, kind) => { if (uri && !seen.has(uri)) { seen.add(uri); out.push({ uri: uri.replace(/\/+$/, ''), kind }); } };
    const cs = srv.connections || [];
    for (const x of cs) if (x.local && !x.relay) { add(x.uri, 'local'); if (x.address && x.port) add(`http://${String(x.address).includes(':') ? '[' + x.address + ']' : x.address}:${x.port}`, 'local'); }
    for (const x of cs) if (!x.local && !x.relay) add(x.uri, 'remote');
    for (const x of cs) if (x.relay) add(x.uri, 'relay');
    return out;
  }
  async function tryAddress(uri, token) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
    try { const r = await fetch(uri + '/identity', { headers: headers(token), signal: ctl.signal }); return r.ok; }
    catch (e) { return false; } finally { clearTimeout(t); }
  }
  async function pickAddress(srv) {
    const list = srv.candidates || [];
    // Try them all at once and take the best one that answers.
    const ok = await Promise.all(list.map((x) => tryAddress(x.uri, srv.token)));
    const i = ok.indexOf(true);
    if (i < 0) return '';
    srv.local = list[i].kind === 'local'; srv.relay = list[i].kind === 'relay';
    return list[i].uri;
  }
  async function useServer(id, serverId) {
    const c = store.users[id]; if (!c || !c.token) return { ok: false, message: 'Sign in with Plex first.' };
    let list = (serverLists.get(id) || {}).list;
    if (!list || !list.some((x) => x.id === serverId)) list = await listServers(id);
    const s = list.find((x) => x.id === serverId); if (!s) return { ok: false, message: 'That server is not on this Plex account any more.' };
    const srv = { id: s.id, name: s.name, owned: s.owned, token: s.token, candidates: candidates(s), url: '' };
    srv.url = await pickAddress(srv);
    if (!srv.url) return { ok: false, message: `Couldn't reach "${s.name}" from here at any of its addresses. Is it switched on, and is Remote Access on in its Plex settings?` };
    const check = await sessionsCheck(srv);
    c.server = srv; c.accountId = ''; c.connectedAt = Date.now(); save();
    status.delete(id);
    return { ok: true, saved: true, message: `Using "${s.name}"${srv.relay ? ' through Plex\u2019s relay (slower; turn on Remote Access, or put the server on the same network, for a direct link)' : srv.local ? ' on your home network' : ' over the internet'}.` + (check ? ' ' + check : '') };
  }
  // Only a server's owner (and Plex Home admins) can see what's playing on it. Say so up front.
  async function sessionsCheck(srv) {
    try {
      const r = await fetch(srv.url + '/status/sessions', { headers: headers(srv.token), signal: AbortSignal.timeout(5000) });
      if (r.status === 401 || r.status === 403) return 'But this server only shows what\u2019s playing to its owner, so it can\u2019t follow your music. Pick a server you own, or leave Plex on the shared server.';
    } catch (e) { /* the poll will say */ }
    return '';
  }

  async function handle(req, res, u, p) {
    if (!p.startsWith('/api/plex/')) return false;
    if (req.method !== 'POST') { h.json(res, { ok: false, error: 'POST only' }, 405); return true; }
    const s = h.getSession(req); if (!s) { h.json(res, { ok: false, error: 'Sign in first' }, 401); return true; }
    const b = await h.readJson(req, res); if (!b) return true;
    const cu = h.cfgUser(String(b.user || ''));
    if (!cu || !(s.role === 'admin' || s.user === cu.id)) { h.json(res, { ok: false, error: 'Not allowed' }, 403); return true; }
    const reply = (o) => h.json(res, Object.assign({ info: info(cu) }, o));
    try {
      if (p === '/api/plex/pin') {
        const r = await tv(PLEX_TV + '/api/v2/pins?strong=true', { method: 'POST', headers: headers() });
        if (!r.ok) return reply({ ok: false, message: 'Plex answered ' + r.status + '. Try again in a minute.' }), true;
        const j = await r.json();
        for (const [k, v] of pins) if (Date.now() - v.at > PIN_TTL_MS) pins.delete(k);
        pins.set(String(j.id), { user: cu.id, at: Date.now() });
        const q = 'clientID=' + encodeURIComponent(store.clientId) + '&code=' + encodeURIComponent(j.code) + '&' + encodeURIComponent('context[device][product]') + '=' + encodeURIComponent(PRODUCT);
        return reply({ ok: true, id: String(j.id), authUrl: PLEX_AUTH_APP + '#?' + q }), true;
      }
      if (p === '/api/plex/pin/check') {
        const pid = String(b.id || ''), pin = pins.get(pid);
        if (!pin || pin.user !== cu.id || Date.now() - pin.at > PIN_TTL_MS) return reply({ ok: false, done: true, message: 'That sign-in ran out. Press Sign in with Plex again.' }), true;
        const r = await tv(PLEX_TV + '/api/v2/pins/' + encodeURIComponent(pid), { headers: headers() });
        if (r.status === 404) { pins.delete(pid); return reply({ ok: false, done: true, message: 'That sign-in ran out. Press Sign in with Plex again.' }), true; }
        if (!r.ok) return reply({ ok: true, done: false }), true;
        const j = await r.json();
        if (!j.authToken) return reply({ ok: true, done: false }), true;
        pins.delete(pid);
        const who = await accountUser(j.authToken);
        const old = store.users[cu.id] || {};
        // A different Plex account starts over; the same one keeps its server.
        store.users[cu.id] = Object.assign(old.uuid === who.uuid ? old : {}, { token: String(j.authToken), username: who.username, title: who.title, uuid: who.uuid, signedInAt: Date.now() });
        save(); status.delete(cu.id);
        h.audit(`plex signed in for ${cu.id} by ${s.user} ip=${h.clientIp(req)}`);
        const list = await listServers(cu.id);
        if (list.length === 1 && !conn(cu.id)) { const r2 = await useServer(cu.id, list[0].id); h.changed(cu.id); return reply(Object.assign({ done: true }, r2)), true; }
        return reply({ ok: true, done: true, message: list.length ? 'Signed in as ' + (who.title || who.username) + '. Now pick the server to use.' : 'Signed in, but this Plex account has no servers.' }), true;
      }
      if (p === '/api/plex/servers') { await listServers(cu.id); return reply({ ok: true }), true; }
      if (p === '/api/plex/server') { const r2 = await useServer(cu.id, String(b.id || '')); if (r2.saved) { h.audit(`plex server set for ${cu.id} by ${s.user}`); h.changed(cu.id); } return reply(r2), true; }
      if (p === '/api/plex/test') {
        const c = conn(cu.id); if (!c) return reply({ ok: false, message: 'Not connected yet.' }), true;
        const url = await pickAddress(c.server);
        if (!url) return reply({ ok: false, message: `"${c.server.name}" isn't answering right now.` }), true;
        if (url !== c.server.url) { c.server.url = url; save(); }
        const check = await sessionsCheck(c.server);
        status.delete(cu.id);
        return reply({ ok: !check, message: check || `"${c.server.name}" answers${c.server.relay ? ' (through Plex\u2019s relay)' : ''}.` }), true;
      }
      if (p === '/api/plex/disconnect') {
        delete store.users[cu.id]; status.delete(cu.id); serverLists.delete(cu.id); save();
        h.audit(`plex disconnected for ${cu.id} by ${s.user} ip=${h.clientIp(req)}`);
        h.changed(cu.id);
        return reply({ ok: true, message: 'Disconnected. This profile uses the shared Plex server again, if there is one.' }), true;
      }
    } catch (e) { return reply({ ok: false, message: String(e.message || e) }), true; }
    h.json(res, { ok: false, error: 'Not found' }, 404); return true;
  }

  return { conn, info, report, setAccountId, handle, forget: (id) => { if (store.users[id]) { delete store.users[id]; save(); } } };
}

module.exports = { createPlexAuth };
