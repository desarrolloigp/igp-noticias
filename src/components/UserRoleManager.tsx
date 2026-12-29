"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import {
  publicUserSchema,
  userRoleSchema,
  type PublicUser,
  type UserRole,
} from "@/domain/auth";

const userResponseSchema = z.object({
  user: publicUserSchema.optional(),
  error: z.string().optional(),
});
const deleteResponseSchema = z.object({
  ok: z.boolean().optional(),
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string;
    email: string;
    role: UserRole;
    contactPhone: string;
    contactCountry: string;
  }>({
    name: "",
    email: "",
    role: "reader",
    contactPhone: "",
    contactCountry: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function startEdit(user: PublicUser) {
    setError(null);
    setNotice(null);
    setEditingId(user.id);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      contactPhone: user.contactPhone ?? "",
      contactCountry: user.contactCountry ?? "",
    });
  }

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
      setError("No se pudo conectar con el servidor.");
      setPendingUserId(null);
      return;
    }

    const parsed = userResponseSchema.safeParse(await response.json());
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
      current.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
    );
    setNotice(`Rol actualizado para ${updatedUser.name}.`);
    setPendingUserId(null);
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>, userId: string) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setPendingUserId(userId);

    let response: Response;
    try {
      response = await fetch(`/api/admin/users/${userId}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editForm.name,
          email: editForm.email,
          role: editForm.role,
          contactPhone: editForm.contactPhone || null,
          contactCountry: editForm.contactCountry || null,
        }),
      });
    } catch {
      setError("No se pudo conectar con el servidor.");
      setPendingUserId(null);
      return;
    }

    const parsed = userResponseSchema.safeParse(await response.json());
    if (!parsed.success || !response.ok || !parsed.data.user) {
      setError(
        parsed.success
          ? parsed.data.error ?? "No se pudo actualizar el usuario."
          : "El servidor devolvió una respuesta no válida.",
      );
      setPendingUserId(null);
      return;
    }

    const updatedUser = parsed.data.user;
    setUsers((current) =>
      current.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
    );
    setEditingId(null);
    setNotice(`Datos actualizados para ${updatedUser.name}.`);
    setPendingUserId(null);
  }

  async function deleteUser(user: PublicUser) {
    if (user.id === currentUserId) return;
    if (
      !window.confirm(
        `¿Eliminar la cuenta de "${user.name}" (${user.email})? Esta acción no se puede deshacer.`,
      )
    ) {
      return;
    }

    setError(null);
    setNotice(null);
    setPendingUserId(user.id);

    let response: Response;
    try {
      response = await fetch(`/api/admin/users/${user.id}/`, {
        method: "DELETE",
      });
    } catch {
      setError("No se pudo conectar con el servidor.");
      setPendingUserId(null);
      return;
    }

    const parsed = deleteResponseSchema.safeParse(await response.json());
    if (!parsed.success || !response.ok || !parsed.data.ok) {
      setError(
        parsed.success
          ? parsed.data.error ?? "No se pudo eliminar el usuario."
          : "El servidor devolvió una respuesta no válida.",
      );
      setPendingUserId(null);
      return;
    }

    setUsers((current) => current.filter((item) => item.id !== user.id));
    if (editingId === user.id) setEditingId(null);
    setNotice(`Usuario ${user.name} eliminado.`);
    setPendingUserId(null);
  }

  return (
    <section aria-labelledby="users-title" className="admin-panel">
      <p className="eyebrow">Control de acceso</p>
      <h2 id="users-title">Cuentas registradas ({users.length})</h2>
      <p className="muted">
        Gestiona roles, datos de contacto y eliminación de cuentas. No puedes
        cambiar tu propio rol ni eliminar tu cuenta o al último administrador.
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
        {users.map((user) => {
          const isEditing = editingId === user.id;
          const isSelf = user.id === currentUserId;
          const isBusy = pendingUserId === user.id;

          return (
            <article className="admin-record" key={user.id} style={{ flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", width: "100%", flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ marginTop: 0 }}>{user.name}</h3>
                  <p className="muted" style={{ marginBottom: "0.2rem" }}>
                    {user.email}
                  </p>
                  {(user.contactPhone || user.contactCountry) && (
                    <p className="record-meta">
                      Contacto: {[user.contactPhone, user.contactCountry].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>

                <div className="record-actions" style={{ alignItems: "center" }}>
                  <label>
                    <span className="visually-hidden">Rol de {user.name}</span>
                    <select
                      disabled={isSelf || isBusy}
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
                  <button
                    className="text-button"
                    disabled={isBusy}
                    onClick={() => (isEditing ? setEditingId(null) : startEdit(user))}
                    type="button"
                  >
                    {isEditing ? "Cancelar" : "Editar"}
                  </button>
                  {!isSelf && (
                    <button
                      className="text-button text-button-danger"
                      disabled={isBusy}
                      onClick={() => void deleteUser(user)}
                      type="button"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <form
                  onSubmit={(event) => void saveEdit(event, user.id)}
                  style={{ width: "100%", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "0.9rem" }}
                >
                  <div className="user-edit-grid">
                    <label>
                      Nombre
                      <input
                        maxLength={80}
                        minLength={2}
                        onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                        required
                        value={editForm.name}
                      />
                    </label>
                    <label>
                      Correo electrónico
                      <input
                        maxLength={254}
                        onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                        required
                        type="email"
                        value={editForm.email}
                      />
                    </label>
                    <label>
                      Teléfono / WhatsApp (opcional)
                      <input
                        maxLength={40}
                        onChange={(e) => setEditForm((f) => ({ ...f, contactPhone: e.target.value }))}
                        placeholder="Ej. +57 300 000 0000"
                        value={editForm.contactPhone}
                      />
                    </label>
                    <label>
                      País / Ciudad (opcional)
                      <input
                        maxLength={80}
                        onChange={(e) => setEditForm((f) => ({ ...f, contactCountry: e.target.value }))}
                        placeholder="Ej. Colombia, Bogotá"
                        value={editForm.contactCountry}
                      />
                    </label>
                  </div>
                  <div className="button-row" style={{ marginTop: "1rem" }}>
                    <button className="button button-primary" disabled={isBusy} type="submit">
                      {isBusy ? "Guardando..." : "Guardar cambios"}
                    </button>
                    <button
                      className="button button-secondary"
                      onClick={() => setEditingId(null)}
                      type="button"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
