const express = require('express');
const areaController = require('../controllers/area.controller');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { validateBody } = require('../validators/auth.validator');
const { createAreaSchema, updateAreaSchema } = require('../validators/area.validator');

const publicAreaRouter = express.Router();
publicAreaRouter.get('/', areaController.listAreas);

const adminAreaRouter = express.Router();
adminAreaRouter.use(authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'ADMIN'));
adminAreaRouter.get('/', areaController.listAreas);
adminAreaRouter.post('/', validateBody(createAreaSchema), areaController.createArea);
adminAreaRouter.put('/:id', validateBody(updateAreaSchema), areaController.updateArea);
adminAreaRouter.delete('/:id', areaController.deleteArea);

module.exports = { publicAreaRouter, adminAreaRouter };
