const {
  documentationRepository,
  brandLogoRepository,
  faqRepository,
} = require('../repositories/content.repository');
const { AppError } = require('../middlewares/error_handler');
const { parseListQuery, buildPaginationMeta } = require('../utils/pagination');
const { toIdString } = require('../utils/dto');

function createGenericContentService({ repository, notFoundMessage, toDto, toCreateData, toUpdateData }) {
  const allowedSortFields = {
    sort_order: 'sortOrder',
    created_at: 'createdAt',
    id: 'id',
  };

  return {
    async list(query, { publicOnly = false } = {}) {
      const { page, limit, skip, orderBy } = parseListQuery(query, {
        allowedSortFields,
        defaultSortBy: 'sort_order',
        defaultOrder: 'asc',
      });
      const where = publicOnly ? { isPublished: true } : {};
      const { items, total } = await repository.findMany({ where, skip, take: limit, orderBy });
      return {
        items: items.map(toDto),
        meta: buildPaginationMeta({ page, limit, total }),
      };
    },
    async create(payload) {
      const created = await repository.create(toCreateData(payload));
      return toDto(created);
    },
    async update(id, payload) {
      const existing = await repository.findById(id);
      if (!existing) throw new AppError(404, notFoundMessage);
      const updated = await repository.update(id, toUpdateData(payload));
      return toDto(updated);
    },
    async remove(id) {
      const existing = await repository.findById(id);
      if (!existing) throw new AppError(404, notFoundMessage);
      await repository.softDelete(id);
    },
  };
}

const documentationService = createGenericContentService({
  repository: documentationRepository,
  notFoundMessage: 'Dokumentasi tidak ditemukan',
  toDto: (d) => ({
    id: toIdString(d.id),
    title: d.title,
    caption: d.caption,
    image_url: d.imageUrl,
    sort_order: d.sortOrder,
    is_published: d.isPublished,
    created_at: d.createdAt,
    updated_at: d.updatedAt,
  }),
  toCreateData: (p) => ({
    title: p.title,
    caption: p.caption ?? null,
    imageUrl: p.image_url,
    sortOrder: p.sort_order ?? 0,
    isPublished: p.is_published ?? true,
  }),
  toUpdateData: (p) => {
    const data = {};
    if (p.title !== undefined) data.title = p.title;
    if (p.caption !== undefined) data.caption = p.caption;
    if (p.image_url !== undefined) data.imageUrl = p.image_url;
    if (p.sort_order !== undefined) data.sortOrder = p.sort_order;
    if (p.is_published !== undefined) data.isPublished = p.is_published;
    return data;
  },
});

const brandLogoService = createGenericContentService({
  repository: brandLogoRepository,
  notFoundMessage: 'Logo merek tidak ditemukan',
  toDto: (b) => ({
    id: toIdString(b.id),
    brand_name: b.brandName,
    logo_url: b.logoUrl,
    sort_order: b.sortOrder,
    is_published: b.isPublished,
    created_at: b.createdAt,
    updated_at: b.updatedAt,
  }),
  toCreateData: (p) => ({
    brandName: p.brand_name,
    logoUrl: p.logo_url,
    sortOrder: p.sort_order ?? 0,
    isPublished: p.is_published ?? true,
  }),
  toUpdateData: (p) => {
    const data = {};
    if (p.brand_name !== undefined) data.brandName = p.brand_name;
    if (p.logo_url !== undefined) data.logoUrl = p.logo_url;
    if (p.sort_order !== undefined) data.sortOrder = p.sort_order;
    if (p.is_published !== undefined) data.isPublished = p.is_published;
    return data;
  },
});

const faqService = createGenericContentService({
  repository: faqRepository,
  notFoundMessage: 'FAQ tidak ditemukan',
  toDto: (f) => ({
    id: toIdString(f.id),
    question: f.question,
    answer: f.answer,
    sort_order: f.sortOrder,
    is_published: f.isPublished,
    created_at: f.createdAt,
    updated_at: f.updatedAt,
  }),
  toCreateData: (p) => ({
    question: p.question,
    answer: p.answer,
    sortOrder: p.sort_order ?? 0,
    isPublished: p.is_published ?? true,
  }),
  toUpdateData: (p) => {
    const data = {};
    if (p.question !== undefined) data.question = p.question;
    if (p.answer !== undefined) data.answer = p.answer;
    if (p.sort_order !== undefined) data.sortOrder = p.sort_order;
    if (p.is_published !== undefined) data.isPublished = p.is_published;
    return data;
  },
});

module.exports = {
  documentationService,
  brandLogoService,
  faqService,
};
