# Plan — 010 Fundamento reproducible

1. Confirmar propietario, proveedor y acceso al repositorio privado.
2. Auditar que el árbol no contiene credenciales, bases ni uploads antes del primer push.
3. Decidir staging y runtime desde las capacidades confirmadas del plan Hostinger.
4. Definir deploy reproducible, rollback y backup/restore; probar en ambiente aislado.
5. Hacer QA responsive de `/`, `/news`, detalle, estrategias y rutas legales.

## Gates
- Requiere aprobación del repositorio y staging antes de crearlos.
- No tocar DNS, DB raíz, variables, sitio activo o producción durante la prueba.
- Si no puede aislarse staging o restauración, presentar alternativas y pausar.
