import { z } from "zod";
import type { UserRole } from "@/domain/auth";
import { hasPermission } from "@/domain/permissions";
import { isValidArticleBody } from "@/domain/rich-content";

export const editorialContentTypeSchema = z.enum(["news", "strategy"]);
export type EditorialContentType = z.infer<typeof editorialContentTypeSchema>;

export const editorialStatusSchema = z.enum([
  "draft",
  "review",
  "scheduled",
  "published",
  "archived",
]);
export type EditorialStatus = z.infer<typeof editorialStatusSchema>;

export const CONTENT_TYPE_LABELS: Record<EditorialContentType, string> = {
  news: "Noticia",
  strategy: "Estrategia",
};

export const ARTICLE_STATUS_LABELS: Record<EditorialStatus, string> = {
  draft: "Borrador",
  review: "En revisión",
  scheduled: "Programado",
  published: "Publicado",
  archived: "Archivado",
};

const optionalShortText = z
  .string()
  .trim()
  .max(255)
  .nullable()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

const optionalAssetText = z
  .string()
  .trim()
  .max(80)
  .nullable()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

const optionalLongText = z
  .string()
  .trim()
  .max(1000)
  .nullable()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

const optionalIsoDate = z
  .string()
  .trim()
  .datetime()
  .nullable()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

export const managedArticleInputSchema = z
  .object({
    title: z.string().trim().min(5).max(160),
    summary: z.string().trim().min(20).max(500),
    body: z.string().trim().refine(isValidArticleBody, {
      message:
        "El texto debe tener entre 20 y 20000 caracteres o ser un documento enriquecido válido.",
    }),
    category: z.enum(["markets", "macro", "options-flow", "strategy"]),
    contentType: editorialContentTypeSchema.default("news"),
    status: editorialStatusSchema.default("draft"),
    asset: optionalAssetText,
    sourceAttribution: optionalShortText,
    entryZone: optionalShortText,
    targetZone: optionalShortText,
    riskManagement: optionalLongText,
    scheduledFor: optionalIsoDate,
    showTelegramCta: z.boolean().default(false),
  })
  .strict();

export const managedArticleSchema = z.object({
  id: z.uuid(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string(),
  summary: z.string(),
  body: z.string(),
  category: z.enum(["markets", "macro", "options-flow", "strategy"]),
  contentType: editorialContentTypeSchema,
  status: editorialStatusSchema,
  asset: z.string().nullable(),
  sourceAttribution: z.string().nullable(),
  entryZone: z.string().nullable(),
  targetZone: z.string().nullable(),
  riskManagement: z.string().nullable(),
  scheduledFor: z.string().datetime().nullable(),
  publishedAt: z.string().datetime().nullable(),
  approvedByName: z.string().nullable(),
  showTelegramCta: z.boolean(),
  authorName: z.string().nullable(),
  authorEmail: z.string().email().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const articleAuditEntrySchema = z.object({
  id: z.uuid(),
  articleId: z.uuid(),
  actorId: z.string().nullable(),
  actorName: z.string().nullable(),
  actorEmail: z.string().email().nullable(),
  action: z.enum(["created", "updated", "status_changed"]),
  fromStatus: editorialStatusSchema.nullable(),
  toStatus: editorialStatusSchema,
  summary: z.string(),
  createdAt: z.string().datetime(),
});

export type ManagedArticleInput = z.infer<typeof managedArticleInputSchema>;
export type ManagedArticle = z.infer<typeof managedArticleSchema>;
export type ArticleAuditEntry = z.infer<typeof articleAuditEntrySchema>;

const ADMIN_TRANSITIONS: Record<EditorialStatus, readonly EditorialStatus[]> = {
  draft: ["draft", "review", "scheduled", "published", "archived"],
  review: ["draft", "review", "scheduled", "published", "archived"],
  scheduled: ["draft", "review", "scheduled", "published", "archived"],
  published: ["published", "archived", "draft"],
  archived: ["archived", "draft", "review", "published"],
};

const EDITOR_TRANSITIONS: Record<EditorialStatus, readonly EditorialStatus[]> = {
  draft: ["draft", "review"],
  review: ["draft", "review"],
  scheduled: [],
  published: [],
  archived: [],
};

export function canTransitionArticleStatus(
  role: UserRole,
  fromStatus: EditorialStatus,
  toStatus: EditorialStatus,
): boolean {
  if (hasPermission(role, "article:publish")) {
    return ADMIN_TRANSITIONS[fromStatus].includes(toStatus);
  }
  if (hasPermission(role, "article:submit_review")) {
    return EDITOR_TRANSITIONS[fromStatus].includes(toStatus);
  }
  return false;
}

export function validateEditorialReadiness(
  input: Pick<
    ManagedArticleInput,
    | "contentType"
    | "asset"
    | "sourceAttribution"
    | "entryZone"
    | "targetZone"
    | "riskManagement"
  >,
  targetStatus: EditorialStatus,
): string | null {
  const requiresEditorialCompleteness =
    targetStatus === "review" ||
    targetStatus === "scheduled" ||
    targetStatus === "published";

  if (!requiresEditorialCompleteness) return null;

  if (input.contentType === "strategy") {
    if (!input.asset) {
      return "Una estrategia requiere indicar el activo antes de pasar a revisión o publicación.";
    }
    if (!input.entryZone || !input.targetZone || !input.riskManagement) {
      return "Una estrategia requiere zona de entrada, objetivo y gestión de riesgo antes de pasar a revisión o publicación.";
    }
    if (!input.sourceAttribution) {
      return "Una estrategia requiere fuente o atribución editorial antes de pasar a revisión o publicación.";
    }
  }

  return null;
}
