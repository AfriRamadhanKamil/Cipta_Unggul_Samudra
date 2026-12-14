const express = require('express');
const botQuestionController = require('../controllers/bot_question.controller');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { validateBody } = require('../validators/auth.validator');
const {
  createBotQuestionSchema,
  updateBotQuestionSchema,
  reorderBotQuestionsSchema,
} = require('../validators/bot_question.validator');

const router = express.Router();
router.use(authenticate, authorizeRoles('SUPER_ADMIN', 'MANAGER', 'ADMIN'));

router.get('/', botQuestionController.listQuestions);
router.post('/', validateBody(createBotQuestionSchema), botQuestionController.createQuestion);
router.patch(
  '/order',
  validateBody(reorderBotQuestionsSchema),
  botQuestionController.reorderQuestions
);
router.put('/:id', validateBody(updateBotQuestionSchema), botQuestionController.updateQuestion);
router.delete('/:id', botQuestionController.deleteQuestion);

module.exports = router;
