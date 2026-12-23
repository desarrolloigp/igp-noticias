# Plan — spec 006
Estado: pendiente de aprobación e insumos legales. Ver [spec](spec.md) y [requisitos](requirements.md).

## Secuencia propuesta
1. Confirmar Colombia, Bolivia, Argentina y estados/territorios de EE. UU.
2. Recibir textos legales revisados, datos del responsable y decisión sobre edad/elegibilidad, aceptación y reaceptación.
3. Coordinar con spec 007 el contrato de documentos versionados, manteniendo tipos separados.
4. Implementar selector territorial y presentación legible solo tras aprobación; API valida país y versión.
5. Guardar evidencia mínima, sin IP/geolocalización por defecto; no modificar aceptación histórica.
6. Probar alta, rechazo, versión obsoleta, jurisdicción no habilitada y consulta de términos aceptados.
7. QA legal/IGP; ejecutar typecheck, tests, build; actualizar docs y explicar resultados/pendientes.

## Dependencias
- Texto y alcance aprobados por IGP/asesoría antes de habilitar registros.
- Acuerdo de país/versiones compartido con `007-privacy-and-data-treatment-by-jurisdiction/`.

## Riesgos y límites
- No crear cláusulas, ley aplicable ni lenguaje de cumplimiento.
- No habilitar EE. UU. como cobertura genérica sin alcance estatal revisado.
- No asignar aceptación retroactiva ni inferir aceptación por silencio.
- No redactar ni publicar textos legales, desplegar en producción o modificar Hostinger.
