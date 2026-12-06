const defaultUnitRepository = require('../repositories/unit.repository');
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

function toUnitDto(unit) {
  if (!unit) return null;
  return {
    id: toIdString(unit.id),
    name: unit.name,
    slug: unit.slug,
    category: unit.category,
    capacity: unit.capacity,
    description: unit.description,
    image_url: unit.imageUrl,
    is_available: unit.isAvailable,
    sort_order: unit.sortOrder,
    created_at: unit.createdAt,
    updated_at: unit.updatedAt,
  };
}

function createUnitService({ unitRepository = defaultUnitRepository } = {}) {
  const allowedSortFields = {
    sort_order: 'sortOrder',
    created_at: 'createdAt',
    name: 'name',
    id: 'id',
  };

  async function listUnits(query) {
    const { page, limit, skip, orderBy } = parseListQuery(query, {
      allowedSortFields,
      defaultSortBy: 'sort_order',
      defaultOrder: 'asc',
    });

    const where = {};
    if (query.category === 'CRANE' || query.category === 'FORKLIFT') {
      where.category = query.category;
    }
    if (query.is_available === 'true' || query.is_available === 'false') {
      where.isAvailable = query.is_available === 'true';
    }
    if (query.search) {
      where.name = { contains: String(query.search).trim() };
    }

    const { items, total } = await unitRepository.findMany({ where, skip, take: limit, orderBy });
    return {
      items: items.map(toUnitDto),
      meta: buildPaginationMeta({ page, limit, total }),
    };
  }

  async function getUnitBySlug(slug) {
    const unit = await unitRepository.findBySlug(slug);
    if (!unit) {
      throw new AppError(404, 'Unit tidak ditemukan');
    }
    return toUnitDto(unit);
  }

  async function createUnit(payload) {
    const slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);
    const existing = await unitRepository.findBySlug(slug);
    if (existing) {
      throw new AppError(409, 'Slug unit sudah digunakan');
    }

    const created = await unitRepository.create({
      name: payload.name,
      slug,
      category: payload.category,
      capacity: payload.capacity,
      description: payload.description ?? null,
      imageUrl: payload.image_url ?? null,
      isAvailable: payload.is_available ?? true,
      sortOrder: payload.sort_order ?? 0,
    });
    return toUnitDto(created);
  }

  async function updateUnit(id, payload) {
    const existing = await unitRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Unit tidak ditemukan');
    }

    const data = {};
    if (payload.name !== undefined) data.name = payload.name;
    if (payload.slug !== undefined) {
      const nextSlug = slugify(payload.slug);
      const conflict = await unitRepository.findBySlug(nextSlug);
      if (conflict && String(conflict.id) !== String(existing.id)) {
        throw new AppError(409, 'Slug unit sudah digunakan');
      }
      data.slug = nextSlug;
    }
    if (payload.category !== undefined) data.category = payload.category;
    if (payload.capacity !== undefined) data.capacity = payload.capacity;
    if (payload.description !== undefined) data.description = payload.description;
    if (payload.image_url !== undefined) data.imageUrl = payload.image_url;
    if (payload.is_available !== undefined) data.isAvailable = payload.is_available;
    if (payload.sort_order !== undefined) data.sortOrder = payload.sort_order;

    const updated = await unitRepository.update(id, data);
    return toUnitDto(updated);
  }

  async function updateAvailability(id, isAvailable) {
    const existing = await unitRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Unit tidak ditemukan');
    }
    const updated = await unitRepository.update(id, { isAvailable });
    return toUnitDto(updated);
  }

  async function deleteUnit(id) {
    const existing = await unitRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Unit tidak ditemukan');
    }
    await unitRepository.softDelete(id);
  }

  return {
    listUnits,
    getUnitBySlug,
    createUnit,
    updateUnit,
    updateAvailability,
    deleteUnit,
  };
}

module.exports = {
  createUnitService,
  unitService: createUnitService(),
};
