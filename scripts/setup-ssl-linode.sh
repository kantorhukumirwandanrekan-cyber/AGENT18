#!/usr/bin/env bash
# =============================================================================
#  SCRIPT SETUP SSL + NGINX — Portal eMuscab PERADI SAI Medan
#  Domain  : emuscab.entityhub.web.id
#  Server  : Linode VPS (104.64.219.186)
#  Dibuat  : 2026-07-04
#
#  CARA PAKAI:
#    1. Upload script ini ke VPS  :  scp setup-ssl-linode.sh root@104.64.219.186:/root/
#    2. Login SSH                 :  ssh root@104.64.219.186
#    3. Jalankan                  :  bash /root/setup-ssl-linode.sh
# =============================================================================

set -euo pipefail

DOMAIN="emuscab.entityhub.web.id"
EMAIL="irwan@example.com"          # <-- GANTI dengan email Anda untuk notif Let's Encrypt
APP_PORT=3000                      # <-- GANTI jika port Express/Node berbeda
NGINX_CONF="/etc/nginx/sites-available/$DOMAIN"

echo ""
echo "============================================================"
echo "  Setup SSL + Nginx untuk $DOMAIN"
echo "============================================================"
echo ""

# ── 1. Update sistem ─────────────────────────────────────────────────────────
echo "[1/7] Update package list..."
apt-get update -qq

# ── 2. Install nginx + certbot ───────────────────────────────────────────────
echo "[2/7] Install nginx, certbot, python3-certbot-nginx..."
apt-get install -y -qq nginx certbot python3-certbot-nginx

# ── 3. Buka port firewall ────────────────────────────────────────────────────
echo "[3/7] Konfigurasi UFW firewall..."
ufw --force enable
ufw allow 22/tcp    # SSH — jangan sampai terkunci
ufw allow 80/tcp    # HTTP (perlu untuk certbot challenge)
ufw allow 443/tcp   # HTTPS
ufw allow "$APP_PORT/tcp"  # Port app internal (opsional)
ufw reload

# ── 4. Tulis config nginx ────────────────────────────────────────────────────
echo "[4/7] Membuat konfigurasi nginx untuk $DOMAIN..."

cat > "$NGINX_CONF" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;

    # Certbot challenge (Let's Encrypt verification)
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
        try_files \$uri =404;
    }

    # Redirect semua HTTP → HTTPS
    location / {
        return 301 https://\$host\$request_uri;
    }
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name $DOMAIN;

    # SSL — akan diisi otomatis oleh certbot
    ssl_certificate     /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;
    include             /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam         /etc/letsencrypt/ssl-dhparams.pem;

    # Security headers
    add_header X-Frame-Options          "SAMEORIGIN"   always;
    add_header X-Content-Type-Options   "nosniff"      always;
    add_header X-XSS-Protection         "1; mode=block" always;
    add_header Referrer-Policy          "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # Upload size (sesuai limit file KTA/bukti bayar)
    client_max_body_size 10M;

    # Proxy ke aplikasi Node/Express
    location / {
        proxy_pass         http://127.0.0.1:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade         \$http_upgrade;
        proxy_set_header   Connection      "upgrade";
        proxy_set_header   Host            \$host;
        proxy_set_header   X-Real-IP       \$remote_addr;
        proxy_set_header   X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto https;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 120s;
    }
}
EOF

# ── 5. Aktifkan site ─────────────────────────────────────────────────────────
echo "[5/7] Mengaktifkan site nginx..."
ln -sf "$NGINX_CONF" "/etc/nginx/sites-enabled/$DOMAIN"

# Hapus default site jika masih ada
rm -f /etc/nginx/sites-enabled/default

# Buat folder certbot webroot
mkdir -p /var/www/certbot

# Test konfigurasi nginx (tanpa blok SSL dulu)
# Sementara pakai config HTTP-only untuk certbot challenge
cat > "/etc/nginx/sites-available/${DOMAIN}-http-only" <<'HTTPEOF'
server {
    listen 80;
    server_name _;
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
        try_files $uri =404;
    }
    location / { return 200 "OK"; }
}
HTTPEOF

nginx -t && systemctl reload nginx
echo "   Nginx berjalan OK (mode HTTP sementara)"

# ── 6. Minta sertifikat SSL ──────────────────────────────────────────────────
echo "[6/7] Meminta sertifikat SSL dari Let's Encrypt..."
echo "   Domain : $DOMAIN"
echo "   Email  : $EMAIL"
echo ""

certbot certonly \
    --webroot \
    --webroot-path /var/www/certbot \
    --email "$EMAIL" \
    --agree-tos \
    --no-eff-email \
    --non-interactive \
    -d "$DOMAIN"

# Sekarang aktifkan config lengkap dengan SSL
rm -f "/etc/nginx/sites-enabled/${DOMAIN}-http-only"
rm -f "/etc/nginx/sites-available/${DOMAIN}-http-only"

# Test dan reload dengan config HTTPS penuh
nginx -t && systemctl reload nginx
echo "   Sertifikat SSL berhasil dipasang!"

# ── 7. Verifikasi + auto-renewal ─────────────────────────────────────────────
echo "[7/7] Test auto-renewal certbot..."
certbot renew --dry-run

# Pastikan timer certbot aktif (Ubuntu 20+)
systemctl enable --now snap.certbot.renew.timer 2>/dev/null || \
systemctl enable --now certbot.timer 2>/dev/null || \
echo "   [INFO] Timer renewal dikelola oleh cron — sudah otomatis"

# ── Ringkasan ─────────────────────────────────────────────────────────────────
echo ""
echo "============================================================"
echo "  ✅ SELESAI!"
echo "============================================================"
echo ""
echo "  Portal bisa diakses di:"
echo "  👉 https://$DOMAIN"
echo ""
echo "  Sertifikat berlaku 90 hari, auto-renewal berjalan otomatis."
echo ""
echo "  Cek status nginx  : systemctl status nginx"
echo "  Cek log nginx     : tail -f /var/log/nginx/error.log"
echo "  Cek sertifikat    : certbot certificates"
echo ""
echo "  ⚠️  INGAT: Ganti EMAIL di baris 13 script ini sebelum dipakai!"
echo "  ⚠️  INGAT: Sesuaikan APP_PORT (baris 14) dengan port aplikasi Anda!"
echo "============================================================"
