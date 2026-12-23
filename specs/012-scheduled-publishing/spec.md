# 012 — Agendamiento y publicación
Estado: propuesta pendiente de aprobación.

## Objetivo
Completar la publicación programada del H2/H3 con consistencia, idempotencia y supervisión operativa.

## Alcance
- Agendar noticias/estrategias aprobadas en zona horaria confirmada por IGP.
- Procesar con cron/worker que Hostinger soporte y demuestre; no asumir procesos persistentes.
- Registrar intentos, estado, error y última ejecución; prevenir publicaciones duplicadas.
- Reintentos acotados, alertas operativas y mecanismo seguro de cancelación.

## Restricciones
- Solo publica items aprobados; no generación o distribución sin revisión humana.
- No habilitar producción hasta probar locking, concurrencia, desfase horario y rollback.

## Aceptación
- [ ] Una tarea aprobada se publica una sola vez en la hora esperada.
- [ ] Reintentos y fallas no duplican ni saltan estados.
- [ ] Cancelar/reprogramar queda auditado y autorizado.
- [ ] Zona horaria, retención y soporte del scheduler están documentados.
- [ ] Demo end-to-end aprobada por IGP en staging.
