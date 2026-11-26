#!/usr/bin/env bash
#
# Despliegue de Roots Inmobiliaria en Ubuntu + Nginx + PHP-FPM.
#
# Se ejecuta después de actualizar el código con git pull:
#   ./deploy/deploy.sh
#
# Requiere que el usuario de despliegue pueda recargar PHP-FPM con sudo.
# No ejecuta seeders: el administrador se crea una sola vez, de forma manual.

set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PHP_BIN="${PHP_BIN:-php}"
PHP_FPM_SERVICE="${PHP_FPM_SERVICE:-php8.5-fpm}"

log() {
    printf '\n[deploy] %s\n' "$*"
}

fail() {
    printf '\n[deploy] ERROR: %s\n' "$*" >&2
    exit 1
}

cd "$APP_DIR"

[[ -f .env ]] || fail "No existe .env. Copia .env.production y ajusta los valores."
grep -q '^APP_KEY=base64:' .env || fail "APP_KEY no está definida. Ejecuta: php artisan key:generate"

command -v "$PHP_BIN" >/dev/null 2>&1 || fail "No se encontró PHP ($PHP_BIN)."
command -v composer >/dev/null 2>&1 || fail "No se encontró Composer."

# Si algo falla a mitad del despliegue, la aplicación vuelve a estar disponible.
maintenance_off() {
    "$PHP_BIN" artisan up >/dev/null 2>&1 || true
}
trap maintenance_off EXIT

log "Activando modo mantenimiento"
"$PHP_BIN" artisan down --retry=15 >/dev/null

log "Instalando dependencias de PHP"
composer install --no-dev --optimize-autoloader --no-interaction

log "Limpiando configuración anterior"
"$PHP_BIN" artisan config:clear >/dev/null

log "Ejecutando migraciones"
"$PHP_BIN" artisan migrate --force

log "Creando enlace de storage"
"$PHP_BIN" artisan storage:link --force >/dev/null

log "Regenerando cachés de configuración, rutas y vistas"
"$PHP_BIN" artisan optimize

log "Ajustando permisos"
chmod -R 775 storage bootstrap/cache
chgrp -R www-data storage bootstrap/cache 2>/dev/null || true
chmod 640 .env

log "Recargando PHP-FPM"
sudo systemctl reload "$PHP_FPM_SERVICE"

log "Despliegue completado"
