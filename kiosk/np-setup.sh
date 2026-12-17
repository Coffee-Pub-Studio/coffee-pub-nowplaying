#!/bin/bash
# Now Playing frame: runs once the Pi is online (first boot at home), then never again.
# Installs Comitup: if the Pi can't find a Wi-Fi it knows, it broadcasts
# "NowPlaying-Setup"; join it from a phone and pick the house Wi-Fi.
LOG=/boot/firmware/np-setup.log
exec >>"$LOG" 2>&1
echo "== $(date) np-setup start"

for i in $(seq 1 180); do
  curl -fsS -o /dev/null https://davesteele.github.io/comitup/ && break
  sleep 10
done

cd /tmp || exit 1
curl -fsSLo comitup-src.deb https://davesteele.github.io/comitup/deb/davesteele-comitup-apt-source_1.3_all.deb || { echo "download failed, will retry next boot"; exit 1; }
dpkg -i --force-all comitup-src.deb
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y comitup || { echo "comitup install failed, will retry next boot"; exit 1; }

cat > /etc/comitup.conf <<CONF
ap_name: NowPlaying-Setup
web_service: lighttpd.service
CONF
# comitup-web needs port 80 while the hotspot is up; Comitup starts lighttpd again once connected
systemctl disable lighttpd.service
systemctl mask dnsmasq.service
systemctl enable comitup.service

touch /var/lib/np-setup.done
systemctl disable np-setup.service
echo "== $(date) np-setup done, rebooting"
sync
reboot
