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
    category_id: toIdString(unit.categoryId),
    category: unit.categoryDefinition.code,
    category_name: unit.categoryDefinition.name,
    capacity: unit.capacity,
    capacity_tons: unit.capacityTons === null ? null : Number(unit.capacityTons),
    max_lift_height_m: unit.maxLiftHeightM === null ? null : Number(unit.maxLiftHeightM),
    quantity: unit.quantity,
    prices: {
      daily: unit.dailyPrice === null ? null : Number(unit.dailyPrice),
      weekly: unit.weeklyPrice === null ? null : Number(unit.weeklyPrice),
      monthly: unit.monthlyPrice === null ? null : Number(unit.monthlyPrice),
      per_job: unit.perJobPrice === null ? null : Number(unit.perJobPrice),
    },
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

  async function getAvailability(query) {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!datePattern.test(String(query.start_date)) || !datePattern.test(String(query.end_date))) {
      throw new AppError(422, 'Tanggal ketersediaan harus menggunakan format YYYY-MM-DD');
    }
    const startDate = new Date(`${query.start_date}T00:00:00.000Z`);
    const endDate = new Date(`${query.end_date}T00:00:00.000Z`);
    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate < startDate
    ) {
      throw new AppError(422, 'Rentang tanggal ketersediaan tidak valid');
    }

    const units = await unitRepository.findAllForAvailability();
    const reservations = units.length
      ? await unitRepository.findReservations({
          unitIds: units.map((unit) => unit.id),
          startDate,
          endDate,
        })
      : [];
    const reservedByUnit = new Map();
    for (const reservation of reservations) {
      const key = String(reservation.unitId);
      reservedByUnit.set(key, (reservedByUnit.get(key) || 0) + reservation.quantity);
    }

    return units.map((unit) => {
      const reserved = reservedByUnit.get(String(unit.id)) || 0;
      const availableQuantity = unit.isAvailable
        ? Math.max(0, unit.quantity - reserved)
        : 0;
      return {
        ...toUnitDto(unit),
        available_quantity: availableQuantity,
        is_available: availableQuantity > 0,
      };
    });
  }

  async function listUnits(query) {
    const { page, limit, skip, orderBy } = parseListQuery(query, {
      allowedSortFields,
      defaultSortBy: 'sort_order',
      defaultOrder: 'asc',
    });

    const where = {};
    if (query.category) where.categoryDefinition = { is: { code: String(query.category) } };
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
      categoryId: BigInt(payload.category_id),
      capacity: payload.capacity,
      capacityTons: payload.capacity_tons ?? null,
      maxLiftHeightM: payload.max_lift_height_m ?? null,
      quantity: payload.quantity ?? 1,
      dailyPrice: payload.prices?.daily ?? null,
      weeklyPrice: payload.prices?.weekly ?? null,
      monthlyPrice: payload.prices?.monthly ?? null,
      perJobPrice: payload.prices?.per_job ?? null,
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
    if (payload.category_id !== undefined) data.categoryId = BigInt(payload.category_id);
    if (payload.capacity !== undefined) data.capacity = payload.capacity;
    if (payload.capacity_tons !== undefined) data.capacityTons = payload.capacity_tons;
    if (payload.max_lift_height_m !== undefined) data.maxLiftHeightM = payload.max_lift_height_m;
    if (payload.quantity !== undefined) data.quantity = payload.quantity;
    if (payload.prices?.daily !== undefined) data.dailyPrice = payload.prices.daily;
    if (payload.prices?.weekly !== undefined) data.weeklyPrice = payload.prices.weekly;
    if (payload.prices?.monthly !== undefined) data.monthlyPrice = payload.prices.monthly;
    if (payload.prices?.per_job !== undefined) data.perJobPrice = payload.prices.per_job;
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
    getAvailability,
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
