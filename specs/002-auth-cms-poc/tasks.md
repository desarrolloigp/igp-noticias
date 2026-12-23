# Tareas — 002 Autenticación y CRUD local

- [x] A01 | @coordinator | Confirmar alcance real local, registro y matriz de roles | Aprobación explícita de auth local, reader por defecto y matriz editor/admin.
- [x] A02 | @ingestion | Implementar base SQLite, hashes de contraseña, sesiones y guardas de permisos | Persistencia local, cookies HttpOnly, validación y rate limit básico.
- [x] A03 | @frontend | Crear páginas de registro/login y panel privado | Estado de sesión y rol visibles; registro no puede asignar permisos.
- [x] A04 | @frontend | Implementar CRUD privado de artículos | Editor crea/edita; admin además elimina; sin publicación.
- [x] A05 | @appsec | Proteger API y gestión de roles | Chequeos server-side, origen same-origin, protección último admin.
- [x] A06 | @devops | Actualizar runtime y comandos locales | Next dinámico en loopback; SQLite ignorada por Git; sin static export.
- [x] A07 | @reviewer-qa | Validar flujos completos y permisos en navegador | Registro, login/logout, reader/editor/admin, CRUD y regresiones.
- [x] A08 | @coordinator | Mantener todos los Markdown del proyecto alineados | Barrido documental completado; la referencia a `test:export` se eliminó de instrucciones vigentes.

## Decisiones / pendientes

- Solo uso local autorizado; no deploy ni cambios en Hostinger.
- El primer administrador debe registrarse y luego ejecutar `npm run auth:promote -- correo@ejemplo.com`.
- Verificación y recuperación por email, MFA, publicación de artículos y compatibilidad de hosting se mantienen fuera del scope.
