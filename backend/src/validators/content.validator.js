const { z } = require('zod');

const createDocumentationSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    caption: z.string().trim().optional().nullable(),
    image_url: z.string().trim().min(1).max(500),
    sort_order: z.number().int().min(0).optional(),
    is_published: z.boolean().optional(),
  })
  .strict();

const createBrandLogoSchema = z
  .object({
    brand_name: z.string().trim().min(1).max(100),
    logo_url: z.string().trim().min(1).max(500),
    sort_order: z.number().int().min(0).optional(),
    is_published: z.boolean().optional(),
  })
  .strict();

const createFaqSchema = z
  .object({
    question: z.string().trim().min(3).max(300),
    answer: z.string().trim().min(3),
    sort_order: z.number().int().min(0).optional(),
    is_published: z.boolean().optional(),
  })
  .strict();

module.exports = {
  createDocumentationSchema,
  updateDocumentationSchema: createDocumentationSchema.partial().strict(),
  createBrandLogoSchema,
  updateBrandLogoSchema: createBrandLogoSchema.partial().strict(),
  createFaqSchema,
  updateFaqSchema: createFaqSchema.partial().strict(),
};
