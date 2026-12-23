# 004 — Revisión frontend y perfil de usuario
Estado: implementación local completada y validada.

## Objetivo
Mejorar presentación/funciones del portal y dar a cada cuenta perfil y ajustes propios.

## Baseline
- Portada: hero, demo, búsqueda, filtros, orden y seis noticias de ejemplo.
- Encabezado tenía acciones por rol, sin página de perfil.
- Usuario tenía nombre, correo, rol y fecha; sin campos editables.
- Colores negro/azul oscuro, dorado y texto claro son aproximaciones; fuente/valores oficiales por confirmar.

## Alcance confirmado
- Perfil `/profile/` para todo usuario autenticado; nombre visible editable.
- Correo y rol solo lectura; roles solo los asigna admin desde gestión de usuarios.
- Revisión visual/funcional de portal, detalle, estrategias, login/registro y paneles por rol.
- Propuesta profesional basada en tokens provisionales, sin declararlos guía oficial.
- Persistencia local, coherencia de encabezados/panel, QA responsive, accesibilidad, roles y APIs.

## Fuera de alcance
- Hosting, producción, Tradeul, Telegram, WhatsApp, Meta y otros servicios.
- Cambiar correo/contraseña, avatar, notificaciones, preferencias o personalización por usuario.
- Inventar identidad oficial, fuentes externas o alterar logo sin confirmación.
- Cambios no aprobados fuera de esta spec.

## Decisión y detalle
- IGP autorizó revisión visual y perfil limitado al nombre visible.
- Campos adicionales o cambios de marca requieren nueva confirmación.
- Requisitos y criterios: [requirements.md](requirements.md).
