# KIOSK.md: Now-playing frame on a Raspberry Pi 3 B+

Turn a Raspberry Pi 3 B+ into a plug-it-in-and-forget display that boots straight
into the full-screen now-playing page. **No keyboard or mouse on the Pi, ever.**

**This build:**
- Raspberry Pi **3 B+** (onboard WiFi, 2.4 and 5 GHz)
- **InnoView 15.6" 1080p** portable monitor (HDMI to Mini-HDMI, powered over USB-C)
- **FullPageOS 0.14** (Raspberry Pi OS Bookworm, boots straight into full-screen Chromium)
- Pi power: a good **5V 2.5A micro-USB** supply (the official Pi 3 one is ideal)

Everything is set up by editing text files **on the SD card, from your PC, before the
Pi ever boots.** Anything later is done over SSH.

> FullPageOS changed in its Bookworm releases: WiFi is now `wifi.nmconnection`
> (the old `fullpageos-wpa-supplicant.txt` is gone), SSH is on by default, and the
> screen settings that used to go in `config.txt` now go in `cmdline.txt`.

---

## 1. Flash FullPageOS

1. Download the image (it's a `.zip`, about 1.4 GB):
   https://unofficialpi.org/Distros/FullPageOS/
   (file `...fullpageos-bookworm-armhf-lite-0.14.0.zip` or newer. armhf is right for the Pi 3.)
2. Install **Raspberry Pi Imager** (https://www.raspberrypi.com/software/).
   *Choose Device* → Raspberry Pi 3. *Choose OS* → scroll to the bottom → **Use custom** →
   pick the zip. *Choose Storage* → the SD card.
3. When Imager asks about **OS customisation, choose "No"**. FullPageOS has its own
   setup files (below) and Imager's settings can fight them.
4. When it finishes, **unplug and re-insert the card**. Windows mounts a small drive
   called **`bootfs`**. Every edit below is on that drive. (If Windows offers to
   format the other partition, click **Cancel**.)

---

## 2. Pre-configure on the `bootfs` drive

Use a plain-text editor (Notepad is fine; **not** Word).

### a. The page URL: `fullpageos.txt`
Replace the whole file with one line:

```
https://nowplaying.coffeepub.live/?user=<id>&perf=light
```

- `<id>` = the profile id for this frame (Settings → Person & Plex → Account). Leave `?user=`
  out to show the default profile.
- `perf=light` = Light performance mode: animated backgrounds hold a still frame. The Pi 3
  is the weakest display in the house, so start here. Settings > Displays can change the
  mode for this display later (Full / Balanced / Light), and that wins over the link.

### b. WiFi: `wifi.nmconnection`
The file is all commented out. Replace it with this, filling in the network name and
password (keep the quotes off):

```
[connection]
id=wifi
uuid=593819b8-135a-4a3e-9611-c36cdeadbeef
type=wifi
interface-name=wlan0

[wifi]
mode=infrastructure
ssid=YOUR_WIFI_NAME

[wifi-security]
auth-alg=open
key-mgmt=wpa-psk
psk=YOUR_WIFI_PASSWORD

[ipv4]
method=auto

[ipv6]
addr-gen-mode=default
method=auto

[proxy]
```

On first boot this is copied into the system and removed from the card. To add a second
network (e.g. a phone hotspot for testing), SSH in later and run
`sudo nmcli dev wifi connect "NAME" password "PASS"`.

### c. Make sure the monitor is detected: `cmdline.txt`
Portable monitors that are slow to wake can give a black screen. `cmdline.txt` is **one
single line**. Add a space and this to the **end of that line** (don't press Enter):

```
video=HDMI-A-1:1920x1080@60D
```

The `D` forces the HDMI output on even if the monitor isn't detected at boot. If the
picture is wrong or blank, try `video=HDMI-A-1:1280x720@60D` instead.

### d. Hands-free Wi-Fi fallback (copy the `kiosk/` files)
Copy all the `kiosk/` files (`firstrun.sh`, `np-setup.sh`, `np-wifi-help.png`, `np-ctl.sh`, `np-agent.sh`, `np-local.php`) onto `bootfs`, and add this to the
**end** of the `cmdline.txt` line (after the `video=` entry; `systemd.run` must come last):

```
cfg80211.ieee80211_regdom=US systemd.run=/boot/firmware/firstrun.sh systemd.run_success_action=reboot systemd.unit=kernel-command-line.target
```

On first boot this turns off screen blanking, puts a Wi-Fi help screen behind Chromium, and installs a
one-time service. The first time the Pi is online (your Wi-Fi or Ethernet), that service installs
**Comitup** and reboots. From then on, if the Pi can't find a Wi-Fi it knows, it broadcasts
**`NowPlaying-Setup`**; join it from a phone, pick the house Wi-Fi, type the password, done. The screen
shows those steps while it waits. Progress is logged to `np-setup.log` on `bootfs`.

### e. Managing the Pi without a keyboard
`firstrun.sh` also installs (when `np-ctl.sh`, `np-agent.sh` and `np-local.php` from `kiosk/` are on `bootfs`):
- **Settings → Displays**: the Pi's row shows its Wi-Fi, temperature, power and uptime, with **Reload display**,
  **Reboot**, **Shut down** and **Wi-Fi setup mode** buttons. Works from anywhere; the Pi checks in every 15 s.
  It's matched to its display by the board serial, so `firstrun.sh` adds `pi={serial}` to the URL in `fullpageos.txt`.
- **A local page** at `http://<pi-ip>/np/` on the same network, with the same buttons and a setup log. It's locked
  with a code shown on the Pi's row in Settings.

The Pi's row also has a **Time zone** picker (Automatic = the profile's weather location) and every display row has a
**Performance** override, and the Pi's row has a **Screen resolution** picker (1080p / 900p / 720p; changing it
reboots the Pi once). 720p is the lightest. Once installed, the helper keeps itself up to date from the server (`/kiosk/<file>`).

To add or update these on a Pi that's already set up: copy the `kiosk/` files to `bootfs` again and put the
`systemd.run=...` entry back on the end of `cmdline.txt`. `firstrun.sh` is safe to run again.

### f. SSH
Already on in FullPageOS, nothing to do. (Adding an empty file named `ssh` does no harm.)

---

## 3. Boot it

Card in the Pi → HDMI to the monitor's Mini-HDMI → monitor's own USB-C power → Pi power.
First boot takes several minutes and reboots itself once or twice (it expands the card
and applies the WiFi). It then opens Chromium full-screen on the page.

---

## 4. First login (from your PC)

```
ssh pi@fullpageos.local
```
(or `ssh pi@<the Pi's IP>` from your router's device list). Default password: **`raspberry`**.

Then:
```
passwd                    # change the login password
x11vnc -storepasswd       # change the VNC password (VNC also defaults to "raspberry")
sudo apt update && sudo apt full-upgrade -y
sudo reboot
```

VNC (port 5900) lets you see and click the Pi's screen from your PC with any VNC viewer,
which is handy for the remote-control pairing code (Settings → Person & Plex → Remote Control).

---

## 5. Everyday behavior & changes

- **Power blips:** it boots straight back into the page.
- **Change the URL:** `sudo nano /boot/firmware/fullpageos.txt`, then `sudo reboot`.
- **Server updates** (new builds on the QNAP) show up on their own; the page reloads.

### Portrait mounting
The page adapts to portrait by itself, but the Pi has to rotate its output. Add
`,rotate=90` to the cmdline entry, e.g. `video=HDMI-A-1:1920x1080@60D,rotate=90`
(`270` for the other way). If Chromium ignores that, rotate the X display over SSH
instead (ask and I'll add the exact `xrandr` line for FullPageOS's start script).

---

## 6. WiFi fallback by hand (if you skipped 2d)

If you didn't use the `kiosk/` scripts, install **Comitup** over SSH before you leave:
```
sudo apt update && sudo apt install -y comitup
```
When the Pi can't find a known network it broadcasts a hotspot (`comitup-xxxx`). Join it
from a phone, pick the WiFi and type the password on the phone.
(https://davesteele.github.io/comitup/)

---

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| **Lightning-bolt icon / sluggish / random reboots** | Undervoltage. Use a 5V 2.5A supply and a short, thick micro-USB cable. Phone chargers often sag. |
| **Black screen** | Check the `video=...D` entry is on the same line at the end of `cmdline.txt`. Try 720p. Make sure the monitor has its own USB-C power. |
| **Rainbow square then nothing** | Re-flash; usually a bad write or a weak SD card. |
| **Shows the FullPageDashboard page instead of Now Playing** | `fullpageos.txt` wasn't saved, or has the wrong URL. Fix it on the card (or over SSH) and reboot. |
| **Won't join WiFi** | Re-check `ssid=` / `psk=` (exact case, no quotes). Hidden networks need `hidden=true` under `[wifi]`. Plug in Ethernet to get in and run `nmcli`. |
| **Animations stutter** | Set the display to Light in Settings > Displays (still backgrounds), and try 720p in the Pi's Screen resolution. |
| **`fullpageos.local` not found** | Use the Pi's IP from your router's device list. |
