"use client";

import { useState } from "react";
import { z } from "zod";
import {
  publicUserSchema,
  userRoleSchema,
  type PublicUser,
  type UserRole,
} from "@/domain/auth";

const usersResponseSchema = z.object({
  users: z.array(publicUserSchema),
});
const roleResponseSchema = z.object({
  user: publicUserSchema.optional(),
  error: z.string().optional(),
});

const roleOptions: ReadonlyArray<{ value: UserRole; label: string }> = [
  { value: "reader", label: "Lector" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Administrador" },
];

export function UserRoleManager({
  initialUsers,
  currentUserId,
}: {
  initialUsers: PublicUser[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function changeRole(userId: string, value: string) {
    const parsedRole = userRoleSchema.safeParse(value);
    if (!parsedRole.success || userId === currentUserId) return;

    setError(null);
    setNotice(null);
    setPendingUserId(userId);

    let response: Response;
    try {
      response = await fetch(`/api/admin/users/${userId}/role/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: parsedRole.data }),
      });
    } catch {
      setError("No se pudo conectar con el servidor local.");
      setPendingUserId(null);
      return;
    }

    const parsed = roleResponseSchema.safeParse(await response.json());
    if (!parsed.success || !response.ok || !parsed.data.user) {
      setError(
        parsed.success
          ? parsed.data.error ?? "No se pudo actualizar el rol."
          : "El servidor devolvió una respuesta no válida.",
      );
      setPendingUserId(null);
      return;
    }

    const updatedUser = parsed.data.user;
    setUsers((current) =>
      current.map((user) =>
        user.id === updatedUser.id ? updatedUser : user,
      ),
    );
    setNotice(`Rol actualizado para ${updatedUser.name}.`);
    setPendingUserId(null);
  }

  return (
    <section aria-labelledby="users-title" className="admin-panel">
      <p className="eyebrow">Control de acceso</p>
      <h2 id="users-title">Cuentas registradas ({users.length})</h2>
      <p className="muted">
        Las cuentas nuevas son lectores. Solo un administrador puede elevar
        permisos; no puedes cambiar tu propio rol desde esta pantalla.
      </p>
      {error && (
        <p className="form-message form-message-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="form-message form-message-success" role="status">
          {notice}
        </p>
      )}
      <div className="admin-record-list">
        {users.map((user) => (
          <article className="admin-record user-record" key={user.id}>
            <div>
              <h3>{user.name}</h3>
              <p className="muted">{user.email}</p>
            </div>
            <label>
              <span className="visually-hidden">Rol de {user.name}</span>
              <select
                disabled={
                  user.id === currentUserId || pendingUserId === user.id
                }
                onChange={(event) =>
                  changeRole(user.id, event.currentTarget.value)
                }
                value={user.role}
              >
                {roleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </article>
        ))}
      </div>
    </section>
  );
}
