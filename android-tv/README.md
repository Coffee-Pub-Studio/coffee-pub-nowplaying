# Now Playing — Android TV app

A thin full-screen WebView that shows the Now Playing display on an Android TV / NVIDIA Shield.
All the real work stays in the web app, so server updates appear on the TV with no new APK.

## Get the APK
Newest build: `https://<your-server>/tv` (redirects to the `android-tv` GitHub Release asset
`NowPlayingTV.apk`). Settings → Profile → **TV app** has the full install guide (Android TV, Google TV and Fire TV).

To bake in an address instead: GitHub → **Actions → Build Android TV app → Run workflow** (optionally type the address to bake in,
e.g. `https://nowplaying.coffeepub.live/?user=dad`) → download the **NowPlayingTV-apk** artifact.
It also builds automatically when anything in `android-tv/` changes.

Local build (needs the Android SDK + JDK 17): `gradle assembleDebug [-PdefaultUrl=...]`
→ `app/build/outputs/apk/debug/app-debug.apk`

## Install on the Shield
1. Shield: Settings → Device Preferences → About → tap **Build** 7× (developer options), then
   Developer options → **USB/Network debugging** on. Note the Shield's IP.
2. On a computer with `adb`: `adb connect <shield-ip>:5555` then `adb install app-debug.apk`.
   (Or copy the APK to a USB stick / use a "Send Files to TV" app and open it with a file manager.)
3. Launch **Now Playing** from the app row. First run asks for the address.

## Using it
- **Back** on the remote opens a menu: Reload · Change address · Start on boot · Speakers & TVs · Exit.
- **Speakers & TVs** (on by default): the app watches the Google Cast devices (Chromecast, Google TV, Nest speakers
  and groups) and Sonos speakers on its own network and reports what they play to the server, filed under the
  profile this display belongs to. That's how YouTube Music shows up. Read-only: it never controls them. Code:
  `SpeakerListener.kt` (mDNS + the Cast protocol on port 8009, SSDP + UPnP AVTransport on port 1400); server side:
  `speakers.js`.
- **Updates itself**: on start and every 6 hours it reads `version.json` on the `android-tv` release (CI writes it next to
  the APK), downloads a newer APK in the background and shows a banner: OK installs (via PackageInstaller, so Android's
  own Install prompt follows; first time it may ask to allow installing apps), Back hides it. Back menu → Check for updates.
  After an update it tries to reopen itself; if Android blocks that, open Mantel from the app row. Code: `Updater.kt`.
- **Opens other apps**: the display's own menu (an arrow or OK on the remote) gets an Apps row with the apps ticked for this
  TV under Settings → My Displays → More → Apps. The page talks to the app through `window.MantelTV` (`apps()`, `icon(id)`,
  `open(id)`), which only answers pages from the saved address. The list of installed apps goes to your own server
  (`POST /api/display/apps`). Code: `AppLauncher.kt`.
- Keeps the screen awake, hides system bars, retries every 15 s if the network drops.
- "Start on boot" may be blocked on newer Android TV versions unless you also grant the app
  "Display over other apps".
- Plain `http://` LAN addresses work (e.g. `http://10.10.10.10:8099/?user=dad`).

## Signing
CI signs every build with one permanent key so updates install over the old app. The key lives
only in the repo's Actions secrets: `TV_KEYSTORE_B64` (the .jks file, base64) and
`TV_KEYSTORE_PASSWORD` (store and key password, alias `nowplaying`). Without them the build falls
back to a throwaway debug key and logs a warning. Never commit a keystore (`*.jks` is ignored).
