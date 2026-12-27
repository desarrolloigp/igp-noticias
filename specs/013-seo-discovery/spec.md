# 013 — SEO y Agent-Ready Web
Estado: aprobada / implementada en local (2026-12-26).

## Objetivo
Implementar descubribilidad técnica y estándares Agent-Ready (14 puntos) para páginas públicas y contenido aprobado.

## Alcance
- `/sitemap.xml` dinámico y `/robots.txt` con `Sitemap:` y `Content-Signal: search=yes, ai-input=yes, ai-train=no`.
- JSON-LD `Organization` + `WebSite` con `sameAs` en el layout.
- `/llms.txt`, `/.well-known/mcp/server-card.json` (SEP-1649), cabecera HTTP `Link` (RFC 8288) y negociación `Accept: text/markdown` → `/api/markdown`.
- Registro WebMCP (`navigator.modelContext.registerTool`) y enlaces visibles desde home/footer a `/about/`, `/contact/`, `/privacy/` y `/terms/`.

## Restricciones
- No incluir borradores, perfiles, panel ni endpoints privados en índices ni en Markdown público.
- Confirmar enlaces `sameAs` oficiales y política final `ai-train` antes del corte a producción.

## Aceptación
- [x] Artefactos Agent-Ready implementados y validados localmente (`typecheck` y `28/28` pruebas).
- [ ] Verificación HTTP en vivo en `noticias.igpsoluciones.com` (staging) y `igpsoluciones.com`.
