const { ZodError } = require('zod');
const { env } = require('../config/env');

class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(422).json({
      status: 'error',
      message: 'Validasi input gagal',
      data: {
        errors: err.issues.map((issue) => ({
          field: issue.path.join('.') || 'body',
          message: issue.message,
        })),
      },
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      data: null,
    });
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'error',
      message: 'Format JSON tidak valid',
      data: null,
    });
  }

  if (env.NODE_ENV !== 'production') {
    console.error('[ErrorHandler]', err);
  }

  return res.status(500).json({
    status: 'error',
    message: 'Terjadi kesalahan internal pada server',
    data: null,
  });
}

module.exports = { AppError, errorHandler };
