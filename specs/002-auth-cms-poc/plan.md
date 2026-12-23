# Plan — 002 Autenticación y CRUD local

## Arquitectura

- Next.js App Router con runtime Node.js 24; se retira `output: "export"` porque sesiones y APIs necesitan servidor.
- `node:sqlite` crea una base local en `data/igp-local.sqlite`; no requiere servicio externo.
- Zod valida inputs y contratos de usuario/artículo; scrypt protege contraseñas; sesiones opacas se entregan en cookie `HttpOnly` y se almacenan por hash.
- Route handlers bajo `/api/auth`, `/api/articles` y `/api/admin/users` repiten autorización server-side.
- Registro no elige rol; el CLI local `auth:promote` permite bootstrapping de admin.
- Artículos del panel se guardan como borradores privados; no hay transición a published.

## Modelo de permisos

| Permiso | reader | editor | admin |
|---|---:|---:|---:|
| Ver portal público | Sí | Sí | Sí |
| Consultar borradores | No | Sí | Sí |
| Crear borradores | No | Sí | Sí |
| Editar borradores | No | Sí | Sí |
| Eliminar borradores | No | No | Sí |
| Asignar roles | No | No | Sí |

## Pasos

1. Definir schemas, SQLite, hashing, sesiones, limitación de intentos y permisos.
2. Implementar registro/login/logout y bootstrap admin.
3. Añadir panel, endpoints CRUD de borradores y gestión de roles.
4. Actualizar layout, rutas dinámicas, scripts y documentación del proyecto.
5. Probar schemas, hashing, RBAC, rate limit, persistencia, rutas y navegador local.

## Riesgos y gates

- `node:sqlite` es experimental en el runtime actual y el sistema depende de Node 24; revalidar si se cambia Node.
- El bloqueo por email puede permitir denegación temporal de una cuenta. Es aceptable para loopback POC; no es un control de producción.
- No existe verificación de email/recuperación de cuenta; no usar cuentas reales sensibles.
- Hosting actual y compatibilidad Node/SQLite no están verificados. No publicar ni abrir el puerto a la red local/remota sin otra revisión y autorización.
- Deploy, backup remoto, cambios en Hostinger y publicación quedan fuera de esta spec.
