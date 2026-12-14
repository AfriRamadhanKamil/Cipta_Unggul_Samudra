const { orderService } = require('../services/order.service');
const { sendSuccess } = require('../utils/api_response');
const ExcelJS = require('exceljs');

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

async function exportOrders(req, res, next) {
  try {
    const orders = await orderService.exportOrders(req.query);
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Pesanan Masuk');
    sheet.columns = [
      { header: 'Kode Pesanan', key: 'order_code', width: 24 },
      { header: 'Nama Pelanggan', key: 'customer_name', width: 28 },
      { header: 'Nomor WhatsApp', key: 'customer_phone', width: 22 },
      { header: 'Unit', key: 'unit', width: 28 },
      { header: 'Area', key: 'area', width: 24 },
      { header: 'Lokasi Proyek', key: 'project_location', width: 48 },
      { header: 'Mulai Sewa', key: 'scheduled_date', width: 16 },
      { header: 'Selesai Sewa', key: 'scheduled_end_date', width: 16 },
      { header: 'Durasi', key: 'duration', width: 22 },
      { header: 'Jumlah Unit', key: 'quantity', width: 14 },
      { header: 'Jarak (km)', key: 'distance_km', width: 14 },
      { header: 'Estimasi Sewa (Rp)', key: 'rental_estimate', width: 22 },
      { header: 'Estimasi Towing (Rp)', key: 'towing_estimate', width: 24 },
      { header: 'Status', key: 'status', width: 18 },
      { header: 'Catatan Admin', key: 'admin_notes', width: 40 },
    ];
    sheet.getRow(1).font = { bold: true };
    for (const order of orders) {
      sheet.addRow({
        order_code: order.order_code,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        unit: order.unit ? order.unit.name : order.requested_category || 'Rekomendasi',
        area: order.area ? order.area.name : '',
        project_location: order.project_location,
        scheduled_date: order.scheduled_date,
        scheduled_end_date: order.scheduled_end_date,
        duration: order.duration_type
          ? `${order.duration_count} ${order.duration_type}`
          : '',
        quantity: order.quantity,
        distance_km: order.distance_km,
        rental_estimate: order.rental_estimate,
        towing_estimate: order.towing_estimate,
        status: order.status,
        admin_notes: order.admin_notes,
      });
    }
    sheet.views = [{ state: 'frozen', ySplit: 1 }];
    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="pesanan-masuk.xlsx"'
    );
    return res.send(Buffer.from(buffer));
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
  exportOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  deleteOrder,
};
