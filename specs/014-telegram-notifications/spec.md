# 014 — Integración de canal Telegram (IGP Noticias · En Vivo)

Estado: APPROVED (Gate 1 aprobado — Opción A).

## Propósito
Registrar oficialmente la integración del canal **IGP Noticias · En Vivo** en el portal (acceso global y botón opcional por artículo) y documentar el estado operativo de la automatización externa en n8n bajo las reglas de `AGENTS.md`.

## Requisitos funcionales (alcance en el repositorio)
- RF-001: Exponer acceso visible al canal **IGP Noticias · En Vivo** (`NEXT_PUBLIC_TELEGRAM_CHANNEL_URL`) en portada, `/news/`, `/strategies/` y pie de página global (`SiteFooter`).
- RF-002: Permitir activar o desactivar el botón de Telegram de forma opcional por artículo/estrategia (`show_telegram_cta`, migración `004-article-telegram-cta.sql`).
- RF-003: Mantener el sanitizador `stripBreakFlowDetected()` y contrato trazable en `src/domain/telegram-ingestion.ts` con pruebas unitarias.
- RF-004: Registrar en `specs/014-telegram-notifications/` el estado real de la automatización n8n operada externamente por IGP sin incluir secretos ni código de scraping en el repositorio.

## Restricciones y cumplimiento
- Secretos de bot/n8n nunca van en el repositorio ni en `NEXT_PUBLIC_*`.
- `AGENTS.md` mantiene vigente el requisito de atribución de fuente y autorización para redistribución de terceros; la operación externa en n8n queda bajo responsabilidad operativa de IGP.
- Todos los archivos Markdown del proyecto deben cumplir ≤ 50 líneas (`npm run docs:check`).

## Criterios de aceptación (Definition of Done)
- [x] `spec.md`, `plan.md`, `tasks.md` y `specs/README.md` reflejan fielmente lo implementado en el portal y el estado operativo externo de n8n.
- [x] `PLAN-n8n-espejo-telegram.md` (451 líneas) retirado según Opción A; `npm run docs:check` pasa en verde.
- [x] `NEXT_PUBLIC_TELEGRAM_CHANNEL_URL` documentada en `.env.example` sin valores secretos.
