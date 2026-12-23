# 007 — Privacidad y tratamiento por jurisdicción
Estado: propuesta; no autorizada para implementación ni redacción legal.

## Contexto y objetivo
- `/privacy/` es placeholder, no aviso legal vigente. POC guarda usuarios, sesiones, intentos y borradores en SQLite local.
- Registro no solicita país ni guarda aceptación. No hay correo, analytics ni identidad externa configurados.
- IGP solicita políticas para Colombia, Bolivia, Argentina y EE. UU. Esta spec define presentación y trazabilidad técnica, no asesoría legal ni cumplimiento.

## Jurisdicciones
- Colombia, Bolivia y Argentina requieren revisión independiente.
- EE. UU. requiere definir estados/territorios y alcance con asesoría.
- “LATAM” no es jurisdicción uniforme; habilitar solo donde exista texto y aprobación.

## Alcance propuesto
- Reemplazar `/privacy/` y crear `/data-treatment/` solo con textos aprobados.
- Mostrar documentos aplicables en registro según el país de la spec 006.
- Registrar por separado términos, aviso y tratamiento; usar la acción determinada legalmente.
- Acordar derechos, contacto, verificación, retención y respuesta operativa.
- No atribuir aceptación legal a cuentas anteriores; cambios de hosting/transfers requieren revisión antes de despliegue.
- Inventario inicial: [data-inventory.md](data-inventory.md); requisitos: [requirements.md](requirements.md).

## Insumos de IGP
- Responsable, domicilio, contacto, finalidades, base jurídica, campos, retención, destinatarios y transferencias reales/previstas.
- Derechos/procedimientos por país; datos de fotos, contenido, menores y eliminación.
- Textos aprobados para cada país/estado habilitado; decisión sobre transición de cuentas actuales.
- El inventario es punto de partida, no una política lista para publicar.

## Fuera de alcance y aprobación
- No redactar/certificar políticas ni afirmar cumplimiento sin asesoría competente.
- No inventar responsables, finalidades, contactos, retención, transferencias ni jurisdicciones.
- No desplegar en Hostinger, integrar proveedores ni implementar workflows adicionales de exportación/eliminación sin alcance aprobado.
- No activar páginas o controles hasta validar inventario, textos y alcance territorial con IGP y asesoría.
