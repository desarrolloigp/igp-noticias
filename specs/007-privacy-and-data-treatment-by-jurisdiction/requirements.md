# Requisitos — spec 007
## Propuesta técnica
- Compartir con spec 006 país/versiones, manteniendo tipos `terms`, `privacy_notice` y `data_treatment` separados.
- IDs/versiones inmutables; servidor valida jurisdicción y vigencia; actualizar no altera registros previos.
- Mostrar contenido legible antes de cualquier control obligatorio.
- Casilla sin premarcar solo si revisión legal define consentimiento; aviso/constancia usarán la acción adecuada.
- Guardar evidencia mínima verificada por cuenta; sin IP/geolocalización por defecto.
- Sin marketing, analytics, cookies no esenciales o transferencia no aprobada.

## Funcionales
- RF-001: validar inventario con IGP, incluidos datos futuros de specs 005/006.
- RF-002: `/privacy/` y `/data-treatment/` muestran contenido aprobado con jurisdicción, versión y vigencia.
- RF-003: registro enlaza documentos del país y bloquea jurisdicciones no habilitadas.
- RF-004: servidor guarda acción aprobada por cuenta, jurisdicción, documento, versión y fecha.
- RF-005: eventos de privacidad/tratamiento son distintos de términos; no hay aceptación retroactiva.
- RF-006: la cuenta consulta versión aplicable e historial inmutable.
- RF-007: derechos tienen canal operativo aprobado; capacidades adicionales requieren nueva aprobación.

## Aceptación
- Inventario y alcances territoriales revisados, incluidos estados/territorios de EE. UU.
- País sin textos aprobados no registra ni se presenta como cubierto.
- Datos reflejan la POC y no afirman hosting/transferencias inexistentes.
- Pruebas cubren país, documento, versión, cuentas actuales, permisos y accesibilidad.
- Typecheck, tests, build y QA de registro pasan; no hay publicación ni cambios de producción.
- No se declara certificación legal; no se registra IP por defecto ni se marca aceptación automática.
