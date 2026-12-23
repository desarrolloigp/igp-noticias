# Operación editorial — POC
## Estado
Panel `/admin/articles/` permite crear/consultar/editar borradores privados; admin puede borrarlos. El editor admite formato, enlaces seguros e imágenes locales con atribución. No publica, programa, ingiere ni distribuye.
## Roles
- `reader`: páginas públicas.
- `editor`: crear, ver y editar borradores privados.
- `admin`: permisos editoriales, eliminar borradores y asignar roles.
- Registro crea siempre `reader`; nadie puede elevarse desde el formulario.
- Cada página y endpoint valida permisos en servidor; la interfaz no es una frontera de seguridad.
## Futuras publicaciones
Mantener noticias en borrador hasta que editor humano apruebe fuente, cifras, contexto, texto y destino. Automatización futura puede preparar/deduplicar, nunca saltar aprobación. Esta POC no ingiere contenido ni distribuye.
## Plantilla Telegram IGP
```text
📰 {{titular verificado}}

{{resumen breve en español; separar hechos de interpretación}}

Activo(s): {{símbolos explícitos o “No especificado por la fuente”}}
Fuente: {{nombre y enlace al mensaje original}}
Publicado: {{fecha/hora con zona horaria confirmada}}

Información general, no constituye recomendación de inversión.
Más contexto: {{URL canónica de IGP}}
```
Longitud de resumen, idioma y zona horaria: **[POR CONFIRMAR]** con IGP y límites de plataforma.
## Plantilla portal
- Titular factual, sin prometer resultados; bajada identifica evento/activo sin inferir dirección futura.
- Separar fecha de origen/captura; enlazar fuente primaria; etiquetar contenido (`noticia`, `macro`, `flujo de opciones`, `estrategia`).
- Separar contexto editorial del mensaje original; indicar alcance informativo, no asesoría/instrucción.
- Registrar autor/editor, revisión e identificador de versión.
## Flujo de opciones
1. Preservar identificador y permalink de origen.
2. No inferir compra/venta, sesgo, vencimiento, strike o prima si la fuente no lo explicita.
3. Contrastar fecha/hora, símbolo y unidades; discrepancias requieren revisión.
4. No convertir alerta de flujo en señal o resultado esperado.
5. Vacío, duplicado, fuera de alcance o no parseable: registrar motivo, no distribuir.
6. No reproducir mensajes completos; respetar derechos y términos de la fuente.
## Canales
- WhatsApp: el plan contempla enlace contextual prellenado; teléfono/texto pendientes de validación.
- Envío automático a grupos requiere confirmar API/producto y consentimiento de destinatarios.
- Telegram IGP y permisos del bot pendientes; H1 no envía. Instagram/Facebook fuera del plan actual.
