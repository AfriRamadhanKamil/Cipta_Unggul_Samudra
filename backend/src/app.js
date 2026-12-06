const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { env } = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const { errorHandler } = require('./middlewares/error_handler');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

app.use('/api/v1/auth', authRoutes);

app.use(errorHandler);

module.exports = { app };
