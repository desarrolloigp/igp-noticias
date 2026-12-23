# Flujo Spec-Driven de IGP Noticias

Este flujo aplica a OpenCode, Claude, Codex y GitHub Copilot. `AGENTS.md` contiene la política normativa; esta guía describe cómo aplicarla a cada cambio.

## Antes de implementar

1. Lee `AGENTS.md`, `specs/README.md` y la documentación relacionada.
2. Busca una spec existente que cubra exactamente la petición. Si existe, actualízala; si es una capacidad independiente, crea una carpeta numerada `specs/<id>-<nombre>/`.
3. Registra el problema, alcance, exclusiones, requisitos, restricciones y criterios de aceptación verificables en `spec.md`.
4. Define el enfoque técnico y riesgos en `plan.md`; divide el trabajo en tareas acotadas con responsable y estado en `tasks.md`. Registra dependencias solo cuando sean reales.
5. Si faltan decisiones importantes o se propone cambiar el alcance, UX, arquitectura, permisos, seguridad, datos o integraciones, informa al usuario y espera su decisión antes de continuar con esa parte.

Para una corrección pequeña dentro de una capacidad existente, basta con añadir el criterio y la tarea a su spec actual; no abras una spec nueva si no aporta separación útil.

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

Al cerrar o entregar una spec, acompaña los enlaces a la documentación con un resumen en lenguaje claro que indique:

1. Qué comportamientos o requisitos quedaron implementados y cómo se reflejan en el producto.
2. Qué cambios principales se hicieron y el propósito de los archivos o áreas afectados.
3. Qué validaciones se ejecutaron y sus resultados.
4. Qué criterios siguen pendientes, limitaciones existen o aspectos quedaron fuera de alcance.

Si la spec queda parcial, indica el estado real y el trabajo pendiente; no la presentes como completada. El resumen debe ser comprensible sin tener que abrir la spec ni leer logs.

## Referencias actuales

- Índice y estado: `specs/README.md`.
- Política compartida: `AGENTS.md`.
- POC de autenticación y borradores: `specs/002-auth-cms-poc/`.
- Registro del proceso Spec-Driven: `specs/003-spec-driven-workflow/`.
