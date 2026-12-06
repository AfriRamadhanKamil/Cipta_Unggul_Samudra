const { z } = require('zod');

const createOrderSchema = z
  .object({
    customer_name: z.string().trim().min(2).max(120).optional().nullable(),
    customer_phone: z.string().trim().min(8).max(25),
    unit_id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).optional().nullable(),
    area_id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).optional().nullable(),
    requested_category: z.enum(['CRANE', 'FORKLIFT']).optional().nullable(),
    answers: z
      .array(
        z
          .object({
            bot_question_id: z
              .union([z.number().int().positive(), z.string().regex(/^\d+$/)])
              .optional()
              .nullable(),
            step_order: z.number().int().min(1),
            field_label_snapshot: z.string().trim().min(1).max(100),
            question_text_snapshot: z.string().trim().min(1),
            answer_text: z.string().trim().min(1),
          })
          .strict()
      )
      .optional(),
  })
  .strict();

const updateOrderStatusSchema = z
  .object({
    status: z.enum(['APPROVED', 'REJECTED', 'RESCHEDULED', 'COMPLETED']),
    quoted_price: z.number().nonnegative().optional().nullable(),
    dp_amount: z.number().nonnegative().optional().nullable(),
    scheduled_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format scheduled_date harus YYYY-MM-DD')
      .optional()
      .nullable(),
    admin_notes: z.string().trim().optional().nullable(),
  })
  .strict();

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
};
