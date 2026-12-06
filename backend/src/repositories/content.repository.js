const { prisma } = require('../config/prisma');

const MODEL_SELECTS = {
  documentation: {
    id: true,
    title: true,
    caption: true,
    imageUrl: true,
    sortOrder: true,
    isPublished: true,
    createdAt: true,
    updatedAt: true,
  },
  brandLogo: {
    id: true,
    brandName: true,
    logoUrl: true,
    sortOrder: true,
    isPublished: true,
    createdAt: true,
    updatedAt: true,
  },
  faq: {
    id: true,
    question: true,
    answer: true,
    sortOrder: true,
    isPublished: true,
    createdAt: true,
    updatedAt: true,
  },
};

function createContentRepository(modelKey) {
  const select = MODEL_SELECTS[modelKey];
  const delegate = prisma[modelKey];

  return {
    async findMany({ where, skip, take, orderBy }) {
      const [items, total] = await Promise.all([
        delegate.findMany({
          where: { ...where, deletedAt: null },
          skip,
          take,
          orderBy,
          select,
        }),
        delegate.count({ where: { ...where, deletedAt: null } }),
      ]);
      return { items, total };
    },
    async findById(id) {
      return delegate.findFirst({
        where: { id: BigInt(id), deletedAt: null },
        select,
      });
    },
    async create(data) {
      return delegate.create({ data, select });
    },
    async update(id, data) {
      return delegate.update({
        where: { id: BigInt(id) },
        data,
        select,
      });
    },
    async softDelete(id) {
      return delegate.update({
        where: { id: BigInt(id) },
        data: { deletedAt: new Date() },
        select: { id: true, deletedAt: true },
      });
    },
  };
}

module.exports = {
  documentationRepository: createContentRepository('documentation'),
  brandLogoRepository: createContentRepository('brandLogo'),
  faqRepository: createContentRepository('faq'),
};
