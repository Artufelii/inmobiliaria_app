# MEMORY

## Estado actual
- App Laravel 12 + React 19/Vite 7 desplegada en Ubuntu 24.04 + Nginx + PHP 8.4-FPM + MySQL 8.
- Código en `/var/www/roots`; el document root apunta a `public/`.
- Frontend compilado en local y `public/build` versionado en git.
- Sección de testimonios con envío público y moderación en `/admin/testimonios`.

## Decisiones
- Sin Docker: Nginx y PHP-FPM del sistema.
- PHP 8.4 obligatorio porque `composer.lock` resuelve Symfony 8.1 (requiere ≥ 8.4.1).
- `MAIL_MAILER=log` y `QUEUE_CONNECTION=sync`: no hay correo ni workers.
- Seeders manuales la primera vez; `deploy.sh` solo ejecuta migraciones.
- `LOG_CHANNEL=daily` con 14 días de retención.
- Testimonios en `pendiente` hasta aprobación; correo y teléfono privados.
- Permisos `testimonials.view/update/delete`: agente modera, consulta solo lee.
- `GET /api/testimonials` devuelve solo aprobados (máximo 12).

## Comandos
- Actualizar: `git pull origin main && ./deploy/deploy.sh`
- Backup: `./deploy/backup.sh` (cron diario a las 3:00)
- Logs: `tail -f storage/logs/laravel.log`
- Migraciones: `php artisan migrate:status`
- Testimonios demo: `php artisan db:seed --class=TestimonialSeeder --force`

## Errores a evitar
- Subir `public/hot`: rompe los assets en producción.
- Ejecutar seeders con `config:cache` activo: `env()` devuelve null.
- Cambiar `APP_KEY` después de generar datos: invalida sesiones y datos cifrados.
- Usar PHP 8.3: `composer install` falla por el lock.
- Escribir en `storage/` o `bootstrap/cache` sin respetar `deploy:www-data` y permisos 775.
- Devolver `email` o `phone` en el endpoint público de testimonios.
- Publicar testimonios sin aprobación previa.
