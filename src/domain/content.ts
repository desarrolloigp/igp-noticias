import { z } from "zod";

const timestampSchema = z.string().datetime({ offset: true });
const nullableTimestampSchema = timestampSchema.nullable();
const nullableUrlSchema = z.url().nullable();

export const editorialStatusSchema = z.enum([
  "draft",
  "review",
  "scheduled",
  "published",
  "archived",
]);

export const sourceReferenceSchema = z.discriminatedUnion("platform", [
  z.object({
    platform: z.literal("telegram"),
    sourceName: z.string().min(1),
    chatId: z.string().min(1),
    messageId: z.string().min(1),
    sourceUrl: nullableUrlSchema,
    sourcePublishedAt: nullableTimestampSchema,
    capturedAt: timestampSchema,
  }),
  z.object({
    platform: z.literal("manual"),
    sourceName: z.string().min(1),
    sourceUrl: nullableUrlSchema,
    capturedAt: timestampSchema,
  }),
  z.object({
    platform: z.literal("demo"),
    sourceName: z.string().min(1),
    sourceUrl: z.null(),
    capturedAt: z.null(),
  }),
]);

const articleReviewRules = (
  item: {
    status: z.infer<typeof editorialStatusSchema>;
    isDemo: boolean;
    source: z.infer<typeof sourceReferenceSchema> | null;
    editorReviewedAt: string | null;
    publishedAt: string | null;
    scheduledFor: string | null;
  },
  context: z.RefinementCtx,
) => {
  const readyForDistribution = item.status === "scheduled" || item.status === "published";

  if (readyForDistribution) {
    if (item.isDemo || !item.source || item.source.platform === "demo") {
      context.addIssue({
        code: "custom",
        path: ["source"],
        message: "El contenido distribuible requiere una fuente real.",
      });
    }

    if (!item.editorReviewedAt) {
      context.addIssue({
        code: "custom",
        path: ["editorReviewedAt"],
        message: "La distribución requiere aprobación editorial humana.",
      });
    }
  }

  if (item.status === "published" && !item.publishedAt) {
    context.addIssue({
      code: "custom",
      path: ["publishedAt"],
      message: "Una publicación debe registrar su fecha.",
    });
  }

  if (item.status === "scheduled" && !item.scheduledFor) {
    context.addIssue({
      code: "custom",
      path: ["scheduledFor"],
      message: "Un contenido programado debe registrar su fecha objetivo.",
    });
  }
};

export const newsArticleSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1).max(160),
    summary: z.string().min(1).max(500),
    body: z.string().min(1).max(20_000),
    category: z.enum(["markets", "macro", "options-flow", "strategy"]),
    assets: z.array(z.string().min(1).max(24)).max(12),
    language: z.literal("es"),
    source: sourceReferenceSchema.nullable(),
    status: editorialStatusSchema,
    editorReviewedAt: nullableTimestampSchema,
    createdAt: nullableTimestampSchema,
    publishedAt: nullableTimestampSchema,
    scheduledFor: nullableTimestampSchema,
    isDemo: z.boolean(),
  })
  .superRefine(articleReviewRules);

export const strategySchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1).max(160),
    asset: z.string().min(1).max(24),
    summary: z.string().min(1).max(500),
    context: z.string().min(1).max(5000),
    entryZone: z.string().nullable(),
    targetZone: z.string().nullable(),
    riskContext: z.string().nullable(),
    source: sourceReferenceSchema.nullable(),
    status: editorialStatusSchema,
    editorReviewedAt: nullableTimestampSchema,
    createdAt: nullableTimestampSchema,
    publishedAt: nullableTimestampSchema,
    scheduledFor: nullableTimestampSchema,
    isDemo: z.boolean(),
    disclaimer: z.string().min(1),
  })
  .superRefine(articleReviewRules);

export const optionFlowObservationSchema = z.object({
  underlying: z.string().nullable(),
  optionType: z.enum(["call", "put"]).nullable(),
  strike: z.number().positive().nullable(),
  expiration: z.string().nullable(),
  volume: z.number().int().nonnegative().nullable(),
  openInterest: z.number().int().nonnegative().nullable(),
  premiumText: z.string().nullable(),
  rawText: z.string().min(1),
  extractionWarnings: z.array(z.string()),
});

export const distributionJobSchema = z.object({
  id: z.string().min(1),
  contentId: z.string().min(1),
  destination: z.enum([
    "telegram-channel",
    "whatsapp-business",
    "instagram",
    "facebook",
  ]),
  destinationRef: z.string().nullable(),
  status: z.enum(["pending", "processing", "sent", "failed", "cancelled"]),
  idempotencyKey: z.string().min(1),
  scheduledFor: nullableTimestampSchema,
  attempts: z.number().int().nonnegative(),
  lastAttemptAt: nullableTimestampSchema,
  lastError: z.string().nullable(),
});

export type EditorialStatus = z.infer<typeof editorialStatusSchema>;
export type SourceReference = z.infer<typeof sourceReferenceSchema>;
export type NewsArticle = z.infer<typeof newsArticleSchema>;
export type Strategy = z.infer<typeof strategySchema>;
export type OptionFlowObservation = z.infer<typeof optionFlowObservationSchema>;
export type DistributionJob = z.infer<typeof distributionJobSchema>;
