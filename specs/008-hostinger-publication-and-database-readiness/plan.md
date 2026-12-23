# Plan de ejecución — Spec 008

## Decisiones aprobadas
- URL objetivo: `noticias.igpsoluciones.com`; no sustituir el sitio raíz.
- Alcance inicial: portal público de solo lectura; registro y edición apagados.
- Persistencia: implementar y validar MySQL antes del despliegue.
- Reportes/pings: el usuario consintió su envío si el flujo Hostinger los requiere; aún no se enviaron.

## Paso a paso
1. **Inventario local:** mapear consultas SQL, transacciones, esquema, auth y uploads; definir contratos de persistencia y datos de demo.
2. **Persistencia:** extraer la interfaz/repositorios, mantener SQLite local, implementar MySQL y migraciones versionadas; probar ambos adaptadores.
3. **Modo público seguro:** quitar registro, mutaciones y privilegios editoriales del despliegue; verificar API y páginas en servidor.
4. **Medios y secretos:** mantener cargas apagadas en solo lectura; elegir almacenamiento durable antes de habilitarlas. Configurar secretos fuera del repositorio y sin `NEXT_PUBLIC_*`.
5. **Verificación local:** docs, typecheck, 22 pruebas y build pasan; build y migración MySQL remotos también completaron.
6. **Preparación externa:** subdominio y directorio aislados verificados. La DB asociada al raíz queda intacta.
7. **Despliegue aislado:** app Next.js en Node 24; Hostinger guarda el secreto de la DB dedicada y `hostinger:build` aplicó `001-initial.sql` antes de compilar.
8. **Aceptación/rollback:** HTTPS, páginas, redirects de auth y bloqueo de mutaciones verificados; falta probar restauración/backups de DB y medios.

El primer build remoto falló por GLIBC antigua; `build` usa `next build --webpack`. El primer intento mostró el aviso estándar de telemetría de Next.js; los builds posteriores usan `NEXT_TELEMETRY_DISABLED=1`.

## Criterios de parada
- No avanzar si el hostname ya apunta a contenido ajeno, Node/MySQL no están disponibles o no existe respaldo restaurable.
- No habilitar registro, edición, datos reales o integraciones de noticias en este alcance.
- No copiar el archivo SQLite local ni sus usuarios a la base del sitio público.
- La autorización actual se limita al subdominio `noticias.igpsoluciones.com` y a una DB dedicada allí; no incluye el sitio ni la DB raíz, DNS del dominio raíz, ni integraciones.

## Continuidad
Seguir `AGENTS.md` como fuente normativa y [guía operativa](../../docs/guia-despliegue-hostinger.md). Codex, Claude, Copilot y OpenCode siguen la misma spec; confirmar el formato de Antigravity antes de añadir archivos.
