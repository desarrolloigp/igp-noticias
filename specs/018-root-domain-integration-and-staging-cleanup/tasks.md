# Tareas — Spec 018

- [x] Auditar `igpsoluciones.com` (TLS, DNS, `/public_html` y aislamiento DB) en modo solo lectura.
- [x] Renombrar filtro a `"Educación"` junto a `"Estrategias"` y retirar etiquetas de modo demo.
- [x] Descargar y verificar respaldo local de `/public_html` de `igpsoluciones.com` (`PaginaIGP.tar.gz` extraído en `backup-pagina-igp/`).
- [x] Unificar plantilla visual del dominio principal con el módulo `/news` y `/terms/` oficial (móvil y PC).
- [ ] Validar en `noticias.igpsoluciones.com` (staging) y publicar en `igpsoluciones.com`.
- [ ] Retirar `staging-noticias.igpsoluciones.com`, sus registros DNS y `u202082421_igpstg`.

## Estado
Plantilla principal de `igpsoluciones.com` unificada con IGP Noticias en local (2026-12-26). Pendiente: desplegar en `noticias.igpsoluciones.com` para revisión visual y luego autorizar el corte a `igpsoluciones.com` y retiro de `staging-noticias`.
