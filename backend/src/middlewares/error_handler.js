const { ZodError } = require('zod');
const { env } = require('../config/env');
const { logger } = require('../utils/logger');

class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

function sendErrorResponse(req, res, statusCode, message, data = null) {
  const isAuthRoute = req.originalUrl && req.originalUrl.startsWith('/api/v1/auth');
  if (isAuthRoute) {
    return res.status(statusCode).json({
      status: 'error',
      message,
      data,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    data,
    request_id: req.requestId || null,
  });
}

function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return sendErrorResponse(req, res, 422, 'Validasi input gagal', {
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
  }

  if (err instanceof AppError) {
    return sendErrorResponse(req, res, err.statusCode, err.message, null);
  }

  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return sendErrorResponse(req, res, 422, 'Ukuran file maksimal 5MB', null);
  }

  if (err && err.type === 'entity.parse.failed') {
    return sendErrorResponse(req, res, 400, 'Format JSON tidak valid', null);
  }

  logger.error({
    request_id: req.requestId || null,
    method: req.method,
    path: req.originalUrl,
    error_message: err ? err.message : 'Unknown error',
    ...(env.NODE_ENV !== 'production' && err ? { stack: err.stack } : {}),
  });

  return sendErrorResponse(
    req,
    res,
    500,
    'Terjadi kesalahan internal pada server',
    null
  );
}

module.exports = { AppError, errorHandler };
