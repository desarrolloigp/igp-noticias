# 011 — CMS de noticias y estrategias
Estado: aprobada y en implementación (2026-12-23).

## Objetivo
Completar H2 con contenido editorial estructurado y ciclo de revisión para noticias y estrategias.

## Alcance
- Separar noticia (`news`) y estrategia (`strategy`); estrategia incluye activo, zona de entrada, objetivo, gestión de riesgo y atribución (opcionales en borrador; obligatorios al pasar a revisión/programado/publicado).
- Añadir estados `draft`, `review`, `scheduled`, `published` y `archived`, con historial de auditoría (`article_audit_logs`).
- RBAC: `editor` crea/edita y envía a `review`; solo `admin` aprueba y pasa a `scheduled`, `published` o `archived`.
- Mostrar contenido `published` en `/`, `/news/` y `/strategies/`; borradores siguen privados y el contenido demo solo aparece como respaldo si no hay publicaciones.

## Fuera de alcance
- Ingesta automática con publicación, señales financieras, recomendaciones o promesas de rentabilidad.
- Migrar contenido real o exponer borradores del CMS actual.

## Aceptación
- [ ] Editor y admin crean/editan noticias y estrategias con validación server-side.
- [ ] Transiciones de estado y permisos son verificadas en pruebas.
- [ ] Auditoría registra actor, hora y cambios relevantes.
- [ ] Medios están persistidos, atribuidos y protegidos.
- [ ] IGP aprueba demo end-to-end en staging antes del siguiente hito.
