# 002 — Autenticación y gestión de borradores
Estado: implementación local autorizada; no desplegar ni conectar servicios externos.

## Problema y objetivo
La POC estática no tenía cuentas ni persistencia. IGP autorizó una app local con registro, roles y gestión de borradores, actualizando la documentación.

## Alcance
- Next.js/Node local en `127.0.0.1:4173`; SQLite local excluida de Git.
- Registro `reader`, login/logout y sesiones locales.
- Borradores privados: editor crea/edita; admin también elimina y asigna roles.
- Vista privada por rol; contenido demo público permanece etiquetado.
- Requisitos detallados: [requirements.md](requirements.md).

## Fuera de alcance
- Hosting, Hostinger, DNS, producción, acceso remoto o publicación del sitio público.
- SSO, correo, recuperación, invitaciones, MFA u organizaciones múltiples.
- CMS externo, publicación, Tradeul, Telegram, WhatsApp y redes sociales.
- Seguridad para exposición a internet; es una POC para navegador local.

## Decisiones confirmadas
- SQLite y auth local; sin simulación basada en localStorage.
- Registro abierto con rol inicial reader; nunca aceptar rol enviado por cliente.
- Reader consulta; editor crea/lee/edita; admin gestiona borradores y roles.
- Email, recuperación y hosting no están incluidos y se documentan como limitaciones.
