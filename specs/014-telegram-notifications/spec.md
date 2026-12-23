# 014 — Avisos a Telegram
Estado: propuesta pendiente de aprobación.

## Objetivo
Notificar al canal IGP sobre contenido publicado y aprobado, con enlace y resumen atribuible.

## Alcance
- Bot/canal confirmados por IGP, credenciales en secret store y destinatarios autorizados.
- Mensaje resumido con activo/categoría/fuente y URL pública canónica.
- Entrega idempotente, respuesta trazable, reintento acotado y estado de fallo.

## Restricciones
- No usar chats/canales no autorizados ni distribuir mensajes fuente protegidos.
- No emitir alertas de inversión, señales ni contenido antes de aprobación humana.
- No enviar pruebas reales al canal sin autorización operacional explícita.

## Aceptación
- [ ] Secretos nunca se exponen en logs o cliente.
- [ ] Una publicación produce como máximo un aviso por destino.
- [ ] Fallos se registran y pueden recuperarse sin duplicar envío.
- [ ] IGP aprueba contenido y prueba controlada del canal.
