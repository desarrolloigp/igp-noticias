# Plan — 019 Gobernanza SDD estricta y equipo multi-agente

Estado: APPROVED (Gate 2 aprobado).

## Arquitectura documental (Opción A, ≤ 50 líneas/archivo)
- `AGENTS.md`: incorporar referencia a los 3 gates obligatorios (`spec.md` → `plan.md` → `tasks.md` con estado `APPROVED`), regla local-first y tabla obligatoria de transparencia, manteniéndolo ≤ 50 líneas.
- `docs/gobernanza-sdd-agentes.md` (nuevo, ≤ 50 líneas): contrato completo de los 3 gates, regla local-first, catálogo de los 8 roles y formato exacto de la tabla de transparencia.
- `docs/flujo-spec-driven.md`: enlazar a `docs/gobernanza-sdd-agentes.md` y alinear la secuencia a Gate 1 → Gate 2 → Gate 3 → Local → Reporte obligatorio.
- `specs/README.md`: registrar Spec 019 y referenciar la gobernanza vigente.

## Acoplamiento de roles existentes en `.opencode/agents/`
Se conservan intactos los 7 perfiles existentes y se incorpora `@backend`:
- `coordinator.md`: actúa como `@architect-sdd` / `@coordinator` (gobierna los 3 gates, sin editar código; elimina referencias obsoletas a "POC").
- `backend.md` (nuevo): APIs, contratos de servidor, auth, sesiones, SQLite/MySQL y migraciones (`src/lib/`, `src/app/api/`, `migrations/`).
- Conservados y alineados sin perder alcance: `frontend.md`, `devops.md`, `appsec.md` (solo lectura), `reviewer-qa.md` (solo lectura), `editorial.md` (curaduría financiera IGP) e `ingestion.md` (contratos de ingesta trazable).

## Estrategia de validación y seguridad
- Respetar el límite de 50 líneas por Markdown con `npm run docs:check` (reportando cualquier archivo externo fuera de límite sin borrarlo sin permiso).
- Mantener permisos de solo lectura en `@coordinator`, `@appsec` y `@reviewer-qa`.
- Cero cambios de código de aplicación ni despliegues remotos en esta Spec.

## Asignación de agentes
- `@architect-sdd`: coordinación de gates, `AGENTS.md`, `docs/gobernanza-sdd-agentes.md`, `docs/flujo-spec-driven.md` y `specs/README.md`.
- `@devops`: creación de `.opencode/agents/backend.md` y alineación de perfiles en `.opencode/agents/`.
- `@reviewer-qa` y `@appsec`: verificación de coherencia normativa, permisos de solo lectura y `npm run docs:check`.
