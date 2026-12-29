"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { publicUserSchema } from "@/domain/auth";
import { profileUpdateSchema } from "@/domain/profile";
import { z } from "zod";

const profileResponseSchema = z.object({
  user: publicUserSchema.optional(),
  error: z.string().optional(),
});
const avatarResponseSchema = z.object({
  avatarUrl: z.string().regex(/^\/api\/media\/[0-9a-f-]{36}\/$/i).nullable(),
  error: z.string().optional(),
});

export function ProfileForm({
  initialName,
  initialAvatarUrl,
  initialContactPhone = "",
  initialContactCountry = "",
  initialConsentAccepted = false,
}: {
  initialName: string;
  initialAvatarUrl: string | null;
  initialContactPhone?: string;
  initialContactCountry?: string;
  initialConsentAccepted?: boolean;
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initialName);
  const [savedName, setSavedName] = useState(initialName);
  const [contactPhone, setContactPhone] = useState(initialContactPhone);
  const [savedPhone, setSavedPhone] = useState(initialContactPhone);
  const [contactCountry, setContactCountry] = useState(initialContactCountry);
  const [savedCountry, setSavedCountry] = useState(initialContactCountry);
  const [acceptContactPrivacy, setAcceptContactPrivacy] = useState(
    initialConsentAccepted,
  );
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarNotice, setAvatarNotice] = useState<string | null>(null);
  const [savingAvatar, setSavingAvatar] = useState(false);

  async function saveAvatar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAvatarError(null);
    setAvatarNotice(null);
    if (!avatarFile) {
      setAvatarError("Selecciona una imagen antes de guardarla.");
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(avatarFile.type)) {
      setAvatarError("Solo se aceptan imágenes PNG, JPEG o WebP.");
      return;
    }
    if (avatarFile.size > 2 * 1024 * 1024) {
      setAvatarError("La foto debe pesar como máximo 2 MiB.");
      return;
    }

    const formData = new FormData();
    formData.set("file", avatarFile);
    setSavingAvatar(true);
    let response: Response;
    try {
      response = await fetch("/api/profile/avatar/", {
        method: "POST",
        body: formData,
      });
    } catch {
      setAvatarError("No se pudo conectar con el servidor local.");
      setSavingAvatar(false);
      return;
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      setAvatarError("El servidor devolvió una respuesta no válida.");
      setSavingAvatar(false);
      return;
    }
    const parsed = avatarResponseSchema.safeParse(body);
    if (!parsed.success || !response.ok || !parsed.data.avatarUrl) {
      setAvatarError(
        parsed.success
          ? parsed.data.error ?? "No se pudo guardar la foto."
          : "El servidor devolvió una respuesta no válida.",
      );
      setSavingAvatar(false);
      return;
    }
    setAvatarUrl(parsed.data.avatarUrl);
    setAvatarFile(null);
    if (fileInput.current) fileInput.current.value = "";
    setAvatarNotice("Foto de perfil actualizada.");
    router.refresh();
    setSavingAvatar(false);
  }

  async function removeAvatar() {
    setAvatarError(null);
    setAvatarNotice(null);
    setSavingAvatar(true);
    let response: Response;
    try {
      response = await fetch("/api/profile/avatar/", { method: "DELETE" });
    } catch {
      setAvatarError("No se pudo conectar con el servidor local.");
      setSavingAvatar(false);
      return;
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      setAvatarError("El servidor devolvió una respuesta no válida.");
      setSavingAvatar(false);
      return;
    }
    const parsed = avatarResponseSchema.safeParse(body);
    if (!parsed.success || !response.ok || parsed.data.avatarUrl !== null) {
      setAvatarError(
        parsed.success
          ? parsed.data.error ?? "No se pudo quitar la foto."
          : "El servidor devolvió una respuesta no válida.",
      );
      setSavingAvatar(false);
      return;
    }
    setAvatarUrl(null);
    setAvatarFile(null);
    if (fileInput.current) fileInput.current.value = "";
    setAvatarNotice("Foto de perfil quitada.");
    router.refresh();
    setSavingAvatar(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const hasContactInput = Boolean(contactPhone.trim() || contactCountry.trim());
    if (hasContactInput && !acceptContactPrivacy) {
      setError(
        "Debes aceptar la Política de Privacidad y Términos para guardar tus datos de contacto.",
      );
      return;
    }

    const validated = profileUpdateSchema.safeParse({
      name,
      contactPhone: contactPhone.trim() || null,
      contactCountry: contactCountry.trim() || null,
      acceptContactPrivacy,
    });
    if (!validated.success) {
      setError(
        "Revisa tu nombre (2 a 80 caracteres) y el formato de tu teléfono/WhatsApp.",
      );
      return;
    }

    setSaving(true);
    let response: Response;
    try {
      response = await fetch("/api/profile/", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated.data),
      });
    } catch {
      setError("No se pudo conectar con el servidor.");
      setSaving(false);
      return;
    }

    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch {
      setError("El servidor devolvió una respuesta no válida.");
      setSaving(false);
      return;
    }

    const parsed = profileResponseSchema.safeParse(responseBody);
    if (!parsed.success) {
      setError("El servidor devolvió una respuesta no válida.");
      setSaving(false);
      return;
    }
    if (!response.ok || !parsed.data.user) {
      setError(parsed.data.error ?? "No se pudo actualizar el perfil.");
      setSaving(false);
      return;
    }

    setName(parsed.data.user.name);
    setSavedName(parsed.data.user.name);
    setContactPhone(parsed.data.user.contactPhone ?? "");
    setSavedPhone(parsed.data.user.contactPhone ?? "");
    setContactCountry(parsed.data.user.contactCountry ?? "");
    setSavedCountry(parsed.data.user.contactCountry ?? "");
    setNotice("Perfil y datos de contacto actualizados.");
    router.refresh();
    setSaving(false);
  }

  const hasChanges =
    name.trim() !== savedName ||
    contactPhone.trim() !== savedPhone ||
    contactCountry.trim() !== savedCountry;

  return (
    <section aria-labelledby="profile-settings-title" className="profile-card">
      <p className="eyebrow">Ajustes de perfil</p>
      <div className="profile-avatar-editor">
        <div aria-label="Vista de la foto de perfil" className="profile-avatar-preview">
          {avatarUrl ? (
            <img alt="" src={avatarUrl} />
          ) : (
            name.charAt(0).toLocaleUpperCase("es")
          )}
        </div>
        <div className="profile-avatar-controls">
          <h2>Foto de perfil</h2>
          <p className="muted">PNG, JPEG o WebP; máximo 2 MiB.</p>
          <form className="profile-avatar-form" onSubmit={saveAvatar}>
            <label htmlFor="profile-avatar-file">Seleccionar imagen</label>
            <input
              accept="image/png,image/jpeg,image/webp"
              id="profile-avatar-file"
              onChange={(event) => {
                setAvatarFile(event.currentTarget.files?.[0] ?? null);
                setAvatarError(null);
              }}
              ref={fileInput}
              type="file"
            />
            {avatarFile && <span className="field-hint">{avatarFile.name}</span>}
            {avatarError && (
              <p className="form-message form-message-error" role="alert">{avatarError}</p>
            )}
            {avatarNotice && (
              <p className="form-message form-message-success" role="status">{avatarNotice}</p>
            )}
            <div className="button-row">
              <button
                className="button button-primary"
                disabled={savingAvatar || !avatarFile}
                type="submit"
              >
                {savingAvatar ? "Guardando..." : "Guardar foto"}
              </button>
              {avatarUrl && (
                <button
                  className="button button-secondary"
                  disabled={savingAvatar}
                  onClick={removeAvatar}
                  type="button"
                >
                  Quitar foto
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
      <h2 id="profile-settings-title">Datos personales y contacto</h2>
      <p className="muted">
        Actualiza tu nombre visible y, si deseas que IGP pueda contactarte,
        registra opcionalmente tu teléfono/WhatsApp y país.
      </p>
      <form className="profile-form" onSubmit={saveProfile}>
        <label htmlFor="profile-name">Nombre visible</label>
        <input
          autoComplete="name"
          id="profile-name"
          maxLength={80}
          minLength={2}
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
        <label htmlFor="profile-phone">Teléfono / WhatsApp (opcional)</label>
        <input
          autoComplete="tel"
          id="profile-phone"
          maxLength={40}
          onChange={(event) => setContactPhone(event.target.value)}
          placeholder="Ej. +57 300 000 0000 o +591 61794084"
          value={contactPhone}
        />
        <label htmlFor="profile-country">País / Ciudad (opcional)</label>
        <input
          autoComplete="country-name"
          id="profile-country"
          maxLength={80}
          onChange={(event) => setContactCountry(event.target.value)}
          placeholder="Ej. Colombia, Bogotá / Bolivia, Santa Cruz"
          value={contactCountry}
        />
        <label
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "0.65rem",
            fontWeight: 400,
            fontSize: "0.84rem",
            color: "#d4d4d8",
            marginTop: "0.35rem",
          }}
        >
          <input
            checked={acceptContactPrivacy}
            onChange={(event) => setAcceptContactPrivacy(event.currentTarget.checked)}
            style={{ width: "1.1rem", height: "1.1rem", minHeight: "1.1rem", marginTop: "0.2rem", accentColor: "#d4af37" }}
            type="checkbox"
          />
          <span>
            Autorizo el tratamiento de mis datos personales de contacto conforme
            a la{" "}
            <a className="text-link" href="/privacy/" target="_blank">
              Política de Privacidad
            </a>{" "}
            y{" "}
            <a className="text-link" href="/terms/" target="_blank">
              Términos y Condiciones
            </a>{" "}
            (Colombia, Bolivia y LATAM).
          </span>
        </label>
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
        <button
          className="button button-primary"
          disabled={saving || !hasChanges}
          type="submit"
        >
          {saving ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>
    </section>
  );
}
