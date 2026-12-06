const { botQuestionService } = require('../services/bot_question.service');
const { sendSuccess } = require('../utils/api_response');

async function listQuestions(req, res, next) {
  try {
    const result = await botQuestionService.listQuestions(req.query);
    return sendSuccess(res, {
      message: 'Daftar pertanyaan bot berhasil diambil',
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    return next(err);
  }
}

async function createQuestion(req, res, next) {
  try {
    const created = await botQuestionService.createQuestion(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Pertanyaan bot berhasil dibuat',
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateQuestion(req, res, next) {
  try {
    const updated = await botQuestionService.updateQuestion(req.params.id, req.body);
    return sendSuccess(res, {
      message: 'Pertanyaan bot berhasil diperbarui',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteQuestion(req, res, next) {
  try {
    await botQuestionService.deleteQuestion(req.params.id);
    return sendSuccess(res, {
      message: 'Pertanyaan bot berhasil dihapus',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
}

async function reorderQuestions(req, res, next) {
  try {
    await botQuestionService.reorderQuestions(req.body.items);
    return sendSuccess(res, {
      message: 'Urutan pertanyaan bot berhasil diperbarui',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  reorderQuestions,
};
