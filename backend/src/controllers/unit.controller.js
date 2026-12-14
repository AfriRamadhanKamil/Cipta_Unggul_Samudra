const { unitService } = require('../services/unit.service');
const { sendSuccess } = require('../utils/api_response');

async function listUnits(req, res, next) {
  try {
    const result = await unitService.listUnits(req.query);
    return sendSuccess(res, {
      message: 'Daftar unit berhasil diambil',
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    return next(err);
  }
}

async function getAvailability(req, res, next) {
  try {
    const items = await unitService.getAvailability(req.query);
    return sendSuccess(res, {
      message: 'Ketersediaan unit berhasil diperiksa',
      data: items,
    });
  } catch (err) {
    return next(err);
  }
}

async function getUnitBySlug(req, res, next) {
  try {
    const unit = await unitService.getUnitBySlug(req.params.slug);
    return sendSuccess(res, {
      message: 'Detail unit berhasil diambil',
      data: unit,
    });
  } catch (err) {
    return next(err);
  }
}

async function createUnit(req, res, next) {
  try {
    const unit = await unitService.createUnit(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Unit berhasil dibuat',
      data: unit,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateUnit(req, res, next) {
  try {
    const unit = await unitService.updateUnit(req.params.id, req.body);
    return sendSuccess(res, {
      message: 'Unit berhasil diperbarui',
      data: unit,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateAvailability(req, res, next) {
  try {
    const unit = await unitService.updateAvailability(req.params.id, req.body.is_available);
    return sendSuccess(res, {
      message: 'Status ketersediaan unit berhasil diperbarui',
      data: unit,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteUnit(req, res, next) {
  try {
    await unitService.deleteUnit(req.params.id);
    return sendSuccess(res, {
      message: 'Unit berhasil dihapus',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listUnits,
  getAvailability,
  getUnitBySlug,
  createUnit,
  updateUnit,
  updateAvailability,
  deleteUnit,
};
