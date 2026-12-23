# Plan — 009 Autenticación y CMS en producción

## Enfoque
- Conservar el adaptador MySQL y el esquema ya migrado; revisar consultas/auth/CRUD frente a MySQL antes de activar.
- Separar el opt-in de producción de `IGP_PUBLIC_READ_ONLY`; mantener el bloqueo como valor seguro por defecto.
- Extender el comando de promoción para MySQL sin cambiar el comportamiento local SQLite.
- Exigir configuración de almacenamiento de medios persistente para cargas en producción.
- Preservar el carácter privado de los borradores y las noticias demo públicas.

## Secuencia y controles
1. Añadir criterios, pruebas y configuración de escritura con cierre seguro.
2. Verificar compatibilidad de rutas y roles con MySQL; implementar promoción admin para ambos motores.
3. Configurar y probar almacenamiento persistente y backup/recuperación del MySQL dedicado.
4. Construir y desplegar solo al subdominio; cambiar variables sin reemplazar secretos existentes.
5. Crear/promover admin, probar flujos y confirmar públicamente las rutas y permisos.

## Riesgos / gates
- El MCP de Hostinger reemplaza la lista completa de variables y enmascara secretos; preferir hPanel para añadir flags sin tocar `DB_*`.
- Sin backup de la DB o persistencia de medios demostrable, no habilitar escrituras ni cargas; informar el bloqueo.
- Registro público no incluye verificación/recuperación por correo ni MFA; documentar esta limitación.
- No publicar borradores ni cambiar el feed demo dentro de esta spec.
