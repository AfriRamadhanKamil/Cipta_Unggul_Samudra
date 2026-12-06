const { prisma } = require('../config/prisma');

const areaSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  isMainCoverage: true,
  externalUrl: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
};

async function findMany({ where, skip, take, orderBy }) {
  const [items, total] = await Promise.all([
    prisma.area.findMany({
      where: { ...where, deletedAt: null },
      skip,
      take,
      orderBy,
      select: areaSelect,
    }),
    prisma.area.count({
      where: { ...where, deletedAt: null },
    }),
  ]);
  return { items, total };
}

async function findBySlug(slug) {
  return prisma.area.findFirst({
    where: { slug, deletedAt: null },
    select: areaSelect,
  });
}

async function findById(id) {
  return prisma.area.findFirst({
    where: { id: BigInt(id), deletedAt: null },
    select: areaSelect,
  });
}

async function create(data) {
  return prisma.area.create({
    data,
    select: areaSelect,
  });
}

async function update(id, data) {
  return prisma.area.update({
    where: { id: BigInt(id) },
    data,
    select: areaSelect,
  });
}

async function softDelete(id) {
  return prisma.area.update({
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
