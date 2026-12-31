# TODO

Living list of work for coffee-pub-nowplaying. Update it as items move. `[x]` = done, `[~]` = in progress.

## Contributable themes (design: https://claude.ai/artifact/Kxhkk1TbebG4KTtjGDgw17)

- [x] PR 1: theme registry + album art frames in their own files (public/frames/)
- [x] PR 2: clock face plug-in API (NPFace.register, public/faces/), move the nine drawn faces, chimes kit
- [x] PR 3: theme packs (theme.json), Settings > Themes (admin: upload, remove, on/off), checker
- [x] PR 4: THEMES.md, paste-in AI prompt (Settings > Themes > Copy the AI prompt), example pack
- [x] Custom themes: save a combination of parts from any theme (Profile > Theme > Custom Themes)
- [x] Performance ratings (Low / Medium / High) and a filter on Profile > Theme; custom themes and their parts too
- [x] Hide and show themes per profile (the eye on Profile > Theme; the remote's Theme button skips hidden ones)
- [ ] Performance ratings: try a few Low, Medium and High themes on the Shield and the Pi, then set where Medium and High begin (`LEVELS` in themes.js)
- [ ] Later: image-only themes (Thomas: interesting for the future)

## Screens and schedules (design: https://claude.ai/artifact/DcVWKG4DCdoUqwHD446NWp)

- [x] 1. Screens under the hood: display.screens + display.schedule, migration, ?screen= (no visible change) (PR 123)
- [x] 2. (PR 124) Settings (Screens group, Widgets group, Schedule page) and a Screen row on the remote
- [x] 3. Time blocks with rotation and "Don't interrupt for music", remote hold, per-display schedules
- [x] One Screen button on the remote (Auto + every screen); a pick stays until changed (replaces Screen Set and the remote hold)
- [x] Mantel menu (Config, Save as app, Reload) on phones, tablets and computers, never a TV or a Pi frame; not on the remote itself
- [x] Now Playing Screens and Idle Screens: Now Playing has sets of screens too, with a default or turns every X minutes / tracks / albums
- [x] 4. Photos: Plex + uploads, Photos background + Photo widget, Corner layout, Events calendar choice
- [ ] Photos: check against a real Plex photo library (section listing type=13 and /photo/:/transcode are unverified) and on the Shield/Pi (pan-and-zoom smoothness)
- [x] 5. More photo sources: mapped folders, Google Photos picks, Apple shared albums
- [x] Art as a source (Sources > Art): museum collections (Chicago, the Met, Cleveland) and pictures kept from pasted links
- [x] Art as its own choice beside Photos and Album Art, on every theme that shows pictures
- [ ] Art: check on the QNAP (museum downloads, a real pasted link) and how fast large museum pictures show on the Pi
- [ ] Photos: try a real Google Photos pick (enable the Photos Picker API in the Cloud project) and a real iCloud shared album link (unofficial endpoints, unverified)

## News, Sports and Stocks widgets

- [x] Full + Crawls layout (tickers above and below one big area) and Quadrants layout
- [x] Big Left + Split and Big Right + Split layouts (one big area, the other side split in two)
- [x] Custom layout: drag, resize and split slots over a live preview, wide and tall, kept under My Layouts
- [ ] Custom layout: check on the Shield, a Fire TV and the Pi, and tune the smallest slot sizes per widget (`MIN` in `public/widgets/layout-grid.js`, first guesses)
- [x] News (RSS), Sports (ESPN scoreboards), Stocks (Finnhub) widgets with List / One at a Time / Ticker, sources under Connections
- [ ] Check on the Shield/Pi (ticker smoothness) and with a real Finnhub key; ESPN and the news sites were only reached from the dev sandbox partly

## Now Playing designs
- [x] Rotating LP view
- [x] Picture-disc LP (image is the whole record)
- [x] Cassette tape
- [x] 8-track tape
- [x] CD
- [x] Zune (random shell colour; bronze chrome on brown/orange)
- [x] Phone (Plexamp-style music screen, no buttons)
- [x] Drop shadows under clock-face elements
- [x] Drop shadow under the record needle arm
- [x] Option: randomly choose Now Playing type (new one each song)
- [x] Option: cycle Now Playing type every X seconds (config: "Cycle every", default 60)
- [x] Option: choose Now Playing type by decade
  - 1960s and earlier = LP, 1970s = 8-track, 1980s = cassette, 1990s = CD, 2000s = Zune, 2010s+ = phone
  - Uses the album year from Plex (`parentYear`/`year`); tracks with no year fall back to random
  - Not yet verified against real Plex data

## Calendar (Events widget)
- [x] Google Calendar sign-in per profile + private iCal addresses, gated /api/calendar, privacy modes
- [x] Settings: Idle Mode > Events (widget look, privacy, calendars) and Admin > Google Calendar setup guide
- [x] Place the Events widget in an Idle Mode slot (after the slot layouts land)
- [x] Week calendar and Month calendar widgets (Month + Day = Month calendar + Events in two slots)
- [ ] Check Week/Month on the Pi and Shield (frame rate, text size from across the room)
- [ ] Verify with a real Google Cloud project (Thomas: create it, paste keys) and on the Shield / Pi

## Spotify
- [x] Spotify sign-in per profile, Spotify devices in the player list, display + play/pause/skip (Premium)
- [ ] Verify against a real Spotify app (Thomas to create the app and paste keys)
- [ ] Count Spotify plays in stats / tiles / mosaic (own play log; Spotify only returns the last 50 plays)
- [x] Guided Spotify setup in Settings (steps, Save and test, per-profile Connect/Test)

## Audiobookshelf
- [x] Per-profile server + API key, books/podcasts chapter by chapter, cover art, book progress (audiobookshelf.js)
- [ ] Verify on a real server: how quickly the phone apps' syncs show up, pause detection, podcasts
- [ ] Maybe: a separate "Book" layout/screen if books should look different from music

## Speakers & TVs (YouTube Music)

- [x] Android TV app listens for Google Cast + Sonos on its own network, reports to /api/speakers/report; Players rows, art, Settings page
- [ ] Check on real devices: YouTube Music cast to a Nest / Chromecast (what metadata the YouTube receiver sends), Sonos with YouTube Music (art via /getaa), a Cast speaker group, the Shield's multicast
- [ ] Later: play/pause/skip for speakers (Cast media commands, Sonos AVTransport)
- [ ] Later (Thomas chose TV app only for now): the same listener on Pi displays

## ListenBrainz
- [x] Follow a public ListenBrainz username per profile (playing-now), art via Spotify oEmbed / Cover Art Archive
- [ ] Verify with a real ListenBrainz account linked to Spotify (how late does playing-now show?)
- [ ] Count ListenBrainz plays in stats / tiles / mosaic (listens API now needs a user token)
- [x] Plex optional (run on Spotify / ListenBrainz alone)
- Last.fm ruled out (Dec 2026): reading needs the key owner's paid Pro, personal non-commercial only, 50k requests/month

## Lyrics
- [x] Line-by-line timed lyrics beside the art (Plex / LRCLIB, admin-picked, off by default), per-display timing slider + remote nudges
- [ ] Verify Plex Pass lyrics on the real server (lyrics stream shape is a best guess)
- [ ] Word-by-word karaoke fill (LRCLIB `lyricsfile` word timings, enhanced LRC), line-sweep fallback
- [ ] Optional: Lyrics Only view; plain (unsynced) lyrics

## Now Playing / clock
- [x] Use background art on the clock screen (Clock Art setting + timed changes)
- [x] Clock faces overhaul: new Classic dial (brass bezel, frosted plate, steel/lume hands), Sunburst, Ball, Modern, Flip, Digital, LED (LED since removed)
- [x] Clock shapes: Square, Rounded Square, Circle, Arch, Hexagon (Clock Face / Clock Shape settings, per person)
- [ ] Not yet seen on the real iPad: Save as app (full screen from the Home Screen icon)
- [ ] Not yet seen on the real iPad: flip animation, frosted dial plate (backdrop blur)
- [x] Screensaver view (Clock & Stats View: Screensaver — Sliding Tiles): full-screen album tiles slide around like a sliding puzzle with the clock face floating on top
- [x] Christmas Village background (code-drawn paper-cut village, snow, twinkle, swaying ornaments, smoke, shooting stars; Snowfall + extras options per screen)
- [x] Christmas Village: windows that switch on/off, steady chimney smoke; Background dimming slider per screen; grouped background dropdowns
- [x] Fireside (since removed) and Northern Lights scenes; Santa flyby (hour/half/quarter); village moon glow + clouds
- [ ] Christmas Village: check smoothness on the Nvidia Shield and the Fire tablet (try Lite mode if it stutters)
- [x] Performance modes Full / Balanced / Light (Light = still backgrounds) and Pi screen resolution in Settings > Displays
- [ ] Later: make the heaviest scenes run better, and have every scene draw more or less to match the display's Performance level (Full / Balanced / Light). Start with Moonlit Ocean (Thomas, 2026-12-24: Ocean works but is rough)
- [ ] Performance: confirm on the Pi 3 that Light + 720p makes Now Playing smooth, and that Plex's photo transcoder answers /art?w= (else it falls back to full-size art)
- [x] Pattern backgrounds: Christmas Wrap, Rock and Roll, New Wave (was Geometric Shapes), Waves, Holiday Plaid (was Plaid) (scrolling wrapping paper; speed + direction per screen) (Waves is a complete theme: seaside pool clocks, frame, panel, surf guitar chime)
- [x] Pattern backgrounds: check scroll smoothness on the Nvidia Shield (Thomas confirmed on the Shield and the Pi, 2026-12-17)
- [x] Ambient backgrounds: Neon Swirl, Retro Groove, Lava Lamp, Liquid Light (WebGL shader, Flow Speed per screen; Psychedelic since removed)
- [x] Ambient backgrounds: check frame rate on the Nvidia Shield and Fire tablet (Lite mode renders at a third of the resolution) (Thomas confirmed on the Shield and the Pi, 2026-12-17)
- [x] Landscape backgrounds: Forest, Mountains, Ocean, and Beach (now Summer, under Seasons); Big City and Farmland since removed (public/scenes/<id>.js)
- [x] Landscape backgrounds: check frame rate on the Nvidia Shield (Farmland's wheat is the heaviest) (Thomas confirmed on the Shield and the Pi, 2026-12-17)
- [x] Displays list only real screens (passing browser tabs no longer register)
- [x] Settings > Displays: name a display and assign its profile remotely; Identify shows its name on screen
- [ ] Raspberry Pi frame: confirm the Comitup NowPlaying-Setup hotspot works at the destination, and that the screen never blanks
- [x] Holiday backgrounds: New Year's Eve, Birthday, Valentine's Day, St Patrick's Day, Easter, 4th of July, Thanksgiving, Halloween (public/scenes/<id>.js); Birthday, Easter, St Patrick's Day and Thanksgiving since removed
- [x] Holiday backgrounds: check on the Nvidia Shield (fireworks scenes are the busiest) (Thomas confirmed on the Shield and the Pi, 2026-12-17)
- [x] Random / Cycle backgrounds with a ticked list per screen (Cycle every 1-60 min)
- [ ] Confirm on the Shield that no background draws over the track info
- [ ] More screensaver ideas: stats tiles drifting in, tiles flipping, Ken Burns album art, drifting bubbles
- [ ] Ideas: 24-hour option, seconds on the digital faces, more lounge faces (e.g. Atomic wall clock, tilted bar)
- [x] Full screen clock (Clock & Stats View: Clock Only)
- [x] Rework the clock chimes (sounds) and the clock event animations (hour/half/quarter), per analogue face, with a Settings preview
- [x] Check the clock chimes' sound and animations on the Shield and the Pi (Thomas confirmed on the Shield and the Pi, 2026-12-17)
- [x] Sound settings: profile volume, quiet hours, per-display volume (Profile > Sound)
- [ ] Check volume and quiet hours on the Shield and the Pi
- [x] Album Art Frame (Clean, Frosted Glass, Wooden Frame, Shadow Box, Polaroid) and Track Details glass panel

## Stats
- [x] Revisit all stats screens (verified on the real server)
- [x] Stats on/off (Clock & Stats View: Clock Only hides stats)

## Bugs
- [x] Star ratings now show (verified on the real server)

## Polish done
- [x] Clock Art setting (Most Played / Recently Played / Random from Library), reshuffled each time the clock appears
- [x] By Era: each style has an enabled box plus from/to years; anything uncovered shows the album cover
- [x] Smooth crossfade when the Now Playing style changes
- [x] Cassette "C" value = track minutes (6:12 → C06)
- [x] Spinning parts ease in and out on play/pause

## Settings reorganisation (in discussion)
- [x] Style chooser: Random / Cycle / By Era, then Album Cover, LP Record, Picture Vinyl, Cassette, Picture Cassette, 8-Track Tape, CD, Picture CD, Digital Player, Phone
- [x] Renamed labels (Pause Grace, Now Playing Style, Style Cycle, Missing Cover Art); Lite mode moved above Show weather
- [x] Separate views per mode (per person): Now Playing View and Clock & Stats View settings
  - Now Playing: Album Art and Track Details / Album Art Only / Track Details Only
  - Clock/Stats: Clock and Stats / Clock Only / Stats Only
- [x] Settings regrouped into sections (Person & Plex, Now Playing, Clock & Stats, Weather, Behaviour) with a person switcher
- [x] Layered views: each mode has a Background (Blurred Album, Sliding Tiles, Solid Colour; Clock also Album Tiles in a Frame) under a Presentation layer
- [x] Layout, pause grace, lite mode and weather moved to a General section (app-wide settings)
- [x] Left navigation: Admin pages (Displays, Lyrics, Android TV app) on top, the picked profile's pages (Person & Plex, General, Now Playing, Clock & Stats) below, one page at a time
- [x] Settings: Profile (Account, Display), Sources (Players, Plex, Spotify, ListenBrainz, Remote Control), Connections (Time Zone, Weather, Calendar), Now Playing Mode, Idle Mode; sign-in name separate from any music-service username
- [x] Settings split into small pages (Account, Players, Remote Control; Display, Time Zone, Weather; Now Playing Background/Layout/Style; Idle Mode Background/Layout/Clock/Stats) and an admin Profiles & links page
- [x] Idle Mode slot layouts (Single, Dual, Big Right, Big Left, Hero Center) with a widget per slot; slots carry no styling
- [x] Now Playing slot layouts (same shapes; Album Art / Song Info / Lyrics plus Clock, Fact Cards, Weather, Events; Lyrics falls back to Song Info, never rotates)
- [x] Fact Cards widget (4 styles + Mix; Frosted Glass / None / Holiday), its own Settings page
- [ ] Fact Cards: verify on the Shield and the Pi (fade + glass cost), and with real Plex history
- [ ] Google Calendar events as a slot widget (approved, next)
- [ ] Future backgrounds: band image, custom photo library; notifications layer now exists (`#notice`, used by the remote overlay); more notification types to come

## Platform / security
- [x] Set up external access (nowplaying.coffeepub.live via nginx proxy manager, https)
- [x] Run security checks — settings and diagnostics now need sign-in
- [x] Lock down settings per user — admin + per-person logins
- [ ] Re-enable the Docker build cache (`cache-from/to: type=gha`)

## Branding
- [x] Brand mark added (`public/brand/`): favicon (light/dark), iPad home-screen icon, mark on the settings page
- [ ] Pick a better name for the app

## Self-contained app (idea, nothing started)

Mantel for people who don't run Docker, and easier to hand out (Thomas, 2026-12-28). One app that works alone on a single screen and can also be the "home base" the other screens connect to.

- [ ] 1. Windows and Mac app: an installer that runs the server quietly in the background; TVs and tablets connect to it
- [ ] 2. The same home base on the Shield / Fire TV, building on the Android TV app, so no computer has to stay on
- [ ] 3. iPad, only if people ask for it (the server's work would need rewriting, plus App Store approval)
- [ ] Sign-ins for other people: Plex should be easy; Spotify's limit on small apps likely means each person makes their own key; Google Calendar needs Google's review to go past 100 people, or a private calendar link instead
- [ ] Simple updates, and a way for screens to find the home base on the network

## Future ideas
- [x] Support Spotify as a source

## Done
- [x] Better "no album art" experience
- [x] Second user does not load / stuck on "loading"
- [x] Padding between data on now-playing
- [x] Analogue clock leveraging album art
- [x] Rotate stats instead of one crammed screen
- [x] Data visualisation for stats (odometer, donut, year calendar)
- [x] Progress bar and elapsed time no longer jump
- [x] Horizontal / vertical layout toggle
- [x] Toggles for weather and digital clock (clock screen)
- [x] Weather widget extras (display.wxShow): feels like, humidity, wind, barometer + trend, rain chance, UV, sunrise/sunset, AQI, clouds, visibility, 5-day forecast
- [x] Clock option: no album art background

## Not yet verified on the real server / iPad
- Hours total on the "By the numbers" page (depends on Plex `/library/metadata/` lookups)
- Self-refreshing page (each iPad needs one manual refresh to adopt it)
- CD wobble fix and 8-track roller/tape animation motion
- Stats populate only after the server's first 15-minute refresh

## Connection / offline (done)
- [x] 25 s grace on connection errors (track stays up), then clock + friendly message
- [x] Branded `/offline.html` + `/sw.js` fallback (service workers need HTTPS/localhost; won't register on plain-http LAN, so revisit with #19)
- [x] Tab icons use the transparent mark (apple-touch-icon stays the opaque tile)

## Security / sign-in (done, needs real-server check)
- [x] /config, /api/admin/config, /api/accounts, /api/geocode require sign-in; admin (ADMIN_PASSWORD) + per-person logins (#21)
- [x] Public /api/config trimmed to display settings only (no Plex usernames, account ids, home location)
- [x] scrypt password hashes, signed HttpOnly SameSite cookies, login lockout, JSON+Origin check on writes, no wildcard CORS, art path hardening, audit log lines
- [x] HTTPS forced at the proxy; consider HSTS once stable
- [ ] The display itself (/, /api/nowplaying|stats|weather, /art) is intentionally open

## Android TV
- [x] Thin WebView app for NVIDIA Shield / Android TV (`android-tv/`, built by the "Build Android TV app" workflow) — **not yet built or tested on a real Shield**
- [x] Stable APK download (`android-tv` GitHub Release, `/tv` short link) and install guide in Settings
- [x] Sign the APK with a fixed key so updates install over the old version (secrets TV_KEYSTORE_B64 / TV_KEYSTORE_PASSWORD)
- [x] App updates itself: checks version.json on the android-tv release every 6 h, downloads, banner "press OK to install" (then Android's own Install prompt); Back menu > Check for updates
- [ ] Verify self-update on the Shield and a Fire TV (unknown-sources prompt, reopening after the update)
- [ ] Overscan / safe-area margin setting for TVs
- [x] Launcher, step 1: an Apps row in the display's menu, TV app only, with the apps ticked per TV in My Displays (Thomas, 2026-12-25)
- [x] Verify the Apps row on the Shield: apps open, and closing one returns to Mantel (Thomas, 2026-12-25)
- [ ] Verify the Apps row on a Fire TV (which apps are listed, opening them, Back returning to Mantel)
- [x] Launcher, step 2: the Apps widget goes in a slot on any screen and is navigated with the remote (`public/widgets/apps.js`)
- [ ] Launcher, step 3: open Mantel when the TV starts (Shield: may need "Display over other apps"; Fire TV is stricter)
