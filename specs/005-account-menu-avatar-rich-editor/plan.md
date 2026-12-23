# Plan — spec 005
Estado: implementación y QA local completados. Ver [spec](spec.md), [requisitos](requirements.md) y [diseño](technical-design.md).

## Fases
1. **Inspección y modelo:** revisar shell, perfil, APIs, SQLite, render de borradores y Next docs; especificar formato JSON versionado y compatibilidad texto plano.
2. **Menú global:** extraer enlaces/acciones por rol; accesibilidad, teclado, Escape, cierre al navegar y QA responsive.
3. **Avatares:** validación de contenido/tamaño, almacenamiento local privado, CRUD solo propio, fallback iniciales y limpieza segura.
4. **Editor:** añadir Tiptap; validar nodos/enlaces; cargar medios con alt/pie/crédito; persistir y representar en vista privada.
5. **Verificación:** permisos reader/editor/admin, enlaces no seguros, archivos inválidos, compatibilidad, vista de teclado y 320/390/768/1440 px.
6. **Cierre:** completado; docs ≤50 líneas, typecheck, 19 tests, build y QA visual/API local satisfactorios.

## Dependencias
- Menú puede avanzar sin editor; avatar y editor comparten política de medios y almacenamiento local.
- Editor requiere contrato, validación y renderer acordados antes de persistir contenido.
- Specs legales 006/007 siguen fuera; no se modificó producción ni se enviaron datos externos.

## Riesgos
- XSS: esquema JSON cerrado y renderer React, sin HTML arbitrario.
- Acceso a medios: rutas protegidas, sesión/RBAC, IDs opacos y ubicación fuera de `public/`.
- Compatibilidad: interpretar texto previo como párrafos y probar borradores existentes.
- Archivos no válidos: validar bytes y límites; sin SVG.
- No realizar cambios en producción ni llamadas externas.
