import type { Metadata } from "next";
import { ProfileForm } from "@/components/ProfileForm";
import { getAvatarMediaId } from "@/lib/media";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mi perfil" };

const roleLabels = {
  reader: "Lector",
  editor: "Editor",
  admin: "Administrador",
} as const;

export default async function ProfilePage() {
  const user = await requireUser();
  const avatarMediaId = await getAvatarMediaId(user.id);

  return (
    <section className="profile-shell container">
      <div className="profile-heading">
        <div>
          <p className="eyebrow">Cuenta personal</p>
          <h1>Mi perfil</h1>
          <p className="page-intro">
            Consulta los datos de tu cuenta y actualiza el nombre que aparece
            en el portal.
          </p>
        </div>
        <span className="profile-role-badge">{roleLabels[user.role]}</span>
      </div>

      <div className="profile-grid">
        <section aria-labelledby="profile-details-title" className="profile-card">
          <p className="eyebrow">Datos de cuenta</p>
          <h2 id="profile-details-title">Información personal</h2>
          <dl className="profile-details">
            <div>
              <dt>Correo de acceso</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Rol</dt>
              <dd>{roleLabels[user.role]}</dd>
            </div>
            <div>
              <dt>Teléfono / WhatsApp</dt>
              <dd>{user.contactPhone ?? "No registrado"}</dd>
            </div>
            <div>
              <dt>País / Ciudad</dt>
              <dd>{user.contactCountry ?? "No registrado"}</dd>
            </div>
          </dl>
          <p className="profile-readonly-note">
            El correo y el rol son de solo lectura. Un administrador gestiona
            los permisos.
          </p>
        </section>

        <ProfileForm
          initialAvatarUrl={avatarMediaId ? `/api/media/${avatarMediaId}/` : null}
          initialConsentAccepted={Boolean(user.contactConsentAt)}
          initialContactCountry={user.contactCountry ?? ""}
          initialContactPhone={user.contactPhone ?? ""}
          initialName={user.name}
        />
      </div>
    </section>
  );
}
