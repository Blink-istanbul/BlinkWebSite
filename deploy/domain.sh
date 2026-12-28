#!/usr/bin/env bash
# The web server in front of the site.
#   domain.sh connect <domain>          certificates and addresses. The public pages ask for a password until they are opened.
#   domain.sh connect <domain> panels   only client. and admin., while another site still lives at the main address
#   domain.sh close                     asks for the password again
#   domain.sh open                      everybody can see the site
# "connect" and "close" read the password from the standard input.
set -euo pipefail
dir=${BLINK_SERVER_ROOT:-}/etc/caddy; gate=$dir/gate.caddy; main=$dir/Caddyfile

lock() {
  local hash; hash=$(caddy hash-password)
  # The panels have a sign-in of their own, and links in emails lead through /api. Everything else waits behind the password.
  printf '@public not path /api/* /_next/* /brand/* /client /client/* /admin /admin/*\nbasic_auth @public {\n\tblink %s\n}\n' "$hash" > "$gate.new"
}
case ${1:-} in
  connect)
    domain=$2; lock
    public="$domain {
	redir https://www.$domain{uri} permanent
}

www.$domain {
	import $gate
	import site
}
"
    [ "${3:-}" != panels ] || public=
    cat > "$main.new" <<END
(site) {
	request_body {
		max_size 125MB
	}
	reverse_proxy 127.0.0.1:3000 {
		header_up X-Real-IP {remote_host}
		# While a new version starts, visitors wait a moment instead of seeing an error.
		lb_try_duration 20s
	}
}

$public
client.$domain, admin.$domain {
	header X-Robots-Tag "noindex, nofollow"
	import site
}
END
    ;;
  close) lock ;;
  open) echo '# open to everybody' > "$gate.new" ;;
  *) echo "domain.sh connect <domain> [panels] | close | open"; exit 1 ;;
esac
# A mistake in the new settings must never take the site down: check first, and go back if Caddy refuses.
for f in "$main" "$gate"; do rm -f "$f.old"; if [ -f "$f.new" ]; then if [ -f "$f" ]; then cp -p "$f" "$f.old"; fi; mv "$f.new" "$f"; chmod 644 "$f"; fi; done
if caddy validate --config "$main" --adapter caddyfile > /tmp/blink-caddy.log 2>&1 && systemctl reload-or-restart caddy; then echo "Yeni ayarlar etkin."
else tail -5 /tmp/blink-caddy.log; for f in "$main" "$gate"; do if [ -f "$f.old" ]; then mv "$f.old" "$f"; fi; done; echo "Hiçbir şey değişmedi."; exit 1; fi
