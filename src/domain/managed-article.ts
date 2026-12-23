import { z } from "zod";
import { isValidArticleBody } from "@/domain/rich-content";

export const managedArticleInputSchema = z
  .object({
    title: z.string().trim().min(5).max(160),
    summary: z.string().trim().min(20).max(500),
    body: z.string().trim().refine(isValidArticleBody, {
      message: "El texto debe tener entre 20 y 20000 caracteres o ser un documento enriquecido válido.",
    }),
    category: z.enum(["markets", "macro", "options-flow", "strategy"]),
  })
  .strict();

export const managedArticleSchema = z.object({
  id: z.uuid(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string(),
  summary: z.string(),
  body: z.string(),
  category: z.enum(["markets", "macro", "options-flow", "strategy"]),
  authorName: z.string().nullable(),
  authorEmail: z.string().email().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ManagedArticleInput = z.infer<typeof managedArticleInputSchema>;
export type ManagedArticle = z.infer<typeof managedArticleSchema>;
