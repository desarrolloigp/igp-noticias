# Inventario seguro, arquitectura y rollback

Documento de referencia de **Spec 010** para `noticias.igpsoluciones.com`. No contiene secretos ni contraseñas.

## Runtime y arquitectura confirmada (Hostinger)
- **App:** Next.js 16.5.3 standalone sobre Node.js 24 (`npm run hostinger:build` → `db:migrate` + `next build --webpack`).
- **Proceso:** LiteSpeed (`lsnode`) apaga el proceso tras 300 s sin tráfico (sin worker residente 24/7; relevante para Spec 012).
- **Base de datos:** MySQL dedicado `u202082421_fpVR3` (producción) y `u202082421_igpstg` (staging `staging-noticias.igpsoluciones.com`), ambos aislados de `u202082421_igp_soluciones`.
- **Medios privados:** `/home/u202082421/igp-noticias-media` (producción) y `/home/u202082421/igp-noticias-staging-media` (staging), fuera de `hbuilds/`.
- **Almacenamiento de variables:** `noticias/hbuilds/config/.env`; cambios requieren nuevo build para reflejarse en standalone.

## Inventario de variables (sin valores secretos)
| Variable | Local | Producción | Sensible | Propósito |
|---|---:|---:|---:|---|
| `IGP_DATABASE_DRIVER` | `sqlite` | `mysql` | No | Selecciona motor de persistencia. |
| `IGP_DATABASE_PATH` | ruta local | n/a | No | Archivo SQLite local (ignorado por Git). |
| `IGP_PUBLIC_READ_ONLY` | `false` | `false` | No | Habilita o bloquea rutas de auth/CMS. |
| `IGP_PRODUCTION_WRITES_AUTHORIZED` | `false` | `true` | No | Segundo opt-in obligatorio en producción. |
| `IGP_MEDIA_PATH` | opcional | absoluto | No | Ruta persistente fuera de `hbuilds/`. |
| `NEXT_PUBLIC_SITE_URL` | `127.0.0.1` | subdominio | No | URL canónica del portal. |
| `NEXT_TELEMETRY_DISABLED` | `1` | `1` | No | Desactiva telemetría de Next.js. |
| `DB_HOST`, `DB_PORT`, `DB_SSL` | opcional | hPanel | Parcial | Conexión MySQL local en Hostinger. |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DATABASE_URL` | opcional | hPanel | **Sí** | Credenciales privadas de MySQL dedicado. |

## Despliegue reproducible y rollback
1. **Antes de desplegar:** correr `docs:check`, `typecheck`, `test` y verificar backup reciente de `u202082421_fpVR3`.
2. **Artefacto limpio:** excluir `node_modules/`, `.next/`, `out/`, `data/`, `coverage/`, `.git/`, `.env*` (salvo `.env.example`) y `*.zip`.
3. **Rollback de aplicación:** activar versión previa desde `hbuilds/versions/` o redesplegar commit anterior en `noticias.igpsoluciones.com`.
4. **Rollback de base de datos:** restaurar **únicamente** el snapshot de `u202082421_fpVR3`; **nunca** restaurar `u202082421_igp_soluciones`.
5. **Integridad de secretos:** nunca usar reemplazo masivo de variables por API con valores enmascarados; editar `.env` o hPanel preservando `DB_*`.
