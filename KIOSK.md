# KIOSK.md — Headless now-playing frame on a Raspberry Pi 3 B+

Turn a Raspberry Pi 3 B+ into a plug‑it‑in‑and‑forget display that boots straight
into the full‑screen now‑playing page — **no keyboard or mouse, ever.**

**This build:**
- Raspberry Pi **3 B+** (onboard WiFi — no dongle needed)
- **InnoView 15.6" 1080p** portable monitor (full‑size HDMI → Mini‑HDMI, powered over USB‑C)
- **FullPageOS** (boots directly into full‑screen Chromium on one URL)
- Powered from a single multi‑port USB charger on the shelf; AC extension to the outlet

Everything is configured by editing text files **on the SD card, on your laptop,
before the Pi ever boots.** For anything later, you SSH in — still no keyboard on the Pi.

---

## 1. Flash FullPageOS

1. Download the latest FullPageOS image for the Pi 3: https://github.com/guysoft/FullPageOS/releases
   (or the project site https://unipi.technology / https://github.com/guysoft/FullPageOS).
2. Flash it to the microSD card with **Raspberry Pi Imager** (choose "Use custom image")
   or **balenaEtcher**.
3. When it finishes, **unplug and re‑insert the card** so your laptop mounts the small
   `boot` partition (FAT32 — it shows up in Finder/Explorer). All the edits below live there.

> Reusing the RetroPie card wipes RetroPie. That's expected.

---

## 2. Pre‑configure everything on the `boot` partition

Open the `boot` partition on your laptop and edit these files with a plain‑text editor.

### a. The kiosk URL
Edit **`fullpageos.txt`** — replace its contents with your page URL:

```
http://<how-you-reach-the-QNAP>:8099/?lite=1
```

- `<how-you-reach-the-QNAP>` = whatever host/IP your remote access into the San Jose
  network exposes for the QNAP (VPN/Tailscale/etc.), on the app's host port `8099`.
- `?lite=1` turns on lightweight mode (lighter blur, slower tick). The 3 B+ can usually
  run **without** it — drop `?lite=1` for the full blur, add it back if anything stutters.

### b. WiFi — pre‑bake his network (Layer 1)
Edit **`fullpageos-wpa-supplicant.txt`** (a wpa_supplicant config). Set the country and
add his network. You can list **more than one** network — handy for testing on your phone
hotspot before you drive down:

```
country=US
ctrl_interface=DIR=/var/run/wpa_supplicant GROUP=netdev
update_config=1

network={
    ssid="HIS_HIGHLAND_WIFI_NAME"
    psk="HIS_WIFI_PASSWORD"
    priority=10
}

network={
    ssid="YOUR_PHONE_HOTSPOT"
    psk="HOTSPOT_PASSWORD"
    priority=1
}
```

The Pi joins the highest‑priority network it can see. (Type these yourself — don't send
passwords to anyone.)

### c. Enable SSH (for future tweaks, no keyboard)
Create an **empty file named `ssh`** (no extension) in the `boot` partition. That's it —
SSH is now on. Later you connect from your laptop with `ssh pi@fullpageos.local`
(default FullPageOS password is `raspberry` — change it on first login with `passwd`).

### d. Force video to the portable monitor
Portable monitors sometimes aren't detected at boot (black screen). Edit **`config.txt`**
and make sure these are set:

```
hdmi_force_hotplug=1
hdmi_drive=2
# 1080p 60Hz:
hdmi_group=1
hdmi_mode=16
# If the panel stays blank or looks wrong, try 720p instead:
# hdmi_mode=4
```

### e. (Optional) Orientation
If the frame is mounted **portrait**, add to `config.txt`:

```
display_rotate=1    # 1 = 90°, 2 = 180°, 3 = 270°
```

(Leave it out for landscape. The page itself adapts automatically either way.)

---

## 3. Boot it

Card in → HDMI (Pi → monitor's Mini‑HDMI) → power on the charger. First boot takes a few
minutes (it expands the filesystem and reboots once). Then it connects to WiFi and opens
the page full‑screen. **Done — no keyboard touched.**

---

## 4. Layer 2 — on‑site WiFi fallback (phone, no keyboard)

Pre‑baked WiFi covers most cases, but if his network name/password is wrong or unknown,
add a **captive‑portal** fallback so you can set WiFi from your phone. SSH in (over your
phone hotspot, or at home first) and install one of:

**Comitup** (simplest):
```
sudo apt update && sudo apt install -y comitup
```
If the Pi can't find a known WiFi, it broadcasts a hotspot (e.g. `comitup-xxxx`). Join it
from your phone, a page opens, pick his WiFi and type the password **on your phone**. It
remembers it. (See https://davesteele.github.io/comitup/ .)

**Balena wifi‑connect** is an alternative: https://github.com/balena-os/wifi-connect

> Set this up **before** you leave, while you still have easy access — it's your insurance
> for the drive to Highland and for whenever his WiFi changes later.

---

## 5. Everyday behavior & recovery

- **Power blips:** FullPageOS boots straight back into the page on power‑up. Nothing to do.
- **Future display tweaks** (change URL, toggle `?lite=1`): edit `/boot/fullpageos.txt`
  over SSH, then `sudo reboot`. Front‑end edits on the server side just need the page to
  reload (the service serves `index.html` fresh per request).
- **The monitor:** it's display‑only — no audio needed (music plays on his Plexamp device).

---

## 6. Troubleshooting

| Symptom | Fix |
|---|---|
| **Lightning‑bolt icon / sluggish** | Undervoltage. Use a shorter/thicker micro‑USB cable and a charger that gives the Pi ≥2.4A. Keep 5V runs short; make the long run an **AC** extension. |
| **Black screen on the monitor** | Set `hdmi_force_hotplug=1` (and try `hdmi_mode=4` for 720p) in `config.txt`. Confirm the monitor has its **own USB‑C power**. |
| **Won't join WiFi** | Re‑check `country=US` and the SSID/password in `fullpageos-wpa-supplicant.txt`. Use the Comitup phone fallback (section 4). |
| **Animations stutter** | Add `?lite=1` to the URL in `fullpageos.txt`. |
| **Can't SSH** | Make sure the empty `ssh` file is in `boot`. Try the Pi's IP instead of `fullpageos.local`. |
| **Screen blanks after a while** | FullPageOS normally disables blanking; if not, it's a `consoleblank`/`xset s off` setting — ask and I'll add the exact line. |

---

That's the whole headless flow. When you have his WiFi name/password and the final QNAP
URL, fill them into sections 2a/2b and you're set.
