# Plan — 001 Hito 1 (histórico)

Esta spec registra el scaffold estático local creado primero. La petición posterior de autenticación real local aprobó una nueva arquitectura; la guía vigente está en `../002-auth-cms-poc/plan.md`.

## Decisiones iniciales, ya reemplazadas

- Se usó Next.js `output: "export"` para revisar rutas sin backend.
- Búsqueda, categoría y orden de la portada funcionaban sobre contenido demo del cliente.
- No había cuentas ni persistencia.

Esta configuración estática ya no se usa: el runtime actual de la POC es Next.js Node.js con SQLite para sesiones, roles y borradores. No se debe restaurar `output: "export"` ni ejecutar pruebas basadas en `out/`.

## Pendientes que continúan

- Recuperar o aceptar reemplazar el código fuente del sitio publicado.
- Definir propietario/repositorio privado.
- Validar que el hosting pueda operar la arquitectura elegida antes de proponer un despliegue.
- Obtener aprobación visual de tokens de marca oficiales.
- Preparar staging reversible, backup y rollback solo tras autorización expresa.
