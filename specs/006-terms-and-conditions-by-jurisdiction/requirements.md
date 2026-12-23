# Requisitos — spec 006
## Propuesta técnica
- Selector explícito de residencia, no inferido por IP; habilitar solo países con contenido aprobado.
- Usar política base + anexos solo si asesoría lo confirma; definir estados de EE. UU.
- Mostrar texto/versionado antes del registro; aceptación no premarcada, validada en servidor.
- Guardar tipo, país, versión y fecha; sin IP/geolocalización por defecto.
- Cambios no sobrescriben historial ni implican aceptación por silencio; conducta se confirma legalmente.
- Coordinar con spec 007 un contrato común sin fusionar aceptación de privacidad y términos.

## Funcionales
- RF-001: el registro solicita país y ofrece solo jurisdicciones habilitadas.
- RF-002: muestra términos aprobados para el país antes del alta.
- RF-003: requiere acción aprobada sin premarcar; servidor valida versión vigente.
- RF-004: vincula cuenta, país, documento, versión y fecha.
- RF-005: cambiar versión no modifica registros ni aceptación previa.
- RF-006: cuentas anteriores no reciben aceptación retroactiva; reaceptación requiere decisión legal.
- RF-007: página muestra jurisdicción, versión, vigencia y enlace a privacidad.
- RF-008: texto refleja producto real y no presenta borradores como publicaciones/recomendación.

## No funcionales
- RNF-001: revisión profesional e IGP antes de publicar/habilitar altas.
- RNF-002: minimizar datos; no almacenar IP o geolocalización por defecto.
- RNF-003: no alterar producción ni enviar telemetría.

## Aceptación
- Colombia, Bolivia, Argentina y EE. UU. se administran separadamente; no presumir cobertura estatal.
- País sin texto/versionado aprobado no completa alta.
- Historial registra cuenta, jurisdicción, documento/versión y fecha, sin IP por defecto.
- Nueva versión conserva historial y requiere acción explícita.
- Usuario puede consultar términos aceptados; tests cubren altas, rechazo, actualización y regresiones.
- Typecheck, tests, build y pruebas por jurisdicción pasan antes del cierre.
- No se declara vigencia/aprobación legal sin evidencia de revisión y autorización.
