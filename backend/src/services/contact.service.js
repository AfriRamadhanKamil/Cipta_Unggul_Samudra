const { prisma } = require('../config/prisma');
const { AppError } = require('../middlewares/error_handler');

const whatsappNumberKey = 'whatsapp_business_number';

async function getWhatsappNumber() {
  const setting = await prisma.appSetting.findUnique({
    where: { key: whatsappNumberKey },
  });
  return {
    whatsapp_number:
      setting?.value || process.env.WHATSAPP_BUSINESS_NUMBER || null,
  };
}

async function updateWhatsappNumber(payload) {
  const number = payload.whatsapp_number.replace(/\D/g, '');
  if (number.length < 8 || number.length > 15) {
    throw new AppError(422, 'Nomor WhatsApp harus berisi 8 sampai 15 digit');
  }

  await prisma.appSetting.upsert({
    where: { key: whatsappNumberKey },
    update: { value: number },
    create: { key: whatsappNumberKey, value: number },
  });

  return getWhatsappNumber();
}

module.exports = { getWhatsappNumber, updateWhatsappNumber };
