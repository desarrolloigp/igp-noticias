# Tareas — 014 Integración de canal Telegram (IGP Noticias · En Vivo)

Estado: APPROVED y completadas en local (2026-12-29).

## Fase 1 — Registro documental y variables
- [x] T-01 | `@backend` / `@frontend` | Base implementada en local: `stripBreakFlowDetected()`, `show_telegram_cta` (`004-article-telegram-cta.sql`), `ArticleManager`, `TelegramChannelBanner` y `SiteFooter`.
- [x] T-02 | `@devops` | Verificar y documentar `NEXT_PUBLIC_TELEGRAM_CHANNEL_URL` en `.env.example` sin valores secretos.
- [x] T-03 | `@devops` | Retirar `PLAN-n8n-espejo-telegram.md` (451 líneas) de la raíz del repositorio una vez consolidado el registro en Spec 014.
- [x] T-04 | `@architect-sdd` | Actualizar estado de Spec 014 en `specs/README.md` reflejando implementación local en portal + operación externa n8n por IGP.

## Fase 2 — Auditoría y verificación local
- [x] T-05 | `@appsec` | Auditar (solo lectura) ausencia de tokens, chat IDs privados y secretos en archivos modificados y `.env.example`.
- [x] T-06 | `@reviewer-qa` | Ejecutar `npm run docs:check`, `npm run typecheck` y `npm test` verificando 0 errores y todos los Markdown ≤ 50 líneas.

## Pendiente externo (requiere despliegue autorizado aparte)
- [x] Configurar enlace por defecto del canal **IGP Noticias · En Vivo** en `TelegramChannelBanner` y `SiteFooter` (sobrescribible vía `NEXT_PUBLIC_TELEGRAM_CHANNEL_URL`).
- [ ] Desplegar `004-article-telegram-cta.sql` + UI de Telegram a `noticias.igpsoluciones.com`.
