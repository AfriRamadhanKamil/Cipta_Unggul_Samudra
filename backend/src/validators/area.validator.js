const { z } = require('zod');

const createAreaSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    slug: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().optional().nullable(),
    is_main_coverage: z.boolean().optional(),
    external_url: z.string().trim().url('external_url harus berupa URL valid').max(500).optional().nullable(),
    sort_order: z.number().int().min(0).optional(),
  })
  .strict();

const updateAreaSchema = createAreaSchema.partial().strict();

module.exports = {
  createAreaSchema,
  updateAreaSchema,
};
