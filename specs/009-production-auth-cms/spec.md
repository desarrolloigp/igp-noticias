# 009 — Autenticación y CMS en producción
Estado: completa y verificada en `noticias.igpsoluciones.com` el 2026-12-23.

## Problema y objetivo
La app aislada ya usa MySQL, pero conserva el modo público de solo lectura. Activar cuentas, perfiles y administración editorial con los permisos definidos en la Spec 002.

## Alcance
- Login, registro, perfil propio y administración de cuentas en `noticias.igpsoluciones.com`.
- MySQL dedicado existente; ningún dato, archivo, DNS o servicio de `igpsoluciones.com` raíz o Kinetik se modifica.
- Registro público crea exclusivamente `reader`; solo `admin` puede asignar roles.
- Se autoriza registro público sin verificación de correo; la cuenta inicial confirmada por el usuario se promueve solo después de registrarse.
- `reader` consulta; `editor` crea/edita; `admin` también elimina artículos y gestiona roles.
- Artículos siguen siendo borradores privados; noticias públicas demo no cambian.
- Avatar e imágenes editoriales usan ruta persistente privada fuera de archivos de despliegue.
- Producto en producción para cliente: eliminar referencias visibles al término "POC" en la interfaz y documentación activa.

## Seguridad y restricciones
- Producción sigue en solo lectura salvo opt-in explícito de modo editable y autorización de producción; faltar cualquiera mantiene bloqueo.
- No habilitar carga de medios sin almacenamiento persistente probado.
- No promover administrador sin una cuenta ya registrada; no imprimir ni exponer credenciales.
- Respaldar/verificar la base dedicada antes de activar escrituras. No reemplazar variables de entorno completas ni modificar secretos enmascarados.
- No migrar SQLite local; no habilitar publicación, correo, recuperación, MFA ni integraciones.

## Criterios de aceptación
- [x] Autenticación, perfil y endpoints CMS funcionan con MySQL; escritura rechazada por defecto.
- [x] Política aprobada: registros públicos empiezan como `reader`; verificación por correo queda como limitación conocida.
- [x] Solo los roles autorizados pueden crear, editar, borrar y asignar roles, validado en servidor.
- [x] La cuenta inicial admin se promueve en MySQL usando un comando seguro y comprobable.
- [x] Avatares e imágenes sobreviven a un nuevo despliegue y no se sirven públicamente sin autorización.
- [x] Registro/Login/Perfil/Panel se prueban en el subdominio; dominio raíz y Kinetik permanecen intactos.
- [x] Guías, README, índice de specs y tareas reflejan el estado verificado.
