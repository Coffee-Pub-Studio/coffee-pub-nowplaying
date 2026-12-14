# Flashing LineageOS on the Fire HD 8 2018 ("karnak") for the Now-Playing Frame

Goal: replace Fire OS with LineageOS (Android, modern WebView), then run the
now-playing display in Fully Kiosk. Your 8th-gen Fire HD 8 (2018, codename
**karnak**, micro-USB) is one of the few Fire tablets that can be fully unlocked.

> ⚠️ **Read this whole file, then read the two canonical guides fully before
> touching anything.** This wipes the tablet and voids the warranty. karnak is
> very hard to *permanently* brick (the same amonet tool also un-bricks it), but
> treat every step carefully anyway. Do this only on your own device.

## Authoritative guides (follow these for exact commands — not memory)
- **Unlock + TWRP + unbrick (amonet-3):** https://xdaforums.com/t/unlock-root-twrp-unbrick-fire-hd-8-2018-karnak-amonet-3.3963496/
- **LineageOS build for karnak:** https://github.com/sonseh/fire-hd8-karnak-lineage
- **Fully Kiosk Browser (APK, sideload — no Play Store needed):** https://www.fully-kiosk.com/

## What you need
- The Fire HD 8 2018 (confirm **8th gen / karnak** — exploit is model-specific; do
  NOT use karnak tools on any other model).
- A **computer**. A real Linux machine or a Linux live-USB is the smoothest; the
  amonet scripts are Python/Linux. Windows works via WSL2 but USB passthrough is
  fiddly — a Linux live-USB stick avoids the headache.
- A **USB-A → micro-USB** cable (the 2018 HD 8 is micro-USB, not USB-C).
- A **plastic pry tool / guitar pick / spudger** to open the back cover.
- Something **conductive** (metal tweezers or a short wire) to bridge the test
  point during the exploit.
- The download files from the two guides above (amonet-karnak-v3.0.1, the bundled
  TWRP, and the LineageOS zip). Back up anything on the tablet first — it all gets
  wiped.

## The chain, in order (details live in the guides)
1. **Prep the PC.** Install the tools the amonet guide lists (Python, adb/fastboot,
   libusb). On Linux, run the scripts with `sudo` if you hit USB permission errors.
2. **Note your Fire OS version** (Settings → Device Options → System Updates).
   Some versions let amonet run without opening the case; **most require opening
   it and shorting a test point.** The amonet guide shows the exact point for karnak.
3. **Run amonet.** Power off, open the back cover, short the test point while
   connecting USB, and run the amonet script. This installs the unlocked
   bootloader and **TWRP** recovery. (The guide has photos of the test point.)
4. **Boot into TWRP.** From TWRP, **Wipe → Advanced Wipe → Dalvik/ART, Cache, Data**
   (required when coming from Fire OS).
5. **Flash LineageOS.** Sideload / install the karnak LineageOS zip from the GitHub
   repo per its README.
6. **Skip Google entirely.** You do **not** need GApps for this project — no Play
   Store required. A clean LineageOS (optionally microG) is leaner and more private.
7. **First boot** into LineageOS (first boot takes several minutes). Finish setup,
   connect Wi-Fi.

## After LineageOS: set up the kiosk
1. In **Settings → enable Developer options** and **allow installing unknown apps**
   for your browser/file manager.
2. **Sideload Fully Kiosk Browser** (download the APK from fully-kiosk.com, or use
   F-Droid for a browser/file manager first). Install it.
3. In **Fully Kiosk**:
   - **Start URL** = your QNAP now-playing URL (e.g. `http://<qnap-remote>:8097/`)
   - **Keep screen on** = ON
   - **Launch on boot** = ON
   - Set Fully Kiosk as the **Home app** (so it owns the screen and relaunches after
     any reboot).
4. In **Settings → Display**, set **screen timeout to never**, and keep the tablet
   in **landscape** so you get the art-left / info-right layout.
5. Plug it in, set it on the shelf. Done.

## Why this path for your device
- Android 17-era LineageOS ships a **modern WebView**, so the display's modern
  JS/CSS renders perfectly (the main risk on old stock Fire OS 6).
- **No Amazon, no ads, no forced OTA updates** — a true single-purpose appliance.
- karnak is **recoverable**: if a flash goes wrong, the amonet preloader exploit
  brings it back, so you're rarely truly stuck.
