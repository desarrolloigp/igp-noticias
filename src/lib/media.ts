import { randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { z } from "zod";
import {
  avatarMaxBytes,
  detectEditorialImageMime,
  editorialImageMaxBytes,
  type EditorialImageMime,
} from "@/domain/media";
import { getDatabase, type IGPDatabase } from "@/lib/db";
import { isPublicReadOnlyMode } from "@/lib/public-mode";

const mediaRecordSchema = z.object({
  id: z.uuid(),
  storage_key: z.string().regex(/^[0-9a-f-]{36}\.(png|jpg|webp)$/i),
  mime_type: z.enum(["image/png", "image/jpeg", "image/webp"]),
  size_bytes: z.number().int().positive(),
  purpose: z.enum(["avatar", "article"]),
  owner_id: z.string(),
  article_id: z.string().nullable(),
  created_at: z.number(),
});

export type MediaPurpose = "avatar" | "article";
export type StoredMedia = z.infer<typeof mediaRecordSchema>;

function mediaDirectory(): string {
  const configuredPath = process.env.IGP_MEDIA_PATH?.trim();
  if (
    process.env.NODE_ENV === "production" &&
    !isPublicReadOnlyMode()
  ) {
    if (!configuredPath || !isAbsolute(configuredPath)) {
      throw new Error(
        "IGP_MEDIA_PATH debe apuntar a una ruta absoluta persistente en producción.",
      );
    }
    const resolvedPath = resolve(/*turbopackIgnore: true*/ configuredPath);
    const relativePath = relative(
      resolve(/*turbopackIgnore: true*/ process.cwd()),
      resolvedPath,
    );
    if (
      relativePath === "" ||
      (!relativePath.startsWith(`..${sep}`) &&
        relativePath !== ".." &&
        !isAbsolute(relativePath))
    ) {
      throw new Error(
        "IGP_MEDIA_PATH debe estar fuera del directorio de despliegue.",
      );
    }
    return resolvedPath;
  }
  return resolve(
    /*turbopackIgnore: true*/
    configuredPath || join(process.cwd(), "data", "editorial-media"),
  );
}

function pathForStorageKey(
  storageKey: string,
  storageDirectory: string = mediaDirectory(),
): string {
  if (!/^[0-9a-f-]{36}\.(png|jpg|webp)$/i.test(storageKey)) {
    throw new Error("La referencia local del archivo no es válida.");
  }
  const root = resolve(/*turbopackIgnore: true*/ storageDirectory);
  const filePath = resolve(/*turbopackIgnore: true*/ root, storageKey);
  if (!filePath.startsWith(`${root}${sep}`)) {
    throw new Error("La ruta del archivo está fuera del almacenamiento local.");
  }
  return filePath;
}

function parseMedia(value: unknown): StoredMedia {
  return mediaRecordSchema.parse(value);
}

async function findMedia(
  id: string,
  database: IGPDatabase,
): Promise<StoredMedia | null> {
  const row = await database.get("SELECT * FROM media WHERE id = ?", id);
  return row ? parseMedia(row) : null;
}

export async function getStoredMediaMetadata(
  id: string,
  database?: IGPDatabase,
): Promise<StoredMedia | null> {
  return findMedia(id, database ?? (await getDatabase()));
}

function extensionForMime(mimeType: EditorialImageMime): string {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/jpeg") return "jpg";
  return "webp";
}

export async function getAvatarMediaId(
  userId: string,
  database?: IGPDatabase,
): Promise<string | null> {
  const db = database ?? (await getDatabase());
  const row = await db.get(
      `SELECT media.id
       FROM users
       JOIN media ON media.id = users.avatar_media_id
       WHERE users.id = ? AND media.owner_id = users.id AND media.purpose = 'avatar'`,
      userId,
    );
  return row ? z.object({ id: z.uuid() }).parse(row).id : null;
}

export async function storeImage(
  input: {
    bytes: Uint8Array;
    declaredMime: string;
    purpose: MediaPurpose;
    ownerId: string;
    articleId?: string | null;
  },
  database?: IGPDatabase,
  storageDirectory: string = mediaDirectory(),
): Promise<StoredMedia> {
  const db = database ?? (await getDatabase());
  const { bytes, declaredMime, purpose, ownerId } = input;
  const articleId = input.articleId ?? null;
  const maxBytes = purpose === "avatar" ? avatarMaxBytes : editorialImageMaxBytes;
  if (bytes.length === 0 || bytes.length > maxBytes) {
    throw new Error(
      purpose === "avatar"
        ? "La foto debe pesar como máximo 2 MiB."
        : "La imagen editorial debe pesar como máximo 5 MiB.",
    );
  }
  const detectedMime = detectEditorialImageMime(bytes);
  if (!detectedMime || detectedMime !== declaredMime) {
    throw new Error("El contenido no coincide con PNG, JPEG o WebP permitido.");
  }

  const id = randomUUID();
  const storageKey = `${id}.${extensionForMime(detectedMime)}`;
  const directory = resolve(/*turbopackIgnore: true*/ storageDirectory);
  mkdirSync(directory, { recursive: true });
  const filePath = pathForStorageKey(storageKey, directory);
  writeFileSync(/*turbopackIgnore: true*/ filePath, bytes, { flag: "wx", mode: 0o600 });

  try {
    await db.run(
        `INSERT INTO media
           (id, storage_key, mime_type, size_bytes, purpose, owner_id, article_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        storageKey,
        detectedMime,
        bytes.length,
        purpose,
        ownerId,
        articleId,
        Date.now(),
      );
  } catch (error) {
    try {
      unlinkSync(/*turbopackIgnore: true*/ filePath);
    } catch (cleanupError) {
      throw new AggregateError(
        [error, cleanupError],
        "No se pudo guardar el medio ni limpiar el archivo temporal.",
      );
    }
    throw error;
  }
  const stored = await findMedia(id, db);
  if (!stored) throw new Error("No se pudo recuperar el medio recién guardado.");
  return stored;
}

export async function readStoredMedia(
  id: string,
  database?: IGPDatabase,
): Promise<{ media: StoredMedia; bytes: Buffer } | null> {
  const media = await findMedia(id, database ?? (await getDatabase()));
  if (!media) return null;
  return {
    media,
    bytes: readFileSync(
      /*turbopackIgnore: true*/ pathForStorageKey(media.storage_key),
    ),
  };
}

export async function deleteUnattachedEditorialMedia(
  id: string,
  ownerId: string,
  database?: IGPDatabase,
): Promise<boolean> {
  const db = database ?? (await getDatabase());
  const media = await findMedia(id, db);
  if (!media) return false;
  if (
    media.purpose !== "article" ||
    media.owner_id !== ownerId ||
    media.article_id !== null
  ) {
    throw new Error("Solo se pueden eliminar imágenes propias aún no guardadas.");
  }
  await deleteMedia(id, db);
  return true;
}

async function deleteMedia(id: string, database: IGPDatabase): Promise<void> {
  const media = await findMedia(id, database);
  if (!media) return;
  const filePath = pathForStorageKey(media.storage_key);
  if (existsSync(/*turbopackIgnore: true*/ filePath)) {
    unlinkSync(/*turbopackIgnore: true*/ filePath);
  }
  await database.run("DELETE FROM media WHERE id = ?", id);
}

export async function setUserAvatar(
  userId: string,
  mediaId: string,
  database?: IGPDatabase,
): Promise<void> {
  const db = database ?? (await getDatabase());
  const media = await findMedia(mediaId, db);
  if (!media || media.purpose !== "avatar" || media.owner_id !== userId) {
    throw new Error("La foto seleccionada no pertenece a esta cuenta.");
  }
  const current = await db.get(
    "SELECT avatar_media_id FROM users WHERE id = ?",
    userId,
  );
  if (!current) throw new Error("No se encontró la cuenta.");
  const avatarRow = z.object({ avatar_media_id: z.string().nullable() }).parse(current);
  await db.run(
    "UPDATE users SET avatar_media_id = ? WHERE id = ?",
    mediaId,
    userId,
  );
  if (avatarRow.avatar_media_id && avatarRow.avatar_media_id !== mediaId) {
    await deleteMedia(avatarRow.avatar_media_id, db);
  }
}

export async function saveUserAvatar(
  userId: string,
  bytes: Uint8Array,
  declaredMime: string,
  database?: IGPDatabase,
): Promise<string> {
  const db = database ?? (await getDatabase());
  const media = await storeImage(
    { bytes, declaredMime, purpose: "avatar", ownerId: userId },
    db,
  );
  try {
    await setUserAvatar(userId, media.id, db);
  } catch (error) {
    if ((await getAvatarMediaId(userId, db)) !== media.id) {
      try {
        await deleteMedia(media.id, db);
      } catch (cleanupError) {
        throw new AggregateError(
          [error, cleanupError],
          "No se pudo actualizar el avatar ni limpiar el archivo cargado.",
        );
      }
    }
    throw error;
  }
  return media.id;
}

export async function clearUserAvatar(
  userId: string,
  database?: IGPDatabase,
): Promise<boolean> {
  const db = database ?? (await getDatabase());
  const current = await db.get(
    "SELECT avatar_media_id FROM users WHERE id = ?",
    userId,
  );
  if (!current) return false;
  const avatarRow = z.object({ avatar_media_id: z.string().nullable() }).parse(current);
  await db.run("UPDATE users SET avatar_media_id = NULL WHERE id = ?", userId);
  if (avatarRow.avatar_media_id) await deleteMedia(avatarRow.avatar_media_id, db);
  return true;
}

export async function reconcileArticleMedia(
  articleId: string,
  ownerId: string,
  mediaIds: string[],
  database?: IGPDatabase,
): Promise<void> {
  const db = database ?? (await getDatabase());
  const uniqueIds = [...new Set(mediaIds)];
  const existing = (await db.all(
    "SELECT id, storage_key, owner_id, article_id, purpose FROM media WHERE article_id = ?",
    articleId,
  ))
    .map((row) =>
      z
        .object({
          id: z.uuid(),
          storage_key: z.string(),
          owner_id: z.string(),
          article_id: z.string().nullable(),
          purpose: z.string(),
        })
        .parse(row),
    );

  const selected = uniqueIds.length
    ? (await db.all(
        `SELECT id, storage_key, owner_id, article_id, purpose
         FROM media WHERE id IN (${uniqueIds.map(() => "?").join(",")})`,
        ...uniqueIds,
      ))
        .map((row) =>
          z
            .object({
              id: z.uuid(),
              storage_key: z.string(),
              owner_id: z.string(),
              article_id: z.string().nullable(),
              purpose: z.string(),
            })
            .parse(row),
        )
    : [];
  if (
    selected.length !== uniqueIds.length ||
    selected.some(
      (media) =>
        media.purpose !== "article" ||
        (media.owner_id !== ownerId && media.article_id !== articleId),
    )
  ) {
    throw new Error("Una o más imágenes no pertenecen a este borrador.");
  }

  const selectedIds = new Set(uniqueIds);
  const removed = existing.filter((media) => !selectedIds.has(media.id));
  removed.forEach((media) => {
    const filePath = pathForStorageKey(media.storage_key);
    if (existsSync(/*turbopackIgnore: true*/ filePath)) {
      unlinkSync(/*turbopackIgnore: true*/ filePath);
    }
  });
  for (const media of removed) {
    await db.run("DELETE FROM media WHERE id = ?", media.id);
  }
  for (const media of selected) {
    await db.run(
      "UPDATE media SET article_id = ? WHERE id = ?",
      articleId,
      media.id,
    );
  }
}

export async function deleteArticleMedia(
  articleId: string,
  database?: IGPDatabase,
): Promise<void> {
  const db = database ?? (await getDatabase());
  const records = (await db.all(
    "SELECT id FROM media WHERE article_id = ?",
    articleId,
  ))
    .map((row) => z.object({ id: z.uuid() }).parse(row));
  for (const record of records) {
    await deleteMedia(record.id, db);
  }
}
