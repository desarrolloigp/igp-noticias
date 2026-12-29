# 019 — Gobernanza SDD estricta y equipo multi-agente

Estado: APPROVED (Gate 1 aprobado — Opción A, preservando roles existentes del proyecto).

## Propósito
Acoplar la metodología **Spec-Driven Development (SDD)** de 3 gates obligatorios, estructura de 6 agentes especializados, validación 100% local previa y tabla obligatoria de transparencia sobre la gobernanza existente (`AGENTS.md`, `specs/003-spec-driven-workflow/`, `docs/flujo-spec-driven.md`).

## Requisitos funcionales
- RF-001 (3 Gates estrictos): ninguna edición de código inicia sin aprobación explícita secuencial de `spec.md` (Gate 1) → `plan.md` (Gate 2) → `tasks.md` (Gate 3), marcando `APPROVED` en cada artefacto aprobado.
- RF-002 (Roles acoplados): estandarizar los 6 roles SDD (`@architect-sdd`/`@coordinator`, `@backend`, `@frontend`, `@devops`, `@appsec`, `@reviewer-qa`) preservando los 2 roles específicos existentes de IGP (`@editorial` y `@ingestion`).
- RF-003 (Local-first): toda implementación y verificación corre en local (`http://127.0.0.1:4173`); no desplegar a producción ni provisionar BD productiva sin revisión local y nueva Spec aprobada.
- RF-004 (Reporte obligatorio): cada entrega incluye enlaces a `spec.md`/`plan.md`/`tasks.md`, resumen técnico verificable, tabla exacta `| Agente | Rol | Trabajo / Entregables Realizados | Skills / Estándares Utilizados |` y próximo paso.

## Requisitos no funcionales y restricciones
- Preservar intactas las reglas vigentes de seguridad, auth, contenido financiero, aislamiento de producción y límite de 50 líneas por Markdown (`npm run docs:check`).
- Mantener compatibilidad con las specs 001–018 ya registradas en `specs/README.md`.
- Reportar únicamente agentes y skills que intervinieron realmente, sin inventar.

## Criterios de aceptación (Definition of Done)
- [x] `AGENTS.md`, `docs/gobernanza-sdd-agentes.md`, `docs/flujo-spec-driven.md` y `specs/README.md` reflejan los 3 gates, 8 roles acoplados, regla local-first y reporte obligatorio sin contradicciones.
- [x] Perfiles de agentes en `.opencode/agents/` alineados a los 8 roles conservando `@editorial` e `@ingestion`.
- [x] Todos los Markdown gestionados del proyecto cumplen ≤ 50 líneas (`PLAN-n8n-espejo-telegram.md` de 451 líneas queda reportado aparte).
- [x] Próximas iteraciones y specs aplican los 3 gates y la tabla de transparencia.
