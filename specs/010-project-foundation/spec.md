# 010 — Fundamento reproducible y staging
Estado: aprobada y en progreso (iniciada tras cierre de Spec 009 el 2026-12-23).

## Objetivo
Completar H1 de la hoja de ruta con fuente versionada, arquitectura aprobada y entorno de staging aislado.

## Alcance
- Recuperar y versionar el código actual en un repositorio privado propiedad de IGP.
- Definir despliegue reproducible y separar staging de producción.
- Documentar arquitectura Node/MySQL/medios, inventario de variables sin valores secretos y estrategia de backup/restauración.
- Validar visualmente rutas públicas existentes en móvil y escritorio.

## Restricciones
- No cambiar DNS, dominio raíz, sitio público ni credenciales sin autorización operativa específica.
- No cargar SQLite, usuarios reales, secretos ni medios privados al repositorio.
- No crear staging en Hostinger hasta confirmar aislamiento y recibir autorización.

## Aceptación
- [x] Repositorio privado accesible por IGP con historial inicial revisado (`desarrolloigp/igp-noticias`, rama `main`).
- [x] Arquitectura y variables documentadas sin secretos (`docs/inventario-variables-y-rollback.md`).
- [x] Staging aislado y validado (`staging-noticias.igpsoluciones.com` + `u202082421_igpstg`).
- [ ] Backup y restauración de prueba demostrados antes de cambios de producción.
- [x] Rutas públicas y responsive aprobados por IGP.
