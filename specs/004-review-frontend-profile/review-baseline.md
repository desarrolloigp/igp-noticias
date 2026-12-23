# Revisión frontend — baseline

Fecha de revisión: 2026-12-18. Entorno: app local en `127.0.0.1:4173`; sesión de navegador sin autenticar.

## Evidencia funcional

| Ruta/función | Resultado observado |
|---|---|
| `/news/` | HTTP 200; hero editorial, nota de demo, búsqueda, filtros, orden y seis artículos ilustrativos. |
| `/login/`, `/register/` | HTTP 200. |
| `/admin/`, `/admin/articles/`, `/admin/users/` sin sesión | Redirigen con HTTP 307, conforme al guard de sesión. |
| `/profile/` | HTTP 404; aún no existe perfil de usuario. |
| Búsqueda `volumen` | Devuelve una pieza. |
| Categoría “Flujo de opciones” | Devuelve dos piezas; orden A–Z muestra primero “Cómo leer una alerta…”. |
| Responsive de la portada | Ancho del documento no supera el viewport a 320, 390, 768 ni 1440 px. |

Las pruebas existentes de la spec 002 cubren RBAC, sesiones y CRUD; los flujos autenticados de lector/editor/admin se repitieron durante el QA de la spec 004.

## Hallazgos priorizados

| Prioridad | Evidencia | Impacto | Recomendación |
|---|---|---|---|
| P1 | `/profile/` no existe; `PublicUser` solo expone nombre, correo, rol y fecha. | La persona autenticada no tiene un lugar para consultar o ajustar su cuenta. | Añadir página privada derivada de la sesión y permitir editar solo el nombre visible. |
| P1 | `SiteHeader` muestra el nombre y cerrar sesión, pero no enlaza a perfil. | No hay acceso reconocible a la configuración personal. | Añadir “Mi perfil” para todos los roles. |
| P2 | En la captura a 390 px, los enlaces del encabezado se distribuyen en filas y “Crear cuenta” queda separado. | La navegación móvil se percibe compacta y fragmentada. | Sustituir la envoltura de enlaces por un menú móvil compacto, accesible por teclado. |
| P2 | El portal y paneles usan layouts y densidades diferentes; no existe un punto común de perfil. | Menor continuidad visual entre lectura, autenticación y gestión. | Reutilizar tokens, ancho de contenido, jerarquía tipográfica y superficies compartidas. |
| P2 | La paleta y tipografía documentadas son aproximaciones, no valores oficiales. | Un rediseño podría atribuir a IGP una identidad no confirmada. | Mantener los tokens actuales y no añadir fuentes/activos externos. |

## Propuesta de refinamiento

1. Conservar el carácter editorial oscuro, el logo y los acentos dorados provisionales.
2. Dar una navegación de escritorio clara y convertirla en un menú móvil compacto; mostrar acceso a perfil con una etiqueta entendible.
3. Unificar jerarquía de encabezados, anchuras, espaciado, botones, campos y estados en portada, autenticación, paneles y perfil.
4. Construir el perfil como panel de cuenta legible: nombre editable; correo y rol claramente presentados como solo lectura.
5. Mantener distintivos de demostración, trazabilidad y cautelas financieras prominentes.

No se encontraron defectos en búsqueda/filtro/orden ni overflow horizontal en los cuatro anchos revisados. La verificación posterior de perfil, autenticación y responsive está documentada a continuación.

## Verificación posterior a la implementación

- Registro local creó un lector; el login y cierre de sesión funcionaron. Sin sesión, `/profile/` redirige a `/login/`.
- El lector abrió su perfil, cambió el nombre y vio el nuevo valor en la navegación tras refrescar. La cuenta muestra correo y rol como solo lectura.
- Un `PATCH` manipulado con `email`, `role` y `userId` adicionales recibió HTTP 400; las pruebas también verifican que el correo y rol no cambian.
- La actualización del nombre preserva correo y rol para `reader`, `editor` y `admin` en las pruebas.
- Con un administrador local de QA, `/profile/` muestra el rol correctamente y conserva los enlaces de gestión editorial/usuarios.
- Menú móvil abrible con teclado; perfil y navegación de cuenta visibles según rol.
- Medición del perfil en 320, 390, 768 y 1440 px: el documento no excedió el viewport y menú/ navegación cambiaron en el breakpoint esperado.
- La búsqueda `volumen` devuelve una pieza; el filtro Flujo de opciones devuelve dos y A–Z mantiene primero “Cómo leer una alerta…”.
- `npm run typecheck`, `npm test` (15/15) y `npm run build` pasaron con telemetría desactivada.
