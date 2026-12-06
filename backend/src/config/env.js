require('dotenv/config');

function requireSecret(name) {
  const value = process.env[name];
  if (!value || value.trim().length < 32) {
    throw new Error(
      `Environment variable ${name} wajib diisi dan minimal 32 karakter acak.`
    );
  }
  return value.trim();
}

const jwtAccessSecret = requireSecret('JWT_ACCESS_SECRET');
const jwtRefreshSecret = requireSecret('JWT_REFRESH_SECRET');

if (jwtAccessSecret === jwtRefreshSecret) {
  throw new Error('JWT_ACCESS_SECRET dan JWT_REFRESH_SECRET tidak boleh sama.');
}

const nodeEnv = process.env.NODE_ENV || 'development';
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';

if (nodeEnv === 'production' && corsOrigin.includes('*')) {
  throw new Error('CORS_ORIGIN tidak boleh menggunakan wildcard (*) pada mode production.');
}

const env = {
  NODE_ENV: nodeEnv,
  PORT: Number(process.env.PORT || 5000),
  CORS_ORIGIN: corsOrigin,
  JWT_ACCESS_SECRET: jwtAccessSecret,
  JWT_REFRESH_SECRET: jwtRefreshSecret,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};

module.exports = { env };
