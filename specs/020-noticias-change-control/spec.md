# 020 — Control de cambios integrales (UX, Tiempo Real, Legal, Editorial y Usuarios)

Estado: APPROVED (Gate 1 aprobado — opciones A en proxy Finnhub, footer sin llms.txt visible y columnas editoriales conservadas).

## Propósito
Aplicar en local los 12 ajustes del control de cambios visual, funcional, legal y administrativo para `noticias.igpsoluciones.com` (y futuro corte a `igpsoluciones.com`), preservando seguridad y rendimiento.

## Requisitos funcionales (12 puntos)
- RF-01 (Luz cursor): hacer visible y fluida la luz ambiental del cursor en todas las páginas sin degradar rendimiento (`prefers-reduced-motion`).
- RF-02 (Cotizaciones): actualizar `SPY`, `QQQ`, `GLD`, `NVDA` en tiempo real cada 60 s con flechas verde/rojo vía proxy server-side (`/api/market-quotes`).
- RF-03 (Modal simulador): cubrir toda la pantalla incluyendo marquee y encabezado (`z-index`/portal superior al header).
- RF-04 (Telegram): botón directo a `https://t.me/+tTDfkY0rx781ODcx` sin texto provisional.
- RF-05 (Recuperación): redactar mensaje claro para cualquier usuario en `/forgot-password/` sin jerga técnica ("SMTP").
- RF-06 (Contacto): añadir WhatsApp `+591 61794084`, Instagram (`@igp.soluciones`) y Facebook oficial en `/contact/`.
- RF-07 (Legal LATAM): actualizar `/terms/` y `/privacy/` con marco aplicable a Colombia, Bolivia y LATAM.
- RF-08 (Aviso artículos): dejar solo `"Contenido informativo. No constituye asesoría financiera ni recomendación de inversión."`.
- RF-09 (Panel editorial): ocultar los 5 campos no aplicables (`Activo`, `Fuente`, `Zona entrada`, `Objetivo`, `Gestión riesgo`) en `/admin/articles/`.
- RF-10 (Asesor): redirigir botón "Hablar con un Asesor" a WhatsApp `+591 61794084`.
- RF-11 (Cabecera): eliminar menú hamburguesa; "Entrar con IGP" abre acceso/cuenta y mostrar botón visible "Crear cuenta" (responsive móvil/tablet/PC).
- RF-12 (Usuarios/Perfil): habilitar edición y eliminación de usuarios por admin en `/admin/users/` (protegiendo último admin) y datos de contacto opcionales en `/profile/` con cumplimiento de privacidad.

## Requisitos no funcionales y restricciones
- 100 % validado en local (`http://127.0.0.1:4173`) antes de cualquier despliegue a Hostinger.
- Cero secretos en cliente (`FINNHUB_API_KEY` solo en servidor); mutaciones protegidas con RBAC, Zod y same-origin.
- Migración aditiva (`005-user-contact-fields.sql`); no destruir columnas previas de `articles`.
- Todos los Markdown del proyecto ≤ 50 líneas (`npm run docs:check`).

## Criterios de aceptación (Definition of Done)
- [x] Los 12 puntos implementados y verificados en local (móvil, tablet y PC) + desplegados en `noticias.igpsoluciones.com`.
- [x] `npm run docs:check`, `npm run typecheck` y `npm test` (33/33) aprobados sin errores.
- [x] Auditoría `@appsec` y `@reviewer-qa` sin hallazgos bloqueantes (`FINNHUB_API_KEY` server-side).
