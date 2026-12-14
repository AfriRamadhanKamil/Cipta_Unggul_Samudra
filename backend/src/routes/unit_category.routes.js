const express = require('express');
const controller = require('../controllers/unit_category.controller');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { validateBody } = require('../validators/auth.validator');
const { createUnitCategorySchema } = require('../validators/unit_category.validator');

const publicRouter = express.Router();
publicRouter.get('/', controller.listCategories);

const adminRouter = express.Router();
adminRouter.use(authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'ADMIN'));
adminRouter.get('/', controller.listCategories);
adminRouter.post('/', validateBody(createUnitCategorySchema), controller.createCategory);

module.exports = { publicRouter, adminRouter };
