import { z } from "zod";

export const userRoleSchema = z.enum(["reader", "editor", "admin"]);
export const displayNameSchema = z.string().trim().min(2).max(80);
export const optionalContactPhoneSchema = z
  .string()
  .trim()
  .max(40)
  .regex(/^$|^[+()\d\s-]{6,40}$/, "Ingresa un número de teléfono o WhatsApp válido.")
  .nullable()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));
export const optionalContactCountrySchema = z
  .string()
  .trim()
  .max(80)
  .nullable()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

export const registrationInputSchema = z
  .object({
    name: displayNameSchema,
    email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
    password: z.string().min(12).max(128),
  })
  .strict();

export const loginInputSchema = z
  .object({
    email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
    password: z.string().min(1).max(128),
  })
  .strict();

export const roleUpdateSchema = z
  .object({
    role: userRoleSchema,
  })
  .strict();

export const adminUserUpdateSchema = z
  .object({
    name: displayNameSchema,
    email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
    role: userRoleSchema,
    contactPhone: optionalContactPhoneSchema,
    contactCountry: optionalContactCountrySchema,
  })
  .strict();

export const publicUserSchema = z.object({
  id: z.uuid(),
  email: z.string().email(),
  name: z.string(),
  role: userRoleSchema,
  contactPhone: z.string().nullable().optional().default(null),
  contactCountry: z.string().nullable().optional().default(null),
  contactConsentAt: z.string().datetime().nullable().optional().default(null),
  createdAt: z.string().datetime(),
});

export const authResponseSchema = z.object({
  user: publicUserSchema.optional(),
  error: z.string().optional(),
});

export type UserRole = z.infer<typeof userRoleSchema>;
export type RegistrationInput = z.infer<typeof registrationInputSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;
