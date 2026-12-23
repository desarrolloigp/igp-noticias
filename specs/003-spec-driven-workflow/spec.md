# 003 — Flujo Spec-Driven y comunicación de cambios

Estado: aprobado por IGP para el trabajo futuro de este proyecto.

## Problema y objetivo

IGP requiere que el trabajo futuro se haga contra especificaciones explícitas, que la documentación permanezca alineada y que los cambios importantes se comuniquen antes de ejecutarlos cuando impliquen una decisión o autorización.

## Alcance

- Aplicar un flujo Spec-Driven común a OpenCode, Claude, Codex y GitHub Copilot.
- Mantener alcance, requisitos, exclusiones y criterios verificables antes de implementar.
- Mantener plan y tareas trazables junto a cada spec.
- Actualizar la documentación relacionada y comunicar validaciones e impacto.

## Requisitos

- RF-001: ninguna implementación empieza sin identificar una spec existente pertinente o crear una spec nueva para una capacidad independiente.
- RF-002: cada spec contiene alcance, exclusiones y criterios de aceptación verificables.
- RF-003: el plan y las tareas corresponden a los criterios; las dependencias solo se registran cuando existen realmente.
- RF-004: los cambios que excedan la spec o requieran una decisión importante se comunican al usuario y esperan confirmación antes de ejecutarse.
- RF-005: la documentación directamente afectada se actualiza con el cambio y no contradice la fuente compartida.
- RF-006: las tareas solo se marcan completas tras verificar sus criterios y validaciones correspondientes.
- RF-007: el cierre informa cambios importantes, impacto, documentación/archivos, validaciones y decisiones pendientes.
- RF-008: no se transmite telemetría ni se envían reportes externos sin autorización explícita previa.
- RF-009: al entregar una spec, el usuario recibe una explicación en lenguaje claro de los requisitos y comportamientos implementados, los cambios principales, las validaciones y cualquier pendiente o exclusión; no basta con informar el estado o compartir enlaces.
- RF-010: cada archivo Markdown propio del proyecto contiene como máximo 50 líneas; el contenido amplio se separa en archivos enlazados y se verifica automáticamente.

## Cambios que requieren aviso previo

Incluyen modificaciones sustanciales de alcance, experiencia de usuario, arquitectura, permisos, seguridad o datos; costos; integraciones; acciones remotas; publicación; despliegues; operaciones destructivas y transmisión externa de información. Si la petición ya autoriza claramente una acción concreta, no se vuelve a pedir la misma aprobación; cualquier extensión requiere consulta.

## Criterios de aceptación

- `AGENTS.md` es la política compartida y los asistentes consultan el índice de specs.
- README, instrucciones de cada herramienta y todos los perfiles indican el mismo flujo.
- Existe una spec de este proceso con plan y tareas trazables.
- Para trabajos futuros se comunica qué spec/tareas cubren el cambio y se actualizan los documentos relacionados.
- Cada entrega de spec explica qué quedó hecho, qué validaciones pasaron y qué sigue pendiente, en una forma comprensible sin abrir la documentación técnica.
- `npm run docs:check` pasa y detecta cualquier Markdown propio que exceda 50 líneas.
