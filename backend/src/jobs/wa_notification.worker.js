const { prisma } = require('../config/prisma');
const { logger } = require('../utils/logger');

const defaultWaNotifier = {
  async sendMessage(recipientPhone, messageText) {
    logger.info({
      event: 'wa_notifier_stub_send',
      recipient_phone: recipientPhone,
      preview: String(messageText).slice(0, 60),
    });
    return { delivered: true };
  },
};

async function processNotificationJob(jobId, { waNotifier = defaultWaNotifier } = {}) {
  try {
    const job = await prisma.waNotificationJob.findUnique({
      where: { id: BigInt(jobId) },
      select: {
        id: true,
        recipientPhone: true,
        messageText: true,
        status: true,
        attempts: true,
      },
    });

    if (!job || job.status === 'SENT') return;

    await prisma.waNotificationJob.update({
      where: { id: job.id },
      data: { status: 'PROCESSING' },
      select: { id: true },
    });

    await waNotifier.sendMessage(job.recipientPhone, job.messageText);

    await prisma.waNotificationJob.update({
      where: { id: job.id },
      data: {
        status: 'SENT',
        attempts: job.attempts + 1,
        processedAt: new Date(),
        lastError: null,
      },
      select: { id: true },
    });
  } catch (err) {
    await prisma.waNotificationJob
      .update({
        where: { id: BigInt(jobId) },
        data: {
          status: 'FAILED',
          attempts: { increment: 1 },
          lastError: err ? String(err.message).slice(0, 500) : 'Unknown error',
        },
        select: { id: true },
      })
      .catch(() => {});
  }
}

function enqueueWaNotification(jobId, deps = {}) {
  setImmediate(() => {
    processNotificationJob(jobId, deps).catch(() => {});
  });
}

module.exports = {
  defaultWaNotifier,
  processNotificationJob,
  enqueueWaNotification,
};
