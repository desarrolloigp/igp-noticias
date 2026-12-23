# Plan — 014 Telegram

1. Confirmar bot, canal, administradores, idioma y plantilla aprobada.
2. Definir mínimos de datos, atribución, moderación y retención de logs.
3. Integrar envío server-side con secretos fuera del repositorio.
4. Aplicar clave idempotente y estados de entrega/reintento.
5. Probar con destino de staging, luego solicitar aprobación antes de mensaje real.

## Gate
Crear bot, cambiar permisos o enviar mensajes requiere autorización explícita y específica.
