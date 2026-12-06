const authService = require('../services/auth.service');
const { env } = require('../config/env');

const REFRESH_COOKIE_NAME = 'refresh_token';
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api/v1/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const CLEAR_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api/v1/auth',
};

function getRequestMeta(req) {
  return {
    ipAddress: req.ip || null,
    userAgent: req.get('user-agent') || null,
  };
}

async function register(req, res, next) {
  try {
    const user = await authService.register(req.body, getRequestMeta(req));
    return res.status(201).json({
      status: 'success',
      message: 'Admin baru berhasil didaftarkan',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await authService.login(
      req.body,
      getRequestMeta(req)
    );

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);

    return res.status(200).json({
      status: 'success',
      message: 'Login berhasil',
      data: { user, accessToken },
    });
  } catch (err) {
    return next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const rawRefreshToken = req.cookies ? req.cookies[REFRESH_COOKIE_NAME] : null;
    const { accessToken, refreshToken } = await authService.refresh(
      rawRefreshToken,
      getRequestMeta(req)
    );

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);

    return res.status(200).json({
      status: 'success',
      message: 'Token berhasil diperbarui',
      data: { accessToken },
    });
  } catch (err) {
    res.clearCookie(REFRESH_COOKIE_NAME, CLEAR_COOKIE_OPTIONS);
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    const rawRefreshToken = req.cookies ? req.cookies[REFRESH_COOKIE_NAME] : null;
    await authService.logout(rawRefreshToken, getRequestMeta(req));

    res.clearCookie(REFRESH_COOKIE_NAME, CLEAR_COOKIE_OPTIONS);

    return res.status(200).json({
      status: 'success',
      message: 'Logout berhasil',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    return res.status(200).json({
      status: 'success',
      message: 'Profil pengguna berhasil diambil',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
};
