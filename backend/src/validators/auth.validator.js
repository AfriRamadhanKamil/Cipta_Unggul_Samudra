const { z } = require('zod');

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(100),
    email: z.string().trim().toLowerCase().email('Format email tidak valid').max(150),
    password: z
      .string()
      .min(8, 'Password minimal 8 karakter')
      .max(72, 'Password maksimal 72 karakter')
      .regex(/[A-Z]/, 'Password wajib mengandung huruf besar')
      .regex(/[a-z]/, 'Password wajib mengandung huruf kecil')
      .regex(/[0-9!@#$%^&*(),.?":{}|<>]/, 'Password wajib mengandung angka atau simbol'),
    role: z.enum(['SUPER_ADMIN', 'MANAGER', 'ADMIN']).optional(),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('Format email tidak valid').max(150),
    password: z.string().min(1, 'Password wajib diisi').max(72),
  })
  .strict();

function validateBody(schema) {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  registerSchema,
  loginSchema,
  validateBody,
};
