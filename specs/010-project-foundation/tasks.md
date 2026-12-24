# Tareas — Spec 010

- [ ] Confirmar propiedad y permisos del repositorio privado (`origin` enlazado a `desarrolloigp/igp-noticias`; falta primer `push`).
- [x] Inspeccionar secretos/datos locales antes de versionar.
- [x] Aprobar arquitectura, runtime y estrategia de staging.
- [x] Crear y validar staging aislado (`staging-noticias.igpsoluciones.com` + `u202082421_igpstg`).
- [ ] Probar backup y restauración en ambiente no productivo (`u202082421_igpstg`).
- [x] QA responsive y aprobación de rutas públicas.
- [x] Actualizar guía de despliegue, rollback e inventario seguro.

## Estado
En progreso (2026-12-23). Git local en `main` (`8ae58c6`), staging `staging-noticias.igpsoluciones.com` desplegado (`01a2a497-38c8-7693-ba7a-9a134e95053f`, SSL activo, `001-initial.sql` aplicada en `u202082421_igpstg`) e inventario/rollback documentado. Faltan: enlazar remoto privado, probar restore en `u202082421_igpstg` y QA responsive.
