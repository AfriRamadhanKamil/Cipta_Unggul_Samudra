const defaultBotQuestionRepository = require('../repositories/bot_question.repository');
const { AppError } = require('../middlewares/error_handler');
const { parseListQuery, buildPaginationMeta } = require('../utils/pagination');
const { toIdString } = require('../utils/dto');

function toBotQuestionDto(q) {
  if (!q) return null;
  return {
    id: toIdString(q.id),
    step_order: q.stepOrder,
    field_key: q.fieldKey,
    field_label: q.fieldLabel,
    question_text: q.questionText,
    is_required: q.isRequired,
    is_active: q.isActive,
    created_at: q.createdAt,
    updated_at: q.updatedAt,
  };
}

function createBotQuestionService({ botQuestionRepository = defaultBotQuestionRepository } = {}) {
  const allowedSortFields = {
    step_order: 'stepOrder',
    created_at: 'createdAt',
    id: 'id',
  };

  async function listQuestions(query) {
    const { page, limit, skip, orderBy } = parseListQuery(query, {
      allowedSortFields,
      defaultSortBy: 'step_order',
      defaultOrder: 'asc',
    });

    const where = {};
    if (query.is_active === 'true' || query.is_active === 'false') {
      where.isActive = query.is_active === 'true';
    }

    const { items, total } = await botQuestionRepository.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    });

    return {
      items: items.map(toBotQuestionDto),
      meta: buildPaginationMeta({ page, limit, total }),
    };
  }

  async function createQuestion(payload) {
    const existing = await botQuestionRepository.findByFieldKey(payload.field_key);
    if (existing) {
      throw new AppError(409, 'field_key sudah digunakan');
    }

    const created = await botQuestionRepository.create({
      stepOrder: payload.step_order,
      fieldKey: payload.field_key,
      fieldLabel: payload.field_label,
      questionText: payload.question_text,
      isRequired: payload.is_required ?? true,
      isActive: payload.is_active ?? true,
    });
    return toBotQuestionDto(created);
  }

  async function updateQuestion(id, payload) {
    const existing = await botQuestionRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Pertanyaan bot tidak ditemukan');
    }

    const data = {};
    if (payload.step_order !== undefined) data.stepOrder = payload.step_order;
    if (payload.field_key !== undefined) {
      const conflict = await botQuestionRepository.findByFieldKey(payload.field_key);
      if (conflict && String(conflict.id) !== String(existing.id)) {
        throw new AppError(409, 'field_key sudah digunakan');
      }
      data.fieldKey = payload.field_key;
    }
    if (payload.field_label !== undefined) data.fieldLabel = payload.field_label;
    if (payload.question_text !== undefined) data.questionText = payload.question_text;
    if (payload.is_required !== undefined) data.isRequired = payload.is_required;
    if (payload.is_active !== undefined) data.isActive = payload.is_active;

    const updated = await botQuestionRepository.update(id, data);
    return toBotQuestionDto(updated);
  }

  async function deleteQuestion(id) {
    const existing = await botQuestionRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Pertanyaan bot tidak ditemukan');
    }
    await botQuestionRepository.softDelete(id);
  }

  async function reorderQuestions(items) {
    await botQuestionRepository.reorderTransaction(items);
  }

  return {
    listQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    reorderQuestions,
  };
}

module.exports = {
  createBotQuestionService,
  botQuestionService: createBotQuestionService(),
};
