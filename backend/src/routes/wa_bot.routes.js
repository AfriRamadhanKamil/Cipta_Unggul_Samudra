const express = require('express');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { waBotStatusService } = require('../services/wa_bot_status.service');
const { sendSuccess } = require('../utils/api_response');

const router = express.Router();
router.use(authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'ADMIN'));

router.get('/status', async (_req, res, next) => {
  try {
    const status = await waBotStatusService.getStatus();
    return sendSuccess(res, {
      message: 'Status koneksi WA Bot berhasil diambil',
      data: status,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/sessions', async (_req, res, next) => {
  try {
    const session = await waBotStatusService.requestNewSession();
    return sendSuccess(res, {
      statusCode: 202,
      message: 'Permintaan sesi QR WA Bot diterima',
      data: session,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
