# AGENTS.md — [Inmobiliaria app]
[Es una web dedicada a la comercialización de inmuebles, con fucionalidades de búsqueda, filtrado, visualización de detalles y contacto con agentes inmobiliarios para solicitar información o agendar visitas.]

## Stack y estructura
- Laravel para el backend y manejos de datos.
- React con typescript para el frontend e interfaces de usuario.
- MariaDB 11.8 como base de datos relacional (driver `mysql` de Laravel).
- git para control de versiones y colaboración en el proyecto.

## Convenciones
- Textos de la interfaz en español.
- Código en inglés y simple, con nombres de variables y funciones descriptivos, con correcta documentación donde aporte.
- Diseño responsivo y accesible, siguiendo buenas prácticas de UX/UI, debe verse bien en dispositivos móviles y de escritorio.

## Forma de trabajar
- Haz solo lo que se pide: no añadas funcionalidades por tu cuenta.
- Cambios pequeños y enfocados; no reescribas lo que ya funciona.
- Al terminar, resume qué has cambiado y cualquier decisión que deba revisar.

## Límites
- ✅ Siempre: mantener textos en español y respetar la forma de trabajar.
- ⚠ Pregunta antes: crear archivos nuevos, cambiar la estructura de carpetas, modificar dependencias o librerías, cambiar el diseño de la interfaz, cambiar la base de datos o su estructura, commits al repositorio. 
- 🚫 Nunca: cambios que requieran modificar otros archivos o en el sistema operativo.

## Despliegue
- Producción: Ubuntu 26.04 LTS + Nginx + PHP 8.5-FPM + MariaDB 11.8, sin Docker.
- DocumentRoot siempre en `public/`; nunca exponer la raíz del proyecto.
- PHP ≥ 8.4.1 obligatorio por el `composer.lock` actual (Symfony 8.1); producción usa 8.5.
- El frontend se compila en local; `public/build` se versiona en git.
- `public/hot` nunca se sube ni se versiona.
- Secretos solo en el `.env` del servidor (permisos 640), nunca en el repositorio.
- Los seeders se ejecutan antes de `php artisan optimize` por el uso de `env()`.
- `storage` y `bootstrap/cache` en 775 con grupo `www-data`; `deploy.sh` lo reaplica en cada despliegue.
- Verificar `/up`, el inicio de sesión, la subida de imágenes y `storage/logs/laravel.log`.

## Testimonios
- Los testimonios enviados desde el sitio quedan en `pendiente` y solo se publican tras aprobación en el dashboard.
- El correo y el teléfono son privados: nunca se devuelven en endpoints públicos.
- Los servicios y estados visibles se mantienen en español.
- El anti-spam usa honeypot y `throttle`, sin dependencias externas.
- Editar un testimonio antes de aprobarlo es parte de la moderación.

## Verificación
- test unitarios para probar que las funciones esten entregando la información correctamente.

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones
tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su
porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de
dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).
