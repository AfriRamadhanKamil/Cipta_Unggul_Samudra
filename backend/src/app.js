const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { env } = require('./config/env');
const { requestContext } = require('./middlewares/request_context');
const { createApiRateLimiter } = require('./middlewares/rate_limiter');
const { UPLOADS_ROOT } = require('./middlewares/upload_image');
const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const uploadRoutes = require('./routes/upload.routes');
const { publicUnitRouter, adminUnitRouter } = require('./routes/unit.routes');
const { publicRouter: publicUnitCategoryRouter, adminRouter: adminUnitCategoryRouter } = require('./routes/unit_category.routes');
const { publicRouter: publicContactRouter, adminRouter: adminContactRouter } = require('./routes/contact.routes');
const { publicAreaRouter, adminAreaRouter } = require('./routes/area.routes');
const botQuestionRoutes = require('./routes/bot_question.routes');
const {
  documentationRouters,
  brandLogoRouters,
  faqRouters,
} = require('./routes/content.routes');
const { publicOrderRouter, adminOrderRouter } = require('./routes/order.routes');
const waBotRoutes = require('./routes/wa_bot.routes');
const { errorHandler } = require('./middlewares/error_handler');

const app = express();

app.use(requestContext);
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

app.use(
  '/uploads',
  express.static(UPLOADS_ROOT, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

app.use('/health', healthRoutes);
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);

const apiLimiter = createApiRateLimiter();
app.use('/api/v1', apiLimiter);

// Public read-only & order creation endpoints
app.use('/api/v1/units', publicUnitRouter);
app.use('/api/v1/unit-categories', publicUnitCategoryRouter);
app.use('/api/v1/contact', publicContactRouter);
app.use('/api/v1/areas', publicAreaRouter);
app.use('/api/v1/documentations', documentationRouters.publicRouter);
app.use('/api/v1/brand-logos', brandLogoRouters.publicRouter);
app.use('/api/v1/faqs', faqRouters.publicRouter);
app.use('/api/v1/orders', publicOrderRouter);

// Admin protected endpoints
app.use('/api/v1/admin/uploads', uploadRoutes);
app.use('/api/v1/admin/units', adminUnitRouter);
app.use('/api/v1/admin/unit-categories', adminUnitCategoryRouter);
app.use('/api/v1/admin/contact', adminContactRouter);
app.use('/api/v1/admin/areas', adminAreaRouter);
app.use('/api/v1/admin/bot-questions', botQuestionRoutes);
app.use('/api/v1/admin/documentations', documentationRouters.adminRouter);
app.use('/api/v1/admin/brand-logos', brandLogoRouters.adminRouter);
app.use('/api/v1/admin/faqs', faqRouters.adminRouter);
app.use('/api/v1/admin/orders', adminOrderRouter);
app.use('/api/v1/admin/wa-bot', waBotRoutes);

app.use(errorHandler);

module.exports = { app };
