const { AppError } = require('../middlewares/error_handler');

function parseListQuery(
  query,
  { allowedSortFields = { created_at: 'createdAt', id: 'id' }, defaultSortBy = 'created_at', defaultOrder = 'desc' } = {}
) {
  const rawPage = query.page !== undefined ? Number(query.page) : 1;
  const rawLimit = query.limit !== undefined ? Number(query.limit) : 10;

  if (!Number.isInteger(rawPage) || rawPage < 1) {
    throw new AppError(422, 'Parameter page harus berupa bilangan bulat >= 1');
  }
  if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 100) {
    throw new AppError(422, 'Parameter limit harus berupa bilangan bulat antara 1 dan 100');
  }

  const sortKey = query.sort_by ? String(query.sort_by).trim() : defaultSortBy;
  const prismaSortField = allowedSortFields[sortKey];
  if (!prismaSortField) {
    throw new AppError(
      422,
      `Parameter sort_by tidak valid. Pilihan: ${Object.keys(allowedSortFields).join(', ')}`
    );
  }

  const rawOrder = query.order ? String(query.order).trim().toLowerCase() : defaultOrder;
  if (rawOrder !== 'asc' && rawOrder !== 'desc') {
    throw new AppError(422, 'Parameter order harus bernilai asc atau desc');
  }

  return {
    page: rawPage,
    limit: rawLimit,
    skip: (rawPage - 1) * rawLimit,
    orderBy: { [prismaSortField]: rawOrder },
  };
}

function buildPaginationMeta({ page, limit, total }) {
  return {
    page,
    limit,
    total,
    total_pages: total === 0 ? 0 : Math.ceil(total / limit),
  };
}

module.exports = { parseListQuery, buildPaginationMeta };
