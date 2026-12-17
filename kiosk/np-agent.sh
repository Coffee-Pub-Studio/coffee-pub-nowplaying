#!/bin/bash
# Now Playing Pi helper: checks in with the Now Playing server every 15 s so Settings > Displays can show this
# Pi's status and send it a command (reboot, shutdown, reload, wifi-setup). Installed by firstrun.sh as np-agent.service.
B=/boot/firmware
CTL=/usr/local/sbin/np-ctl.sh
SERIAL=$(awk '/^Serial/{print $3}' /proc/cpuinfo)
TOKEN=$(cat /etc/np-agent.token 2>/dev/null)
LOCAL=$(cat /etc/np-local.code 2>/dev/null | tr -cd 'A-Za-z0-9')

checkin() { # $1 = command just picked up (acknowledged), or empty
  local base st; base=$(head -n1 $B/fullpageos.txt 2>/dev/null | sed -E 's#^(https?://[^/?#]+).*#\1#')
  [ -n "$base" ] || return 1
  st=$($CTL status); st="${st%\}},\"localCode\":\"$LOCAL\"}"
  curl -fsS -m 10 -X POST "$base/api/agent" -H 'Content-Type: application/json' -H "X-Agent-Token: $TOKEN" \
    -d "{\"serial\":\"$SERIAL\",\"done\":\"$1\",\"status\":$st}" 2>/dev/null
}

while true; do
  cmd=$(checkin "" | sed -n 's/.*"cmd":"\([a-z-]*\)".*/\1/p')
  if [ -n "$cmd" ]; then
    checkin "$cmd" >/dev/null   # acknowledge before acting (a reboot would cut it off)
    logger -t np-agent "running $cmd"
    case "$cmd" in reboot|shutdown|reload|wifi-setup) $CTL "$cmd" ;; esac
  fi
  sleep 15
done
