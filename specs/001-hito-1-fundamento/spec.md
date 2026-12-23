# 001 — Hito 1: baseline inicial

Estado: baseline local inicial completado. **Supersedido como arquitectura vigente por `specs/002-auth-cms-poc/`**, que define la POC con servidor y SQLite.

## Alcance histórico

La primera iteración construyó una portada y noticias demo responsive con exportación estática, contratos de contenido y normalización de mensajes sin conexión a servicios reales. Esa exportación fue útil como baseline, pero no soportaba cuentas, permisos ni persistencia.

## Evolución acordada

IGP solicitó completar la POC local con autenticación y CRUD. La decisión actual reemplaza `output: "export"` por Next.js Node.js y SQLite local. Los artículos del panel son borradores privados; no se publican ni distribuyen.

Para los requisitos actuales de autenticación y borradores consulta `../002-auth-cms-poc/spec.md`. No uses los criterios históricos de `out/` para validar la versión actual; identifica otras specs mediante `../README.md`.

## Guardrails que siguen vigentes

- Mantener rutas públicas, contenido demo explícito y accesibilidad responsive.
- No guardar mensajes reales, credenciales ni datos de clientes en fixtures o frontend.
- Ingesta Tradeul, publicación en Telegram/WhatsApp/Meta, cambios Hostinger, DNS, repo remoto y producción requieren permisos/aprobaciones fuera de esta POC.
- Toda nota financiera futura requiere atribución y revisión humana; nunca se presenta una alerta como orden de operación.
