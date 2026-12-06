const { verifyAccessToken } = require('../utils/token');
const { findActiveUserById } = require('../repositories/auth.repository');
const { AppError } = require('./error_handler');

async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Tidak terautentikasi atau token tidak valid');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError(401, 'Tidak terautentikasi atau token tidak valid');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError(401, 'Tidak terautentikasi atau token tidak valid');
    }

    const user = await findActiveUserById(payload.sub);
    if (!user) {
      throw new AppError(401, 'Tidak terautentikasi atau token tidak valid');
    }

    req.user = {
      id: String(user.id),
      role: user.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { authenticate };
