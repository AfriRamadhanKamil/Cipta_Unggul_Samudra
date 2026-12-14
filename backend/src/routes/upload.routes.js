const express = require('express');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { uploadMemory, saveValidatedImage } = require('../middlewares/upload_image');
const { sendSuccess } = require('../utils/api_response');

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorizeRoles('SUPER_ADMIN', 'MANAGER', 'ADMIN'),
  uploadMemory.single('file'),
  async (req, res, next) => {
    try {
      const folder = (req.body && req.body.folder) || req.query.folder || 'units';
      const result = await saveValidatedImage(req.file, String(folder));
      return sendSuccess(res, {
        statusCode: 201,
        message: 'Gambar berhasil diunggah',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
