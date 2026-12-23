# Requisitos — spec 005
## Funcionales
- RF-001: el menú hamburguesa aparece en todos los anchos y muestra acciones permitidas por sesión/rol.
- RF-002: menú operable por teclado; estado accesible, Escape, cierre al navegar y foco visible.
- RF-003: cualquier cuenta gestiona solo su avatar; IDs manipulados no permiten acceder a otras cuentas.
- RF-004: validar tamaño y contenido de imágenes; usar IDs opacos y rutas no públicas.
- RF-005: editores/admins pueden crear/editar texto enriquecido; solo admin elimina borradores.
- RF-006: permitir solo nodos/marcas aprobados; enlaces HTTP(S)/mailto y alt requerido para imágenes.
- RF-007: guardar, recargar y representar contenido sin ejecutar HTML de usuario.
- RF-008: borradores previos de texto plano permanecen legibles y editables; no hay publicación automática.

## No funcionales
- RNF-001: sesión, permisos, validación de origen y contenido se aplican en servidor.
- RNF-002: datos y archivos permanecen locales, fuera de `public/` y excluidos de Git.
- RNF-003: no se introducen solicitudes remotas para medios, fuentes o telemetría.
- RNF-004: menú, editor y vista privada son responsive, usables por teclado y con errores claros.
- RNF-005: la marca provisional no se presenta como identidad oficial.

## Aceptación
- En 320/390/768/1440 px, el menú da acceso sin desbordamiento.
- Reader no accede a funciones editoriales; editor no gestiona usuarios ni elimina; admin conserva permisos.
- Avatar puede cargarse, reemplazarse y quitarse; formatos o tamaños inválidos se rechazan.
- Editor guarda, recarga y previsualiza encabezados, énfasis, listas, citas, enlaces e imágenes con alt/pie/crédito.
- Cada borrador admite hasta 10 imágenes editoriales.
- `javascript:`/`data:` no son navegables; nodos desconocidos se rechazan o representan inertes.
- Pruebas cubren roles, privacidad de medios, límites, enlaces, persistencia, compatibilidad y CRUD.
- Typecheck, tests, build y revisión visual en cuatro anchos pasan; nada se publica externamente.
