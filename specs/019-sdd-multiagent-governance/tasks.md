# Tareas — 019 Gobernanza SDD estricta y equipo multi-agente

Estado: APPROVED y completadas (2026-12-29).

## Fase 1 — Documentación normativa y guía SDD
- [x] T-01 | `@architect-sdd` | Crear `docs/gobernanza-sdd-agentes.md` (≤ 50 líneas) con los 3 gates obligatorios, regla local-first, catálogo de los 8 roles (6 SDD + `@editorial` + `@ingestion`) y formato exacto de tabla de transparencia.
- [x] T-02 | `@architect-sdd` | Actualizar `AGENTS.md` (≤ 50 líneas) integrando los 3 gates, regla local-first, referencia a `docs/gobernanza-sdd-agentes.md` y reporte obligatorio sin romper reglas vigentes.
- [x] T-03 | `@architect-sdd` | Actualizar `docs/flujo-spec-driven.md` (≤ 50 líneas) alineando el flujo a Gate 1 → Gate 2 → Gate 3 → ejecución local → reporte obligatorio.
- [x] T-04 | `@architect-sdd` | Registrar Spec 019 en `specs/README.md` y verificar coherencia con Spec 003.

## Fase 2 — Perfiles de agentes en `.opencode/agents/`
- [x] T-05 | `@devops` | Crear `.opencode/agents/backend.md` (≤ 50 líneas) para contratos de servidor, APIs, auth, SQLite/MySQL y migraciones.
- [x] T-06 | `@devops` | Actualizar `.opencode/agents/coordinator.md` (≤ 50 líneas) como `@architect-sdd`/`@coordinator` con los 3 gates, delegación a los 7 subagentes (incluyendo `backend`, `editorial` e `ingestion`) y sin referencias a "POC".
- [x] T-07 | `@devops` | Revisar `.opencode/agents/editorial.md` para retirar mención obsoleta a "POC" preservando intacta su política financiera y de revisión humana.

## Fase 3 — Auditoría y verificación local
- [x] T-08 | `@appsec` | Auditar (solo lectura) permisos de agentes (`coordinator`, `appsec`, `reviewer-qa` en solo lectura) y verificar que no haya secretos ni relajación de controles.
- [x] T-09 | `@reviewer-qa` | Ejecutar `npm run docs:check` verificando ≤ 50 líneas en todos los archivos creados/editados y validar coherencia entre `AGENTS.md`, `docs/`, `specs/README.md` y `.opencode/agents/`.
