# 018 — Integración en dominio principal y reorganización de staging
Estado: aprobada / lista para corte a producción (Fase B del plan 2026-12-26).

## Objetivo
Integrar IGP Noticias en `igpsoluciones.com` (`/news`) manteniendo la navegación y plantilla del dominio principal, consolidar `noticias.igpsoluciones.com` como staging y retirar `staging-noticias.igpsoluciones.com`.

## Alcance
- Auditar `igpsoluciones.com` (HTTP/TLS, DNS, archivos y DB raíz) y descargar respaldo local de `/public_html`.
- Integrar módulo `/news` en `igpsoluciones.com` adaptando la plantilla visual para móvil y escritorio.
- Aplicar mejoras de UI ya listas en local: categoría `"Educación"` junto a `"Estrategias"` y retiro de etiquetas de modo demostración.
- Publicar artefactos Agent-Ready (Spec 013) en `igpsoluciones.com`.
- Dejar `noticias.igpsoluciones.com` como entorno de pruebas/staging y retirar `staging-noticias.igpsoluciones.com` (app, DNS y DB `u202082421_igpstg`).

## Restricciones
- No sobrescribir `igpsoluciones.com` ni eliminar `staging-noticias.igpsoluciones.com` sin respaldo local previo verificado y autorización operativa.
- Mantener la DB raíz `u202082421_igp_soluciones` intacta.

## Aceptación
- [x] Auditoría solo lectura de `igpsoluciones.com` (TLS, DNS, estructura `/public_html`) completada.
- [x] Filtro `"Educación"` y retiro de etiquetas demo verificados en local.
- [x] Respaldo local completo de `/public_html` de `igpsoluciones.com` guardado (`backup-pagina-igp/`).
- [ ] Integración `/news` + Agent-Ready validada en `noticias.igpsoluciones.com` y publicada en `igpsoluciones.com`.
- [ ] `staging-noticias.igpsoluciones.com`, sus DNS y `u202082421_igpstg` retirados tras validar producción.
