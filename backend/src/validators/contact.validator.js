const { z } = require('zod');

const updateWhatsappNumberSchema = z
  .object({
    whatsapp_number: z
      .string()
      .trim()
      .min(8)
      .max(25)
      .regex(/^[+\d\s()-]+$/, 'Format nomor WhatsApp tidak valid')
      .refine((value) => {
        const digitCount = value.replace(/\D/g, '').length;
        return digitCount >= 8 && digitCount <= 15;
      }, 'Nomor WhatsApp harus berisi 8 sampai 15 digit'),
  })
  .strict();

module.exports = { updateWhatsappNumberSchema };
