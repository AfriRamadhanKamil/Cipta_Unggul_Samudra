const crypto = require('node:crypto');
const { logger } = require('../utils/logger');

function requestContext(req, res, next) {
  const start = process.hrtime.bigint();
  const incomingId = req.get('x-request-id');
  const requestId =
    incomingId && incomingId.trim().length > 0 ? incomingId.trim() : crypto.randomUUID();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const level =
      res.statusCode >= 500 ? 'ERROR' : res.statusCode >= 400 ? 'WARN' : 'INFO';
    logger[level.toLowerCase()]({
      request_id: requestId,
      method: req.method,
      path: req.originalUrl,
      status_code: res.statusCode,
      duration_ms: Number(durationMs.toFixed(2)),
    });
  });

  next();
}

module.exports = { requestContext };
