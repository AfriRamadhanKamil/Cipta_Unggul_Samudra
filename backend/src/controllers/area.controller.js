const { areaService } = require('../services/area.service');
const { sendSuccess } = require('../utils/api_response');

async function listAreas(req, res, next) {
  try {
    const result = await areaService.listAreas(req.query);
    return sendSuccess(res, {
      message: 'Daftar wilayah berhasil diambil',
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    return next(err);
  }
}

async function createArea(req, res, next) {
  try {
    const area = await areaService.createArea(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Wilayah berhasil dibuat',
      data: area,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateArea(req, res, next) {
  try {
    const area = await areaService.updateArea(req.params.id, req.body);
    return sendSuccess(res, {
      message: 'Wilayah berhasil diperbarui',
      data: area,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteArea(req, res, next) {
  try {
    await areaService.deleteArea(req.params.id);
    return sendSuccess(res, {
      message: 'Wilayah berhasil dihapus',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listAreas,
  createArea,
  updateArea,
  deleteArea,
};
