#!/usr/bin/env bash
# Ubuntu VM on Oracle Cloud. Run from inside your site folder:
#   sudo bash setup-oracle.sh yourdomain.com
set -euo pipefail
DOMAIN="${1:?Usage: sudo bash setup-oracle.sh yourdomain.com}"
[ -f reading.html ] || { echo "Run this from your site folder (the one with reading.html)."; exit 1; }

apt-get update
apt-get install -y caddy nodejs npm rsync iptables-persistent

mkdir -p /var/www/geeked /opt/wisp
rsync -a --exclude .git --exclude '*.sh' ./ /var/www/geeked/
chmod -R a+rX /var/www/geeked

cd /opt/wisp
[ -f package.json ] || npm init -y >/dev/null
npm install @mercuryworkshop/wisp-js
# Scramjet v2 (pinned versions)
npm install --save-exact @mercuryworkshop/scramjet@2.0.67-alpha.2 @mercuryworkshop/scramjet-controller@0.0.14 @mercuryworkshop/libcurl-transport@2.0.5
mkdir -p /var/www/geeked/sj2/{scramjet,controller,libcurl}
for pair in scramjet:scramjet scramjet-controller:controller libcurl-transport:libcurl; do
  cp -r node_modules/@mercuryworkshop/${pair%:*}/dist/. /var/www/geeked/sj2/${pair#*:}/
done
chmod -R a+rX /var/www/geeked

cat > server.mjs <<JS
import http from "node:http";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";
wisp.options.port_whitelist = [80, 443];
const srv = http.createServer((req, res) => res.writeHead(404).end());
srv.on("upgrade", (req, socket, head) => {
  // only your own pages may use this server from a browser
  if (req.headers.origin !== "https://$DOMAIN") return socket.destroy();
  wisp.routeRequest(req, socket, head);
});
srv.listen(5001, "127.0.0.1");
JS

cat > /etc/systemd/system/wisp.service <<UNIT
[Unit]
After=network.target
[Service]
ExecStart=$(command -v node) /opt/wisp/server.mjs
Restart=always
DynamicUser=yes
[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/caddy/Caddyfile <<CADDY
$DOMAIN {
    encode zstd gzip
    handle /wisp/* {
        reverse_proxy 127.0.0.1:5001
    }
    handle {
        root * /var/www/geeked
        # keep big engine files in the browser for an hour
        @engine path /scramjet/engine/* /sj2/* /uv/*
        header @engine Cache-Control "public, max-age=3600"
        file_server
    }
}
CADDY

# Oracle's Ubuntu images block these ports in the VM firewall
for p in 80 443; do iptables -C INPUT -p tcp --dport $p -j ACCEPT 2>/dev/null || iptables -I INPUT 1 -p tcp --dport $p -j ACCEPT; done
netfilter-persistent save

systemctl daemon-reload
systemctl enable --now wisp caddy
systemctl restart wisp caddy
echo "Done: https://$DOMAIN/reading.html"
