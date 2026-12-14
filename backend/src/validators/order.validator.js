const { z } = require('zod');

const createOrderSchema = z
  .object({
    customer_name: z.string().trim().min(2).max(120),
    customer_phone: z.string().trim().min(8).max(25),
    unit_id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).optional().nullable(),
    area_id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).optional().nullable(),
    requested_category: z.enum(['CRANE', 'FORKLIFT']).optional().nullable(),
    scheduled_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    scheduled_end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    duration_type: z.enum(['daily', 'weekly', 'monthly', 'per_job']),
    duration_count: z.number().int().min(1).max(365),
    quantity: z.number().int().min(1).max(100),
    project_location: z.string().trim().min(5).max(1000),
    project_latitude: z.number().finite().min(-90).max(90).optional().nullable(),
    project_longitude: z.number().finite().min(-180).max(180).optional().nullable(),
    distance_km: z.number().finite().min(0).max(10000).optional().nullable(),
    rental_estimate: z.number().finite().min(0).optional().nullable(),
    towing_estimate: z.number().finite().min(0).optional().nullable(),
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
  .refine((value) => value.scheduled_end_date >= value.scheduled_date, {
      message: 'Tanggal selesai tidak boleh sebelum tanggal mulai',
      path: ['scheduled_end_date'],
  })
  .strict();

const updateOrderStatusSchema = z
  .object({
    status: z.enum(['APPROVED', 'REJECTED']),
    admin_notes: z.string().trim().optional().nullable(),
  })
  .strict();

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
};
