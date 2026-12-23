# Plan — 012 Agendamiento

1. Confirmar zona horaria, ventanas, reglas de edición y quién puede programar.
2. Probar opciones nativas de cron/worker del plan Hostinger y límites de ejecución.
3. Diseñar jobs idempotentes, locking, backoff y estados persistentes.
4. Implementar ejecución segura y logs sin secretos/datos innecesarios.
5. Simular concurrencia, reinicio, retraso horario, error de canal y rollback en staging.

## Gate
No elegir VPS, n8n ni servicio de terceros sin demostrar necesidad y obtener aprobación.
