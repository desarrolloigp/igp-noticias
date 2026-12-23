# Inventario inicial — spec 007
Requiere validación de IGP; no es declaración exhaustiva ni texto legal.

## Observado en la POC
- Usuarios: nombre, correo, rol, hash de contraseña, ID y fecha de creación.
- Sesiones: hash del token y expiración.
- Seguridad: contadores de intentos fallidos.
- Contenido: borradores, autor/metadatos; DB SQLite local.
- No hay país, aceptación de políticas, correo, analytics ni proveedor de identidad.

## Por confirmar
- Logs técnicos efectivamente generados por el runtime.
- Avatar y medios editoriales si se implementa spec 005; finalidad, metadatos y retención.
- País y eventos versionados de documentos si se aprueban specs 006/007.
- Destinatarios, proveedores, transferencias y ubicación de cualquier hosting futuro.
- Finalidad, base, retención, acceso, borrado y canal operativo para derechos.

No afirmar almacenamiento futuro local al país del usuario. No agregar IP/geolocalización, documento nacional u otros datos sin necesidad y autorización.
