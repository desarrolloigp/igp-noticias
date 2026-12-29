# Gobernanza SDD y equipo multi-agente

Complementa `AGENTS.md` y `docs/flujo-spec-driven.md` para todas las futuras iteraciones del proyecto.

## 3 Gates obligatorios antes de editar código
1. **Gate 1 — `specs/<id>-<nombre>/spec.md`:** propósito, requisitos funcionales y no funcionales, restricciones y criterios de aceptación (DoD). Presentar opciones con recomendación y **detenerse** hasta aprobación explícita (`APPROVED`).
2. **Gate 2 — `plan.md`:** arquitectura técnica, archivos/componentes, contratos de datos/BD, rendimiento/seguridad y asignación de agentes/skills. **Detenerse** hasta aprobación explícita (`APPROVED`).
3. **Gate 3 — `tasks.md`:** tareas atómicas (`T-01`, `T-02`, ...) por fase y agente. **Detenerse** hasta aprobación explícita (`APPROVED`) antes de instalar dependencias o editar código.

## Regla de entorno (Local-first)
- Toda implementación y verificación corre 100 % en local (`http://127.0.0.1:4173`).
- No desplegar a producción ni provisionar BD productiva hasta revisión local y nueva Spec aprobada.

## Catálogo de 8 roles (6 SDD + 2 específicos de IGP)
| Agente | Rol y responsabilidad |
|---|---|
| `@architect-sdd` / `@coordinator` | Gobernanza de 3 gates, coherencia técnica y consolidación (no edita código). |
| `@backend` | APIs, contratos de servidor, auth, sesiones, SQLite/MySQL y migraciones. |
| `@frontend` | UX/UI, componentes, accesibilidad, rendimiento y responsive (móvil/tablet/PC). |
| `@devops` | Dependencias, entorno local, build, perfiles, backup/rollback y despliegues autorizados. |
| `@appsec` | Solo lectura: auditoría de seguridad, cero secretos, sanitización y cumplimiento. |
| `@reviewer-qa` | Solo lectura: `typecheck`, `test`, `build`, QA funcional/visual local y LCP/TTFB. |
| `@editorial` | Rol IGP: curaduría, atribución, revisión humana y límites de contenido financiero. |
| `@ingestion` | Rol IGP: contratos de ingesta trazable, normalización e idempotencia. |

## Reporte final obligatorio en cada entrega
1. Enlaces a `spec.md`, `plan.md` y `tasks.md` actualizados.
2. Resumen técnico verificable (comandos, resultados y URL local de prueba).
3. Tabla exacta (solo agentes y skills que realmente intervinieron, sin inventar):
   `| Agente | Rol | Trabajo / Entregables Realizados | Skills / Estándares Utilizados |`
4. Próximo paso sugerido (iterar en local o abrir nueva Spec de BD/despliegue).
