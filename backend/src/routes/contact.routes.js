const express = require('express');
const contactController = require('../controllers/contact.controller');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { validateBody } = require('../validators/auth.validator');
const { updateWhatsappNumberSchema } = require('../validators/contact.validator');

const publicRouter = express.Router();
publicRouter.get('/whatsapp-number', contactController.getWhatsappNumber);

const adminRouter = express.Router();
adminRouter.use(authenticate);
adminRouter.get('/whatsapp-number', contactController.getWhatsappNumber);
adminRouter.put(
  '/whatsapp-number',
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  validateBody(updateWhatsappNumberSchema),
  contactController.updateWhatsappNumber
);

module.exports = { publicRouter, adminRouter };
