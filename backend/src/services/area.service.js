const defaultAreaRepository = require('../repositories/area.repository');
const { AppError } = require('../middlewares/error_handler');
const { parseListQuery, buildPaginationMeta } = require('../utils/pagination');
const { toIdString } = require('../utils/dto');

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toAreaDto(area) {
  if (!area) return null;
  return {
    id: toIdString(area.id),
    name: area.name,
    slug: area.slug,
    description: area.description,
    is_main_coverage: area.isMainCoverage,
    external_url: area.externalUrl,
    sort_order: area.sortOrder,
    created_at: area.createdAt,
    updated_at: area.updatedAt,
  };
}

function createAreaService({ areaRepository = defaultAreaRepository } = {}) {
  const allowedSortFields = {
    sort_order: 'sortOrder',
    created_at: 'createdAt',
    name: 'name',
    id: 'id',
  };

  async function listAreas(query) {
    const { page, limit, skip, orderBy } = parseListQuery(query, {
      allowedSortFields,
      defaultSortBy: 'sort_order',
      defaultOrder: 'asc',
    });

    const where = {};
    if (query.is_main_coverage === 'true' || query.is_main_coverage === 'false') {
      where.isMainCoverage = query.is_main_coverage === 'true';
    }
    if (query.search) {
      where.name = { contains: String(query.search).trim() };
    }

    const { items, total } = await areaRepository.findMany({ where, skip, take: limit, orderBy });
    return {
      items: items.map(toAreaDto),
      meta: buildPaginationMeta({ page, limit, total }),
    };
  }

  async function createArea(payload) {
    const slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);
    const existing = await areaRepository.findBySlug(slug);
    if (existing) {
      throw new AppError(409, 'Slug wilayah sudah digunakan');
    }

    const created = await areaRepository.create({
      name: payload.name,
      slug,
      description: payload.description ?? null,
      isMainCoverage: payload.is_main_coverage ?? true,
      externalUrl: payload.external_url ?? null,
      sortOrder: payload.sort_order ?? 0,
    });
    return toAreaDto(created);
  }

  async function updateArea(id, payload) {
    const existing = await areaRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Wilayah tidak ditemukan');
    }

    const data = {};
    if (payload.name !== undefined) data.name = payload.name;
    if (payload.slug !== undefined) {
      const nextSlug = slugify(payload.slug);
      const conflict = await areaRepository.findBySlug(nextSlug);
      if (conflict && String(conflict.id) !== String(existing.id)) {
        throw new AppError(409, 'Slug wilayah sudah digunakan');
      }
      data.slug = nextSlug;
    }
    if (payload.description !== undefined) data.description = payload.description;
    if (payload.is_main_coverage !== undefined) data.isMainCoverage = payload.is_main_coverage;
    if (payload.external_url !== undefined) data.externalUrl = payload.external_url;
    if (payload.sort_order !== undefined) data.sortOrder = payload.sort_order;

    const updated = await areaRepository.update(id, data);
    return toAreaDto(updated);
  }

  async function deleteArea(id) {
    const existing = await areaRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Wilayah tidak ditemukan');
    }
    await areaRepository.softDelete(id);
  }

  return {
    listAreas,
    createArea,
    updateArea,
    deleteArea,
  };
}

module.exports = {
  createAreaService,
  areaService: createAreaService(),
};
