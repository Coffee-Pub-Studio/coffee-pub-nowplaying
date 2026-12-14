# Plex Now-Playing Frame

A tiny, zero-dependency service that shows what **one** Plex user is currently
listening to (their Plexamp playback), on a wall-mounted tablet or Android panel.

- Runs in Docker on your QNAP (same place as your other media containers).
- Polls your Plex server **locally**, so your Plex token never leaves your house.
- The tablet just opens one URL full-screen — no app logins, no token on the device.

```
 [Plexamp in Highland] --plays--> [Your Plex server, San Jose]
                                        ^ polled locally
                                   [plex-nowplaying on QNAP] --serves page + JSON-->
                                        ^ reached over your existing remote access
                                   [Fire tablet / Android panel in Highland]
```

---

## 1. Get a Plex token

The service needs a token that can *see* his session. Your own server-owner
token works (it sees every session). Quick way to grab it:

1. In a browser signed in to your Plex, open any item in Plex Web.
2. Click **⋯ → Get Info → View XML**.
3. In the URL that opens, copy the value of `X-Plex-Token=...`.

(Plex docs: "Finding an authentication token / X-Plex-Token".) Keep it secret —
treat it like a password. It goes in a `.env` file on the QNAP, never in git and
never on the tablet.

## 2. Find his exact Plex username

The service filters to his account so your own playback in San Jose is ignored.
In Plex: **Settings → Users & Sharing** — use the **username** shown for his
account (not the email, not the display name, unless that's what's shown there).
We'll confirm the exact string against a live session in step 5.

## 3. Deploy on the QNAP

Copy this whole `plex-nowplaying/` folder next to your existing
`docker-compose.yml`. Add the service block from `docker-compose.snippet.yml`
into that compose file, and set:

- `PLEX_BASE_URL` — your Plex server as reachable **from the QNAP** on the LAN,
  e.g. `http://10.10.10.20:32400`. (If Plex runs *on* the QNAP, use the QNAP's
  own LAN IP, not `localhost`, since this runs in a container.)
- `PLEX_USERNAME` — from step 2.
- `PLAYER_NAME` — optional. Leave off at first.

Put the token in a `.env` file beside the compose file:

```
PLEX_TOKEN=your_real_token_here
```

Then:

```
docker compose up -d --build plex-nowplaying
```

## 4. Point the tablet at it

Using your existing remote access into the San Jose network, the tablet opens:

```
http://<however-you-reach-the-QNAP>:8097/
```

(Whatever host/port your remote access exposes for the QNAP, with the service's
port `8097`.)

## 5. Verify the filter

Have him play something in Plexamp. On any browser, hit:

```
http://<qnap>:8097/api/nowplaying
```

You should see his track as JSON. If it shows `"state":"idle"` while he's
playing, the username didn't match — check the `user` field by temporarily
removing `PLEX_USERNAME` (shows any session) to see the exact string Plex
reports, then set `PLEX_USERNAME` to that.

---

## 6. Kiosk mode on a Fire tablet (no root needed)

1. Install **Fully Kiosk Browser** (free) from the Amazon Appstore (or sideload
   the APK).
2. **Settings → Web Content → Start URL** = the URL from step 4.
3. **Settings → Device Management → Keep screen on** = ON.
4. **Settings → Universal Launcher / Auto-start on boot** = ON, and set Fully as
   the home app so it relaunches after a reboot/power blip.
5. Optional: **Screensaver** → dim after X minutes (the page also shows a clock
   when nothing is playing, so you may not want a screensaver at all).

On an **Android wall panel**, same idea with Fully Kiosk — or just any browser
set to full-screen; the page already requests a screen Wake Lock on its own.

---

## Endpoints

- `GET /` — the display page
- `GET /api/nowplaying` — JSON: `{ state, title, artist, album, year, duration, viewOffset, thumb, player, user }`
- `GET /art?path=<plex-thumb-path>` — proxied album art (token added server-side)
- `GET /healthz` — `ok`

## Config reference

| Env var | Required | Default | Meaning |
|---|---|---|---|
| `PLEX_BASE_URL` | yes | — | Plex server base URL reachable from the QNAP |
| `PLEX_TOKEN` | yes | — | X-Plex-Token (kept server-side only) |
| `PLEX_USERNAME` | recommended | — | Only show this Plex account's music |
| `PLAYER_NAME` | no | — | Extra filter: player/app name contains this |
| `POLL_INTERVAL_MS` | no | `3000` | How often to poll Plex |
| `PORT` | no | `8097` | Listen port |
