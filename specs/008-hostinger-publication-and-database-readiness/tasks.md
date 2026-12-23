# Tareas — Spec 008

| ID | Tarea | Estado | Dependencia |
|---|---|---|---|
| T1 | Verificar cuenta, vhost, DNS, SSL, bases y snapshots en modo lectura | Hecha | — |
| T2 | Acordar hostname, modo público, DB y reportes/telemetría | Hecha | T1 |
| T3 | Documentar secuencia, decisiones, controles y rollback | Hecha | T2 |
| T4 | Implementar adaptador MySQL y migración versionada del esquema | Hecha; `001-initial.sql` aplicada en DB dedicada | T3 |
| T5 | Deshabilitar autenticación, escritura y cargas en el modo público | Hecha; 22 pruebas pasan | T3 |
| T6 | Validar build, pruebas, migración, persistencia y rollback | Parcial; build/migración/HTTP pasan; backup/restore pendiente | T4, T5 |
| T7 | Seleccionar medios durables antes de reactivar cargas | Pendiente; cargas siguen deshabilitadas | T6 |
| T8 | Desplegar la app Node al subdominio aislado | Hecha; Webpack en Node 24 | T6 |
| T9 | Crear DB dedicada al subdominio con secreto generado por Hostinger | Hecha; DB raíz intacta | T8 |
| T10 | Migrar esquema en build, verificar URL pública, persistencia y rollback | Parcial; migración y smoke checks pasan | T9 |
| T11 | Publicar guía operativa y continuidad multi-herramienta | Hecha | T3 |

No compartir contraseñas en chat, repositorio o argumentos de herramientas. No alterar el dominio ni la DB raíz. No marcar backup/restore completo sin evidencia.
