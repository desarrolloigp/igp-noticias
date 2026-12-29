import { z } from "zod";
import {
  displayNameSchema,
  optionalContactCountrySchema,
  optionalContactPhoneSchema,
} from "@/domain/auth";

export const profileUpdateSchema = z
  .object({
    name: displayNameSchema,
    contactPhone: optionalContactPhoneSchema,
    contactCountry: optionalContactCountrySchema,
    acceptContactPrivacy: z.boolean().optional(),
  })
  .strict();

export type ProfileUpdateInput = z.input<typeof profileUpdateSchema>;
