import assert from "node:assert/strict";
import test from "node:test";
import { POST as createArticle } from "../src/app/api/articles/route";
import {
  DELETE as deleteArticle,
  PATCH as updateArticle,
} from "../src/app/api/articles/[id]/route";
import { POST as login } from "../src/app/api/auth/login/route";
import { POST as register } from "../src/app/api/auth/register/route";
import { PATCH as updateProfile } from "../src/app/api/profile/route";
import {
  DELETE as deleteAvatar,
  POST as uploadAvatar,
} from "../src/app/api/profile/avatar/route";
import {
  DELETE as deleteEditorialImage,
  POST as uploadEditorialImage,
} from "../src/app/api/media/editorial/route";
import { PATCH as updateRole } from "../src/app/api/admin/users/[id]/role/route";
import { selectDatabaseDriver } from "../src/lib/db";
import { createMySqlPool } from "../src/lib/mysql-db";
import { resolvePublicReadOnlyMode } from "../src/lib/public-mode";

test("producción exige MySQL configurado y no recurre silenciosamente a SQLite", () => {
  assert.throws(
    () => selectDatabaseDriver(undefined, "production"),
    /Configura IGP_DATABASE_DRIVER=mysql/,
  );
  assert.throws(
    () => createMySqlPool({}),
    /Faltan DB_HOST, DB_NAME, DB_USER o DB_PASSWORD/,
  );
});

test("producción es de solo lectura por defecto y escritura requiere doble opt-in", () => {
  assert.equal(
    resolvePublicReadOnlyMode(
      undefined,
      "production",
      "phase-production-server",
    ),
    true,
  );
  assert.throws(
    () => resolvePublicReadOnlyMode("false", "production", undefined),
    /IGP_PRODUCTION_WRITES_AUTHORIZED=true/,
  );
  assert.equal(
    resolvePublicReadOnlyMode("false", "production", undefined, "true"),
    false,
  );
  assert.throws(
    () =>
      resolvePublicReadOnlyMode("false", "production", undefined, "false"),
    /IGP_PRODUCTION_WRITES_AUTHORIZED=true/,
  );
  assert.equal(
    resolvePublicReadOnlyMode("true", "production", undefined, "true"),
    true,
  );
  assert.equal(
    resolvePublicReadOnlyMode("false", "production", "phase-production-build"),
    false,
  );
  assert.throws(
    () => resolvePublicReadOnlyMode("enabled", "production", undefined, "true"),
    /solo acepta true o false/,
  );
});

test("el modo público deshabilita autenticación y mutaciones antes de acceder a datos", async () => {
  const previousMode = process.env.IGP_PUBLIC_READ_ONLY;
  process.env.IGP_PUBLIC_READ_ONLY = "true";
  try {
    const request = (method = "POST", body = "{}") =>
      new Request("https://noticias.example.test/api/", {
        method,
        headers: {
          "content-type": "application/json",
          host: "noticias.example.test",
          origin: "https://noticias.example.test",
        },
        body,
      });

    assert.equal((await register(request())).status, 404);
    assert.equal((await login(request())).status, 404);
    assert.equal((await createArticle(request())).status, 401);
    assert.equal((await updateProfile(request("PATCH"))).status, 401);
    assert.equal((await uploadAvatar(request())).status, 401);
    assert.equal((await deleteAvatar(request("DELETE"))).status, 401);
    assert.equal((await uploadEditorialImage(request())).status, 401);
    assert.equal((await deleteEditorialImage(request("DELETE"))).status, 401);
    assert.equal(
      (
        await updateRole(request("PATCH"), {
          params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" }),
        })
      ).status,
      401,
    );
    assert.equal(
      (
        await updateArticle(request("PATCH"), {
          params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" }),
        })
      ).status,
      401,
    );
    assert.equal(
      (
        await deleteArticle(request("DELETE"), {
          params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" }),
        })
      ).status,
      401,
    );
  } finally {
    if (previousMode === undefined) delete process.env.IGP_PUBLIC_READ_ONLY;
    else process.env.IGP_PUBLIC_READ_ONLY = previousMode;
  }
});
