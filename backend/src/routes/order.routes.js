const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { validateBody } = require('../validators/auth.validator');
const {
  createOrderSchema,
  updateOrderStatusSchema,
} = require('../validators/order.validator');

const publicOrderRouter = express.Router();
publicOrderRouter.post('/', validateBody(createOrderSchema), orderController.createOrder);

const adminOrderRouter = express.Router();
adminOrderRouter.use(authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'ADMIN'));
adminOrderRouter.get('/', orderController.listOrders);
adminOrderRouter.get('/export', orderController.exportOrders);
adminOrderRouter.get('/:id', orderController.getOrderById);
adminOrderRouter.patch(
  '/:id/status',
  validateBody(updateOrderStatusSchema),
  orderController.updateOrderStatus
);
adminOrderRouter.delete('/:id', orderController.deleteOrder);

module.exports = { publicOrderRouter, adminOrderRouter };
