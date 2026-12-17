#!/bin/bash
# Now Playing frame: one-time setup, run once by the Pi on first boot
# (cmdline.txt systemd.run=, the same hook Raspberry Pi Imager uses).
# - stops the screen blanking
# - shows Wi-Fi setup instructions on screen whenever the page can't load
# - installs a service that, once online, adds the Comitup Wi-Fi fallback hotspot
# - installs the Pi helper (np-agent) for Settings > Displays
# Safe to run again: put it back on bootfs with the systemd.run= entry in cmdline.txt.
set +e
B=/boot/firmware
LOG=$B/np-setup.log
echo "== $(date) firstrun" >> $LOG

# 1. No screen blanking (X screensaver / DPMS)
F=/opt/custompios/scripts/run_onepageos
if [ -f "$F" ] && ! grep -q "xset s off" "$F"; then
  if grep -q '^feh ' "$F"; then
    sed -i '/^feh /a xset s off\nxset -dpms\nxset s noblank' "$F"
  else
    sed -i '1a export DISPLAY=${DISPLAY:-:0}\nxset s off\nxset -dpms\nxset s noblank' "$F"
  fi
  echo "blanking off: patched $F" >> $LOG
fi

# 2. Wi-Fi help screen (shown behind Chromium, i.e. whenever the page can't load)
if [ -f $B/np-wifi-help.png ]; then
  [ -f /opt/custompios/background.png ] && [ ! -f /opt/custompios/background.orig.png ] && \
    cp /opt/custompios/background.png /opt/custompios/background.orig.png
  cp $B/np-wifi-help.png /opt/custompios/background.png
  echo "help screen installed" >> $LOG
fi

# 3. Install the online setup step (runs after the network is up)
install -m 755 $B/np-setup.sh /usr/local/sbin/np-setup.sh
cat > /etc/systemd/system/np-setup.service <<'UNIT'
[Unit]
Description=Now Playing one-time setup (Wi-Fi fallback hotspot)
Wants=network-online.target
After=network-online.target
ConditionPathExists=!/var/lib/np-setup.done

[Service]
Type=simple
ExecStart=/usr/local/sbin/np-setup.sh

[Install]
WantedBy=multi-user.target
UNIT
mkdir -p /etc/systemd/system/multi-user.target.wants
ln -sf /etc/systemd/system/np-setup.service /etc/systemd/system/multi-user.target.wants/np-setup.service
echo "np-setup.service enabled" >> $LOG

# 4. Pi helper: lets Settings > Displays show this Pi's status and reboot / reload / reset its Wi-Fi
# and the local control page at http://<pi>/np/ (locked with a code shown in Settings > Displays)
if [ -f $B/np-ctl.sh ]; then
  install -m 755 $B/np-ctl.sh /usr/local/sbin/np-ctl.sh
  echo 'www-data ALL=(root) NOPASSWD: /usr/local/sbin/np-ctl.sh' > /etc/sudoers.d/np-local && chmod 440 /etc/sudoers.d/np-local
  [ -s /etc/np-local.code ] || { tr -dc 'A-HJ-NP-Z2-9' < /dev/urandom | head -c 8 > /etc/np-local.code; }
  chown root:www-data /etc/np-local.code 2>/dev/null; chmod 640 /etc/np-local.code
  rm -f $B/np-ctl.sh
  echo "np-ctl installed" >> $LOG
fi
if [ -f $B/np-local.php ]; then
  mkdir -p /var/www/html/np && install -m 644 $B/np-local.php /var/www/html/np/index.php
  rm -f $B/np-local.php
  echo "local page installed at /np/" >> $LOG
fi
if [ -f $B/np-agent.sh ]; then
  install -m 755 $B/np-agent.sh /usr/local/sbin/np-agent.sh
  [ -s /etc/np-agent.token ] || { head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n' > /etc/np-agent.token; chmod 600 /etc/np-agent.token; }
  cat > /etc/systemd/system/np-agent.service <<'UNIT'
[Unit]
Description=Now Playing Pi helper (status + remote commands from Settings)
Wants=network-online.target
After=network-online.target

[Service]
ExecStart=/usr/local/sbin/np-agent.sh
Restart=always
RestartSec=15

[Install]
WantedBy=multi-user.target
UNIT
  ln -sf /etc/systemd/system/np-agent.service /etc/systemd/system/multi-user.target.wants/np-agent.service
  rm -f $B/np-agent.sh
  echo "np-agent installed" >> $LOG
fi
# The page tells the server which Pi it runs on ({serial} is filled in by FullPageOS), to match it to its helper.
if [ -f $B/fullpageos.txt ] && ! grep -q 'pi={serial}' $B/fullpageos.txt; then
  sed -i '1{/?/!s/$/?pi={serial}/;/?/{/pi={serial}/!s/$/\&pi={serial}/}}' $B/fullpageos.txt
  echo "fullpageos.txt: added pi={serial}" >> $LOG
fi

# 5. Done: take this hook back out of cmdline.txt and remove this script
sed -i 's| systemd.run.*||g' $B/cmdline.txt
rm -f $B/firstrun.sh
exit 0
