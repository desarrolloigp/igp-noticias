# Arquitectura — POC IGP Noticias
## Estado
La POC usa Next.js App Router, Node.js 24 y SQLite local en `127.0.0.1:4173`; no es exportación estática ni está desplegada.
No está conectada a Hostinger, Tradeul, Telegram, WhatsApp, Meta, CMS o correo. No hay `out/`.

## Componentes
```mermaid
flowchart LR
  Browser[Browser local] --> Next[Next.js / Node.js]
  Next --> Pages[Portal demo]
  Next --> Auth[API de sesión]
  Next --> Profile[Perfil propio]
  Next --> Articles[API de borradores]
  Next --> Users[API de roles]
  Auth --> DB[(SQLite local)]
  Profile --> DB
  Articles --> RBAC{Roles}
  Users --> RBAC
  RBAC --> DB
  CLI[auth:promote] --> DB
```

## Seguridad y roles
- Registro crea `reader`; `editor` consulta/crea/edita borradores; `admin` también elimina y asigna roles.
- Páginas y APIs verifican sesión y permisos en servidor.
- Contraseñas con scrypt; sesiones aleatorias persistidas como hash y cookie `HttpOnly`, `SameSite=Lax`.
- Mutaciones same-origin; validación Zod; SQL parametrizado; bloqueo temporal tras cinco errores de login.
- El perfil deriva la cuenta de la sesión; solo el nombre visible es editable.

## Datos y rutas
- SQLite: `data/igp-local.sqlite`; `IGP_DATABASE_PATH` selecciona otra ruta local.
- Portal: `/`, `/news/`, `/strategies/`; sesión: `/register/`, `/login/`; perfil: `/profile/`.
- Panel: `/admin/`, `/admin/articles/`, `/admin/users/`; APIs en `/api/`.
- El flujo detallado y los límites están en [arquitectura-flujos.md](arquitectura-flujos.md).

## Límites
- Artículos del panel son privados; no hay publicación, programación ni distribución.
- POC no apta para internet; faltan recuperación, MFA, auditoría central y despliegue endurecido.
- No despliegues ni conectes servicios externos sin aprobación.

## Destino aprobado (aún no implementado)
- Se planea un sitio aislado de solo lectura en `noticias.igpsoluciones.com`; el dominio raíz se conserva.
- Adaptadores SQLite local y MySQL están implementados; MySQL aún no se conectó ni probó con una DB real.
- No copiar SQLite local ni sus usuarios al despliegue; las migraciones MySQL se ejecutan explícitamente.
- Registro, edición y cargas de medios se deshabilitan; almacenamiento durable se elegirá antes de reactivar uploads.
- `npm start` escucha en `0.0.0.0` y respeta `PORT`; desarrollo/preview local siguen en `127.0.0.1:4173`.
- Secuencia, controles y rollback: [guía Hostinger](guia-despliegue-hostinger.md) y [Spec 008](../specs/008-hostinger-publication-and-database-readiness/spec.md).
