#!/bin/bash
# Now Playing frame: one-time setup, run once by the Pi on first boot
# (cmdline.txt systemd.run=, the same hook Raspberry Pi Imager uses).
# - stops the screen blanking
# - shows Wi-Fi setup instructions on screen whenever the page can't load
# - installs a service that, once online, adds the Comitup Wi-Fi fallback hotspot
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

# 4. Done: take this hook back out of cmdline.txt and remove this script
sed -i 's| systemd.run.*||g' $B/cmdline.txt
rm -f $B/firstrun.sh
exit 0
