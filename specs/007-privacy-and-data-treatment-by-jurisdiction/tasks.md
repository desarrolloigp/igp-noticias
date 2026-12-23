# Tareas — 007 Privacidad y tratamiento de datos por jurisdicción

- [ ] P01 | @coordinator | Aprobar países e inventario | Validar Colombia, Bolivia, Argentina, EE. UU./estados y datos tratados; definir responsable y contacto. Bloquea implementación.
- [ ] P02 | @coordinator | Aportar políticas revisadas | Recibir aviso de privacidad y política de tratamiento separados, versionados y aprobados por jurisdicción. Depende de P01.
- [ ] P03 | @backend | Coordinar registro de políticas | Extender contrato común de la spec 006 para eventos privacy/data-treatment, vigencia y país. Depende de P01 y spec 006.
- [ ] P04 | @frontend | Mostrar políticas y acción aprobada | Implementar `/privacy/`, `/data-treatment/` y enlaces/acciones de registro solo con textos aprobados. Depende de P02 y P03.
- [ ] P05 | @backend | Persistir constancias según aprobación | Validar versión/país y guardar acción mínima verificable; no actualizar cuentas existentes retroactivamente. Depende de P02 y P03.
- [ ] P06 | @reviewer-qa | Probar privacidad por jurisdicción | Probar documentos/acciones separados, países no habilitados, versiones, cuentas existentes y canal de derechos. Depende de P04 y P05.
- [ ] P07 | @coordinator | Actualizar documentación y entregar | Alinear docs/specs y explicar activación, validaciones, restricciones y pendientes. Depende de P06.

## Estado

Propuesta pendiente de aprobación. No redactar políticas, inferir cumplimiento ni habilitar países antes de recibir insumos y revisión legal.
