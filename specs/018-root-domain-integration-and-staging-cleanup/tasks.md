# Tareas — Spec 018

- [x] Auditar `igpsoluciones.com` (TLS, DNS, `/public_html` y aislamiento DB) en modo solo lectura.
- [x] Renombrar filtro a `"Educación"` junto a `"Estrategias"` y retirar etiquetas de modo demo.
- [x] Descargar y verificar respaldo local de `/public_html` de `igpsoluciones.com` (`PaginaIGP.tar.gz` extraído en `backup-pagina-igp/`).
- [x] Unificar plantilla visual del dominio principal con el módulo `/news` y `/terms/` oficial (móvil y PC).
- [x] Validar en `noticias.igpsoluciones.com` (staging): plantilla, menú, animaciones y SMTP (Spec 017).
- [x] Retirar `staging-noticias.igpsoluciones.com`, sus registros DNS y `u202082421_igpstg`.
- [x] Verificar compatibilidad del modelo de datos (`u202082421_fpVR3`) para acoplamiento a `igpsoluciones.com`.
- [ ] Publicar app unificada en `igpsoluciones.com` y verificar HTTP/TLS + 14 puntos Agent-Ready (pendiente aprobación de Wilver).

## Estado
`staging-noticias` y `u202082421_igpstg` retirados; modelo de datos verificado (2026-12-27). En espera de aprobación de Wilver para ejecutar el corte final a `igpsoluciones.com`.
