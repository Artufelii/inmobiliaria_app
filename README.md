# Inmobiliaria App

Aplicación web para una inmobiliaria: sitio público para mostrar propiedades y captar contactos, más un dashboard privado para administrar inmuebles, dar seguimiento al embudo de ventas y consultar estadísticas de visitas.

![CI](https://github.com/Artufelii/inmobiliaria_app/actions/workflows/ci.yml/badge.svg)

## Capturas

![Página de inicio en escritorio](docs/screenshots/home.webp)

![Sección de servicios](docs/screenshots/services.webp)

<img src="docs/screenshots/mobile.webp" alt="Vista móvil" width="320">

## Tecnologías

- **Backend:** Laravel 12, Laravel Sanctum (tokens), MariaDB.
- **Frontend:** React 19, TypeScript, React Router 7, Axios y Vite 7.
- **Estilos:** CSS propio, diseño responsivo.
- **Base de datos:** MariaDB 11.8 (o MySQL 8+).

## Funcionalidades

### Sitio público

- Página de inicio con secciones de "Quiénes somos", servicios, propiedades y contacto.
- Servicios: venta de inmuebles, administración de inmuebles y asesoría para la compra.
- Filtro de propiedades por venta o renta.
- Página de detalle de cada propiedad.
- Formulario de contacto con nombre completo, correo, número de contacto y asunto.
- Los contactos se guardan automáticamente en el embudo de ventas.
- Sección de testimonios con experiencias de clientes y formulario público para compartirlas.

### Dashboard privado

- Acceso exclusivo para trabajadores mediante correo y contraseña.
- Alta, edición y eliminación de propiedades (con imagen opcional, reemplazo o retiro de la imagen actual).
- Embudo de ventas con etapas: nuevo, contactado, en negociación y cerrado.
- Estadísticas de visitas totales, últimos 7 días y propiedades más visitadas.
- Moderación de testimonios: aprobar, rechazar, editar y eliminar antes de publicarlos.
- Administración de usuarios del equipo y asignación de uno o varios roles.
- Administración de roles y permisos granulares por módulo.

### Roles y permisos

El control de acceso se implementa con tablas propias (`roles`, `permissions`, `role_user` y `permission_role`). Un usuario puede tener varios roles y hereda la unión de sus permisos.

Roles creados por el seeder:

| Rol | Acceso principal |
| --- | --- |
| `admin` | Acceso total. Omite la verificación de permisos. |
| `agente` | Ver y editar propiedades, gestionar contactos, ver estadísticas y moderar testimonios. |
| `editor` | Crear, editar y eliminar propiedades. |
| `consulta` | Solo lectura de propiedades, contactos, estadísticas y testimonios. |

Permisos disponibles: `properties.view`, `properties.create`, `properties.update`, `properties.delete`, `leads.view`, `leads.update`, `stats.view`, `testimonials.view`, `testimonials.update`, `testimonials.delete`, `users.view`, `users.create`, `users.update`, `users.delete`, `roles.view` y `roles.manage`.

El dashboard oculta las secciones y acciones que el usuario no puede usar, y la API valida cada permiso con el middleware `permission`.

### Testimonios

Los clientes envían su experiencia desde la sección "Testimonios" de la página principal. El testimonio queda en estado `pendiente` y solo se publica cuando un usuario con permiso `testimonials.update` lo aprueba. El correo y el teléfono se guardan para contacto y nunca se muestran en el sitio.

> El rol `admin` no se puede eliminar ni cambiar de identificador. Tampoco se puede eliminar la propia cuenta ni dejar la aplicación sin al menos un administrador.

## Requisitos

- PHP 8.5 con las extensiones `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `json`, `fileinfo`, `gd`, `bcmath`, `intl` y `zip`. El `composer.lock` actual exige como mínimo PHP 8.4.1.
- Composer.
- Node.js 20 o superior y npm.
- MariaDB 11.8 (o MySQL 8+) en ejecución.
- Para ejecutar las pruebas: extensión `pdo_sqlite` (PHP usa SQLite en memoria). En Arch Linux: `sudo pacman -S php-sqlite`.

## Instalación local

1. Instala las dependencias de PHP y Node:

   ```bash
   composer install
   npm install
   ```

2. Crea la base de datos y un usuario para la aplicación:

   ```sql
   CREATE DATABASE inmobiliaria CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'inmobiliaria'@'localhost' IDENTIFIED BY 'inmobiliaria_dev';
   GRANT ALL PRIVILEGES ON inmobiliaria.* TO 'inmobiliaria'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. Crea el archivo `.env` a partir de la plantilla:

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   Ajusta `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` y `DB_PASSWORD` si tu configuración es distinta.

4. Ejecuta las migraciones y los datos de ejemplo:

   ```bash
   php artisan migrate --seed
   php artisan storage:link
   ```

5. Levanta el backend y el frontend en dos terminales:

   ```bash
   php artisan serve
   ```

   ```bash
   npm run dev
   ```

6. Abre `http://127.0.0.1:8000`.

### Acceso al dashboard

Las credenciales se crean a partir de las variables `ADMIN_*` del archivo `.env` al ejecutar los seeders. Define tu correo y contraseña antes de ejecutar `php artisan migrate --seed`:

```dotenv
ADMIN_NAME="Administrador"
ADMIN_EMAIL="admin@inmobiliaria.test"
ADMIN_PASSWORD="una-contrasena-larga"
```

Después inicia sesión en `/admin` con ese correo y esa contraseña. Cambia estos valores antes de publicar el sitio.

## Variables de entorno

El proyecto incluye dos plantillas versionadas:

| Archivo | Uso |
| --- | --- |
| `.env.example` | Plantilla base para desarrollo local. |
| `.env.production` | Plantilla para el servidor de producción. |

Tu archivo `.env` es local y no se versiona: se crea copiando una de las plantillas y ajustando los valores.

Laravel siempre lee el archivo `.env`. En producción copia la plantilla y ajusta los valores:

```bash
cp .env.production .env
php artisan key:generate
```

Las variables `VITE_CONTACT_EMAIL` y `VITE_CONTACT_PHONE` se usan en el frontend y se insertan en el momento de compilar. Si las cambias, vuelve a ejecutar `npm run build` (o reinicia `npm run dev`).

Nunca publiques el archivo `.env` ni las credenciales reales en el repositorio.

## Compilación del frontend

El frontend se compila en local; el servidor de producción no necesita Node.js:

```bash
npm ci
npm run build
```

El resultado queda en `public/build`, que se versiona en git. Las variables `VITE_*` se incrustan en el bundle, así que vuelve a compilar y desplegar si cambias `VITE_APP_NAME`, `VITE_CONTACT_EMAIL` o `VITE_CONTACT_PHONE`.

## Pruebas

```bash
composer test
```

Las pruebas usan SQLite en memoria, así que no necesitan MySQL. Cubren la moderación de testimonios y la validación de permisos.

## Despliegue en producción (Ubuntu + Nginx)

Guía para un VPS con **Ubuntu 26.04 LTS**, **Nginx**, **PHP 8.5-FPM** y **MariaDB 11.8**. La aplicación vive en `/var/www/roots` y el único directorio expuesto es `public/`.

> El `composer.lock` exige como mínimo **PHP 8.4.1**; producción usa **PHP 8.5**, incluido en los repositorios oficiales de Ubuntu 26.04 (no hace falta PPA).

### 1. Preparar el servidor

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx mariadb-server ufw certbot python3-certbot-nginx unzip git

sudo apt install -y php8.5-fpm php8.5-cli php8.5-mysql php8.5-mbstring \
  php8.5-xml php8.5-curl php8.5-zip php8.5-gd php8.5-bcmath php8.5-intl php8.5-opcache

sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Verifica que PHP 8.5 quedó activo. Si el servidor tiene varias versiones instaladas, fija 8.5 como predeterminada:

```bash
php -v
sudo update-alternatives --set php /usr/bin/php8.5
```

Instala Composer:

```bash
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer
composer --version
```

Crea un usuario de despliegue con acceso por llave SSH y añádelo al grupo de Nginx:

```bash
sudo adduser deploy
sudo usermod -aG sudo,www-data deploy
```

### 2. Crear la base de datos

Entra al cliente de MariaDB:

```bash
sudo mariadb
```

Y ejecuta:

```sql
CREATE DATABASE inmobiliaria CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'inmobiliaria'@'localhost' IDENTIFIED BY 'UNA_CONTRASENA_SEGURA';
GRANT ALL PRIVILEGES ON inmobiliaria.* TO 'inmobiliaria'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Subir el código

```bash
sudo mkdir -p /var/www/roots
sudo chown -R deploy:www-data /var/www/roots

sudo -u deploy git clone git@github.com:usuario/roots.git /var/www/roots
```

Si el repositorio aún no existe, créalo como privado y sube el proyecto antes de este paso.

### 4. Configurar el entorno

```bash
cd /var/www/roots
cp .env.production .env
php artisan key:generate
chmod 640 .env
```

Edita `.env` y ajusta como mínimo:

- `APP_URL=https://tudominio.com`
- `DB_DATABASE`, `DB_USERNAME` y `DB_PASSWORD`
- `ADMIN_NAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`
- `VITE_CONTACT_EMAIL` y `VITE_CONTACT_PHONE` (recuerda recompilar el frontend)

### 5. Primer despliegue

```bash
cd /var/www/roots

composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force

php artisan db:seed --class=RolePermissionSeeder --force
php artisan db:seed --class=AdminUserSeeder --force

php artisan storage:link
php artisan optimize
```

Los seeders deben ejecutarse **antes** de `php artisan optimize`: `AdminUserSeeder` lee `ADMIN_*` con `env()` y, con la configuración cacheada, devolvería `null`.

No ejecutes `php artisan db:seed --force` completo en producción: también crearía las propiedades y los testimonios de ejemplo.

### 6. Configurar Nginx y PHP

```bash
cd /var/www/roots

sudo cp deploy/php/99-roots.ini /etc/php/8.5/fpm/conf.d/99-roots.ini
sudo systemctl restart php8.5-fpm

sudo cp deploy/nginx/roots.conf /etc/nginx/sites-available/roots
sudo ln -s /etc/nginx/sites-available/roots /etc/nginx/sites-enabled/roots
sudo rm -f /etc/nginx/sites-enabled/default

sudo nano /etc/nginx/sites-available/roots   # cambia dominio.com por el real
sudo nginx -t
sudo systemctl reload nginx
```

### 7. Activar HTTPS

```bash
sudo certbot --nginx -d dominio.com -d www.dominio.com
sudo certbot renew --dry-run
```

### 8. Ajustar permisos

```bash
cd /var/www/roots

sudo chown -R deploy:www-data .
sudo find . -type d -exec chmod 755 {} \;
sudo find . -type f ! -path './vendor/*' ! -name 'artisan' ! -name '*.sh' -exec chmod 644 {} \;
sudo chmod +x artisan deploy/*.sh
sudo chmod -R 775 storage bootstrap/cache
chmod 640 .env
```

`storage` y `bootstrap/cache` deben quedar en **775** y con grupo `www-data`; `bootstrap` se mantiene en 755. Si el grupo no es `www-data`, PHP-FPM no podrá escribir logs, caché ni subidas. Comprueba con:

```bash
ls -ld storage bootstrap/cache
namei -l storage/logs
```

### 9. Verificar

```bash
curl -I https://dominio.com
curl -I https://dominio.com/up
```

En el navegador:

- Abre `https://dominio.com` y comprueba que cargan CSS, JS, logos y favicon.
- Entra en `/admin/login` con las credenciales de `ADMIN_*`.
- Crea una propiedad con imagen y verifica que se sirve desde `/storage/properties/...`.
- Recarga directamente `/propiedades/1` y `/admin/usuarios`.
- Confirma que `https://dominio.com/.env` devuelve **404**.

### 10. Actualizaciones

En local:

```bash
npm ci
npm run build
git add public/build
git commit -m "build: actualiza assets"
git push origin main
```

En el servidor:

```bash
cd /var/www/roots
git pull origin main
./deploy/deploy.sh
```

`deploy/deploy.sh` activa el modo mantenimiento, instala dependencias, migra, regenera cachés, ajusta permisos (incluidos **775** para `storage` y `bootstrap/cache`) y recarga PHP-FPM. No ejecuta seeders.

### 11. Respaldos

```bash
cd /var/www/roots
./deploy/backup.sh
```

Genera un volcado con `mysqldump` (en MariaDB 11.8 el binario es `mariadb-dump`, pero el alias `mysqldump` sigue disponible) comprimido y un `tar.gz` de `storage/app/public` en `~/backups`, conservando los últimos 7 días. Cron sugerido:

```cron
0 3 * * * /var/www/roots/deploy/backup.sh >> /var/www/roots/storage/logs/backup.log 2>&1
```

### 12. Problemas comunes

| Síntoma | Causa probable |
| --- | --- |
| Error 502 | PHP-FPM no está activo o el socket no coincide con `php8.5-fpm.sock`. |
| Error 404 en rutas de React | Falta `try_files $uri $uri/ /index.php?$query_string` o el `root` no apunta a `public/`. |
| Página en blanco o assets 404 | Se subió `public/hot` o falta `public/build`. |
| Error 500 | Revisa `storage/logs/laravel.log` y los permisos de `storage` y `bootstrap/cache`. |
| Error 500 al subir imágenes o escribir logs | `storage` o `bootstrap/cache` no están en 775 o su grupo no es `www-data`. |
| La contraseña del admin cambia sola | Se ejecutó `AdminUserSeeder` de nuevo: usa `updateOrCreate`. |
| Laravel genera URLs `http://` | Falta `fastcgi_param HTTPS $https if_not_empty` en Nginx. |

## Comandos útiles

```bash
# Verificar tipos de TypeScript
npm run typecheck

# Compilar el frontend
npm run build

# Reiniciar la base de datos con datos de ejemplo
php artisan migrate:fresh --seed

# Crear solo los testimonios de ejemplo
php artisan db:seed --class=TestimonialSeeder --force

# Listar las rutas de la aplicación
php artisan route:list --except-vendor

# Ejecutar las pruebas de Laravel
php artisan test
```

## Estructura principal

```text
app/Http/Controllers/Api/        Controladores públicos y del dashboard
app/Http/Controllers/Api/Admin/  Propiedades, contactos, estadísticas, usuarios y roles
app/Http/Middleware/             Verificación de permisos y respuestas JSON
app/Http/Requests/               Validaciones de formularios
app/Models/                      Modelos Property, Lead, Visit, User, Role y Permission
database/migrations/             Tablas de propiedades, contactos, visitas y RBAC
database/seeders/                Roles, permisos, administrador, propiedades y testimonios de ejemplo
resources/js/                    Aplicación React y TypeScript
resources/js/pages/admin/        Pantallas de propiedades, embudo, estadísticas, usuarios y roles
resources/css/app.css            Diseño responsivo del sitio y dashboard
routes/api.php                   API pública y privada
routes/web.php                   Rutas que entregan la aplicación React
deploy/                          Configuración de Nginx/PHP y scripts de despliegue
public/images/                   Ilustraciones de ejemplo
```

## Notas

- Las imágenes subidas desde el dashboard se guardan en `storage/app/public/properties` y se sirven mediante el enlace `public/storage`.
- Las propiedades de ejemplo usan ilustraciones SVG locales, por lo que no requieren conexión a internet.
- Los testimonios enviados desde el sitio quedan pendientes hasta que se aprueban en el dashboard; el correo y el teléfono nunca se publican.
- Las visitas se registran al abrir la página principal y al consultar el detalle de una propiedad.
- Al cambiar los roles de un usuario, sus permisos se actualizan en la API de inmediato; el frontend los vuelve a leer en el siguiente inicio de sesión.
- Los usuarios adicionales se crean desde **Dashboard → Usuarios** con el rol o roles que necesiten.
