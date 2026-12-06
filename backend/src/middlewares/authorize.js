const { AppError } = require('./error_handler');

function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Tidak terautentikasi'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, 'Akses ditolak: Anda tidak memiliki izin'));
    }

    return next();
  };
}

module.exports = { authorizeRoles };
