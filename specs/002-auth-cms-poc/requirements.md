# Requisitos — spec 002
## Funcionales
- RF-001: registro crea `reader` y rechaza rol/campos no permitidos.
- RF-002: login crea sesión aleatoria; logout la invalida.
- RF-003: reader solo ve portal público; no consulta APIs/páginas de gestión.
- RF-004: editor crea, ve y edita borradores; no elimina ni asigna roles.
- RF-005: admin crea, ve, edita/elimina borradores y asigna roles.
- RF-006: borradores persistentes en SQLite, con slug único y vista privada.
- RF-007: cada API valida sesión/permisos; UI no es frontera de seguridad.
- RF-008: primer admin promovido por operador local con `npm run auth:promote`.
- RF-009: cuentas/contenido permanecen locales; no se publica ni distribuye.

## No funcionales
- RNF-001: contraseñas scrypt con sal; persistir solo hash de sesión.
- RNF-002: cookie `HttpOnly`, `SameSite=Lax`, expiración finita y `Secure` en producción.
- RNF-003: Zod, origen same-origin para mutaciones y SQL parametrizado.
- RNF-004: excluir DB y archivos SQLite auxiliares del control de versiones.
- RNF-005: pausa temporal tras cinco errores de login; no retirar último admin.
- RNF-006: Node 24, loopback local; UI accesible y responsive.
- RNF-007: errores reales de validación/autorización, sin éxito simulado.

## Aceptación
- Registro, sesión persistente tras recarga y logout funcionan.
- Enviar `role=admin` en el registro no eleva permisos.
- Tests prueban roles y denegación server-side para páginas/APIs.
- CRUD respeta permisos; slugs únicos y borradores no aparecen en feed público.
- Typecheck, tests, build y flujos principales de navegador local pasan.
- No se modifican servicios remotos ni se publican credenciales/datos reales.
