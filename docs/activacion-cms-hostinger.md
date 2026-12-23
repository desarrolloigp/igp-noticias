# Activación de cuentas y CMS en Hostinger

## Antes de cambiar variables
- Spec 009 está verificada localmente, pero el despliegue no se ejecutó: Hostinger MCP agotó tiempo el 2026-12-22.
- No habilites escritura hasta confirmar que la nueva versión está desplegada.
- Hay backup manual de la cuenta que incluye la DB `u202082421_fpVR3`; no restaures la DB raíz.

## Configuración en hPanel
1. Abre la app Node.js de `noticias.igpsoluciones.com` y su configuración de variables.
2. Conserva todas las variables existentes, en especial `DB_*` y `DATABASE_URL`; agrega/edita claves, no reemplaces toda la lista.
3. Crea una carpeta escribible y persistente fuera del directorio de despliegue. Configura `IGP_MEDIA_PATH` con su ruta absoluta comprobada.
4. Mantén `IGP_DATABASE_DRIVER=mysql` y `NEXT_TELEMETRY_DISABLED=1`.
5. Activa registro/login con `IGP_PUBLIC_READ_ONLY=false` e `IGP_PRODUCTION_WRITES_AUTHORIZED=true`; guarda y reinicia/reconstruye.

## Cuenta y verificación
1. Registra el correo que el usuario confirmó para el primer admin; usa una contraseña única, no la compartas.
2. Todos los registros públicos empiezan como `reader`; después del registro, promueve la cuenta con `npm run auth:promote -- correo@ejemplo.com`.
3. Ejecuta el comando desde un terminal que tenga disponibles las variables MySQL del runtime. Si no las hereda, detente; no pegues secretos ni edites SQL manualmente.
4. Verifica inicio/cierre de sesión, perfil/avatar, creación/edición, y que solo `admin` elimine artículos o gestione roles.
5. Confirma que los borradores no aparecen en el portal público y que los medios sobreviven a un nuevo despliegue.

## Limitaciones
- El registro es público y no verifica correo. Recuperación de contraseña y MFA no están implementados.
- No se ha configurado ni comprobado almacenamiento persistente para medios.
- No cambies el dominio raíz, DNS, Kinetik ni la DB asociada al dominio raíz.
