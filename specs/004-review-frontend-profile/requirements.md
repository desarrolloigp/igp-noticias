# Requisitos — spec 004
## Funcionales
- RF-001: inventariar rutas/estados y registrar hallazgos con prioridad, evidencia y recomendación.
- RF-002: proponer mejora visual coherente con identidad documentada antes de cambiar dirección.
- RF-003: cualquier rol autenticado consulta en `/profile/` solo su nombre, correo y rol.
- RF-004: actualizar nombre visible con validación y persistencia SQLite.
- RF-005: perfil/API derivan usuario de sesión; no aceptan `userId` ajeno.
- RF-006: correo y rol no se editan desde perfil ni payloads manipulados.
- RF-007: encabezado ofrece perfil a todos; enlaces de gestión mantienen RBAC.
- RF-008: preservar búsqueda, filtros, orden, demo, auth, roles y borradores.

## No funcionales
- RNF-001: responsive, teclado, etiquetas accesibles, foco visible y contraste legible.
- RNF-002: mutaciones con sesión, autorización servidor, validación y same-origin.
- RNF-003: no exponer hashes/tokens, datos ajenos ni edición de rol en perfil.
- RNF-004: loopback y SQLite local; sin telemetría ni efectos externos.

## Aceptación
- Documentar rutas/roles, hallazgos priorizados y propuesta visual.
- Usar logo/tokens provisionales; no llamarlos identidad oficial.
- En 1440/768/390/320 px no hay overflow ni controles esenciales inaccesibles.
- Reader/editor/admin usan su perfil; nadie lee/modifica otra cuenta.
- Nombre persiste y se refleja tras recarga; correo/rol no cambian.
- Tests cubren validación, autorización, persistencia, payloads y regresiones.
- Typecheck, tests, build y QA navegador pasan; no se modifica producción.
