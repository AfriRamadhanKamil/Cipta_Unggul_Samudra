const { z } = require('zod');

const createBotQuestionSchema = z
  .object({
    step_order: z.number().int().min(1),
    field_key: z
      .string()
      .trim()
      .min(2)
      .max(60)
      .regex(/^[a-z0-9_]+$/, 'field_key harus snake_case huruf kecil'),
    field_label: z.string().trim().min(2).max(100),
    question_text: z.string().trim().min(3),
    is_required: z.boolean().optional(),
    is_active: z.boolean().optional(),
  })
  .strict();

const updateBotQuestionSchema = createBotQuestionSchema.partial().strict();

const reorderBotQuestionsSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
            step_order: z.number().int().min(1),
          })
          .strict()
      )
      .min(1),
  })
  .strict();

module.exports = {
  createBotQuestionSchema,
  updateBotQuestionSchema,
  reorderBotQuestionsSchema,
};
