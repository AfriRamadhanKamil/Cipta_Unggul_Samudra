const { prisma } = require('../config/prisma');
const { AppError } = require('../middlewares/error_handler');

function toCategoryDto(category) {
  return {
    id: String(category.id),
    code: category.code,
    name: category.name,
    sort_order: category.sortOrder,
  };
}

async function listCategories() {
  const categories = await prisma.unitCategoryRecord.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });
  return categories.map(toCategoryDto);
}

async function createCategory(payload) {
  const code = payload.name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  if (!code) throw new AppError(422, 'Nama kategori tidak valid');

  const existing = await prisma.unitCategoryRecord.findUnique({ where: { code } });
  if (existing && existing.deletedAt === null) {
    throw new AppError(409, 'Kategori sudah tersedia');
  }
  if (existing) {
    const restored = await prisma.unitCategoryRecord.update({
      where: { id: existing.id },
      data: { name: payload.name.trim(), sortOrder: payload.sort_order ?? 0, deletedAt: null },
    });
    return toCategoryDto(restored);
  }

  try {
    const created = await prisma.unitCategoryRecord.create({
      data: { code, name: payload.name.trim(), sortOrder: payload.sort_order ?? 0 },
    });
    return toCategoryDto(created);
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, 'Kategori sudah tersedia');
    throw error;
  }
}

module.exports = { listCategories, createCategory };
