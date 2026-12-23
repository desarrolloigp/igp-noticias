# Plan — 004 Revisión frontend y perfil

## Enfoque

Primero realizar una revisión de baseline; después presentar una propuesta priorizada y, tras la aprobación visual correspondiente, implementar mejoras y perfil. Mantener el sistema local, la identidad visual provisional y las reglas de la spec 002.

## Fase 1 — Revisión de Frontend

1. Inventariar rutas públicas y privadas y preparar una matriz por rol: lector, editor y administrador.
2. Revisar a 1440, 768, 390 y 320 px: jerarquía, navegación, densidad, espaciado, tipografía, tarjetas, formularios, controles, estados vacíos, errores y desbordamiento.
3. Comprobar las funciones actuales en navegador: búsqueda, filtros, orden, detalle, registro, login/logout, panel, permisos, CRUD y gestión de roles.
4. Registrar para cada hallazgo: ruta/viewport/rol, evidencia, severidad, impacto y recomendación.
5. Presentar una propuesta de dirección visual y componentes coherente con `docs/identidad-visual.md`; marcar por separado los tokens provisionales y lo que requiere confirmación de IGP.

## Fase 2 — Perfil y ajustes de cuenta

1. Añadir `/profile/`, autenticada y basada en la sesión actual, accesible a todos los roles.
2. Reutilizar la cuenta SQLite existente: nombre visible editable; correo y rol como lectura solamente. No crear un perfil duplicado ni aceptar IDs del cliente.
3. Añadir mutación same-origin protegida en servidor, schema estricto y persistencia del nombre en el registro actual de usuarios.
4. Enlazar “Mi perfil” desde el encabezado autenticado sin cambiar los accesos actuales a panel/usuarios.

## Fase 3 — Mejora visual controlada

1. Aplicar componentes/tokens consistentes a portada, lectura de noticias, autenticación, paneles y perfil según la propuesta aprobada.
2. Preservar etiquetas demo, cautelas financieras, roles y estados actuales; no agregar fuentes externas ni hacer cambios de marca no confirmados.
3. Evitar rediseñar o ampliar rutas fuera de los hallazgos aprobados.

### Dirección visual de trabajo

- Mantener el tono editorial premium oscuro, el símbolo IGP y los acentos dorados ya existentes; son tokens provisionales.
- Corregir la navegación móvil compacta con un menú accesible y asegurar acceso evidente a “Mi perfil”.
- Homogeneizar escala tipográfica, anchura de contenido, espaciado, botones, formularios y estados entre páginas públicas y privadas.
- Dar al área de perfil una jerarquía clara para datos de cuenta, nombre editable y atributos de solo lectura.
- Mantener visibles la nota demo, atribución y prudencia financiera; no añadir fuentes ni activos externos.

## Fase 4 — QA y cierre

1. Añadir pruebas focalizadas para editar nombre, persistencia, datos de solo lectura, sesión/origen y denegación de acceso cruzado.
2. Ejecutar typecheck, pruebas y build.
3. Verificar en navegador los flujos y roles en viewports definidos, con foco, errores, estados vacíos y ausencia de errores funcionales.
4. Actualizar documentación relacionada y reportar hallazgos resueltos, validaciones y pendientes de marca.

## Dependencias y compuertas

- La propuesta visual depende del inventario de Frontend.
- El perfil y el rediseño dependen de la revisión inicial; los cambios materiales de dirección visual requieren aprobación de IGP.
- QA depende de que perfil y cambios visuales estén implementados.
- Publicación, despliegue, integraciones y telemetría externa siguen fuera de alcance y requieren autorización explícita.
