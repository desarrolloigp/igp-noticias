# Diseño técnico — spec 005
## Menú
Un botón semántico abre el menú en escritorio/móvil. Debe soportar teclado, Escape, cierre al navegar y foco visible.
- Todos: Noticias, Estrategias, Privacidad.
- Autenticados: Mi perfil y Cerrar sesión; editor/admin: Panel editorial; admin: Usuarios.
- Anónimos: Iniciar sesión y Crear cuenta.

## Editor y almacenamiento
- Tiptap; documento JSON versionado dentro del cuerpo existente; validar en dominio/API.
- Render React por nodos permitidos; no usar HTML arbitrario ni `dangerouslySetInnerHTML`.
- Texto plano existente se lee como párrafos; nuevo formato versionado como bloques.
- Medios en `data/editorial-media/`, fuera de `public/`; SQLite almacena IDs opacos y metadatos.
- Servir medios con sesión/permisos, nunca rutas de archivo del cliente. Perfil solo lee su propio avatar.
- Validar PNG/JPEG/WebP por contenido y tamaño: avatar 2 MiB; imagen editorial 5 MiB y hasta 10 por borrador.
- Barra: H2/H3, negrita, cursiva, subrayado, listas, enlaces HTTP(S)/mailto, cita/recuadro e imágenes alineadas con alt/pie/crédito.
- Aceptar `title` opcional de enlaces Tiptap (máximo 240 caracteres); documento inválido bloquea el guardado. No se decodifican imágenes completas en esta POC.
- Limpiar referencias/archivos huérfanos con alcance restringido al directorio controlado.

## Riesgos y mitigación
- Acceso indebido: sesión, RBAC, IDs opacos y rutas no públicas.
- XSS: esquema JSON cerrado y renderer React; no aceptar HTML del cliente.
- Ruptura de borradores: compatibilidad de texto plano y pruebas con datos anteriores.
- Archivos peligrosos/grandes: inspeccionar contenido y limitar bytes; rechazar SVG.
- Marca incierta: sin fuentes/colores libres; estilos predeterminados.
- Dependencia: verificar compatibilidad y licencia técnica de Tiptap durante implementación.
- Políticas legales continúan en specs 006/007; no añadir consentimiento desde esta spec.
