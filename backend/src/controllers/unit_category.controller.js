const unitCategoryService = require('../services/unit_category.service');
const { sendSuccess } = require('../utils/api_response');

async function listCategories(_req, res, next) {
  try {
    const categories = await unitCategoryService.listCategories();
    return sendSuccess(res, { message: 'Daftar kategori berhasil diambil', data: categories });
  } catch (error) {
    return next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const category = await unitCategoryService.createCategory(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Kategori berhasil ditambahkan',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listCategories, createCategory };
