#!/usr/bin/env bash
#
# Respaldo de la base de datos y de las imágenes subidas.
#
# Uso:
#   ./deploy/backup.sh
#
# Cron sugerido (diario a las 3:00):
#   0 3 * * * /var/www/roots/deploy/backup.sh >> /var/www/roots/storage/logs/backup.log 2>&1

set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$HOME/backups}"
KEEP_DAYS="${KEEP_DAYS:-7}"
STAMP="$(date +%Y%m%d-%H%M%S)"

cd "$APP_DIR"

[[ -f .env ]] || {
    echo "No existe .env" >&2
    exit 1
}

env_value() {
    sed -n "s/^${1}=//p" .env | tail -n 1 | sed -e 's/^"//' -e 's/"$//'
}

DB_HOST="$(env_value DB_HOST)"
DB_PORT="$(env_value DB_PORT)"
DB_DATABASE="$(env_value DB_DATABASE)"
DB_USERNAME="$(env_value DB_USERNAME)"
DB_PASSWORD="$(env_value DB_PASSWORD)"

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

# La contraseña se pasa por archivo temporal para que no aparezca en la lista de procesos.
DEFAULTS_FILE="$(mktemp)"
chmod 600 "$DEFAULTS_FILE"
trap 'rm -f "$DEFAULTS_FILE"' EXIT

cat > "$DEFAULTS_FILE" <<EOF
[client]
host=${DB_HOST:-127.0.0.1}
port=${DB_PORT:-3306}
user=${DB_USERNAME}
password=${DB_PASSWORD}
EOF

echo "[backup] Base de datos"
mysqldump --defaults-extra-file="$DEFAULTS_FILE" --single-transaction --quick \
    "$DB_DATABASE" | gzip > "$BACKUP_DIR/db-$STAMP.sql.gz"

echo "[backup] Imágenes subidas"
tar czf "$BACKUP_DIR/storage-$STAMP.tar.gz" -C storage/app public

echo "[backup] Eliminando respaldos con más de $KEEP_DAYS días"
find "$BACKUP_DIR" -maxdepth 1 -type f \
    \( -name 'db-*.sql.gz' -o -name 'storage-*.tar.gz' \) \
    -mtime "+$KEEP_DAYS" -delete

echo "[backup] Listo: $BACKUP_DIR"
