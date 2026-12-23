# Plan — 003 Flujo Spec-Driven

## Diseño

- Mantener `AGENTS.md` como fuente normativa única.
- Usar `specs/README.md` para identificar el estado y propósito de cada spec.
- Documentar el proceso práctico en `docs/flujo-spec-driven.md`.
- Mantener README y las instrucciones de cada asistente como punteros coherentes, sin copiar lógica divergente.

## Secuencia

1. Acordar alcance y criterios en la spec pertinente.
2. Registrar el enfoque, riesgos y tareas antes de editar la implementación.
3. Ejecutar solo el trabajo autorizado y actualizar documentos afectados.
4. Validar criterios y marcar tareas completas con evidencia.
5. Informar impacto, archivos/documentación, pruebas y decisiones pendientes.
6. Al entregar una spec, explicar en lenguaje claro los comportamientos implementados, el propósito de los cambios principales, los resultados de validación y cualquier trabajo pendiente o fuera de alcance.
7. Limitar los Markdown del proyecto a 50 líneas, separando el contenido extenso en documentos enlazados y validándolo con `npm run docs:check`.

## Riesgos y gates

- Exceso de formalidad para cambios pequeños: actualizar la spec existente y crear una tarea acotada en vez de abrir una spec innecesaria.
- Alcance ambiguo: informar y preguntar antes de implementar la parte que cambia comportamiento, permisos, datos o sistemas externos.
- Telemetría o reportes externos: desactivar o evitar su envío hasta obtener autorización explícita.
