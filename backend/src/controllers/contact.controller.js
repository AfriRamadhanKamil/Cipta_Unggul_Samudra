const contactService = require('../services/contact.service');
const { sendSuccess } = require('../utils/api_response');

async function getWhatsappNumber(_req, res, next) {
  try {
    const data = await contactService.getWhatsappNumber();
    return sendSuccess(res, {
      message: 'Nomor WhatsApp berhasil diambil',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateWhatsappNumber(req, res, next) {
  try {
    const data = await contactService.updateWhatsappNumber(req.body);
    return sendSuccess(res, {
      message: 'Nomor WhatsApp berhasil diperbarui',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getWhatsappNumber, updateWhatsappNumber };
