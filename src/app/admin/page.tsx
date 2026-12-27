import type { Metadata } from "next";
import { hasPermission } from "@/domain/permissions";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Panel editorial" };

export default async function AdminPage() {
  const user = await requireUser();
  const canEditArticles = hasPermission(user.role, "article:create");
  const canManageUsers = hasPermission(user.role, "user:manage");

  return (
    <section className="page-shell container admin-shell">
      <div className="igp-news-kicker">Espacio privado · IGP Soluciones</div>
      <h1>
        Panel <span className="igp-gold-text">Editorial</span>
      </h1>
      <p className="page-intro">
        Hola, {user.name}. Tu rol actual es{" "}
        <strong>{user.role === "admin" ? "administrador" : user.role === "editor" ? "editor" : "lector"}</strong>.
      </p>

      {canEditArticles ? (
        <div className="admin-link-grid">
          <a className="admin-link-card" href="/admin/articles/">
            <span className="eyebrow">Contenido</span>
            <h2>Gestionar artículos</h2>
            <p>Crear, consultar y editar borradores privados.</p>
          </a>
          {canManageUsers && (
            <a className="admin-link-card" href="/admin/users/">
              <span className="eyebrow">Accesos</span>
              <h2>Gestionar usuarios</h2>
              <p>Asignar roles a las cuentas registradas.</p>
            </a>
          )}
        </div>
      ) : (
        <aside className="role-notice">
          Tu rol permite consultar el portal público, pero no administrar
          borradores. Un administrador puede asignarte permisos editoriales.
          <p>
            <a className="text-link" href="/news/">
              Volver al portal
            </a>
          </p>
        </aside>
      )}
    </section>
  );
}
