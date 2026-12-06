const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const authRepository = require('../repositories/auth.repository');
const { toSafeUserDto } = require('../utils/user_dto');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require('../utils/token');
const { AppError } = require('../middlewares/error_handler');

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

async function register({ name, email, password, role }, meta) {
  const existing = await authRepository.findActiveUserByEmail(email);
  if (existing) {
    throw new AppError(409, 'Email sudah terdaftar');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const createdUser = await authRepository.createUser({
    name,
    email,
    passwordHash,
    role: role || 'ADMIN',
  });

  await authRepository.createAuthLog({
    userId: createdUser.id,
    emailAttempted: createdUser.email,
    action: 'REGISTER',
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  return toSafeUserDto(createdUser);
}

async function login({ email, password }, meta) {
  const user = await authRepository.findActiveUserByEmail(email);

  if (!user || !user.isActive) {
    await authRepository.createAuthLog({
      userId: user ? user.id : null,
      emailAttempted: email,
      action: 'LOGIN_FAILED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      failureReason: !user ? 'User not found' : 'User inactive',
    });
    throw new AppError(401, 'Email atau password salah');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    await authRepository.createAuthLog({
      userId: user.id,
      emailAttempted: email,
      action: 'LOGIN_FAILED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      failureReason: 'Invalid password',
    });
    throw new AppError(401, 'Email atau password salah');
  }

  const tokenFamily = crypto.randomUUID();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, crypto.randomUUID());
  const tokenHash = hashToken(refreshToken);

  await authRepository.createRefreshToken({
    userId: user.id,
    tokenHash,
    tokenFamily,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  await authRepository.createAuthLog({
    userId: user.id,
    emailAttempted: user.email,
    action: 'LOGIN_SUCCESS',
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  return {
    user: toSafeUserDto(user),
    accessToken,
    refreshToken,
  };
}

async function refresh(rawRefreshToken, meta) {
  if (!rawRefreshToken) {
    throw new AppError(401, 'Refresh token tidak ditemukan');
  }

  try {
    verifyRefreshToken(rawRefreshToken);
  } catch {
    await authRepository.createAuthLog({
      action: 'REFRESH_FAILED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      failureReason: 'Invalid or expired JWT signature',
    });
    throw new AppError(401, 'Refresh token tidak valid atau kedaluwarsa');
  }

  const currentHash = hashToken(rawRefreshToken);
  const tokenRecord = await authRepository.findRefreshTokenByHash(currentHash);

  if (!tokenRecord || tokenRecord.expiresAt <= new Date()) {
    await authRepository.createAuthLog({
      userId: tokenRecord ? tokenRecord.userId : null,
      action: 'REFRESH_FAILED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      failureReason: !tokenRecord ? 'Token not found' : 'Token expired',
    });
    throw new AppError(401, 'Refresh token tidak valid atau kedaluwarsa');
  }

  if (tokenRecord.isRevoked) {
    await authRepository.revokeTokenFamily(tokenRecord.tokenFamily);
    await authRepository.createAuthLog({
      userId: tokenRecord.userId,
      emailAttempted: tokenRecord.user ? tokenRecord.user.email : null,
      action: 'REFRESH_FAILED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      failureReason: 'Refresh token reuse detected',
    });
    throw new AppError(401, 'Sesi tidak valid. Silakan login ulang');
  }

  if (!tokenRecord.user || tokenRecord.user.deletedAt || !tokenRecord.user.isActive) {
    throw new AppError(401, 'Akun tidak aktif');
  }

  const newAccessToken = signAccessToken(tokenRecord.user);
  const newRefreshToken = signRefreshToken(tokenRecord.user, crypto.randomUUID());
  const newTokenHash = hashToken(newRefreshToken);

  await authRepository.rotateRefreshTokenTransaction({
    oldTokenId: tokenRecord.id,
    newTokenData: {
      userId: tokenRecord.userId,
      tokenHash: newTokenHash,
      tokenFamily: tokenRecord.tokenFamily,
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
    auditLogData: {
      userId: tokenRecord.userId,
      emailAttempted: tokenRecord.user.email,
      action: 'REFRESH_SUCCESS',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

async function logout(rawRefreshToken, meta) {
  if (!rawRefreshToken) {
    return;
  }

  const tokenHash = hashToken(rawRefreshToken);
  const tokenRecord = await authRepository.findRefreshTokenByHash(tokenHash);

  if (tokenRecord) {
    if (!tokenRecord.isRevoked) {
      await authRepository.revokeRefreshTokenById(tokenRecord.id);
    }
    await authRepository.createAuthLog({
      userId: tokenRecord.userId,
      emailAttempted: tokenRecord.user ? tokenRecord.user.email : null,
      action: 'LOGOUT',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }
}

async function getCurrentUser(userId) {
  const user = await authRepository.findActiveUserById(userId);
  if (!user) {
    throw new AppError(401, 'Tidak terautentikasi');
  }
  return toSafeUserDto(user);
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  getCurrentUser,
};
