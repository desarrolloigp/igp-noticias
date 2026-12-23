# 013 — SEO y descubribilidad
Estado: propuesta pendiente de aprobación.

## Objetivo
Implementar descubribilidad técnica para páginas públicas y contenido aprobado.

## Alcance
- Metadatos canónicos/sociales, sitemap XML y robots.txt según política.
- JSON-LD apropiado al tipo de contenido publicado y validación de URLs.
- No incluir borradores, perfiles, panel ni endpoints privados en índices.

## Restricciones
- SEO no puede publicar ni ampliar acceso a datos privados.
- No añadir scripts de analítica ni enviar datos a proveedores sin consentimiento.

## Aceptación
- [ ] Sitemap contiene solo páginas públicas canónicas aprobadas.
- [ ] Robots no revela rutas privadas mediante contenido sensible.
- [ ] JSON-LD refleja exactamente contenido visible y atribución.
- [ ] Se validan headers, canonicals, 404 y preview social en staging.
