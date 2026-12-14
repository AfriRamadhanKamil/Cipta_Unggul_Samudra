const express = require('express');
const unitController = require('../controllers/unit.controller');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { validateBody } = require('../validators/auth.validator');
const {
  createUnitSchema,
  updateUnitSchema,
  availabilitySchema,
} = require('../validators/unit.validator');

const publicUnitRouter = express.Router();
publicUnitRouter.get('/availability', unitController.getAvailability);
publicUnitRouter.get('/', unitController.listUnits);
publicUnitRouter.get('/:slug', unitController.getUnitBySlug);

const adminUnitRouter = express.Router();
adminUnitRouter.use(authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'ADMIN'));
adminUnitRouter.get('/', unitController.listUnits);
adminUnitRouter.post('/', validateBody(createUnitSchema), unitController.createUnit);
adminUnitRouter.put('/:id', validateBody(updateUnitSchema), unitController.updateUnit);
adminUnitRouter.patch(
  '/:id/availability',
  validateBody(availabilitySchema),
  unitController.updateAvailability
);
adminUnitRouter.delete('/:id', unitController.deleteUnit);

module.exports = { publicUnitRouter, adminUnitRouter };
