#!/usr/bin/env bash
# Prepares an Ubuntu server for the BLINK site. `npm run live -- server` sends this folder over and starts it as root.
# It may run as often as you like: it adds what is missing and never touches the data of the site.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
cd "$(dirname "$0")"
step() { printf '\n== %s\n' "$*"; }
apt() { apt-get -y -q -o DPkg::Lock::Timeout=300 -o Dpkg::Options::=--force-confold "$@"; }

[ "$(id -u)" = 0 ] || { echo "Bu kurulum root yetkisi ister."; exit 1; }
. /etc/os-release
[ "$ID" = ubuntu ] || { echo "Bu kurulum Ubuntu için yazıldı, sunucuda $PRETTY_NAME var."; exit 1; }
command -v cloud-init > /dev/null && cloud-init status --wait > /dev/null 2>&1 || true
ram=$(awk '/^MemTotal/ { print int($2 / 1024) }' /proc/meminfo)

step "Bellek: $ram MB, ender yoğun anlar için diskte 2 GB daha"
if [ -z "$(swapon --noheadings --show=NAME)" ]; then
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none
  chmod 600 /swapfile; mkswap /swapfile > /dev/null; swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
echo 'vm.swappiness = 10' > /etc/sysctl.d/60-blink.conf; sysctl -q -p /etc/sysctl.d/60-blink.conf
timedatectl set-timezone Europe/Istanbul

step "Güncellemeler ve programlar"
apt update; apt upgrade; apt install ca-certificates curl gpg rsync ufw unattended-upgrades
install -d -m 755 /etc/apt/keyrings
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_26.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/caddy.gpg
echo "deb [signed-by=/etc/apt/keyrings/caddy.gpg] https://dl.cloudsmith.io/public/caddy/stable/deb/debian any-version main" > /etc/apt/sources.list.d/caddy.list
chmod 644 /etc/apt/keyrings/nodesource.gpg /etc/apt/keyrings/caddy.gpg
# Caddy updates itself at night. A new main version could read its settings differently, so that step stays a decision.
printf 'Package: caddy\nPin: version 2.*\nPin-Priority: 1001\n' > /etc/apt/preferences.d/blink
apt update; apt install nodejs caddy
echo "Node $(node -v), Caddy $(caddy version | cut -d' ' -f1)"

step "Güvenlik güncellemeleri her gece, gerekirse 04:30’da yeniden başlatma"
cat > /etc/apt/apt.conf.d/52blink <<'END'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
Unattended-Upgrade::Origins-Pattern:: "origin=. nodistro";
Unattended-Upgrade::Origins-Pattern:: "origin=cloudsmith/caddy/stable";
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "04:30";
END

step "Sunucuya yalnızca anahtarla giriş"
if [ -s /root/.ssh/authorized_keys ]; then
  printf '%s\n' 'PasswordAuthentication no' 'KbdInteractiveAuthentication no' 'PermitRootLogin prohibit-password' > /etc/ssh/sshd_config.d/01-blink.conf
  if sshd -t; then systemctl reload-or-restart ssh; else rm /etc/ssh/sshd_config.d/01-blink.conf; echo "! Giriş ayarları kabul edilmedi, eskisi gibi kaldı"; fi
else echo "! root için henüz anahtar yok, şifreyle giriş şimdilik açık kalıyor"; fi

step "Güvenlik duvarı: yalnızca site ve giriş"
for p in 22/tcp 80/tcp 443; do ufw allow "$p" > /dev/null; done
ufw --force enable

step "Klasörler ve hizmetler"
id blink > /dev/null 2>&1 || useradd --system --user-group --home-dir /var/lib/blink --shell /usr/sbin/nologin blink
install -d -m 755 /srv/blink /srv/blink/releases
install -d -m 700 /etc/blink
install -d -m 750 -o blink -g blink /var/lib/blink /var/lib/blink/uploads /var/lib/blink/media /var/lib/blink/backups
# How much of the memory JavaScript may use. Measured: with 256 MB the site stays below 400 MB in all, even with many visitors.
heap=256; [ "$ram" -lt 1700 ] || heap=512; [ "$ram" -lt 3500 ] || heap=1024
printf 'NODE_OPTIONS=--max-old-space-size=%s\nMALLOC_ARENA_MAX=2\n' "$heap" > /etc/blink/server.env
install -d /etc/systemd/journald.conf.d; printf '[Journal]\nSystemMaxUse=300M\n' > /etc/systemd/journald.conf.d/blink.conf; systemctl restart systemd-journald
install -m 644 blink.service blink-backup.service blink-backup.timer /etc/systemd/system/
systemctl daemon-reload; systemctl enable -q blink blink-backup.timer; systemctl start blink-backup.timer

step "Hazır"
df -h / | awk 'NR == 2 { print "Boş disk alanı: " $4 " / " $2 }'
[ ! -f /var/run/reboot-required ] || echo "Bir güncelleme yeniden başlatma bekliyor. Sunucu bunu 04:30’da kendisi yapar."
