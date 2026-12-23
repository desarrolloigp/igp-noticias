# 011 — CMS de noticias y estrategias
Estado: propuesta pendiente de aprobación.

## Objetivo
Completar H2 con contenido editorial estructurado y ciclo de revisión para noticias y estrategias.

## Alcance
- Separar noticia y estrategia; estrategia incluye activo, entrada, objetivo, gestión de riesgo y contexto.
- Añadir estados borrador, revisión, programado, publicado y archivado, con historial mínimo de cambios.
- Clasificación por activo/categoría; medios con alt, atribución y almacenamiento seguro.
- Mantener autorización reader/editor/admin existente y publicar solo por aprobación humana.

## Fuera de alcance
- Ingesta automática con publicación, señales financieras, recomendaciones o promesas de rentabilidad.
- Migrar contenido real o exponer borradores del CMS actual.

## Aceptación
- [ ] Editor y admin crean/editan noticias y estrategias con validación server-side.
- [ ] Transiciones de estado y permisos son verificadas en pruebas.
- [ ] Auditoría registra actor, hora y cambios relevantes.
- [ ] Medios están persistidos, atribuidos y protegidos.
- [ ] IGP aprueba demo end-to-end en staging antes del siguiente hito.
