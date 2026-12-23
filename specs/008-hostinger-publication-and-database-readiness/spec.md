# Spec 008 — Publicación aislada y preparación de base de datos

## Estado
POC desplegada en `https://noticias.igpsoluciones.com` con DB dedicada y modo público de solo lectura. El usuario autorizó solo ese subdominio y DB; no se modificó el sitio ni la DB del dominio raíz.

## Contexto verificado
- La cuenta tiene un plan Business activo y un vhost principal `igpsoluciones.com` de tipo `other`.
- El dominio raíz y `www` apuntan a la CDN de Hostinger; SSL está activo y redirige a HTTPS.
- El subdominio `noticias.igpsoluciones.com` existe en su directorio aislado; la app Next reemplazó su página predeterminada.
- Hay una DB reciente asociada a `igpsoluciones.com`; no se usará ni modificará para la POC.
- Se creó una DB separada asignada a `noticias.igpsoluciones.com`; el build aplicó `001-initial.sql`.
- HTTPS y páginas públicas responden; login/registro redirigen a noticias y mutaciones API quedan bloqueadas.
- La consulta de snapshots mostró respaldos programados de archivos; no aparecieron snapshots de bases de datos.
- La POC usa Next.js 16, Node >=24 y `node:sqlite` en `data/igp-local.sqlite`; medios se guardan localmente.
- La selección aprobada es `noticias.igpsoluciones.com`, portal público de solo lectura y MySQL antes de publicar.
- Se autorizaron reportes Hostinger si el flujo los requiere; no se enviaron. El primer build mostró el aviso de telemetría de Next.js; builds posteriores desactivan telemetría.

## Problema y objetivo
Publicar una vista accesible de la POC sin reemplazar el sitio actual, y definir una migración verificable desde SQLite/archivos locales hacia persistencia adecuada para hosting.

## Alcance aprobado
- Usar `noticias.igpsoluciones.com` como destino aislado, sujeto a disponibilidad y autorización operativa.
- Deshabilitar registro y edición pública; publicar solo contenido de demostración aprobado.
- Diseñar adaptador y migraciones para base de datos de producción, preservando SQLite local para desarrollo.
- Definir manejo de medios, secretos, pruebas, despliegue, verificación y rollback.
- Dejar instrucciones portables para OpenCode, Claude Code, Codex y GitHub Copilot; investigar Antigravity antes de añadir configuración.

## Requisitos
- **R1:** No reemplazar, borrar ni alterar el vhost o DNS de `igpsoluciones.com`.
- **R2:** No enviar secretos, SQLite local, uploads de usuario, `node_modules`, `.next` ni artefactos locales en el paquete.
- **R3:** No permitir edición pública ni cuentas reales hasta aprobar autenticación, registro, datos y hardening.
- **R4:** La app desplegada debe usar MySQL para datos, migraciones repetibles y configuración de secretos fuera del código.
- **R5:** Mantener atribución y privacidad; usar contenido ficticio de demostración si se requiere poblar el portal.
- **R6:** Pedir autorización explícita antes de crear recursos o desplegar; el consentimiento para reportes no autoriza otras operaciones.
- **R7:** El proceso de producción debe escuchar en la interfaz/puerto que indique la plataforma; el servidor local conserva su puerto de desarrollo.
- **R8:** La DB de la POC debe asociarse al subdominio y obtener credenciales generadas/guardadas por Hostinger; no enviar ni imprimir contraseñas.
- **R9:** Ejecutar migraciones de forma versionada en el build de despliegue (`npm run hostinger:build`), no en cada arranque.
- **R10:** Usar Webpack en builds de Hostinger porque el host no ofrece la GLIBC requerida por Turbopack; desactivar telemetría de Next.js.

## Criterios de aceptación
- Sitio público servido por HTTPS en hostname aislado y validado sin afectar el dominio raíz.
- Runtime Node compatible, health/smoke checks y procedimiento de rollback documentados.
- MySQL conserva los datos tras reinicios; el despliegue no copia SQLite local ni cuentas reales.
- Registro, roles, edición y cargas de medios quedan deshabilitados en el portal de solo lectura.
- Validar MySQL y el script de migración antes de aprovisionar; seleccionar almacenamiento durable antes de reactivar cargas.
- Builds, typecheck, pruebas, documentación y guía de continuación multi-herramienta pasan.

## Pendiente
Ver [plan.md](plan.md): validar persistencia de datos/backups/rollback; elegir almacenamiento durable antes de reactivar cargas.
