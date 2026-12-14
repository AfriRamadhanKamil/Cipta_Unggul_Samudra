const { z } = require('zod');

const createUnitCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    sort_order: z.number().int().min(0).optional(),
  })
  .strict();

module.exports = { createUnitCategorySchema };
