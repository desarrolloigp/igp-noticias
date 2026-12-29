# Índice de especificaciones

Consulta la spec que corresponde al alcance pedido; no asumas que una spec implementada autoriza cambios adicionales.

| ID | Especificación | Estado | Uso |
|---|---|---|---|
| 001 | [Hito 1 — fundamento](001-hito-1-fundamento/) | Histórica / baseline | Contexto de la primera POC; no usar como arquitectura actual. |
| 002 | [Autenticación y CMS local](002-auth-cms-poc/) | Implementada | Contrato del comportamiento actual de registro, roles, sesiones y borradores. |
| 003 | [Flujo Spec-Driven](003-spec-driven-workflow/) | Aprobada / vigente | Reglas de especificación, documentación, validación y comunicación de cambios. |
| 004 | [Revisión frontend y perfil](004-review-frontend-profile/) | Completa | Auditoría profesional de la UI y perfil propio con edición de nombre visible. |
| 005 | [Menú de cuenta, avatar y editor enriquecido](005-account-menu-avatar-rich-editor/) | Implementada y verificada localmente | Menú por rol, avatar propio y editor enriquecido para borradores privados; sin despliegue ni integraciones. |
| 006 | [Términos y condiciones por jurisdicción](006-terms-and-conditions-by-jurisdiction/) | Propuesta pendiente de aprobación | Requisitos técnicos para términos versionados por país, aceptación y alcance Colombia/Bolivia/Argentina/EE. UU.; textos legales pendientes. |
| 007 | [Privacidad y tratamiento de datos](007-privacy-and-data-treatment-by-jurisdiction/) | Propuesta pendiente de aprobación | Inventario, políticas separadas y aceptación de privacidad/tratamiento por jurisdicción; revisión legal requerida. |
| 008 | [Publicación Hostinger y preparación de base de datos](008-hostinger-publication-and-database-readiness/) | Aprobada para implementación por etapas | Portal de solo lectura en subdominio, MySQL antes de publicar y preservación del dominio raíz; aprovisionamiento y despliegue requieren autorización operativa adicional. |
| 009 | [Autenticación y CMS en producción](009-production-auth-cms/) | Completa | Habilitación protegida de login, registro, perfiles, roles y borradores privados en `noticias.igpsoluciones.com`, sin referencias visibles a POC. |
| 010 | [Fundamento reproducible y staging](010-project-foundation/) | Aprobada / en progreso | Versionado privado, arquitectura, staging aislado, respaldo/restauración y QA visual. |
| 011 | [CMS de noticias y estrategias](011-editorial-cms/) | Aprobada / en implementación | Modelos editoriales, estados, revisión humana, medios y auditoría mínima. |
| 012 | [Agendamiento y publicación](012-scheduled-publishing/) | Propuesta pendiente | Cron/worker según capacidades comprobadas, zona horaria, idempotencia y reintentos. |
| 013 | [SEO y Agent-Ready Web](013-seo-discovery/) | Implementada en local | Metadatos, sitemap, robots (`Content-Signal`), JSON-LD, `llms.txt`, WebMCP y server-card. |
| 014 | [Canal Telegram (IGP Noticias · En Vivo)](014-telegram-notifications/) | Implementada en local / n8n externo activo | Acceso global y botón opcional por artículo (`show_telegram_cta`); flujo n8n operado externamente por IGP; pendiente despliegue de `NEXT_PUBLIC_TELEGRAM_CHANNEL_URL`. |
| 015 | [CTA contextual de WhatsApp](015-whatsapp-cta/) | Propuesta pendiente | Enlace prellenado; sin envío automático ni número no aprobado. |
| 016 | [Operación y Go-Live](016-operations-go-live/) | Propuesta pendiente | Monitoreo, restauración, rollback, capacitación y aceptación de lanzamiento. |
| 017 | [Verificación de correo y recuperación](017-email-auth-verification-recovery/) | Completa | Toggle de contraseña, consentimiento legal, verificación SMTP y recuperación de contraseña. |
| 018 | [Integración dominio raíz y staging](018-root-domain-integration-and-staging-cleanup/) | Aprobada / pendiente aprobación Wilver (Fase B) | Respaldo e integración `/news` en `igpsoluciones.com`, `"Educación"`, `noticias` como staging y retiro de `staging-noticias`. |
| 019 | [Gobernanza SDD estricta y multi-agente](019-sdd-multiagent-governance/) | Completa / vigente | 3 gates obligatorios (`spec`→`plan`→`tasks`), 8 roles acoplados (6 SDD + `@editorial`/`@ingestion`), local-first y tabla de transparencia. |
| 020 | [Control de cambios integrales](020-noticias-change-control/) | Implementada y desplegada en `noticias` | 12 mejoras: luz cursor, Finnhub proxy, modal sobre header, sin hamburguesa, legal LATAM, contacto, panel editorial y editar/eliminar usuarios. |

Cada spec enlaza sus requisitos/diseños complementarios. Para capacidades nuevas, crea carpeta con el siguiente ID, `spec.md`, `plan.md`, `tasks.md` y entrada en este índice; actualiza spec/tareas antes de cambiar una capacidad existente.
