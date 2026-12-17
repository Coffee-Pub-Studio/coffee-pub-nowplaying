#!/bin/bash
# Now Playing Pi control: run as root (np-agent, or the /np/ page through sudo).
#   np-ctl.sh status | reboot | shutdown | reload | wifi-setup | tz <Area/City> | res <WxH> | log
B=/boot/firmware
clean() { printf '%s' "$1" | tr -d '"\\\000-\037' | cut -c1-64; }
case "$1" in
  status)
    act=$(nmcli -t -f ACTIVE,SSID,SIGNAL dev wifi 2>/dev/null | grep '^yes' | head -1)
    ssid=$(printf '%s' "$act" | cut -d: -f2); sig=$(printf '%s' "$act" | cut -d: -f3)
    ip=$(hostname -I 2>/dev/null | awk '{print $1}')
    if nmcli -t -f TYPE con show --active 2>/dev/null | grep -q '^802-3-ethernet'; then mode=ethernet
    elif nmcli -t -f NAME con show --active 2>/dev/null | grep -qi 'nowplaying-setup\|comitup'; then mode=hotspot
    elif [ -n "$ssid" ]; then mode=wifi; else mode=offline; fi
    temp=$(awk '{printf "%.1f", $1/1000}' /sys/class/thermal/thermal_zone0/temp 2>/dev/null)
    thr=$(vcgencmd get_throttled 2>/dev/null | cut -d= -f2)
    up=$(cut -d. -f1 /proc/uptime)
    model=$(tr -d '\0' < /proc/device-tree/model 2>/dev/null)
    os=$(. /etc/os-release 2>/dev/null; echo "$VERSION_CODENAME")
    url=$(head -n1 $B/fullpageos.txt 2>/dev/null)
    tz=$(timedatectl show -p Timezone --value 2>/dev/null)
    res=$(head -n1 $B/cmdline.txt 2>/dev/null | grep -o 'video=HDMI-A-1:[0-9]*x[0-9]*' | cut -d: -f2)
    printf '{"ssid":"%s","signal":"%s","ip":"%s","mode":"%s","temp":"%s","throttled":"%s","uptime":"%s","model":"%s","os":"%s","tz":"%s","res":"%s","url":"%s"}\n' \
      "$(clean "$ssid")" "$(clean "$sig")" "$(clean "$ip")" "$mode" "$(clean "$temp")" "$(clean "$thr")" "$(clean "$up")" "$(clean "$model")" "$(clean "$os")" "$(clean "$tz")" "$(clean "$res")" "$(printf '%s' "$url" | tr -d '"\\\000-\037' | cut -c1-200)"
    ;;
  reboot) logger -t np-ctl reboot; systemctl reboot ;;
  shutdown) logger -t np-ctl shutdown; systemctl poweroff ;;
  reload) logger -t np-ctl reload; systemctl restart lightdm ;;
  wifi-setup)
    # Forget every saved Wi-Fi network so Comitup opens the NowPlaying-Setup hotspot.
    logger -t np-ctl wifi-setup
    [ -f $B/wifi.nmconnection ] && mv -f $B/wifi.nmconnection $B/wifi.nmconnection.off
    nmcli -t -f UUID,TYPE con show 2>/dev/null | awk -F: '$2=="802-11-wireless"{print $1}' | while read -r u; do
      [ "$(nmcli -g 802-11-wireless.mode con show "$u" 2>/dev/null)" = "ap" ] || nmcli con delete "$u"
    done
    systemctl restart comitup 2>/dev/null || systemctl reboot
    ;;
  tz)
    # Set the system time zone (the display's clock follows it), then restart the browser to pick it up.
    if printf '%s' "$2" | grep -Eq '^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+){0,2}$' && [ -f "/usr/share/zoneinfo/$2" ]; then
      [ "$(timedatectl show -p Timezone --value 2>/dev/null)" = "$2" ] && exit 0
      logger -t np-ctl "time zone $2"; timedatectl set-timezone "$2" && systemctl restart lightdm
    else echo "unknown time zone: $2" >&2; exit 1; fi
    ;;
  res)
    # Screen resolution (Settings > Displays). The Pi's KMS driver takes it from cmdline.txt, so this edits the
    # video= entry (keeping any rotate) and reboots. Tries a given resolution once, so a bad edit can't loop reboots.
    case "$2" in 1920x1080|1600x900|1280x720) ;; *) echo "unsupported resolution: $2" >&2; exit 1 ;; esac
    f=$B/cmdline.txt; line=$(head -n1 "$f"); [ -n "$line" ] || exit 1
    cur=$(printf '%s' "$line" | grep -o 'video=HDMI-A-1:[0-9]*x[0-9]*' | cut -d: -f2)
    [ "$cur" = "$2" ] && { rm -f /var/lib/np-res.try; exit 0; }
    [ "$(cat /var/lib/np-res.try 2>/dev/null)" = "$2" ] && exit 0
    echo "$2" > /var/lib/np-res.try
    if [ -n "$cur" ]; then new=$(printf '%s' "$line" | sed -E "s#video=HDMI-A-1:[0-9]+x[0-9]+#video=HDMI-A-1:$2#")
    else new="$line video=HDMI-A-1:$2@60D"; fi
    printf '%s' "$new" | grep -q "video=HDMI-A-1:$2" || { echo "could not edit cmdline.txt" >&2; exit 1; }
    cp -f "$f" "$f.bak" && printf '%s\n' "$new" > "$f.tmp" && mv -f "$f.tmp" "$f" && sync
    logger -t np-ctl "resolution $cur -> $2, rebooting"; systemctl reboot
    ;;
  scan-cache)
    # The Pi 3's Wi-Fi chip can't scan while it is the NowPlaying-Setup hotspot, so Comitup's list came up empty.
    # Scan while we still can (before the hotspot starts, and every few minutes while connected) and keep the result.
    out=$(timeout 20 iw dev wlan0 scan 2>/dev/null)
    if printf '%s' "$out" | grep -q '^BSS '; then printf '%s\n' "$out" > /var/lib/np-scan.tmp && mv -f /var/lib/np-scan.tmp /var/lib/np-scan.txt; fi
    ;;
  fixups)
    # Idempotent tweaks the helper applies on start (so they reach Pis that are already out there).
    command -v iw >/dev/null || DEBIAN_FRONTEND=noninteractive apt-get install -y iw >/dev/null 2>&1
    # 1. Comitup: scan before the hotspot comes up, and fall back to the saved scan when a live one fails.
    if [ -d /usr/lib/python3/dist-packages/comitup ]; then
      mkdir -p /etc/systemd/system/comitup.service.d
      want='[Service]
ExecStartPre=-/usr/local/sbin/np-ctl.sh scan-cache'
      if [ "$(cat /etc/systemd/system/comitup.service.d/np-scan.conf 2>/dev/null)" != "$want" ]; then
        printf '%s\n' "$want" > /etc/systemd/system/comitup.service.d/np-scan.conf; systemctl daemon-reload
      fi
      python3 - <<'PY'
import re, pathlib
p = pathlib.Path('/usr/lib/python3/dist-packages/comitup/iwscan.py')
s = p.read_text()
if 'np-scan.txt' not in s:
    s2 = re.sub(r'^(\s*)dump = docmd\("iw dev %s scan" % dev\)\s*$',
                lambda m: m.group(0) + '\n' + m.group(1) + 'if "BSS " not in dump and __import__("os").path.exists("/var/lib/np-scan.txt"):\n'
                + m.group(1) + '    dump = open("/var/lib/np-scan.txt", encoding="utf-8", errors="replace").read()  # Now Playing: saved scan',
                s, count=1, flags=re.M)
    if s2 != s: p.write_text(s2); print('patched')
PY
      # 2. Friendlier setup page.
      t=/usr/share/comitup/templates/index.html
      if [ -f $t ] && grep -q 'Choose WiFi Connection' $t; then
        sed -i 's#<title>Comitup</title>#<title>Now Playing Wi-Fi setup</title>#; s#Choose WiFi Connection#Connect Now Playing to your Wi-Fi#; s#placeholder="Hidden or missing SSID"#placeholder="Not listed? Type the network name"#' $t
      fi
    fi
    ;;
  log) tail -n 40 $B/np-setup.log 2>/dev/null; echo; echo "saved Wi-Fi scan: $(grep -c '^BSS ' /var/lib/np-scan.txt 2>/dev/null || echo 0) networks"; journalctl -t np-agent -t np-ctl -n 20 --no-pager 2>/dev/null ;;
  *) echo "usage: $0 status|reboot|shutdown|reload|wifi-setup|tz <zone>|res <WxH>|scan-cache|fixups|log" >&2; exit 2 ;;
esac
