# Auditoría Hostinger y plan del portal IGP

## Alcance y fecha
Revisión de solo lectura el 2026-12-23, contrastada con `Plan_Trabajo_IGP_Modulo_Noticias_Automatizado_v2.docx`, con el estado del proyecto y la evidencia accesible. No se modificó Hostinger, el sitio, DNS ni servicios externos.

## Hallazgos verificados
- `noticias.igpsoluciones.com` está habilitado como app Node.js en un directorio de subdominio aislado; HTTPS y `/`, `/news/` devuelven 200.
- `/login/` devuelve 307 hacia noticias: auth continúa deshabilitada en producción. El sitio raíz respondió 200.
- Hostinger muestra las claves de DB/MySQL y `IGP_PUBLIC_READ_ONLY`, pero enmascara valores; no puede inferirse el valor actual. No aparecen `IGP_PRODUCTION_WRITES_AUTHORIZED` ni `IGP_MEDIA_PATH`.
- La CLI confirmó presencia de app Node; la última consulta de entorno mostró las claves secretas enmascaradas. El MCP falló al consultar snapshots durante esta auditoría.
- El respaldo manual de cuenta y el snapshot de MySQL dedicado se confirmaron el 2026-12-22; el respaldo incluyó también la DB raíz. No restaurar la DB raíz por error.
- La vista del proyecto contiene CMS de borradores y autenticación/roles local. No se hallaron modelos/endpoints de agenda, estados de publicación ni integraciones activas Telegram/WhatsApp.
- El esquema actual de artículos contiene título, resumen, cuerpo y categoría; no ficha de estrategia con entrada/objetivo/riesgo, estados programados/publicados, ni bitácora completa.
- No aparece repositorio Git en el directorio de trabajo; la vinculación a repositorio privado en Hostinger no está verificada.

## Brechas contra la hoja de ruta v2
1. **Fundamento:** fuente versionada, staging independiente, decisión formal de runtime/cron, inventario seguro de variables, restauración probada y aprobación visual.
2. **CMS:** terminar auth/MySQL, promoción del primer admin, campos específicos de estrategia, revisión/archivo, auditoría de cambios y almacenamiento durable.
3. **Automatización:** agenda con zona horaria, worker/cron, idempotencia/reintentos, distribución Telegram aprobada, CTA contextual WhatsApp, SEO, monitoreo y manual de rollback.
4. **Operación:** responsable/editor/aprobador, zona horaria, número/consentimiento WhatsApp, bot/canal Telegram y reglas de publicación aún deben definirse.

## Orden propuesto
| Etapa | Spec | Resultado / gate |
|---|---|---|
| Cerrar acceso/infra | 009 | Despliegue, backup, medios y roles verificados; producción no cambia hasta completar el gate. |
| Fundamento reproducible | 010 | Git privado, staging, inventario y restauración probada; aprobación de arquitectura. |
| CMS editorial | 011 | Noticias/estrategias con campos y ciclo editorial; demo aprobada por IGP. |
| Publicación agendada | 012 | Zona horaria, cola/cron idempotente y aprobación humana antes de publicar. |
| Descubribilidad | 013 | Metadata, sitemap, robots, JSON-LD y pruebas de URL. |
| Telegram | 014 | Integración solo tras aprobación de bot/canal, secretos y formato. |
| WhatsApp | 015 | Enlace contextual prellenado; no envío automático ni exposición de número sin aprobación. |
| Operación/Go-Live | 016 | Backups/restauración, monitoreo, rollback, capacitación y aceptación escrita. |

El documento estima 15 jornadas / 120 horas; es una estimación de la propuesta, no un compromiso ni cronograma aprobado. Cada hito debe demostrarse y aprobarse antes del siguiente.
