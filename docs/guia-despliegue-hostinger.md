# Guía operativa — Hostinger

Estado: portal publicado en `https://noticias.igpsoluciones.com`, con DB MySQL dedicada y modo público de solo lectura. Spec 009 habilita auth/CMS con doble opt-in; raíz y DB raíz quedan intactos.

## 1. Preparar la aplicación local
1. Revisar la [Spec 008](../specs/008-hostinger-publication-and-database-readiness/spec.md), el [plan](../specs/008-hostinger-publication-and-database-readiness/plan.md) y las tareas.
2. Separar SQLite de la interfaz de persistencia; conservarlo para desarrollo y usar el adaptador/migraciones MySQL en hosting.
3. El arranque de producción usa `npm start`, escucha en `0.0.0.0` y respeta `PORT`; `npm run dev` conserva `127.0.0.1:4173`.
4. Mantener `IGP_PUBLIC_READ_ONLY=true` hasta completar backup, despliegue y bootstrap del administrador.
5. Escritura requiere `IGP_PUBLIC_READ_ONLY=false` y `IGP_PRODUCTION_WRITES_AUTHORIZED=true`.
6. Configurar `IGP_MEDIA_PATH` absoluto, fuera del despliegue, y probar persistencia antes de habilitar cargas.

## 2. Validar antes de desplegar o actualizar
Desde la raíz del proyecto, en PowerShell:
```powershell
npm run docs:check
npm run typecheck
npm test
npm run build
```
Para una prueba local, configura `IGP_DATABASE_DRIVER=mysql` y `DB_*` en `.env.local` ignorado por Git y corre `npm run db:migrate`. En Hostinger, `npm run hostinger:build` migra y compila. No migres cuentas ni datos del SQLite local.
No incluir `data/`, uploads locales, `.env`, secretos, `node_modules` ni `.next` en el artefacto.
`.npmignore` refuerza estas exclusiones; `npm pack --dry-run` confirmó que el paquete no contiene datos, secretos ni artefactos de build.

## 3. Despliegue aislado ya realizado
1. Verificados subdominio y directorio propios; se sustituyó solo la página predeterminada de ese subdominio.
2. Se desplegó con Node 24 desde un paquete limpio, sin `.env*`, `data/`, uploads, `.next`, `out` ni `node_modules`.
3. El primer build falló por GLIBC/Turbopack; `build` ahora usa `next build --webpack`.
4. Variables configuradas: `IGP_DATABASE_DRIVER=mysql`, `IGP_PUBLIC_READ_ONLY=true`, URL pública, `DB_SSL=false` y `NEXT_TELEMETRY_DISABLED=1`. Escrituras siguen desactivadas.
5. Hostinger creó la DB dedicada y guardó las credenciales de forma privada; la DB asociada al raíz no se usó.
6. `hostinger:build` aplicó `001-initial.sql` y completó el build; no migra al reiniciar.

## 4. Publicar y comprobar
1. Verificado: HTTPS, portada, noticias y estrategias responden; login/registro redirigen a noticias.
2. Verificado: registro responde 404 y la escritura de artículos responde 403; el modo sigue en solo lectura.
3. `igpsoluciones.com` y `www.igpsoluciones.com` responden 200; runtime sin errores en los logs consultados.
4. Pendiente: probar persistencia con datos, backups/restauración de DB y almacenamiento durable para medios.
5. Si un control falla, detener solo la app/subdominio y volver a su artefacto anterior; no redirigir ni sobrescribir el dominio raíz.

## 5. Activar cuentas y CMS
Consulta el [paso a paso de activación](activacion-cms-hostinger.md). El despliegue de Spec 009 sigue pendiente; no cambies las flags antes de que confirme que la nueva versión está publicada.

## Estado y continuidad
- Validado: 23 pruebas, typecheck y build local; build Hostinger, migración inicial y smoke checks públicos anteriores.
- El primer build mostró el aviso de telemetría anónima de Next.js; los siguientes builds usan `NEXT_TELEMETRY_DISABLED=1`. No se enviaron reportes de Hostinger.
- Pendiente: verificar backup/restauración de DB, configurar medios durables y probar persistencia antes de habilitar escrituras/cargas.
- Backup manual completado el 2026-12-22: el snapshot incluye `u202082421_fpVR3`; también respalda la DB raíz. Solo restaurar el snapshot dedicado si fuera necesario.
- No reemplaces variables vía API: el endpoint sustituye la lista completa y los secretos existentes están enmascarados. Agrega flags desde hPanel preservando `DB_*`.
- `npm run auth:promote -- correo@ejemplo.com` admite MySQL si corre con el driver y variables privadas correctos; la cuenta debe registrarse primero.
- Mantener esta guía, Spec 008 y `AGENTS.md` alineados para OpenCode, Claude Code, Codex y Copilot.
