# Guía multi-herramienta

## Fuente única de instrucciones

`AGENTS.md` contiene las reglas compartidas y `specs/README.md` indexa las especificaciones. `specs/002-auth-cms-poc/` describe el comportamiento actual de autenticación/CMS; el perfil vigente de cada tarea se elige según su alcance. El flujo obligatorio está en `docs/flujo-spec-driven.md`; los perfiles nativos viven en `.opencode/agents/`.

| Herramienta | Cómo consume el contexto |
|---|---|
| OpenCode | Lee `AGENTS.md`, carga perfiles desde `.opencode/agents/` y sigue la spec activa. |
| Antigravity | Usa el prompt portable de continuidad y lee las instrucciones del workspace. |
| Claude | Lee `CLAUDE.md` como puntero a `AGENTS.md` y al perfil indicado. |
| Codex | Lee `AGENTS.md` y el mismo perfil de tarea. |
| GitHub Copilot | Lee `.github/copilot-instructions.md`, `AGENTS.md` y el perfil indicado. |

No dupliques reglas divergentes ni credenciales por herramienta. Los perfiles son instrucciones para asistentes; no constituyen una orquestación multiagente ejecutándose en el portal.

## Perfiles

- `coordinator`: alcance y compuertas humanas; no implementa ni autoriza acciones externas.
- `frontend`: portal responsive, formularios y controles de sesión/roles.
- `ingestion`: contratos locales y trazabilidad; no conecta cuentas reales.
- `editorial`: atribución, síntesis y revisión; no publica.
- `reviewer-qa`: prueba la matriz de permisos, sesiones, CRUD y regresiones; solo lectura.
- `appsec`: revisa hash de contraseñas, cookies, autorización, CSRF/origin y privacidad; solo lectura.
- `devops`: runtime local Node/SQLite y operación reversible; no despliega.

## Tarea recomendada

```text
Lee AGENTS.md, specs/README.md y docs/flujo-spec-driven.md.
Identifica la spec de esta petición; antes de implementar, confirma o añade
criterios de aceptación, plan y tareas.
Usa el perfil .opencode/agents/<rol>.md y actualiza la documentación afectada.
Pausa para informar/consultar si un cambio importante necesita decisión
o autorización; no envíes telemetría ni reportes externos sin aprobación.
Al cerrar, reporta impacto, archivos/documentación y validaciones.
```

## Continuidad entre asistentes
- [Auditoría/plan](auditoria-y-plan-noticias.md) y [prompt portable para OpenCode, Antigravity, Claude y Codex](prompt-continuidad-igp.md).
- Las Specs 010–016 son propuestas, no aprobación para cambios o acciones externas.

## Operación local y credenciales

- `npm run dev` escucha en `127.0.0.1:4173`; `npm run preview` requiere build y usa `next start`.
- La SQLite local guarda usuarios, hash de contraseña, sesiones, roles y borradores. Está ignorada por Git.
- `npm run auth:promote -- correo@ejemplo.com` asigna admin a una cuenta existente desde el operador local.
- Nunca copies contraseñas, hashes, cookies, sesiones ni datos personales a chats, fixtures, logs o `NEXT_PUBLIC_*`.
- Tradeul, Telegram, WhatsApp, Meta y CMS externo permanecen desconectados.
- Los cambios de producción, integraciones, publicación y transmisión externa de datos requieren autorización explícita previa.
