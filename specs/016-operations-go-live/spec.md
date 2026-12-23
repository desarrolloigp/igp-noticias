# 016 — Operación y Go-Live
Estado: propuesta pendiente de aprobación.

## Objetivo
Completar seguridad operativa y transición a uso público con aprobación IGP.

## Alcance
- Monitoreo de disponibilidad/rutas y revisión de logs compatible con Hostinger.
- Política, frecuencia, retención y prueba de restauración de backup.
- Checklist de release, rollback, incidentes, capacitación y manual operativo.
- Validación de HTTPS, headers, permisos y rutas críticas antes de publicación.

## Restricciones
- No prometer SLA contractual; el documento fuente marca sus condiciones como propuestas.
- No habilitar distribución real, gasto recurrente ni monitoreo externo sin aprobación.
- Monitoreo HTTP no se considera prueba de salud de workers/canales.

## Aceptación
- [ ] Restauración de prueba y rollback documentados y verificados.
- [ ] Umbrales, responsables, canales y horarios aprobados por IGP.
- [ ] Pruebas de seguridad, accesibilidad y rutas críticas pasan.
- [ ] Go-Live tiene aprobación escrita de contenidos e infraestructura.
