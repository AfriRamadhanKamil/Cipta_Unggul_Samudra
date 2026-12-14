const { prisma } = require('../config/prisma');
const { AppError } = require('../middlewares/error_handler');

const orderDetailSelect = {
  id: true,
  orderCode: true,
  customerName: true,
  customerPhone: true,
  requestedCategory: true,
  status: true,
  quotedPrice: true,
  dpAmount: true,
  scheduledDate: true,
  scheduledEndDate: true,
  durationType: true,
  durationCount: true,
  quantity: true,
  projectLocation: true,
  projectLatitude: true,
  projectLongitude: true,
  distanceKm: true,
  rentalEstimate: true,
  towingEstimate: true,
  adminNotes: true,
  approvedAt: true,
  createdAt: true,
  updatedAt: true,
  unit: {
    select: {
      id: true,
      name: true,
      slug: true,
      capacity: true,
      categoryDefinition: { select: { code: true, name: true } },
    },
  },
  area: {
    select: { id: true, name: true, slug: true },
  },
  user: {
    select: { id: true, name: true, email: true },
  },
  orderAnswers: {
    where: { deletedAt: null },
    orderBy: { stepOrder: 'asc' },
    select: {
      id: true,
      stepOrder: true,
      fieldLabelSnapshot: true,
      questionTextSnapshot: true,
      answerText: true,
    },
  },
};

async function findMany({ where, skip, take, orderBy }) {
  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where: { ...where, deletedAt: null },
      skip,
      take,
      orderBy,
      select: orderDetailSelect,
    }),
    prisma.order.count({ where: { ...where, deletedAt: null } }),
  ]);
  return { items, total };
}

async function findById(id) {
  return prisma.order.findFirst({
    where: { id: BigInt(id), deletedAt: null },
    select: orderDetailSelect,
  });
}

async function findIdempotencyKey(key) {
  return prisma.idempotencyKey.findUnique({
    where: { idempotencyKey: key },
    select: {
      id: true,
      requestHash: true,
      responseStatus: true,
      responseBody: true,
      expiresAt: true,
    },
  });
}

async function createOrderWithOutboxTransaction({
  orderData,
  answers,
  notificationData = null,
  idempotencyRecord,
  buildResponseBody,
}) {
  return prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: orderData,
      select: orderDetailSelect,
    });

    if (Array.isArray(answers) && answers.length > 0) {
      await tx.orderAnswer.createMany({
        data: answers.map((a) => ({
          orderId: createdOrder.id,
          botQuestionId: a.bot_question_id ? BigInt(a.bot_question_id) : null,
          stepOrder: a.step_order,
          fieldLabelSnapshot: a.field_label_snapshot,
          questionTextSnapshot: a.question_text_snapshot,
          answerText: a.answer_text,
        })),
      });
    }

    const fullOrder = await tx.order.findUnique({
      where: { id: createdOrder.id },
      select: orderDetailSelect,
    });

    const job = notificationData
      ? await tx.waNotificationJob.create({
          data: {
            orderId: createdOrder.id,
            recipientPhone: notificationData.recipientPhone,
            eventType: 'ORDER_CREATED',
            messageText: notificationData.messageText,
            status: 'PENDING',
          },
          select: { id: true },
        })
      : null;

    if (idempotencyRecord) {
      const responseBody = buildResponseBody(fullOrder);
      await tx.idempotencyKey.create({
        data: {
          idempotencyKey: idempotencyRecord.key,
          requestPath: idempotencyRecord.requestPath,
          requestHash: idempotencyRecord.requestHash,
          responseStatus: 201,
          responseBody,
          expiresAt: idempotencyRecord.expiresAt,
        },
        select: { id: true },
      });
    }

    return { order: fullOrder, jobId: job ? job.id : null };
  });
}

async function updateOrderStatusWithOutboxTransaction({
  orderId,
  updateData,
  notificationData,
}) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM orders WHERE id = ${BigInt(orderId)} FOR UPDATE`;
    const current = await tx.order.findUnique({
      where: { id: BigInt(orderId) },
      select: {
        id: true,
        unitId: true,
        status: true,
        quantity: true,
        scheduledDate: true,
        scheduledEndDate: true,
      },
    });

    const nextStatus = updateData.status;
    const startDate = updateData.scheduledDate === undefined
      ? current.scheduledDate
      : updateData.scheduledDate;
    const endDate = updateData.scheduledEndDate === undefined
      ? current.scheduledEndDate
      : updateData.scheduledEndDate;

    if (['APPROVED', 'RESCHEDULED'].includes(nextStatus) && current.unitId) {
      if (!startDate || !endDate) {
        throw new AppError(422, 'Tanggal mulai dan selesai wajib diisi sebelum unit direservasi');
      }

      await tx.$queryRaw`SELECT id FROM units WHERE id = ${current.unitId} FOR UPDATE`;
      const unit = await tx.unit.findFirst({
        where: { id: current.unitId, deletedAt: null },
        select: { quantity: true, isAvailable: true },
      });
      if (!unit || !unit.isAvailable) {
        throw new AppError(409, 'Unit tidak aktif untuk disewakan');
      }

      const reserved = await tx.order.aggregate({
        where: {
          id: { not: current.id },
          unitId: current.unitId,
          status: { in: ['APPROVED', 'RESCHEDULED'] },
          scheduledDate: { lte: endDate },
          scheduledEndDate: { gte: startDate },
          deletedAt: null,
        },
        _sum: { quantity: true },
      });
      if ((reserved._sum.quantity || 0) + current.quantity > unit.quantity) {
        throw new AppError(409, 'Jumlah unit tidak tersedia pada rentang tanggal tersebut');
      }
    }

    const updatedOrder = await tx.order.update({
      where: { id: BigInt(orderId) },
      data: updateData,
      select: orderDetailSelect,
    });

    let jobId = null;
    if (notificationData) {
      const job = await tx.waNotificationJob.create({
        data: {
          orderId: updatedOrder.id,
          recipientPhone: notificationData.recipientPhone,
          eventType: notificationData.eventType,
          messageText: notificationData.messageText,
          status: 'PENDING',
        },
        select: { id: true },
      });
      jobId = job.id;
    }

    return { order: updatedOrder, jobId };
  });
}

async function softDelete(id) {
  return prisma.order.update({
    where: { id: BigInt(id) },
    data: { deletedAt: new Date() },
    select: { id: true, deletedAt: true },
  });
}

module.exports = {
  findMany,
  findById,
  findIdempotencyKey,
  createOrderWithOutboxTransaction,
  updateOrderStatusWithOutboxTransaction,
  softDelete,
};
