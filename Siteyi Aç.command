#!/bin/zsh
# Çift tıklayınca BLINK sitesini bu bilgisayarda açar. Site, açılan pencere kapanana kadar çalışır.
cd "${0:A:h}" || exit 1
export PORT=4301
site="http://localhost:$PORT/tr"
up() { curl -fs -o /dev/null -m 10 "$site" }

if up; then
  echo "Site zaten çalışıyor, tarayıcıda açılıyor: $site"
  open "$site"; exit 0
fi
command -v npm > /dev/null || { echo "Node.js bulunamadı. Önce https://nodejs.org adresinden kurun."; exit 1 }

echo "Site başlatılıyor, birazdan tarayıcıda açılacak: $site"
echo "Bu pencere açık kaldığı sürece site çalışır. Kapatmak için pencereyi kapatın."
( for i in {1..180}; do up && { open "$site"; exit }; sleep 1; done ) &
[[ -f .next/BUILD_ID ]] || npm run build || exit 1
exec npm run start:local
