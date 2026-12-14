const { z } = require('zod');

const createUnitSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: z.string().trim().min(2).max(140).optional(),
    category_id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
    capacity: z.string().trim().min(1).max(50),
    capacity_tons: z.number().finite().positive().optional().nullable(),
    max_lift_height_m: z.number().finite().positive().optional().nullable(),
    quantity: z.number().int().min(1).optional(),
    prices: z
      .object({
        daily: z.number().finite().min(0).optional().nullable(),
        weekly: z.number().finite().min(0).optional().nullable(),
        monthly: z.number().finite().min(0).optional().nullable(),
        per_job: z.number().finite().min(0).optional().nullable(),
      })
      .strict()
      .optional(),
    description: z.string().trim().optional().nullable(),
    image_url: z.string().trim().max(500).optional().nullable(),
    is_available: z.boolean().optional(),
    sort_order: z.number().int().min(0).optional(),
  })
  .strict();

const updateUnitSchema = createUnitSchema.partial().strict();

const availabilitySchema = z
  .object({
    is_available: z.boolean(),
  })
  .strict();

module.exports = {
  createUnitSchema,
  updateUnitSchema,
  availabilitySchema,
};
