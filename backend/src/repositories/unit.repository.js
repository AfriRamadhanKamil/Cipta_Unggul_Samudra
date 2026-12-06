const { prisma } = require('../config/prisma');

const unitSelect = {
  id: true,
  name: true,
  slug: true,
  category: true,
  capacity: true,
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
  findBySlug,
  findById,
  create,
  update,
  softDelete,
};
