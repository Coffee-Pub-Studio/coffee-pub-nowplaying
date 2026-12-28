# Coffee Pub Mantel

(Formerly Now Playing. The repository, Docker image and addresses keep the old name for now.)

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

## 3. Deploy on the QNAP (GHCR image — recommended)

The image is built automatically by GitHub Actions and published to
`ghcr.io/coffee-pub-studio/coffee-pub-nowplaying:latest` (multi-arch, amd64 + arm64).

In Container Station → **Create Application**, paste the contents of
`docker-compose.ghcr.yml` into the compose box and fill in three values:

- `PLEX_BASE_URL` — your Plex server as reachable **from the QNAP** on the LAN,
  e.g. `http://10.10.10.20:32400`. (If Plex runs *on* the QNAP, use the QNAP's
  own LAN IP, not `localhost`, since this runs in a container.)
- `PLEX_TOKEN` — from step 1. It lives right in the compose `environment:`
  block — no `.env` file needed.
- `PLEX_USERNAME` — from step 2.

> **One-time:** after the first CI build, make the GHCR package public so the NAS
> can pull it without logging in — on GitHub open the repo → **Packages** →
> `coffee-pub-nowplaying` → **Package settings** → **Change visibility → Public**.
> (Or keep it private and `docker login ghcr.io` on the QNAP with a PAT that has
> `read:packages`.)

**To update later:** push to `main` (CI rebuilds `:latest`), then in Container
Station pull the new image and recreate the container.

### Alternative: run from source (no image)

Use `docker-compose.containerstation.yml` instead — it runs a stock
`node:20-alpine` against the source mounted at `/config`. Clone the repo into
`/share/appdata/coffee-pub-nowplaying` and `git pull` to update.

## 4. Point the tablet at it

Using your existing remote access into the San Jose network, the tablet opens:

```
http://<however-you-reach-the-QNAP>:8099/
```

(Whatever host/port your remote access exposes for the QNAP, with the host
port `8099` from the compose.)

## 5. Verify the filter

Have him play something in Plexamp. On any browser, hit:

```
http://<qnap>:8099/api/nowplaying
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

## Settings, multiple people & weather

Open **`/config`** in a browser (e.g. `http://<qnap>:8099/config`) for a settings
page — no file editing needed:

- **Multiple people, one install.** Add a person per frame (a label + their exact
  Plex username). Each frame opens its own link: `…/?user=<id>`. One container and
  one Plex token serve everyone — his frame shows his playback, yours shows yours.
- **Weather** (optional, per person): toggle it on, search a city, pick a result.
  Uses [Open‑Meteo](https://open-meteo.com) — **no API key**. Shows on the clock screen.
- **Display defaults:** pause grace, and performance mode (Full / Balanced / Light; a display can override it in Settings > Displays).

`PLEX_USERNAME` in the compose just **seeds the first person** on first run; after
that, manage everyone from `/config` (saved to `config.json` in your `/config` volume).
`/config` is unauthenticated — fine on your LAN; don't expose it to the public internet.

## Endpoints

- `GET /` — the display page (`?user=<id>` selects the person; `?perf=full|balanced|light`, `?grace=<ms>`)
- `GET /config` — the settings page
- `GET /api/nowplaying?user=<id>` — JSON current track (or idle, with last track)
- `GET /api/stats?user=<id>` — top artists/tracks/albums + totals
- `GET /api/weather?user=<id>` — current weather for that person's location
- `GET /api/config` — current config (no secrets); `POST` to save
- `GET /art?path=<plex-thumb-path>` — proxied album art (token added server-side)
- `GET /healthz` — `ok`

## Config reference

| Env var | Required | Default | Meaning |
|---|---|---|---|
| `PLEX_BASE_URL` | no | — | Plex server base URL reachable from the QNAP. Leave it and `PLEX_TOKEN` out to run on Spotify and ListenBrainz alone (no Plex players, stats, tiles or mosaic). |
| `PLEX_TOKEN` | with Plex | — | X-Plex-Token (kept server-side only) |
| `ADMIN_USERNAME` | no | `admin` | Username for the admin sign-in to `/config`. |
| `ADMIN_PASSWORD` | recommended | random each start (printed in the log) | Password for the `admin` sign-in to `/config`. Each person also gets their own login (their profile id + a password the admin sets) to edit only their own settings. The display itself stays open. |
| `PLEX_USERNAME` | recommended | — | Only show this Plex account's music |
| `PLAYER_NAME` | no | — | Extra filter: player/app name contains this |
| `POLL_INTERVAL_MS` | no | `3000` | How often to poll Plex |
| `PORT` | no | `8097` | Listen port |
| `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` | no | — | Spotify app keys. Usually pasted in Settings > Spotify instead (kept in `DATA_DIR/spotify.json`, never sent to browsers). |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no | — | Google OAuth client for the Events widget. Usually pasted in Settings > Google Calendar instead (kept in `DATA_DIR/calendar.json`). `GOOGLE_REDIRECT_URI` overrides the `/calendar/callback` address. |
| `SPOTIFY_REDIRECT_URI` | no | this server's address + `/spotify/callback` | Override the Redirect URI sent to Spotify. It must be https (Spotify allows plain http only for 127.0.0.1). |

### Switching a source off

Settings > Sources > Players has a switch for each source (Plex, Spotify, ListenBrainz,
Audiobookshelf, Speakers & TVs), per profile. A source that is off isn't read or shown, but
its connection and players are kept.

### Spotify

A profile can show Spotify as well as Plex. Make an app at developer.spotify.com/dashboard
(its owner needs Spotify Premium; Spotify allows at most 5 accounts per app, added under the
app's User Management), add the Redirect URI shown in Settings > Spotify, paste the Client ID
and secret there, then connect each person's account under Players. Their Spotify devices join
the player list next to the Plex players. Play/pause/skip from a display needs Premium on that
account. Stats, album tiles and the cover mosaic still come from Plex history only.
Settings > Spotify walks through the setup step by step, with a Test button for the keys and
for each connected person.

### Audiobookshelf

Each profile can connect its own Audiobookshelf server (Settings > Sources > Audiobookshelf): the
address and an API key made for that person's Audiobookshelf user (Audiobookshelf 2.26 or newer,
Settings > Users > API Keys). The key is kept only in `DATA_DIR/audiobookshelf.json`. The server
reads the user's newest listening sessions (5 s while listening, 8 s paused, 20 s otherwise) and the
book's chapters, and shows audiobooks and podcasts chapter by chapter with the book's progress
underneath. Read-only: no pause/skip. Books played offline from a phone download show up only once
the phone syncs.

### ListenBrainz

A profile can also follow a public ListenBrainz username (Settings > Players). ListenBrainz is
free and open: people link Spotify on listenbrainz.org, or send plays from Apple Music, YouTube
Music and others with a scrobbler app. The server reads the user's "playing now" (8 s while
playing, 20 s idle, within ListenBrainz's rate limit) and adds it to the player list as
"ListenBrainz". It is read-only: no pause/skip, and the progress bar counts from when the song
was first seen. Album art comes from Spotify's public oEmbed for Spotify plays, otherwise from
the Cover Art Archive (via a MusicBrainz lookup, at most one a second, cached per album).
Last.fm is not used: since 1 December 2026 its API needs a paid Pro account for reading and only
allows small personal, non-commercial projects.
