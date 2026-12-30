# Tareas — Spec 018

- [x] Auditar `igpsoluciones.com` (TLS, DNS, `/public_html` y aislamiento DB) en modo solo lectura.
- [x] Renombrar filtro a `"Educación"` junto a `"Estrategias"` y retirar etiquetas de modo demo.
- [x] Descargar y verificar respaldo local de `/public_html` de `igpsoluciones.com` (`PaginaIGP.tar.gz` extraído en `backup-pagina-igp/`).
- [x] Unificar plantilla visual del dominio principal con el módulo `/news` y `/terms/` oficial (móvil y PC).
- [x] Validar en `noticias.igpsoluciones.com` (staging): plantilla, menú, animaciones y SMTP (Spec 017).
- [x] Retirar `staging-noticias.igpsoluciones.com`, sus registros DNS y `u202082421_igpstg`.
- [x] Verificar compatibilidad del modelo de datos (`u202082421_fpVR3`) para acoplamiento a `igpsoluciones.com`.
- [x] Publicar app unificada en `igpsoluciones.com` (`01a2c466-6288-7014-854b-ffd59a237e30`, backup previo `4ebb3ab6da41dbe914a95b45a8bb9a86`).

## Estado
Completa (2026-12-29). `igpsoluciones.com` opera la app unificada Node.js 24 con `u202082421_fpVR3`, SMTP y Agent-Ready; `noticias.igpsoluciones.com` sigue activo para pruebas y `u202082421_igp_soluciones` intacta.
