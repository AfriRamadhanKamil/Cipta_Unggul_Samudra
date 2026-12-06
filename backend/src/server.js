const { env } = require('./config/env');
const { app } = require('./app');
const { disconnectPrisma } = require('./config/prisma');

const server = app.listen(env.PORT, () => {
  console.log(`Auth server berjalan pada port ${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown() {
  await disconnectPrisma();
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
