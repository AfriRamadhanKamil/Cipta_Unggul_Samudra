const crypto = require('node:crypto');
const defaultOrderRepository = require('../repositories/order.repository');
const { AppError } = require('../middlewares/error_handler');
const { parseListQuery, buildPaginationMeta } = require('../utils/pagination');
const { toIdString, toMoneyNumber } = require('../utils/dto');

function toOrderDto(o) {
  if (!o) return null;
  return {
    id: toIdString(o.id),
    order_code: o.orderCode,
    customer_name: o.customerName,
    customer_phone: o.customerPhone,
    requested_category: o.requestedCategory,
    status: o.status,
    quoted_price: toMoneyNumber(o.quotedPrice),
    dp_amount: toMoneyNumber(o.dpAmount),
    scheduled_date: o.scheduledDate,
    scheduled_end_date: o.scheduledEndDate,
    duration_type: o.durationType,
    duration_count: o.durationCount,
    quantity: o.quantity,
    project_location: o.projectLocation,
    project_latitude: o.projectLatitude === null ? null : Number(o.projectLatitude),
    project_longitude: o.projectLongitude === null ? null : Number(o.projectLongitude),
    distance_km: o.distanceKm === null ? null : Number(o.distanceKm),
    rental_estimate: toMoneyNumber(o.rentalEstimate),
    towing_estimate: toMoneyNumber(o.towingEstimate),
    admin_notes: o.adminNotes,
    approved_at: o.approvedAt,
    created_at: o.createdAt,
    updated_at: o.updatedAt,
    unit: o.unit
      ? {
          id: toIdString(o.unit.id),
          name: o.unit.name,
          slug: o.unit.slug,
          category: o.unit.categoryDefinition.code,
          category_name: o.unit.categoryDefinition.name,
          capacity: o.unit.capacity,
        }
      : null,
    area: o.area
      ? {
          id: toIdString(o.area.id),
          name: o.area.name,
          slug: o.area.slug,
        }
      : null,
    processed_by: o.user
      ? {
          id: toIdString(o.user.id),
          name: o.user.name,
          email: o.user.email,
        }
      : null,
    answers: Array.isArray(o.orderAnswers)
      ? o.orderAnswers.map((a) => ({
          id: toIdString(a.id),
          step_order: a.stepOrder,
          field_label: a.fieldLabelSnapshot,
          question_text: a.questionTextSnapshot,
          answer_text: a.answerText,
        }))
      : [],
  };
}

function generateOrderCode() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ORD-${datePart}-${randPart}`;
}

function buildOrderWhere(query) {
  const where = {};
  if (
    query.status &&
    ['PENDING', 'APPROVED', 'REJECTED', 'RESCHEDULED', 'COMPLETED'].includes(query.status)
  ) {
    where.status = query.status;
  }
  if (query.unit_id) where.unitId = BigInt(query.unit_id);
  if (query.area_id) where.areaId = BigInt(query.area_id);
  if (query.search) {
    const search = String(query.search).trim();
    where.OR = [
      { orderCode: { contains: search } },
      { customerPhone: { contains: search } },
      { customerName: { contains: search } },
    ];
  }
  return where;
}

function createOrderService({
  orderRepository = defaultOrderRepository,
} = {}) {
  const allowedSortFields = {
    created_at: 'createdAt',
    status: 'status',
    id: 'id',
  };

  async function listOrders(query) {
    const { page, limit, skip, orderBy } = parseListQuery(query, {
      allowedSortFields,
      defaultSortBy: 'created_at',
      defaultOrder: 'desc',
    });

    const where = buildOrderWhere(query);

    const { items, total } = await orderRepository.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    });

    return {
      items: items.map(toOrderDto),
      meta: buildPaginationMeta({ page, limit, total }),
    };
  }

  async function exportOrders(query) {
    const where = buildOrderWhere(query);
    const rows = [];
    const batchSize = 500;
    for (let skip = 0; ; skip += batchSize) {
      const { items } = await orderRepository.findMany({
        where,
        skip,
        take: batchSize,
        orderBy: { createdAt: 'desc' },
      });
      rows.push(...items.map(toOrderDto));
      if (items.length < batchSize) return rows;
    }
  }

  async function getOrderById(id) {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new AppError(404, 'Pesanan tidak ditemukan');
    }
    return toOrderDto(order);
  }

  async function createOrder(payload, { idempotencyKey, requestPath } = {}) {
    const requestHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(payload))
      .digest('hex');

    if (idempotencyKey) {
      const existingKey = await orderRepository.findIdempotencyKey(idempotencyKey);
      if (existingKey && existingKey.expiresAt > new Date()) {
        if (existingKey.requestHash !== requestHash) {
          throw new AppError(
            409,
            'Idempotency-Key sudah digunakan dengan payload yang berbeda'
          );
        }
        return {
          replayed: true,
          statusCode: existingKey.responseStatus,
          body: existingKey.responseBody,
        };
      }
    }

    const orderCode = generateOrderCode();
    const { order, jobId } = await orderRepository.createOrderWithOutboxTransaction({
      orderData: {
        orderCode,
        customerName: payload.customer_name ?? null,
        customerPhone: payload.customer_phone,
        unitId: payload.unit_id ? BigInt(payload.unit_id) : null,
        areaId: payload.area_id ? BigInt(payload.area_id) : null,
        requestedCategory: payload.requested_category ?? null,
        scheduledDate: payload.scheduled_date
          ? new Date(`${payload.scheduled_date}T00:00:00.000Z`)
          : null,
        scheduledEndDate: payload.scheduled_end_date
          ? new Date(`${payload.scheduled_end_date}T00:00:00.000Z`)
          : null,
        durationType: payload.duration_type ?? null,
        durationCount: payload.duration_count ?? 1,
        quantity: payload.quantity ?? 1,
        projectLocation: payload.project_location ?? null,
        projectLatitude: payload.project_latitude ?? null,
        projectLongitude: payload.project_longitude ?? null,
        distanceKm: payload.distance_km ?? null,
        rentalEstimate: payload.rental_estimate ?? null,
        towingEstimate: payload.towing_estimate ?? null,
        status: 'PENDING',
      },
      answers: payload.answers || [],
      idempotencyRecord: idempotencyKey
        ? {
            key: idempotencyKey,
            requestPath: requestPath || '/api/v1/orders',
            requestHash,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          }
        : null,
      buildResponseBody: (fullOrder) => ({
        success: true,
        message: 'Pesanan berhasil dibuat',
        data: toOrderDto(fullOrder),
      }),
    });

    return {
      replayed: false,
      statusCode: 201,
      data: toOrderDto(order),
    };
  }

  async function updateOrderStatus(id, payload, adminUserId) {
    const existing = await orderRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Pesanan tidak ditemukan');
    }

    if (existing.status !== 'PENDING') {
      throw new AppError(422, 'Permintaan yang sudah diputuskan tidak dapat diubah kembali');
    }
    if (!['APPROVED', 'REJECTED'].includes(payload.status)) {
      throw new AppError(422, 'Status hanya dapat diterima atau ditolak');
    }

    const updateData = {
      status: payload.status,
      userId: BigInt(adminUserId),
    };
    if (payload.admin_notes !== undefined) updateData.adminNotes = payload.admin_notes;
    if (payload.status === 'APPROVED' && !existing.approvedAt) {
      updateData.approvedAt = new Date();
    }

    const { order, jobId } = await orderRepository.updateOrderStatusWithOutboxTransaction({
      orderId: id,
      updateData,
    });

    return toOrderDto(order);
  }

  async function deleteOrder(id) {
    const existing = await orderRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Pesanan tidak ditemukan');
    }
    await orderRepository.softDelete(id);
  }

  return {
    listOrders,
    exportOrders,
    getOrderById,
    createOrder,
    updateOrderStatus,
    deleteOrder,
  };
}

module.exports = {
  createOrderService,
  orderService: createOrderService(),
};
