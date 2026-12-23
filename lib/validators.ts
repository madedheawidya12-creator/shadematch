import { z } from "zod";

// Semua input dari klien divalidasi dengan schema ini di server (AGENTS.md aturan 4).

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Format email tidak valid"));

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(80, "Nama maksimal 80 karakter"),
  email: emailSchema,
  // bcrypt hanya memakai 72 byte pertama; batasi agar tidak ada password terpotong diam-diam.
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(72, "Password maksimal 72 karakter"),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password wajib diisi").max(72),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Quiz multi-step: setiap step menerima satu field.
// Langkah: category (foundation|concealer), depth (1-10), undertone, skin_type, budget_max (IDR), finish (opsional).

export const quizStepSchema = z.object({
  step: z.number().int().min(1).max(6), // 6 langkah
  value: z.string().trim(),
});

export type QuizStepInput = z.infer<typeof quizStepSchema>;

export const quizCompletionSchema = z.object({
  category: z.enum(["foundation", "concealer"], {
    message: "Jenis produk harus foundation atau concealer",
  }),
  depth: z.number().int().min(1).max(10),
  undertone: z.enum(["warm", "cool", "neutral", "olive"]),
  skinType: z.enum(["oily", "dry", "combination", "normal", "sensitive"]),
  budgetMax: z.number().int().positive("Budget harus > 0"),
  finish: z.enum(["matte", "natural", "dewy", ""]).optional(),
});

export type QuizCompletionInput = z.infer<typeof quizCompletionSchema>;

export const feedbackSchema = z.object({
  recommendationId: z.string("ID rekomendasi wajib berupa string"),
  isMatch: z.boolean(),
  note: z.string().optional(),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;

export const favoriteSchema = z.object({
  // ID Shade memakai cuid dari Prisma (bukan UUID).
  shadeId: z.string().min(1, "ID shade tidak valid"),
});

// --- Skema CRUD admin (FR-07) ---

export const brandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama brand wajib diisi")
    .max(80, "Nama brand maksimal 80 karakter"),
});

export const brandUpdateSchema = brandSchema.extend({
  id: z.string().min(1, "ID brand tidak valid"),
});

export const productSchema = z.object({
  brandId: z.string().trim().min(1, "Brand wajib dipilih"),
  name: z
    .string()
    .trim()
    .min(1, "Nama produk wajib diisi")
    .max(120, "Nama produk maksimal 120 karakter"),
  category: z.enum(["FOUNDATION", "CONCEALER"], {
    message: "Kategori harus foundation atau concealer",
  }),
  price: z.coerce
    .number("Harga harus berupa angka")
    .int("Harga harus bilangan bulat")
    .positive("Harga harus lebih dari 0"),
  finish: z.enum(["MATTE", "NATURAL", "DEWY"], {
    message: "Finish harus matte, natural, atau dewy",
  }),
  skinTypes: z
    .array(
      z.enum(["OILY", "DRY", "COMBINATION", "NORMAL", "SENSITIVE"], {
        message: "Jenis kulit tidak valid",
      }),
    )
    .min(1, "Pilih minimal satu jenis kulit"),
});

export const productUpdateSchema = productSchema.extend({
  id: z.string().min(1, "ID produk tidak valid"),
});

export const shadeSchema = z.object({
  productId: z.string().trim().min(1, "Produk wajib dipilih"),
  code: z
    .string()
    .trim()
    .min(1, "Kode shade wajib diisi")
    .max(50, "Kode shade maksimal 50 karakter"),
  name: z
    .string()
    .trim()
    .min(1, "Nama shade wajib diisi")
    .max(100, "Nama shade maksimal 100 karakter"),
  hex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Format hex harus #RRGGBB"),
  undertone: z.enum(["WARM", "COOL", "NEUTRAL", "OLIVE"], {
    message: "Undertone tidak valid",
  }),
  depth: z.coerce
    .number("Depth harus berupa angka")
    .int("Depth harus bilangan bulat")
    .min(1, "Depth minimal 1")
    .max(10, "Depth maksimal 10"),
});

export const shadeUpdateSchema = shadeSchema.extend({
  id: z.string().min(1, "ID shade tidak valid"),
});

export type BrandInput = z.infer<typeof brandSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ShadeInput = z.infer<typeof shadeSchema>;

export type FavoriteInput = z.infer<typeof favoriteSchema>;
