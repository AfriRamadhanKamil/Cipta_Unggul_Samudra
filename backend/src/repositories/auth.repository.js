const { prisma } = require('../config/prisma');

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
};

async function findActiveUserByEmail(email) {
  return prisma.user.findFirst({
    where: { email, deletedAt: null },
    select: {
      ...safeUserSelect,
      passwordHash: true,
    },
  });
}

async function findActiveUserById(id) {
  return prisma.user.findFirst({
    where: { id: BigInt(id), deletedAt: null, isActive: true },
    select: safeUserSelect,
  });
}

async function createUser({ name, email, passwordHash, role }) {
  return prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: role || 'ADMIN',
      isActive: true,
    },
    select: safeUserSelect,
  });
}

async function createRefreshToken({
  userId,
  tokenHash,
  tokenFamily,
  expiresAt,
  ipAddress,
  userAgent,
}) {
  return prisma.refreshToken.create({
    data: {
      userId: BigInt(userId),
      tokenHash,
      tokenFamily,
      expiresAt,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
    },
    select: { id: true, tokenFamily: true, expiresAt: true },
  });
}

async function findRefreshTokenByHash(tokenHash) {
  return prisma.refreshToken.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      userId: true,
      tokenHash: true,
      tokenFamily: true,
      isRevoked: true,
      expiresAt: true,
      user: {
        select: {
          ...safeUserSelect,
          deletedAt: true,
        },
      },
    },
  });
}

async function rotateRefreshTokenTransaction({ oldTokenId, newTokenData, auditLogData }) {
  return prisma.$transaction(async (tx) => {
    await tx.refreshToken.update({
      where: { id: oldTokenId },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        replacedByTokenHash: newTokenData.tokenHash,
      },
      select: { id: true },
    });

    await tx.refreshToken.create({
      data: {
        userId: BigInt(newTokenData.userId),
        tokenHash: newTokenData.tokenHash,
        tokenFamily: newTokenData.tokenFamily,
        expiresAt: newTokenData.expiresAt,
        ipAddress: newTokenData.ipAddress || null,
        userAgent: newTokenData.userAgent || null,
      },
      select: { id: true },
    });

    await tx.authLog.create({
      data: {
        userId: auditLogData.userId ? BigInt(auditLogData.userId) : null,
        emailAttempted: auditLogData.emailAttempted || null,
        action: auditLogData.action,
        ipAddress: auditLogData.ipAddress || null,
        userAgent: auditLogData.userAgent || null,
        failureReason: null,
      },
      select: { id: true },
    });
  });
}

async function revokeTokenFamily(tokenFamily) {
  return prisma.refreshToken.updateMany({
    where: { tokenFamily, isRevoked: false },
    data: {
      isRevoked: true,
      revokedAt: new Date(),
    },
  });
}

async function revokeRefreshTokenById(id) {
  return prisma.refreshToken.update({
    where: { id },
    data: {
      isRevoked: true,
      revokedAt: new Date(),
    },
    select: { id: true },
  });
}

async function createAuthLog({
  userId,
  emailAttempted,
  action,
  ipAddress,
  userAgent,
  failureReason,
}) {
  return prisma.authLog.create({
    data: {
      userId: userId ? BigInt(userId) : null,
      emailAttempted: emailAttempted || null,
      action,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
      failureReason: failureReason || null,
    },
    select: { id: true },
  });
}

module.exports = {
  findActiveUserByEmail,
  findActiveUserById,
  createUser,
  createRefreshToken,
  findRefreshTokenByHash,
  rotateRefreshTokenTransaction,
  revokeTokenFamily,
  revokeRefreshTokenById,
  createAuthLog,
};
