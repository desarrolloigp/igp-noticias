# Autenticación y permisos — POC local

## Alcance

Autenticación real para una app de desarrollo local: Next.js Node.js, SQLite en el equipo, registro abierto como lector, gestión de roles y CRUD de borradores. No se conecta a un proveedor de identidad, correo, hosting, CMS ni servicios externos.

## Matriz

| Rol | Portal público | Consultar/crear/editar borradores | Eliminar borradores | Asignar roles |
|---|---:|---:|---:|---:|
| `reader` | Sí | No | No | No |
| `editor` | Sí | Sí | No | No |
| `admin` | Sí | Sí | Sí | Sí |

`editor` puede editar cualquier borrador en esta POC local. Solo `admin` elimina artículos o cambia roles. El último administrador no se puede degradar mediante la interfaz, y una cuenta no puede cambiar su propio rol desde la pantalla de usuarios.

## Perfil personal

Toda cuenta autenticada (`reader`, `editor` o `admin`) puede consultar `/profile/` y editar únicamente su nombre visible. El correo y el rol se presentan como solo lectura; los permisos se administran desde el panel por una cuenta admin.

`PATCH /api/profile/` requiere sesión y origen same-origin. El servidor obtiene el usuario desde la sesión y acepta únicamente `name` (2–80 caracteres); no recibe un ID, correo ni rol modificable. Una carga con propiedades adicionales se rechaza.

## Alta inicial de administrador

1. Inicia el servidor con `npm run dev`.
2. Registra una cuenta en `http://127.0.0.1:4173/register/`; la API fuerza el rol `reader`.
3. En una terminal local ejecuta `npm run auth:promote -- correo@ejemplo.com`.
4. Recarga el navegador y entra a `/admin/`.

No hay administrador ni credenciales predeterminadas. El comando requiere una cuenta existente y solo accede a la SQLite local configurada mediante `IGP_DATABASE_PATH` o `data/igp-local.sqlite`.

## Protección técnica

- Registro/login validados con Zod; la entrada de registro no acepta propiedades adicionales como `role`.
- Passwords con scrypt y sal aleatoria; la clave no se devuelve ni se guarda en claro.
- Sesión de 12 horas: token aleatorio de 256 bits; en SQLite solo se guarda SHA-256 del token.
- Cookie `HttpOnly`, `SameSite=Lax`, path `/`; `Secure` se activa en producción.
- Cinco intentos erróneos en el correo bloquean temporalmente nuevos intentos durante 15 minutos.
- Mutaciones de sesión, artículos y roles requieren `Origin` same-origin. APIs verifican autenticación y permiso, aparte de los controles visuales.
- Artículos se guardan como texto, sin `dangerouslySetInnerHTML`; los borradores no se publican.
- Consultas SQLite parametrizadas y llaves foráneas activas.

## Datos y limitaciones

La base se crea al iniciar la app y se excluye de Git, incluidos sus journals. No uses credenciales de producción ni datos personales de clientes en esta POC.

No hay verificación de correo, restablecimiento de contraseña, invitaciones, MFA, rate limiting distribuido, bitácora administrativa, backup automatizado, migraciones de producción ni revisión de hosting. El valor de `Secure` para cookie depende de entorno, pero no convierte esta app en apta para internet. Antes de desplegar hacen falta un diseño de identidad, HTTPS, secretos, política de retención, monitoreo, backup y revisión de seguridad.
