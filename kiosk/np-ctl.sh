#!/bin/bash
# Now Playing Pi control: run as root (np-agent, or the /np/ page through sudo).
#   np-ctl.sh status | reboot | shutdown | reload | wifi-setup | tz <Area/City> | log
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
    printf '{"ssid":"%s","signal":"%s","ip":"%s","mode":"%s","temp":"%s","throttled":"%s","uptime":"%s","model":"%s","os":"%s","tz":"%s","url":"%s"}\n' \
      "$(clean "$ssid")" "$(clean "$sig")" "$(clean "$ip")" "$mode" "$(clean "$temp")" "$(clean "$thr")" "$(clean "$up")" "$(clean "$model")" "$(clean "$os")" "$(clean "$tz")" "$(printf '%s' "$url" | tr -d '"\\\000-\037' | cut -c1-200)"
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
  log) tail -n 40 $B/np-setup.log 2>/dev/null; echo; journalctl -t np-agent -t np-ctl -n 20 --no-pager 2>/dev/null ;;
  *) echo "usage: $0 status|reboot|shutdown|reload|wifi-setup|tz <zone>|log" >&2; exit 2 ;;
esac
