import { z } from "zod";
import { displayNameSchema } from "@/domain/auth";

export const profileUpdateSchema = z
  .object({
    name: displayNameSchema,
  })
  .strict();

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
