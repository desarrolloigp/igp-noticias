# IGP Noticias — instrucciones compartidas
Fuente común para OpenCode, Claude, Codex y GitHub Copilot. Antes de cambiar código, lee `README.md`, `specs/README.md` y la spec pertinente.
## Alcance
- Next.js App Router y Node.js 24; SQLite local y MySQL en `noticias.igpsoluciones.com`.
- Producción aislada: no modificar el dominio raíz, DNS, Kinetik ni integraciones externas. Despliegues y cambios remotos requieren solicitud explícita.
- Spec 008 publicó el portal de solo lectura; Spec 009 define la habilitación de auth, perfiles y CMS en producción.
- Conserva rutas actuales: `/`, `/news/`, `/strategies/`, `/privacy/`, `/terms/`, `/login/`, `/register/`, `/profile/`, `/admin/`, `/admin/articles/`, `/admin/users/` y 404.
## Auth y datos
- Registro crea `reader`; nunca aceptes rol del cliente. Reader consulta; editor crea/lee/edita; admin también elimina y asigna roles.
- Protege páginas y APIs en servidor. La UI no sustituye autorización.
- Contraseñas con scrypt; no guardar/loggear texto claro. No devolver hashes ni tokens.
- Sesiones aleatorias en cookie `HttpOnly`, `SameSite=Lax`, con hash de token almacenado y expiración.
- Mutaciones same-origin; SQLite parametrizado; entradas validadas con Zod.
- DB/journals no se versionan; secretos no van en `NEXT_PUBLIC_*`.
- Primer admin: registrar una cuenta y ejecutar `npm run auth:promote -- correo@ejemplo.com` con el driver correcto; MySQL requiere credenciales privadas.
- No afirmar aptitud para producción: faltan verificación/recuperación por correo, auditoría externa y hardening.
## Contenido financiero
- El panel guarda borradores privados; no publicar ni distribuir sin completar las specs de publicación y aprobación humana.
- Etiquetar contenido ilustrativo como demo; no inventar datos ausentes ni presentar rentabilidad como garantizada.
- Futuras noticias necesitan fuente, ID, tiempos, atribución y revisión humana; Tradeul solo con acceso autorizado.
- No evadir controles ni republicar mensajes sin derechos.
## Spec-Driven y validación
- Mantén contratos en `src/domain/`; evita lógica duplicada en agentes/docs. `002-auth-cms-poc` define contratos locales y `009-production-auth-cms` la extensión en producción.
- Antes de implementar, aplica los 3 gates obligatorios con aprobación explícita (`spec.md` → `plan.md` → `tasks.md` marcados `APPROVED`) y registra specs nuevas en `specs/README.md`.
- Regla local-first: valida 100 % en local (`http://127.0.0.1:4173`) antes de cualquier despliegue o provisión de BD productiva bajo Spec aprobada.
- Mantén estados/dependencias reales; cerrar tareas solo tras verificar criterios. Actualiza documentación afectada en la misma tarea.
- Pide autorización antes de cambios importantes de UX, alcance, arquitectura, permisos, seguridad/datos, costos o efectos externos no autorizados.
- No envíes reportes ni telemetría fuera del entorno sin autorización explícita.
- Al entregar, incluye enlaces a `spec.md`/`plan.md`/`tasks.md`, resumen técnico verificable, tabla obligatoria de transparencia (`Agente | Rol | Trabajo / Entregables Realizados | Skills / Estándares Utilizados`) sin inventar y próximo paso.
- Cada Markdown propio del proyecto: máximo 50 líneas; dividir documentos largos y ejecutar `npm run docs:check`.
- Framework: consulta guías Next.js 16.5.3 en `node_modules/next/dist/docs/`.
- Runtime Node.js 24. Ejecuta `npm run typecheck`, `npm test` y `npm run build` en cambios de app.
- `npm run dev` escucha en `http://127.0.0.1:4173`; `npm run preview` requiere build y usa Next.js.
- No marques staging, remoto o integraciones como completos sin comprobarlos y recibir autorización.
- Flujo: `docs/flujo-spec-driven.md` y `docs/gobernanza-sdd-agentes.md`; políticas: `specs/003-spec-driven-workflow/` y `specs/019-sdd-multiagent-governance/`.
## Herramientas y agentes
- OpenCode carga `.opencode/agents/` (8 roles: `@architect-sdd`/`@coordinator`, `@backend`, `@frontend`, `@devops`, `@appsec`, `@reviewer-qa`, `@editorial`, `@ingestion`); otros asistentes usan esta fuente sin reglas divergentes.
- Coordinador no implementa ni autoriza cambios externos; `@appsec` y `@reviewer-qa` son de solo lectura.
