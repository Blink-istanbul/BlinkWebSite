#!/bin/zsh
# Çift tıklayınca müşteri panelini Google Drive’a bağlar. Google Cloud’dan indirilen .json anahtar dosyasını ister.
cd "${0:A:h}" || exit 1
command -v node > /dev/null || { echo "Node.js bulunamadı. Önce https://nodejs.org adresinden kurun."; exit 1 }
[[ -d node_modules ]] || { echo "Önce “Siteyi Aç.command” dosyasını bir kez çalıştırın."; exit 1 }
node scripts/connect-drive.mjs
echo "Bu pencereyi kapatabilirsiniz."
