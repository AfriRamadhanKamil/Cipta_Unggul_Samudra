const express = require('express');
const { prisma } = require('../config/prisma');
const { sendSuccess } = require('../utils/api_response');

const router = express.Router();

async function checkHealth(req, res) {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Service sehat',
      data: {
        status: 'UP',
        database: 'CONNECTED',
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    return res.status(503).json({
      success: false,
      message: 'Database tidak dapat dijangkau',
      data: {
        status: 'DOWN',
        database: 'DISCONNECTED',
      },
      request_id: req.requestId || null,
    });
  }
}

router.get('/', checkHealth);

module.exports = router;
