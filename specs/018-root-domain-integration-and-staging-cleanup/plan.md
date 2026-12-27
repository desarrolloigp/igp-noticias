# Plan — 018 Integración en `igpsoluciones.com` y staging

1. Descargar respaldo local de `/public_html` de `igpsoluciones.com` y confirmar snapshot en Hostinger.
2. Unificar la plantilla visual de `igpsoluciones.com` con el módulo `/news` y rutas legales (`/about/`, `/contact/`, `/privacy/`, `/terms/`).
3. Validar despliegue completo (incluyendo Spec 013 y Spec 017) en `noticias.igpsoluciones.com` como staging.
4. Desplegar en `igpsoluciones.com` y verificar HTTP/TLS, responsive (móvil/PC) y los 14 puntos Agent-Ready.
5. Retirar `staging-noticias.igpsoluciones.com`, registros DNS temporales y DB `u202082421_igpstg`.

## Gates y rollback
- Bloqueante: respaldo local verificado de `igpsoluciones.com` y código/plantilla fuente del sitio raíz.
- Rollback: restaurar copia estática de `/public_html` o volver a la versión previa en `hbuilds/versions/`.
