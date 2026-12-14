const express = require('express');
const {
  documentationService,
  brandLogoService,
  faqService,
} = require('../services/content.service');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { validateBody } = require('../validators/auth.validator');
const {
  createDocumentationSchema,
  updateDocumentationSchema,
  createBrandLogoSchema,
  updateBrandLogoSchema,
  createFaqSchema,
  updateFaqSchema,
} = require('../validators/content.validator');
const { sendSuccess } = require('../utils/api_response');

function createContentRouters(service, label, createSchema, updateSchema) {
  const publicRouter = express.Router();
  publicRouter.get('/', async (req, res, next) => {
    try {
      const result = await service.list(req.query, { publicOnly: true });
      return sendSuccess(res, {
        message: `Daftar ${label} berhasil diambil`,
        data: result.items,
        meta: result.meta,
      });
    } catch (err) {
      return next(err);
    }
  });

  const adminRouter = express.Router();
  adminRouter.use(authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'ADMIN'));
  adminRouter.get('/', async (req, res, next) => {
    try {
      const result = await service.list(req.query, { publicOnly: false });
      return sendSuccess(res, {
        message: `Daftar ${label} berhasil diambil`,
        data: result.items,
        meta: result.meta,
      });
    } catch (err) {
      return next(err);
    }
  });
  adminRouter.post('/', validateBody(createSchema), async (req, res, next) => {
    try {
      const created = await service.create(req.body);
      return sendSuccess(res, {
        statusCode: 201,
        message: `${label} berhasil dibuat`,
        data: created,
      });
    } catch (err) {
      return next(err);
    }
  });
  adminRouter.put('/:id', validateBody(updateSchema), async (req, res, next) => {
    try {
      const updated = await service.update(req.params.id, req.body);
      return sendSuccess(res, {
        message: `${label} berhasil diperbarui`,
        data: updated,
      });
    } catch (err) {
      return next(err);
    }
  });
  adminRouter.delete('/:id', async (req, res, next) => {
    try {
      await service.remove(req.params.id);
      return sendSuccess(res, {
        message: `${label} berhasil dihapus`,
        data: null,
      });
    } catch (err) {
      return next(err);
    }
  });

  return { publicRouter, adminRouter };
}

module.exports = {
  documentationRouters: createContentRouters(
    documentationService,
    'dokumentasi',
    createDocumentationSchema,
    updateDocumentationSchema
  ),
  brandLogoRouters: createContentRouters(
    brandLogoService,
    'logo merek',
    createBrandLogoSchema,
    updateBrandLogoSchema
  ),
  faqRouters: createContentRouters(
    faqService,
    'FAQ',
    createFaqSchema,
    updateFaqSchema
  ),
};
