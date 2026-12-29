# Plan — 014 Integración de canal Telegram (IGP Noticias · En Vivo)

Estado: APPROVED (Gate 2 aprobado).

## Arquitectura y archivos afectados (Opción A)
- `specs/014-telegram-notifications/spec.md`, `plan.md` y `tasks.md` (≤ 50 líneas cada uno): consolidan el registro oficial de la integración del canal y el estado operativo externo de n8n.
- `PLAN-n8n-espejo-telegram.md` (raíz, 451 líneas): se elimina tras consolidar el registro en `specs/014-telegram-notifications/` para restaurar `npm run docs:check` en verde.
- `.env.example` y `specs/README.md`: documentan `NEXT_PUBLIC_TELEGRAM_CHANNEL_URL` (sin valor secreto) y actualizan el estado de Spec 014.

## Componentes del portal cubiertos (ya implementados en local)
- Migración MySQL `migrations/mysql/004-article-telegram-cta.sql` y SQLite `src/lib/db.ts` (`show_telegram_cta`).
- Contrato y persistencia: `src/domain/managed-article.ts`, `src/lib/articles.ts` y sanitizador `src/domain/telegram-ingestion.ts`.
- UI: `src/components/ArticleManager.tsx` (casilla opcional), `src/components/TelegramChannelBanner.tsx`, `src/components/SiteFooter.tsx`, portada, `/news/`, `/strategies/` y vistas de detalle.

## Frontera operativa, seguridad y validación
- El flujo en n8n opera externamente bajo gestión de IGP; no se versionan tokens, IDs privados ni código de scraping en el repositorio.
- Validación local: `npm run docs:check`, `npm run typecheck` y `npm test` (sin despliegues remotos en esta iteración).

## Asignación de agentes
- `@architect-sdd`: consolidación de `spec.md`, `plan.md`, `tasks.md` y `specs/README.md`.
- `@devops`: retiro de `PLAN-n8n-espejo-telegram.md` y verificación de `.env.example`.
- `@appsec`: auditoría solo lectura de ausencia de secretos y cumplimiento de `AGENTS.md`.
- `@reviewer-qa`: ejecución de `npm run docs:check`, `npm run typecheck` y `npm test`.
