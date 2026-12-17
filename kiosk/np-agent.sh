#!/bin/bash
# Now Playing Pi helper: checks in with the Now Playing server every 15 s so Settings > Displays can show this
# Pi's status and send it a command (reboot, shutdown, reload, wifi-setup). It also applies the time zone and screen
# resolution set in Settings, and keeps itself up to date: when the server hands out a different set of helper files
# (np-agent.sh, np-ctl.sh, np-local.php), it downloads them from <server>/kiosk/ and restarts.
# Installed by firstrun.sh as np-agent.service.
B=/boot/firmware
CTL=/usr/local/sbin/np-ctl.sh
SERIAL=$(awk '/^Serial/{print $3}' /proc/cpuinfo)
TOKEN=$(cat /etc/np-agent.token 2>/dev/null)
LOCAL=$(cat /etc/np-local.code 2>/dev/null | tr -cd 'A-Za-z0-9')
VER=$(cat /etc/np-agent.version 2>/dev/null | tr -cd 'a-f0-9')
LAST_UPDATE_TRY=0

base_url() { head -n1 $B/fullpageos.txt 2>/dev/null | sed -E 's#^(https?://[^/?#]+).*#\1#'; }
field() { printf '%s' "$1" | sed -n "s/.*\"$2\":\"\([^\"]*\)\".*/\1/p"; }

checkin() { # $1 = command just picked up (acknowledged), or empty
  local base st; base=$(base_url); [ -n "$base" ] || return 1
  st=$($CTL status); st="${st%\}},\"localCode\":\"$LOCAL\",\"agent\":\"$VER\"}"
  curl -fsS -m 10 -X POST "$base/api/agent" -H 'Content-Type: application/json' -H "X-Agent-Token: $TOKEN" \
    -d "{\"serial\":\"$SERIAL\",\"done\":\"$1\",\"status\":$st}" 2>/dev/null
}

self_update() { # $1 = version the server hands out
  local base d f; base=$(base_url); d=$(mktemp -d) || return
  for f in np-agent.sh np-ctl.sh np-local.php; do curl -fsS -m 30 -o "$d/$f" "$base/kiosk/$f" || { rm -rf "$d"; return; }; done
  bash -n "$d/np-agent.sh" && bash -n "$d/np-ctl.sh" && grep -q '^<?php' "$d/np-local.php" || { logger -t np-agent "update $1 rejected"; rm -rf "$d"; return; }
  install -m 755 "$d/np-ctl.sh" /usr/local/sbin/np-ctl.sh
  [ -d /var/www/html/np ] && install -m 644 "$d/np-local.php" /var/www/html/np/index.php
  install -m 755 "$d/np-agent.sh" /usr/local/sbin/np-agent.sh
  echo "$1" > /etc/np-agent.version; rm -rf "$d"
  logger -t np-agent "updated to $1, restarting"; exec /usr/local/sbin/np-agent.sh
}

$CTL fixups >/dev/null 2>&1   # idempotent system tweaks (e.g. the setup hotspot's network list)
LAST_SCAN=0

while true; do
  out=$(checkin "")
  cmd=$(field "$out" cmd); tz=$(field "$out" tz); res=$(field "$out" res | tr -cd '0-9x'); want=$(field "$out" agent | tr -cd 'a-f0-9')
  if [ -n "$cmd" ]; then
    checkin "$cmd" >/dev/null   # acknowledge before acting (a reboot would cut it off)
    logger -t np-agent "running $cmd"
    case "$cmd" in reboot|shutdown|reload|wifi-setup) $CTL "$cmd" ;; esac
  fi
  [ -n "$tz" ] && $CTL tz "$tz" >/dev/null 2>&1
  [ -n "$res" ] && $CTL res "$res" >/dev/null 2>&1   # reboots when it changes the resolution
  if [ -n "$want" ] && [ "$want" != "$VER" ] && [ $(( $(date +%s) - LAST_UPDATE_TRY )) -gt 3600 ]; then
    LAST_UPDATE_TRY=$(date +%s); self_update "$want"
  fi
  # Keep a fresh list of nearby networks for the setup hotspot (it can't scan once it's up).
  if [ $(( $(date +%s) - LAST_SCAN )) -gt 300 ] && $CTL status | grep -q '"mode":"wifi\|"mode":"ethernet'; then LAST_SCAN=$(date +%s); $CTL scan-cache; fi
  sleep 15
done
