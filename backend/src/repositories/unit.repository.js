const { prisma } = require('../config/prisma');

const unitSelect = {
  id: true,
  name: true,
  slug: true,
  categoryId: true,
  categoryDefinition: {
    select: { id: true, code: true, name: true },
  },
  capacity: true,
  capacityTons: true,
  maxLiftHeightM: true,
  quantity: true,
  dailyPrice: true,
  weeklyPrice: true,
  monthlyPrice: true,
  perJobPrice: true,
  description: true,
  imageUrl: true,
  isAvailable: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
};

async function findMany({ where, skip, take, orderBy }) {
  const [items, total] = await Promise.all([
    prisma.unit.findMany({
      where: { ...where, deletedAt: null },
      skip,
      take,
      orderBy,
      select: unitSelect,
    }),
    prisma.unit.count({
      where: { ...where, deletedAt: null },
    }),
  ]);
  return { items, total };
}

async function findAllForAvailability() {
  return prisma.unit.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: unitSelect,
  });
}

async function findReservations({ unitIds, startDate, endDate }) {
  return prisma.order.findMany({
    where: {
      unitId: { in: unitIds },
      status: { in: ['APPROVED', 'RESCHEDULED'] },
      scheduledDate: { lte: endDate },
      scheduledEndDate: { gte: startDate },
      deletedAt: null,
    },
    select: { unitId: true, quantity: true },
  });
}

async function findBySlug(slug) {
  return prisma.unit.findFirst({
    where: { slug, deletedAt: null },
    select: unitSelect,
  });
}

async function findById(id) {
  return prisma.unit.findFirst({
    where: { id: BigInt(id), deletedAt: null },
    select: unitSelect,
  });
}

async function create(data) {
  return prisma.unit.create({
    data,
    select: unitSelect,
  });
}

async function update(id, data) {
  return prisma.unit.update({
    where: { id: BigInt(id) },
    data,
    select: unitSelect,
  });
}

async function softDelete(id) {
  return prisma.unit.update({
    where: { id: BigInt(id) },
    data: { deletedAt: new Date() },
    select: { id: true, deletedAt: true },
  });
}

module.exports = {
  findMany,
  findAllForAvailability,
  findReservations,
  findBySlug,
  findById,
  create,
  update,
  softDelete,
};
