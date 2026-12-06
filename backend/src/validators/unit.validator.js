const { z } = require('zod');

const createUnitSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: z.string().trim().min(2).max(140).optional(),
    category: z.enum(['CRANE', 'FORKLIFT']),
    capacity: z.string().trim().min(1).max(50),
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
