import type { Metadata } from "next";
import { UserRoleManager } from "@/components/UserRoleManager";
import { requirePermission } from "@/lib/session";
import { listPublicUsers } from "@/lib/users";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gestión de usuarios" };

export default async function AdminUsersPage() {
  const currentUser = await requirePermission("user:manage");
  const users = await listPublicUsers();

  return (
    <section className="page-shell container admin-shell">
      <div>
        <a className="article-back-link" href="/admin/">
          ← Volver al panel
        </a>
      </div>
      <div className="igp-news-kicker">Control de acceso</div>
      <h1>
        Usuarios y <span className="igp-gold-text">Roles</span>
      </h1>
      <p className="page-intro">
        Las cuentas abiertas empiezan como lectores. Asigna permisos editoriales
        solo a personas autorizadas.
      </p>
      <UserRoleManager
        currentUserId={currentUser.id}
        initialUsers={users}
      />
    </section>
  );
}
