const { prisma } = require('../config/prisma');

const botQuestionSelect = {
  id: true,
  stepOrder: true,
  fieldKey: true,
  fieldLabel: true,
  questionText: true,
  isRequired: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

async function findMany({ where, skip, take, orderBy }) {
  const [items, total] = await Promise.all([
    prisma.botQuestion.findMany({
      where: { ...where, deletedAt: null },
      skip,
      take,
      orderBy,
      select: botQuestionSelect,
    }),
    prisma.botQuestion.count({
      where: { ...where, deletedAt: null },
    }),
  ]);
  return { items, total };
}

async function findByFieldKey(fieldKey) {
  return prisma.botQuestion.findFirst({
    where: { fieldKey, deletedAt: null },
    select: botQuestionSelect,
  });
}

async function findById(id) {
  return prisma.botQuestion.findFirst({
    where: { id: BigInt(id), deletedAt: null },
    select: botQuestionSelect,
  });
}

async function create(data) {
  return prisma.botQuestion.create({ data, select: botQuestionSelect });
}

async function update(id, data) {
  return prisma.botQuestion.update({
    where: { id: BigInt(id) },
    data,
    select: botQuestionSelect,
  });
}

async function softDelete(id) {
  return prisma.botQuestion.update({
    where: { id: BigInt(id) },
    data: { deletedAt: new Date() },
    select: { id: true, deletedAt: true },
  });
}

async function reorderTransaction(items) {
  return prisma.$transaction(
    items.map((item) =>
      prisma.botQuestion.update({
        where: { id: BigInt(item.id) },
        data: { stepOrder: item.step_order },
        select: { id: true, stepOrder: true },
      })
    )
  );
}

module.exports = {
  findMany,
  findByFieldKey,
  findById,
  create,
  update,
  softDelete,
  reorderTransaction,
};
