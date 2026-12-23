# 005 — Menú, avatar y editor enriquecido
Estado: implementación y verificación completadas en la POC local; sin despliegue.

## Contexto
- La spec 004 completó perfil con nombre editable; avatar quedó fuera.
- El editor actual usa texto plano y guarda `body` en SQLite. No hay medios editoriales.
- Los borradores son privados. No hay publicación ni distribución.

## Objetivo y alcance
Reunir navegación y acciones de cuenta en un menú hamburguesa global, permitir avatar personal y ofrecer edición enriquecida segura de borradores. Preservar permisos, compatibilidad con textos existentes y operación local.
- Menú en escritorio y móvil; acciones visibles según rol.
- Perfil para cargar, reemplazar y quitar avatar; iniciales como fallback.
- Editor para enlaces, estilos tipográficos, bloques e imágenes/ilustraciones locales.
- Vista privada debe representar el contenido nuevo y mantener legibles los borradores anteriores.
- No modificar ni transmitir contenido fuera del entorno local.

## Decisiones aprobadas
- “Formas” significa bloques editoriales y alineación de imágenes; no dibujo vectorial libre.
- Usar Tiptap; estilos predefinidos, sin fuentes o colores arbitrarios.
- Avatar: PNG/JPEG/WebP, 2 MiB máximo; imágenes editoriales: mismos formatos, 5 MiB máximo.
- Limitar cada borrador a 10 imágenes editoriales para acotar almacenamiento local.
- Specs 006 y 007 contienen por separado términos y privacidad; no se implementan aquí.

## Fuera de alcance
- Hostinger, `igpsoluciones.com`, Kinetik, despliegues y servicios externos.
- Publicación, programación, distribución, cambios de correo/contraseña/rol o permisos.
- SVG, HTML/CSS arbitrario, dibujo libre, imágenes remotas y estilos de marca no aprobados.
- Redacción o certificación legal; contenidos demo permanecen sin cambios.

## Detalle y estado
- Requisitos y criterios: [requirements.md](requirements.md).
- Diseño técnico y riesgos: [technical-design.md](technical-design.md).
- Secuencia: [plan.md](plan.md); tareas: [tasks.md](tasks.md).
IGP autorizó el alcance. Cualquier ampliación requiere actualizar la spec y consultar de nuevo.
