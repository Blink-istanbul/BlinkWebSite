#!/usr/bin/env bash
# Puts an uploaded release into service: switch.sh <release>. If the new version doesn't answer, the one before comes back by itself.
set -euo pipefail
root=${BLINK_SERVER_ROOT:-}; id=$1; etc=$root/etc/blink
cd "$root/srv/blink"; new=releases/$id; old=$(readlink current || true); shots=.next/cache/images
[ -f "$new/server.js" ] || { echo "Sunucuda $id adında bir sürüm yok."; exit 1; }

# The package was made on a Mac, and the image library is the one part of it that differs between systems.
sharp=$(sed -n 's/.*"sharp": *"\([^"]*\)".*/\1/p' "$new/release.json")
if [ ! -d "sharp/$sharp" ]; then
  echo "Görsel kitaplığı (sharp $sharp) bu sunucu için alınıyor"
  tmp=$(mktemp -d); npm install --prefix "$tmp" --ignore-scripts --no-audit --no-fund --loglevel=error "sharp@$sharp" > /dev/null
  mkdir -p sharp; mv "$tmp/node_modules/@img" "sharp/$sharp"; rm -rf "$tmp"
fi
mkdir -p "$new/node_modules/@img" "$new/$shots"; cp -R "sharp/$sharp/." "$new/node_modules/@img/"
# A very old processor can't run it. The pictures of the release are ready made, so the site works all the same, only new uploads don't get smaller.
( cd "$new" && node -e 'require("sharp")({ create: { width: 4, height: 4, channels: 3, background: "#000" } }).webp().toBuffer().catch(() => process.exit(1))' ) > /dev/null 2>&1 ||
  echo "! Görsel kitaplığı bu sunucunun işlemcisinde çalışmıyor: site açılır, ama yeni yüklenen görseller ve müşteri logoları işlenemez."

# Pictures this server has made smaller itself, for example of uploads in the admin, come along. What the release brings has priority.
if [ -n "$old" ] && [ "$old" != "$new" ] && [ -d "$old/$shots" ]; then
  for d in "$old/$shots"/*; do [ ! -d "$d" ] || [ -e "$new/$shots/${d##*/}" ] || cp -R "$d" "$new/$shots/"; done
fi
chown -R blink:blink "$new/.next"

swapped=
if [ -f "$etc/site.env.new" ]; then
  swapped=1; rm -f "$etc/site.env.old"
  if [ -f "$etc/site.env" ]; then cp -p "$etc/site.env" "$etc/site.env.old"; fi
  chmod 600 "$etc/site.env.new"; mv "$etc/site.env.new" "$etc/site.env"
fi
start() {
  ln -sfn "$1" current; systemctl restart blink
  for _ in $(seq 40); do sleep 1; ! curl -fs -m 5 -o /dev/null http://127.0.0.1:${PORT:-3000}/api/health || return 0; done
  return 1
}
if start "$new"; then echo "Sürüm $id yayında."
else
  echo "Sürüm $id yanıt vermiyor. Son yazdıkları:"; journalctl -u blink -n 25 --no-pager -o cat || true
  if [ -n "$swapped" ] && [ -f "$etc/site.env.old" ]; then cp -p "$etc/site.env.old" "$etc/site.env"; fi
  if [ -n "$old" ]; then if start "$old"; then echo "GERI ALINDI: ${old##*/}, önceki ayarlarla."; [ "$old" = "$new" ] || rm -rf "${new:?}"; else echo "Önceki sürüm de yanıt vermiyor."; fi; fi
  exit 1
fi
# The three newest stay, for a quick way back.
ls -1 releases | sort -r | tail -n +4 | while read -r r; do [ "releases/$r" = "$(readlink current)" ] || rm -rf "releases/${r:?}"; done
