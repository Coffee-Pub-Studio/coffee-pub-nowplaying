'use strict';
// Speakers and TVs on a home network (Google Cast: Chromecast, Google TV, Nest speakers; and Sonos) as a source.
// This is how YouTube Music shows up: it has no API of its own, but whatever is cast to a Cast device or played on a
// Sonos speaker can be read on that home's network.
//
// The server can't reach other people's homes, so the listening happens on a display in each home: the Android TV app
// (android-tv/.../SpeakerListener.kt) watches the speakers on its own network and reports here every few seconds. What a display reports belongs to the profile the display is given
// to (My Displays), and shows in that profile's Players list as "cast:<id>" / "sonos:<id>" players.
//
//   POST /api/speakers/report   a listener reports what each speaker near it is playing
//        auth: X-Device-Token (the token of the display page the TV app shows)
//        body: { listener: { kind, version }, speakers: [{ id, kind cast|sonos, name, model, app,
//                state playing|paused|buffering|idle, title, artist, album, duration (s), position (s), art (key) }] }
//        answer: { ok, profile, want: [art keys the server has no picture for yet] }
//   POST /api/speakers/art?key=<key>   the picture for an art key (image bytes, same auth)
// Pictures come from the listener because a Sonos speaker serves them on the home network only, and so the server
// never fetches a URL a device handed it. Covers: /art?path=spk/<key>.
const STALE_MS = 45000;          // a listener that hasn't reported for this long: its speakers are gone
const KEEP_PAUSED_MS = 15 * 60000; // a paused speaker stops showing after this long
const ART_MAX = 1500000, ART_KEEP = 60;
const ID_RE = /^[A-Za-z0-9_.:-]{1,80}$/, KEY_RE = /^[a-f0-9]{16,64}$/;
const STATES = ['playing', 'paused', 'buffering', 'idle'];
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const num = (v) => { const n = Number(v); return isFinite(n) && n >= 0 ? n : 0; };

function createSpeakers(h) {
  const listeners = new Map();   // listener key -> { key, profile, display, name, kind, version, at, speakers: [...] }
  const art = new Map();         // key -> { buf, type, at }
  const pausedSince = new Map(); // profile|speaker id -> when it was first seen paused

  // Which display is calling (the TV app sends its display's own token), and which profile that display is given to.
  function who(req) {
    const dt = h.deviceToken(req); if (!dt) return null;
    const d = h.displays.get(h.sha256(dt).slice(0, 12));
    return d ? { key: d.id, d } : null;
  }
  function readBuffer(req, limit) {
    return new Promise((resolve, reject) => {
      const parts = []; let size = 0;
      req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else parts.push(c); });
      req.on('end', () => resolve(Buffer.concat(parts)));
      req.on('error', reject);
    });
  }
  const profileOf = (d) => (d && (d.assigned || d.user)) || '';

  function cleanSpeaker(s) {
    if (!s || typeof s !== 'object') return null;
    const kind = s.kind === 'sonos' ? 'sonos' : s.kind === 'cast' ? 'cast' : '';
    const id = String(s.id || '').replace(/[^A-Za-z0-9_.:-]/g, '').slice(0, 80);
    if (!kind || !ID_RE.test(id)) return null;
    return {
      id: kind + ':' + id.replace(/^(cast|sonos):/, ''), kind,
      name: str(s.name, 60) || (kind === 'sonos' ? 'Sonos' : 'Cast device'), model: str(s.model, 60), app: str(s.app, 40),
      state: STATES.includes(s.state) ? s.state : 'idle',
      title: str(s.title, 200), artist: str(s.artist, 200), album: str(s.album, 200),
      duration: Math.min(num(s.duration), 864000), position: Math.min(num(s.position), 864000),
      art: KEY_RE.test(String(s.art || '')) ? String(s.art) : '',
    };
  }

  async function handle(req, res, u, p) {
    if (p !== '/api/speakers/report' && p !== '/api/speakers/art') return false;
    if (req.method !== 'POST') { h.json(res, { ok: false, error: 'POST only' }, 405); return true; }
    if (p === '/api/speakers/art') {
      const key = String(u.searchParams.get('key') || ''), type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (!KEY_RE.test(key) || !/^image\/(jpeg|png|webp|gif)$/.test(type)) { h.json(res, { ok: false, error: 'bad request' }, 400); return true; }
      const w = who(req); if (!w) { h.json(res, { ok: false, error: 'not a known display' }, 403); return true; }
      let buf; try { buf = await readBuffer(req, ART_MAX); } catch (e) { h.json(res, { ok: false, error: 'too big' }, 413); return true; }
      if (!buf || !buf.length) { h.json(res, { ok: false, error: 'empty' }, 400); return true; }
      art.set(key, { buf, type, at: Date.now() });
      while (art.size > ART_KEEP) art.delete(art.keys().next().value);
      h.json(res, { ok: true }); return true;
    }
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) { h.json(res, { ok: false, error: 'JSON required' }, 415); return true; }
    let b; try { b = JSON.parse((await h.readBody(req, 65536)) || '{}'); } catch (e) { h.json(res, { ok: false, error: 'bad request' }, 400); return true; }
    const w = who(req); if (!w) { h.json(res, { ok: false, error: 'not a known display' }, 403); return true; }
    const profile = profileOf(w.d);
    const lis = b.listener || {};
    const list = (Array.isArray(b.speakers) ? b.speakers : []).slice(0, 40).map(cleanSpeaker).filter(Boolean);
    const prev = listeners.get(w.key);
    if (!prev) h.audit(`speaker listener on display ${w.key} (${w.d.name || w.d.autoName || ''}) reporting ${list.length} speaker(s) for ${profile || 'no profile'} ip=${h.clientIp(req)}`);
    listeners.set(w.key, { key: w.key, profile, display: w.d.id, name: w.d.name || w.d.autoName || '', kind: str(lis.kind, 20), version: str(lis.version, 20), at: Date.now(), speakers: list });
    const want = [...new Set(list.filter((s) => s.art && !art.has(s.art) && s.state !== 'idle').map((s) => s.art))];
    h.json(res, { ok: true, profile: profile ? true : false, want }); return true;
  }

  function cover(p) {
    const m = /^spk\/([a-f0-9]{16,64})$/.exec(p); if (!m) return null;
    return art.get(m[1]) || null;
  }

  // Every speaker with something on it, for one profile, as Plex-session-shaped items (see pickSession in server.js).
  function itemsFor(u) {
    const now = Date.now(), seen = new Map();
    for (const l of listeners.values()) {
      if (l.profile !== u.id || now - l.at > STALE_MS) continue;
      for (const s of l.speakers) { const o = seen.get(s.id); if (!o || o.l.at < l.at) seen.set(s.id, { s, l }); } // two displays in one home: the newest report wins
    }
    const out = [];
    for (const { s, l } of seen.values()) {
      const pk = u.id + '|' + s.id;
      if (s.state === 'idle' || !s.title) { pausedSince.delete(pk); continue; }
      if (s.state === 'paused') { if (!pausedSince.has(pk)) pausedSince.set(pk, now); if (now - pausedSince.get(pk) > KEEP_PAUSED_MS) continue; }
      else pausedSince.delete(pk);
      let pos = s.position; if (s.state === 'playing') pos += Math.min(now - l.at, STALE_MS) / 1000;
      if (s.duration) pos = Math.min(s.duration, pos);
      out.push({
        type: 'track', _spk: u.id, _spkKind: s.kind,
        title: s.title, grandparentTitle: s.artist, parentTitle: s.album, parentYear: null,
        duration: Math.round(s.duration * 1000), viewOffset: Math.round(pos * 1000),
        thumb: s.art && art.has(s.art) ? 'spk/' + s.art : '',
        Player: { machineIdentifier: s.id, title: s.name, product: s.app ? s.app + (s.kind === 'sonos' ? ' on Sonos' : ' (Cast)') : (s.kind === 'sonos' ? 'Sonos' : 'Google Cast'), platform: s.model, state: s.state === 'buffering' ? 'playing' : s.state },
        User: { title: '' },
        Media: [{ container: '' }],
      });
    }
    if (pausedSince.size > 500) pausedSince.clear();
    return out;
  }

  // For Settings (publicConfig): which of this profile's displays are listening, and what they hear.
  function info(u) {
    const now = Date.now();
    const ls = [...listeners.values()].filter((l) => l.profile === u.id && now - l.at < 10 * 60000).map((l) => ({
      name: l.name || 'Display', kind: l.kind, version: l.version, secAgo: Math.round((now - l.at) / 1000), live: now - l.at <= STALE_MS,
      speakers: l.speakers.map((s) => ({ id: s.id, kind: s.kind, name: s.name, model: s.model, app: s.app, state: s.state, title: s.title, artist: s.artist })),
    }));
    return { listeners: ls };
  }
  return { handle, itemsFor, info, cover };
}
module.exports = { createSpeakers };
