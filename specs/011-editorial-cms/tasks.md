# Tareas — Spec 011

- [x] Definir campos/taxonomía de noticia y estrategia con IGP.
- [x] Definir estados, transiciones y aprobador editorial (`admin` publica/archiva; `editor` envía a revisión).
- [x] Crear migraciones y modelos tipados (`002-editorial-cms.sql`, SQLite y `src/domain/managed-article.ts`).
- [x] Implementar CRUD protegido, formularios y auditoría (`article_audit_logs` y `/api/articles/[id]/audit`).
- [x] Definir y verificar almacenamiento seguro de imágenes (privadas en borrador; visibles en artículos publicados).
- [x] Añadir publicación pública solo tras revisión humana (`/`, `/news/`, `/strategies/`).
- [ ] Probar CRUD/RBAC y aprobación en staging.

## Estado
Implementada y verificada localmente (2026-12-23). Pendiente: desplegar en `staging-noticias.igpsoluciones.com` (aplicando `002-editorial-cms.sql` en `u202082421_igpstg`) y aprobación end-to-end de IGP en staging.
