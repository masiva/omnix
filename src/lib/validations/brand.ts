// ============================================
// OmniX — Brand Validation Schemas (Zod)
// ============================================

import { z } from "zod";

export const createBrandSchema = z.object({
  name: z
    .string()
    .min(2, "Marka adı en az 2 karakter olmalıdır.")
    .max(100, "Marka adı en fazla 100 karakter olabilir.")
    .trim(),
  slug: z
    .string()
    .min(2, "Slug en az 2 karakter olmalıdır.")
    .max(50, "Slug en fazla 50 karakter olabilir.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug sadece küçük harf, rakam ve tire içerebilir."
    )
    .optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Geçerli bir HEX renk kodu girin (ör. #7c3aed).")
    .optional()
    .default("#7c3aed"),
});

export const updateBrandSchema = z.object({
  name: z
    .string()
    .min(2, "Marka adı en az 2 karakter olmalıdır.")
    .max(100, "Marka adı en fazla 100 karakter olabilir.")
    .trim()
    .optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Geçerli bir HEX renk kodu girin.")
    .optional(),
  logoUrl: z
    .string()
    .url("Geçerli bir URL girin.")
    .nullable()
    .optional(),
});

export type CreateBrandFormData = z.infer<typeof createBrandSchema>;
export type UpdateBrandFormData = z.infer<typeof updateBrandSchema>;
