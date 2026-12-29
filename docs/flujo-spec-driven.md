# Flujo Spec-Driven de IGP Noticias

Este flujo aplica a OpenCode, Claude, Codex y GitHub Copilot. `AGENTS.md` contiene la política normativa; esta guía describe cómo aplicarla a cada cambio.

## Antes de implementar (3 Gates obligatorios)

1. Lee `AGENTS.md`, `specs/README.md`, `docs/gobernanza-sdd-agentes.md` y la spec pertinente.
2. **Gate 1 (`spec.md`):** fija propósito, requisitos, restricciones y DoD; detente hasta aprobación explícita (`APPROVED`).
3. **Gate 2 (`plan.md`):** fija arquitectura, contratos, riesgos y asignación de agentes; detente hasta aprobación explícita (`APPROVED`).
4. **Gate 3 (`tasks.md`):** divide en tareas atómicas (`T-01`, `T-02`, …) por fase y agente; detente hasta aprobación explícita (`APPROVED`) antes de editar código.
5. Para correcciones pequeñas en una capacidad existente, actualiza su spec/tareas sin abrir una spec innecesaria.

## Durante la implementación

- Implementa solo tareas cubiertas por los criterios acordados y conserva el comportamiento fuera del alcance.
- Actualiza los documentos directamente afectados junto con el cambio; no mantengas instrucciones contradictorias por herramienta.
- Mantén el estado de tareas actualizado. No declares una tarea completa sin validar sus criterios.
- Pide autorización explícita antes de operaciones destructivas, cambios remotos, despliegues, publicación, integración externa o transmisión de datos/telemetría.

## Al cerrar

- Ejecuta las pruebas, typecheck, build u otras validaciones que correspondan a los criterios; documenta limitaciones cuando una validación no aplique o no sea posible.
- Actualiza `specs/README.md` cuando cambie el inventario o estado de las especificaciones.
- Informa al usuario de los cambios importantes y su impacto, archivos y documentación afectados, validaciones realizadas y decisiones pendientes.
- Mantén cada Markdown propio en 50 líneas máximo; usa `npm run docs:check` y divide el contenido largo en documentos enlazados.

## Explicación al entregar una spec

Al cerrar o entregar una spec, incluye siempre:

1. Enlaces a `spec.md`, `plan.md` y `tasks.md` actualizados.
2. Resumen claro y verificable: requisitos implementados, cambios principales, validaciones ejecutadas, URL local de prueba (`http://127.0.0.1:4173`) y pendientes/exclusiones.
3. Tabla obligatoria de transparencia (`| Agente | Rol | Trabajo / Entregables Realizados | Skills / Estándares Utilizados |`), reportando solo agentes y skills reales.
4. Próximo paso sugerido (iterar en local o nueva Spec para BD/despliegue).

## Referencias actuales

- Índice: `specs/README.md` · Política: `AGENTS.md` · Gobernanza SDD/agentes: `docs/gobernanza-sdd-agentes.md`.
- Proceso Spec-Driven: `specs/003-spec-driven-workflow/` y `specs/019-sdd-multiagent-governance/`.
