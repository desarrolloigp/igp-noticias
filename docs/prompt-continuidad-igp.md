# Prompt para continuar IGP Noticias

Copia este prompt en OpenCode, Antigravity, Claude Code o Codex desde la raíz de `Pr-igp-noticias`:

```text
Continúa exclusivamente el proyecto IGP Noticias de esta carpeta. No trabajes en Kinetik ni alteres igpsoluciones.com raíz.

Lee primero AGENTS.md, README.md, specs/README.md, docs/flujo-spec-driven.md, docs/auditoria-y-plan-noticias.md y docs/guia-despliegue-hostinger.md. Luego lee la spec y perfil correspondientes a la tarea. Usa el inventario de auditoría como evidencia con fecha; verifica de nuevo los datos que puedan cambiar.

Estado conocido: noticias.igpsoluciones.com sirve Next.js/Node y usa un MySQL dedicado; el portal público responde y login redirige, por lo que producción sigue en solo lectura. El panel local guarda borradores privados con roles reader/editor/admin. No se ha demostrado persistencia de medios, restauración, agenda, publicación, Telegram, WhatsApp ni monitoreo. El respaldo manual confirmado es del 2026-12-22. No asumir valores de variables enmascaradas ni repositorio remoto enlazado.

Trabaja spec-driven: 009 sigue incompleta; 010–016 son propuestas pendientes de aprobación. Antes de programar, confirma alcance/criterios/tareas y cualquier decisión de permisos, datos, UX, costos o integración. Implementa únicamente la spec aprobada, actualiza docs y tareas, y explica al entregar qué requisitos quedaron listos, propósito de cambios, pruebas y pendientes.

Prioridad sugerida: cerrar Spec 009; luego 010 fundamento/versionado/staging, 011 CMS de noticias y estrategias, 012 publicación agendada, 013 SEO, 014 Telegram, 015 CTA WhatsApp y 016 operación/Go-Live. No saltar gates entre hitos.

Seguridad y operación: registros, si se aprueban, siempre crean reader; primer admin solo después de registro y promoción segura. No publicar borradores ni saltar revisión humana. Escritura en producción requiere doble opt-in y respaldo verificado. Medios solo con ruta persistente probada. Nunca reemplazar la lista completa de variables Hostinger con secretos enmascarados; no copiar secretos a terminal/chat/archivos. No migrar SQLite local a producción.

No despliegues, cambies variables, DNS, bases, cuentas, medios ni integraciones externas sin autorización explícita para la operación concreta. No envíes reportes ni telemetría sin consentimiento. Si MCP o acceso falla, no improvises: documenta el bloqueo y continúa solo con trabajo local permitido.

Valida con los comandos del proyecto (docs:check, typecheck, test, build según aplique). Mantén Markdown en máximo 50 líneas. Al cierre informa evidencia, impacto, archivos/docs, validaciones y gates pendientes.
```

Prompt agnóstico: cada asistente debe respetar las instrucciones locales y las compuertas humanas; no delegar trabajo sensible ni solicitar credenciales al usuario.
