import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { registrationInputSchema } from "../src/domain/auth";
import { managedArticleInputSchema } from "../src/domain/managed-article";
import { profileUpdateSchema } from "../src/domain/profile";
import { hasPermission } from "../src/domain/permissions";
import { encodeRichDocument } from "../src/domain/rich-content";
import { createDatabase } from "../src/lib/db";
import { hasSameOrigin } from "../src/lib/session";
import {
  createManagedArticle,
  deleteManagedArticle,
  findManagedArticle,
  listManagedArticles,
  updateManagedArticle,
} from "../src/lib/articles";
import { verifyPassword } from "../src/lib/passwords";
import {
  createReaderAccount,
  isLoginLocked,
  listPublicUsers,
  recordLoginFailure,
  updateProfileName,
  updateUserRole,
} from "../src/lib/users";
import {
  clearUserAvatar,
  getAvatarMediaId,
  setUserAvatar,
  storeImage,
} from "../src/lib/media";
import { createManagedArticleWithMedia } from "../src/lib/articles";

test("el registro crea lectores y nunca devuelve el hash de contraseña", async () => {
  const database = createDatabase(":memory:");
  try {
    const user = await createReaderAccount(
      {
        name: "Prueba IGP",
        email: "LECTOR@example.com",
        password: "contraseña segura de prueba",
      },
      database,
    );
    const stored = database
      .prepare("SELECT password_hash FROM users WHERE id = ?")
      .get(user.id) as { password_hash: string };

    assert.equal(user.role, "reader");
    assert.equal(user.email, "lector@example.com");
    assert.equal("password_hash" in user, false);
    assert.notEqual(stored.password_hash, "contraseña segura de prueba");
    assert.equal(
      await verifyPassword("contraseña segura de prueba", stored.password_hash),
      true,
    );
    assert.equal(
      await verifyPassword("contraseña incorrecta", stored.password_hash),
      false,
    );
  } finally {
    database.close();
  }
});

test("el registro rechaza cualquier intento de asignar un rol", () => {
  const parsed = registrationInputSchema.safeParse({
    name: "Cuenta no privilegiada",
    email: "nuevo@example.com",
    password: "contraseña segura de prueba",
    role: "admin",
  });

  assert.equal(parsed.success, false);
});

test("el perfil permite actualizar solo el nombre y conserva correo y rol", async () => {
  const database = createDatabase(":memory:");
  try {
    const account = await createReaderAccount(
      {
        name: "Nombre inicial",
        email: "perfil@example.com",
        password: "contraseña segura de perfil",
      },
      database,
    );

    const updated = await updateProfileName(
      account.id,
      { name: "  Nombre nuevo  " },
      database,
    );

    assert.equal(updated?.name, "Nombre nuevo");
    assert.equal(updated?.email, account.email);
    assert.equal(updated?.role, "reader");
    assert.equal(
      profileUpdateSchema.safeParse({
        name: "Nombre adulterado",
        role: "admin",
      }).success,
      false,
    );
    assert.equal(
      profileUpdateSchema.safeParse({ name: "X".repeat(81) }).success,
      false,
    );

    for (const role of ["reader", "editor", "admin"] as const) {
      database
        .prepare("UPDATE users SET role = ? WHERE id = ?")
        .run(role, account.id);
      const roleUpdated = await updateProfileName(
        account.id,
        { name: `Perfil ${role}` },
        database,
      );
      assert.equal(roleUpdated?.role, role);
      assert.equal(roleUpdated?.email, account.email);
    }
  } finally {
    database.close();
  }
});

test("valida el origen del navegador contra el host externo de la solicitud", () => {
  const request = new Request("http://internal-host/api/auth/register", {
    headers: {
      host: "127.0.0.1:4173",
      origin: "http://127.0.0.1:4173",
    },
  });
  const mismatchedOrigin = new Request("http://internal-host/api/auth/register", {
    headers: {
      host: "127.0.0.1:4173",
      origin: "http://attacker.example",
    },
  });

  assert.equal(hasSameOrigin(request), true);
  assert.equal(hasSameOrigin(mismatchedOrigin), false);
  assert.equal(
    hasSameOrigin(new Request("http://127.0.0.1:4173/api/auth/register")),
    false,
  );
});

test("las capacidades respetan lector, editor y administrador", () => {
  assert.equal(hasPermission("reader", "article:read"), true);
  assert.equal(hasPermission("reader", "article:create"), false);
  assert.equal(hasPermission("editor", "article:create"), true);
  assert.equal(hasPermission("editor", "article:update"), true);
  assert.equal(hasPermission("editor", "article:delete"), false);
  assert.equal(hasPermission("editor", "user:manage"), false);
  assert.equal(hasPermission("admin", "article:delete"), true);
  assert.equal(hasPermission("admin", "user:manage"), true);
});

test("bloquea el quinto intento fallido durante quince minutos", async () => {
  const database = createDatabase(":memory:");
  try {
    const email = "lector@example.com";
    const now = 1_800_000_000_000;

    for (let attempt = 0; attempt < 4; attempt += 1) {
      assert.equal(await recordLoginFailure(email, now + attempt, database), null);
    }

    const lockedUntil = await recordLoginFailure(email, now + 4, database);
    assert.equal(lockedUntil, now + 4 + 15 * 60 * 1000);
    assert.equal(await isLoginLocked(email, now + 5, database), true);
    assert.equal(await isLoginLocked(email, lockedUntil + 1, database), false);
  } finally {
    database.close();
  }
});

test("crea, actualiza y elimina borradores con slugs únicos", async () => {
  const database = createDatabase(":memory:");
  try {
    const author = await createReaderAccount(
      {
        name: "Editora IGP",
        email: "editora@example.com",
        password: "otra contraseña de prueba",
      },
      database,
    );
    database
      .prepare("UPDATE users SET role = 'editor' WHERE id = ?")
      .run(author.id);
    const input = managedArticleInputSchema.parse({
      title: "Contexto financiero para el POC",
      summary: "Una bajada descriptiva de más de veinte caracteres.",
      body: "Texto de borrador suficiente para validar el flujo editorial local.",
      category: "markets",
    });

    const first = await createManagedArticle(input, author.id, database);
    const second = await createManagedArticle(input, author.id, database);
    assert.equal(first.slug, "borrador-contexto-financiero-para-el-poc");
    assert.equal(second.slug, "borrador-contexto-financiero-para-el-poc-2");
    assert.equal((await listManagedArticles(database)).length, 2);

    const updated = await updateManagedArticle(
      first.id,
      { ...input, title: "Contexto actualizado para el POC" },
      author.id,
      database,
    );
    assert.equal(updated?.title, "Contexto actualizado para el POC");
    assert.equal(
      await deleteManagedArticle(second.id, database),
      true,
    );
    assert.equal(await findManagedArticle(second.id, database), null);
  } finally {
    database.close();
  }
});

test("no permite retirar el último rol de administrador", async () => {
  const database = createDatabase(":memory:");
  try {
    const account = await createReaderAccount(
      {
        name: "Admin local",
        email: "admin@example.com",
        password: "contraseña de administrador",
      },
      database,
    );
    database
      .prepare("UPDATE users SET role = 'admin' WHERE id = ?")
      .run(account.id);

    await assert.rejects(
      () => updateUserRole(account.id, "reader", database),
      /último rol de administrador/,
    );
  } finally {
    database.close();
  }
});

test("protege avatares por cuenta y limpia medios asociados a borradores", async () => {
  const database = createDatabase(":memory:");
  const mediaDirectory = mkdtempSync(join(tmpdir(), "igp-media-test-"));
  const previousMediaPath = process.env.IGP_MEDIA_PATH;
  process.env.IGP_MEDIA_PATH = mediaDirectory;
  try {
    const owner = await createReaderAccount(
      {
        name: "Propietaria",
        email: "media-owner@example.com",
        password: "contraseña segura media",
      },
      database,
    );
    const other = await createReaderAccount(
      {
        name: "Otra cuenta",
        email: "media-other@example.com",
        password: "contraseña segura otra",
      },
      database,
    );
    const png = Uint8Array.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01,
    ]);
    await assert.rejects(() =>
      storeImage(
        {
          bytes: png,
          declaredMime: "image/jpeg",
          purpose: "avatar",
          ownerId: owner.id,
        },
        database,
        mediaDirectory,
      ),
    );
    const firstAvatar = await storeImage(
      {
        bytes: png,
        declaredMime: "image/png",
        purpose: "avatar",
        ownerId: owner.id,
      },
      database,
      mediaDirectory,
    );
    await setUserAvatar(owner.id, firstAvatar.id, database);
    assert.equal(await getAvatarMediaId(owner.id, database), firstAvatar.id);
    await assert.rejects(() => setUserAvatar(other.id, firstAvatar.id, database));

    const replacement = await storeImage(
      {
        bytes: Uint8Array.from([
          0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
        ]),
        declaredMime: "image/webp",
        purpose: "avatar",
        ownerId: owner.id,
      },
      database,
      mediaDirectory,
    );
    await setUserAvatar(owner.id, replacement.id, database);
    assert.equal(await getAvatarMediaId(owner.id, database), replacement.id);
    assert.equal(existsSync(join(mediaDirectory, firstAvatar.storage_key)), false);
    assert.equal(await clearUserAvatar(owner.id, database), true);
    assert.equal(existsSync(join(mediaDirectory, replacement.storage_key)), false);

    const articleMedia = await storeImage(
      {
        bytes: png,
        declaredMime: "image/png",
        purpose: "article",
        ownerId: owner.id,
      },
      database,
      mediaDirectory,
    );
    const body = encodeRichDocument({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Contenido de artículo para revisión editorial." }],
        },
        {
          type: "image",
          attrs: {
            src: `/api/media/${articleMedia.id}/`,
            alt: "Gráfico de mercado",
            mediaId: articleMedia.id,
            title: null,
            width: null,
            height: null,
            caption: null,
            credit: null,
            alignment: "center",
          },
        },
      ],
    });
    assert.ok(body);
    const input = managedArticleInputSchema.parse({
      title: "Artículo con imagen",
      summary: "Una bajada descriptiva de más de veinte caracteres.",
      body,
      category: "markets",
    });

    await assert.rejects(
      () => createManagedArticleWithMedia(input, other.id, database),
      /no pertenecen/,
    );
    const article = await createManagedArticleWithMedia(input, owner.id, database);
    const storedMedia = database
      .prepare("SELECT article_id FROM media WHERE id = ?")
      .get(articleMedia.id) as { article_id: string | null };
    assert.equal(storedMedia.article_id, article.id);
    assert.equal(await deleteManagedArticle(article.id, database), true);
    assert.equal(existsSync(join(mediaDirectory, articleMedia.storage_key)), false);
  } finally {
    database.close();
    if (previousMediaPath === undefined) delete process.env.IGP_MEDIA_PATH;
    else process.env.IGP_MEDIA_PATH = previousMediaPath;
    rmSync(mediaDirectory, { recursive: true, force: true });
  }
});

test("en producción editable exige medios persistentes fuera del despliegue", async () => {
  const database = createDatabase(":memory:");
  const mediaDirectory = mkdtempSync(join(tmpdir(), "igp-production-media-"));
  const account = await createReaderAccount(
    {
      name: "Cuenta persistente",
      email: "media-production@example.com",
      password: "contraseña segura de producción",
    },
    database,
  );
  const previousEnvironment = {
    nodeEnvironment: process.env.NODE_ENV,
    readOnly: process.env.IGP_PUBLIC_READ_ONLY,
    writesAuthorized: process.env.IGP_PRODUCTION_WRITES_AUTHORIZED,
    mediaPath: process.env.IGP_MEDIA_PATH,
  };
  Reflect.set(process.env, "NODE_ENV", "production");
  process.env.IGP_PUBLIC_READ_ONLY = "false";
  process.env.IGP_PRODUCTION_WRITES_AUTHORIZED = "true";
  try {
    const upload = {
      bytes: Uint8Array.from([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01,
      ]),
      declaredMime: "image/png",
      purpose: "avatar" as const,
      ownerId: account.id,
    };
    delete process.env.IGP_MEDIA_PATH;
    await assert.rejects(
      () => storeImage(upload, database),
      /IGP_MEDIA_PATH debe apuntar a una ruta absoluta persistente/,
    );
    process.env.IGP_MEDIA_PATH = process.cwd();
    await assert.rejects(
      () => storeImage(upload, database),
      /IGP_MEDIA_PATH debe estar fuera del directorio de despliegue/,
    );
    process.env.IGP_MEDIA_PATH = mediaDirectory;
    const media = await storeImage(upload, database);
    assert.equal(media.purpose, "avatar");
  } finally {
    database.close();
    if (previousEnvironment.nodeEnvironment === undefined) {
      Reflect.deleteProperty(process.env, "NODE_ENV");
    } else {
      Reflect.set(process.env, "NODE_ENV", previousEnvironment.nodeEnvironment);
    }
    if (previousEnvironment.readOnly === undefined) {
      delete process.env.IGP_PUBLIC_READ_ONLY;
    } else process.env.IGP_PUBLIC_READ_ONLY = previousEnvironment.readOnly;
    if (previousEnvironment.writesAuthorized === undefined) {
      delete process.env.IGP_PRODUCTION_WRITES_AUTHORIZED;
    } else {
      process.env.IGP_PRODUCTION_WRITES_AUTHORIZED =
        previousEnvironment.writesAuthorized;
    }
    if (previousEnvironment.mediaPath === undefined) {
      delete process.env.IGP_MEDIA_PATH;
    } else process.env.IGP_MEDIA_PATH = previousEnvironment.mediaPath;
    rmSync(mediaDirectory, { recursive: true, force: true });
  }
});

test("migra bases SQLite existentes para admitir avatares", () => {
  const directory = mkdtempSync(join(tmpdir(), "igp-schema-test-"));
  const databasePath = join(directory, "legacy.sqlite");
  const legacyDatabase = new DatabaseSync(databasePath);
  legacyDatabase.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('reader', 'editor', 'admin')),
      created_at INTEGER NOT NULL
    );
  `);
  legacyDatabase.close();

  const database = createDatabase(databasePath);
  try {
    const columns = database.prepare("PRAGMA table_info(users)").all();
    assert.ok(columns.some((column) => column.name === "avatar_media_id"));
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM users").get()?.count,
      0,
    );
  } finally {
    database.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
