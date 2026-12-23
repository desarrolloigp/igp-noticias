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
      <a className="article-back-link" href="/admin/">
        ← Volver al panel
      </a>
      <p className="eyebrow">Control de acceso</p>
      <h1>Usuarios y roles</h1>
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
