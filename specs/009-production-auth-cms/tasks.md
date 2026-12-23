# Tareas — Spec 009

- [x] Añadir doble opt-in de escritura en producción y pruebas fail-closed.
- [x] Extender `auth:promote` para SQLite/MySQL; verificar CLI local con SQLite temporal.
- [x] Confirmar registros públicos como `reader` y primer administrador por confirmación del usuario.
- [x] Probar auth/CRUD y promoción contra el MySQL dedicado.
- [x] Configurar medios persistentes fuera del despliegue y probar carga/lectura.
- [x] Crear y verificar respaldo manual de la cuenta, incluyendo snapshot del MySQL dedicado.
- [x] Desplegar al subdominio conservando las variables secretas y probar todos los roles.
- [x] Actualizar documentación; docs:check, typecheck, tests y build pasan.
- [x] Eliminar término "POC" de la interfaz pública/editorial y documentación activa (producto en producción).

## Estado
Completa el 2026-12-23. Backup (`4950db40d4a7e69acdb0f6a5a87a79a8`), despliegue sin "POC" (`01a2a42b-41a7-7b2f-92a9-f5d071deb0f6`), `IGP_MEDIA_PATH`, admin inicial en MySQL y pruebas en `noticias.igpsoluciones.com` verificados; dominio raíz intacto. Pendiente operativo recomendado: rotar contraseña de `u202082421_T1QMW`.
