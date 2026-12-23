# IGP Noticias — Portal editorial y CMS aislado
Next.js/Node 24. El entorno local usa SQLite; `https://noticias.igpsoluciones.com` usa un MySQL dedicado en producción.

## Requisitos y ejecución
- Node.js `>=24` y npm; SQLite usa `node:sqlite`.
```powershell
Set-Location "C:\Users\Daniel Bernal\Desktop\Work\IGP\Pr-igp-noticias"
npm run dev
```
Abre [Noticias](http://127.0.0.1:4173/news/). `npm run preview` requiere `npm run build`.

## Cuentas y roles
El registro crea `reader`; no acepta roles del cliente. Para bootstrap, registra una cuenta y ejecuta `npm run auth:promote -- correo@ejemplo.com`. El comando usa el driver elegido por `IGP_DATABASE_DRIVER`; MySQL requiere credenciales privadas.

## Roles
| Rol | Portal | Crear/editar borradores | Eliminar | Gestionar usuarios |
|---|---:|---:|---:|---:|
| `reader` | Sí | No | No | No |
| `editor` | Sí | Sí | No | No |
| `admin` | Sí | Sí | Sí | Sí |
Todo contenido del panel queda privado; no hay publicación ni distribución.

## Rutas
- Noticias: `/`, `/news/`, `/news/<slug>/`; estrategias: `/strategies/`.
- Cuenta: `/register/`, `/login/`, `/profile/`; panel: `/admin/`, `/admin/articles/`, `/admin/users/`.
- Legal placeholder: `/privacy/`, `/terms/`; no publicar como texto legal vigente.
- API: `/api/auth/*`, `/api/profile/`, `/api/articles/*`, `/api/admin/users/*`.

## Datos y límites
- SQLite local: `data/igp-local.sqlite`; producción: MySQL dedicado al subdominio.
- Contraseñas con scrypt; sesiones aleatorias almacenadas como hash en cookie `HttpOnly`.
- Mutaciones requieren mismo origen; API verifica permisos en servidor.
- En producción, escritura requiere `IGP_PUBLIC_READ_ONLY=false` y `IGP_PRODUCTION_WRITES_AUTHORIZED=true`; por defecto permanece de solo lectura.
- Cargas editables requieren `IGP_MEDIA_PATH` absoluto, persistente y fuera de la carpeta de despliegue.
- No incluye recuperación, MFA, correo ni publicación; el CMS guarda borradores privados y las noticias públicas siguen siendo demo.

## Validación
```powershell
npm run docs:check
npm run typecheck
npm test
npm run build
npm run preview
```
## Spec-Driven y documentación
- Política: [AGENTS.md](AGENTS.md); proceso: [flujo Spec-Driven](docs/flujo-spec-driven.md); índice: [specs/README.md](specs/README.md); arquitectura y permisos: `docs/`.
- Auditoría/roadmap Hostinger: [plan de trabajo](docs/auditoria-y-plan-noticias.md); prompt portable: [continuidad IGP](docs/prompt-continuidad-igp.md).
- Specs 006/007 proponen términos y privacidad por jurisdicción; no contienen asesoría legal aprobada.
- La entrega de cada spec explica lo implementado, archivos, validaciones y pendientes.
- Specs 008/009: [guía Hostinger](docs/guia-despliegue-hostinger.md); dominio raíz y Kinetik quedan fuera de alcance.
