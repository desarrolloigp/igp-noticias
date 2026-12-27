import assert from "node:assert/strict";
import test from "node:test";
import { newsArticleSchema } from "../src/domain/content";
import { managedArticleInputSchema } from "../src/domain/managed-article";
import {
  encodeRichDocument,
  isSafeEditorialLink,
  isValidArticleBody,
  maxEditorialImages,
} from "../src/domain/rich-content";
import { detectEditorialImageMime } from "../src/domain/media";
import { filterNewsArticles } from "../src/domain/news-discovery";
import { demoArticles } from "../src/data/demo-content";
import {
  normalizeTelegramMessage,
  stripBreakFlowDetected,
} from "../src/domain/telegram-ingestion";

const capturedAt = "2026-12-17T18:00:00Z";
const sourceMessage = {
  sourceName: "Fuente de prueba (no real)",
  chatId: "demo-chat",
  messageId: "42",
  text: "  Texto de prueba no real  ",
  sourceUrl: null,
  sourcePublishedAt: null,
  hasMedia: false,
};

test("normaliza texto y conserva trazabilidad sin publicar automáticamente", () => {
  const result = normalizeTelegramMessage(sourceMessage, capturedAt);

  assert.equal(result.status, "needs_review");
  assert.equal(result.reason, "editorial_review_required");
  assert.equal(result.rawText, "Texto de prueba no real");
  assert.equal(result.source.messageId, "42");
  assert.equal(result.source.sourceName, sourceMessage.sourceName);
  assert.equal(result.source.capturedAt, capturedAt);
});

test("la clave idempotente depende del chat y del mensaje, no del texto", () => {
  const first = normalizeTelegramMessage(sourceMessage, capturedAt);
  const second = normalizeTelegramMessage(
    { ...sourceMessage, text: "Texto editado" },
    "2026-12-17T18:01:00Z",
  );
  const otherMessage = normalizeTelegramMessage(
    { ...sourceMessage, messageId: "43" },
    capturedAt,
  );

  assert.equal(first.idempotencyKey, second.idempotencyKey);
  assert.notEqual(first.idempotencyKey, otherMessage.idempotencyKey);
});

test("rechaza mensaje completamente vacío con un motivo trazable", () => {
  const result = normalizeTelegramMessage(
    { ...sourceMessage, text: "   " },
    capturedAt,
  );

  assert.equal(result.status, "rejected");
  assert.equal(result.reason, "empty_message");
  assert.equal(result.source.messageId, sourceMessage.messageId);
});

test("los mensajes multimedia sin texto requieren revisión manual", () => {
  const result = normalizeTelegramMessage(
    { ...sourceMessage, text: null, hasMedia: true },
    capturedAt,
  );

  assert.equal(result.status, "needs_review");
  assert.equal(result.reason, "media_requires_manual_review");
});

test("no permite programar contenido demo o sin aprobación editorial", () => {
  const result = newsArticleSchema.safeParse({
    id: "demo",
    slug: "ejemplo",
    title: "Ejemplo",
    summary: "Solo demostración",
    body: "No publicar",
    category: "markets",
    assets: [],
    language: "es",
    source: {
      platform: "demo",
      sourceName: "Demo",
      sourceUrl: null,
      capturedAt: null,
    },
    status: "scheduled",
    editorReviewedAt: null,
    createdAt: null,
    publishedAt: null,
    scheduledFor: "2026-12-18T18:00:00Z",
    isDemo: true,
  });

  assert.equal(result.success, false);
});

test("suprime únicamente 'break flow detected' en mensajes de Telegram", () => {
  assert.equal(
    stripBreakFlowDetected("Break Flow Detected\nSPY supera resistencia clave en 600."),
    "SPY supera resistencia clave en 600.",
  );
  assert.equal(
    stripBreakFlowDetected("Alerta: break flow detected en NVDA tras cierre"),
    "Alerta: en NVDA tras cierre",
  );
});

test("filtra noticias por categoría Educación y palabra clave", () => {
  const results = filterNewsArticles(demoArticles, {
    query: "educación",
    category: "options-flow",
    sort: "editorial",
  });

  assert.equal(results.length, 2);
  assert.ok(results.every((article) => article.category === "options-flow"));
});

test("busca por etiqueta de categoría y ordena titulares sin alterar el origen", () => {
  const byCategory = filterNewsArticles(demoArticles, {
    query: "macroeconomía",
    category: "all",
    sort: "editorial",
  });
  const alphabetical = filterNewsArticles(demoArticles, {
    query: "",
    category: "all",
    sort: "title-asc",
  });

  assert.equal(byCategory.length, 1);
  assert.equal(byCategory[0].category, "macro");
  assert.equal(alphabetical.length, demoArticles.length);
  assert.ok(
    alphabetical[0].title.localeCompare(alphabetical[1].title, "es", {
      sensitivity: "base",
    }) <= 0,
  );
  assert.equal(demoArticles[0].slug, "leer-alerta-opciones-con-contexto");
});

test("mantiene borradores de texto y valida documentos enriquecidos versionados", () => {
  const legacyBody = "Texto anterior suficientemente extenso para el borrador local.";
  const richBody = encodeRichDocument({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Contenido enriquecido de prueba con suficiente texto.",
            marks: [
              {
                type: "link",
                attrs: {
                  href: "https://example.com/noticia",
                  target: "_blank",
                  rel: "noopener noreferrer nofollow",
                  class: null,
                  title: null,
                },
              },
            ],
          },
        ],
      },
    ],
  });
  const orderedListBody = encodeRichDocument({
    type: "doc",
    content: [
      {
        type: "orderedList",
        attrs: { start: 1, type: null },
        content: [
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: "Elemento de lista ordenada de prueba." }],
              },
            ],
          },
        ],
      },
    ],
  });

  assert.equal(isValidArticleBody(legacyBody), true);
  assert.ok(richBody);
  assert.equal(isValidArticleBody(richBody), true);
  assert.ok(orderedListBody);
  assert.equal(isValidArticleBody(orderedListBody), true);
  assert.equal(
    managedArticleInputSchema.safeParse({
      title: "Contexto de prueba",
      summary: "Una bajada descriptiva de más de veinte caracteres.",
      body: richBody,
      category: "markets",
    }).success,
    true,
  );
  assert.equal(isSafeEditorialLink("javascript:alert(1)"), false);
  assert.equal(isSafeEditorialLink("https://example.com"), true);
  assert.equal(isSafeEditorialLink("mailto:editor@example.com"), true);
  assert.equal(
    encodeRichDocument({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Enlace con título demasiado largo.",
              marks: [
                {
                  type: "link",
                  attrs: {
                    href: "https://example.com",
                    title: "x".repeat(241),
                  },
                },
              ],
            },
          ],
        },
      ],
    }),
    null,
  );
});

test("rechaza medios enriquecidos sin alt, exceso de imágenes y formatos no reconocidos", () => {
  const mediaId = "00000000-0000-4000-8000-000000000001";
  const image = {
    type: "image",
    attrs: {
      src: `/api/media/${mediaId}/`,
      alt: "Gráfico de muestra",
      mediaId,
      title: null,
      width: null,
      height: null,
      caption: null,
      credit: null,
      alignment: "center",
    },
  };
  const document = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [{ type: "text", text: "Un borrador de prueba con texto suficiente." }],
      },
      image,
    ],
  };
  const missingAlt = encodeRichDocument({
    ...document,
    content: [document.content[0], { ...image, attrs: { ...image.attrs, alt: "" } }],
  });
  const tooManyImages = encodeRichDocument({
    ...document,
    content: [
      document.content[0],
      ...Array.from({ length: maxEditorialImages + 1 }, (_, index) => ({
        ...image,
        attrs: {
          ...image.attrs,
          mediaId: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
          src: `/api/media/00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}/`,
        },
      })),
    ],
  });

  assert.equal(missingAlt, null);
  assert.equal(tooManyImages, null);
  assert.equal(
    detectEditorialImageMime(
      Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    ),
    "image/png",
  );
  assert.equal(detectEditorialImageMime(Uint8Array.from([0, 1, 2, 3])), null);
});
