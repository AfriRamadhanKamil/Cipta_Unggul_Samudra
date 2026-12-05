const { prisma } = require('../config/prisma');

async function getPublicCatalogUnits() {
  return prisma.unit.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      name: true,
      slug: true,
      category: true,
      capacity: true,
      description: true,
      imageUrl: true,
      isAvailable: true,
      sortOrder: true,
    },
  });
}

async function getOrderDetailByCode(orderCode) {
  return prisma.order.findFirst({
    where: { orderCode, deletedAt: null },
    select: {
      id: true,
      orderCode: true,
      customerName: true,
      customerPhone: true,
      requestedCategory: true,
      status: true,
      quotedPrice: true,
      dpAmount: true,
      scheduledDate: true,
      adminNotes: true,
      approvedAt: true,
      createdAt: true,
      unit: {
        select: { id: true, name: true, category: true, capacity: true },
      },
      area: {
        select: { id: true, name: true },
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
    },
  });
}

async function softDeleteUnit(unitId) {
  return prisma.unit.update({
    where: { id: unitId },
    data: { deletedAt: new Date() },
    select: { id: true, deletedAt: true },
  });
}

async function finalizeBotSessionToOrder(phoneNumber, orderPayload) {
  return prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        orderCode: orderPayload.orderCode,
        customerName: orderPayload.customerName || null,
        customerPhone: phoneNumber,
        unitId: orderPayload.unitId || null,
        areaId: orderPayload.areaId || null,
        requestedCategory: orderPayload.requestedCategory || null,
        status: 'PENDING',
      },
      select: { id: true, orderCode: true, status: true },
    });

    if (orderPayload.simulateFailureAfterOrderCreate) {
      throw new Error('Simulasi kegagalan transaksi untuk menguji rollback ACID');
    }

    if (Array.isArray(orderPayload.answers) && orderPayload.answers.length > 0) {
      await tx.orderAnswer.createMany({
        data: orderPayload.answers.map((item) => ({
          orderId: createdOrder.id,
          botQuestionId: item.botQuestionId || null,
          stepOrder: item.stepOrder,
          fieldLabelSnapshot: item.fieldLabelSnapshot,
          questionTextSnapshot: item.questionTextSnapshot,
          answerText: item.answerText,
        })),
      });
    }

    await tx.botSession.update({
      where: { phoneNumber },
      data: {
        unitId: null,
        areaId: null,
        requestedCategory: null,
        sessionState: 'IDLE',
        currentStep: 0,
        answersJson: null,
      },
      select: { id: true },
    });

    return createdOrder;
  });
}

module.exports = {
  getPublicCatalogUnits,
  getOrderDetailByCode,
  softDeleteUnit,
  finalizeBotSessionToOrder,
};
