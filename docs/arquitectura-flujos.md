# Flujos y límites de arquitectura
Este documento amplía [arquitectura.md](arquitectura.md); describe solo la POC local.

## Registro y edición
```mermaid
sequenceDiagram
  participant U as Usuario
  participant N as Next.js
  participant A as API con RBAC
  participant D as SQLite
  U->>N: Registro con correo y contraseña
  N->>A: Validación Zod; ignora rol cliente
  A->>D: Hash scrypt; alta reader
  A-->>U: Cookie de sesión HttpOnly
  U->>N: Edita borrador o su nombre
  N->>A: Mutación same-origin
  A->>A: Sesión, permiso y schema
  A->>D: Guarda el cambio autorizado
  U->>N: Admin elimina o asigna rol
  A->>D: Aplica RBAC y protege último admin
```

## Persistencia
- Esquema SQLite idempotente: usuarios, sesiones, borradores e intentos fallidos.
- DB y journals quedan fuera de Git; no compartas datos reales.
- Primer admin: `npm run auth:promote -- correo@ejemplo.com`.
- Las APIs de perfil, artículos y usuarios validan su permiso por solicitud.

## No activo
- Tradeul requiere autorización y acceso verificables; no se evaden controles.
- Telegram, WhatsApp, Meta, CMS, nube y sitio público no están conectados.
- Los borradores no aparecen en `/news/`; solo se muestra contenido demo público.
- Antes de hosting: confirmar runtime, backups, secretos, HTTPS, origen, retención y observabilidad.
