const { orderService } = require('../services/order.service');
const { sendSuccess } = require('../utils/api_response');

async function listOrders(req, res, next) {
  try {
    const result = await orderService.listOrders(req.query);
    return sendSuccess(res, {
      message: 'Daftar pesanan berhasil diambil',
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    return next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const order = await orderService.getOrderById(req.params.id);
    return sendSuccess(res, {
      message: 'Detail pesanan berhasil diambil',
      data: order,
    });
  } catch (err) {
    return next(err);
  }
}

async function createOrder(req, res, next) {
  try {
    const idempotencyKey = req.get('idempotency-key') || null;
    const result = await orderService.createOrder(req.body, {
      idempotencyKey,
      requestPath: req.originalUrl,
    });

    if (result.replayed) {
      return res.status(result.statusCode).json(result.body);
    }

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Pesanan berhasil dibuat',
      data: result.data,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const updated = await orderService.updateOrderStatus(
      req.params.id,
      req.body,
      req.user.id
    );
    return sendSuccess(res, {
      message: 'Status pesanan berhasil diperbarui',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteOrder(req, res, next) {
  try {
    await orderService.deleteOrder(req.params.id);
    return sendSuccess(res, {
      message: 'Pesanan berhasil dihapus',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  deleteOrder,
};
