const assert = require('node:assert/strict');
const request = require('supertest');
const { app } = require('../src/app');
const { prisma, disconnectPrisma } = require('../src/config/prisma');

const SEED_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@ciptaunggul.co.id';
const SEED_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeDev123!';

async function runAuthTests() {
  const testAdminEmail = `test.admin.${Date.now()}@ciptaunggul.co.id`;
  const testAdminPassword = 'TestAdmin123!';

  try {
    // Test 3 (login awal SUPER_ADMIN) & dapatkan token untuk Test 1 & Test 5
    const loginSuperRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: SEED_EMAIL, password: SEED_PASSWORD });

    assert.equal(loginSuperRes.status, 200, 'Login SUPER_ADMIN harus 200');
    assert.equal(loginSuperRes.body.status, 'success');
    assert.ok(loginSuperRes.body.data.accessToken, 'Harus mengembalikan accessToken');
    assert.equal(
      'passwordHash' in loginSuperRes.body.data.user,
      false,
      'passwordHash tidak boleh ada di JSON'
    );
    const setCookies = loginSuperRes.headers['set-cookie'] || [];
    const refreshCookie = setCookies.find((c) => c.startsWith('refresh_token='));
    assert.ok(refreshCookie, 'Cookie refresh_token harus diset');
    assert.ok(refreshCookie.includes('HttpOnly'), 'Cookie harus HttpOnly');
    assert.ok(refreshCookie.includes('SameSite=Strict'), 'Cookie harus SameSite=Strict');
    console.log('PASS [Test 3]: Login sukses, DTO aman, dan cookie HttpOnly; SameSite=Strict.');

    const superAccessToken = loginSuperRes.body.data.accessToken;

    // Test 1: Validasi input & kebijakan password
    const weakPassRes = await request(app)
      .post('/api/v1/auth/register')
      .set('Authorization', `Bearer ${superAccessToken}`)
      .send({ name: 'Test', email: testAdminEmail, password: 'weak' });
    assert.equal(weakPassRes.status, 422, 'Password lemah harus ditolak 422');

    const extraFieldRes = await request(app)
      .post('/api/v1/auth/register')
      .set('Authorization', `Bearer ${superAccessToken}`)
      .send({
        name: 'Test',
        email: testAdminEmail,
        password: testAdminPassword,
        unknownField: 'hacker',
      });
    assert.equal(extraFieldRes.status, 422, 'Field asing harus ditolak 422');
    console.log('PASS [Test 1]: Validasi Zod & kebijakan password kuat berjalan.');

    // Test 2: Anti User Enumeration
    const wrongEmailRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'tidakada@ciptaunggul.co.id', password: SEED_PASSWORD });
    const wrongPassRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: SEED_EMAIL, password: 'SalahPassword123!' });
    assert.equal(wrongEmailRes.status, 401);
    assert.equal(wrongPassRes.status, 401);
    assert.equal(wrongEmailRes.body.message, 'Email atau password salah');
    assert.equal(wrongPassRes.body.message, 'Email atau password salah');
    console.log('PASS [Test 2]: Anti user enumeration terverifikasi.');

    // Test 4: GET /api/v1/auth/me
    const meNoAuth = await request(app).get('/api/v1/auth/me');
    assert.equal(meNoAuth.status, 401, 'Tanpa token harus 401');

    const meValid = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${superAccessToken}`);
    assert.equal(meValid.status, 200);
    assert.equal(meValid.body.data.user.email, SEED_EMAIL);
    assert.equal('passwordHash' in meValid.body.data.user, false);
    console.log('PASS [Test 4]: GET /api/v1/auth/me terproteksi dan aman.');

    // Test 5: RBAC pada POST /api/v1/auth/register
    const regNoAuth = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'No Auth', email: testAdminEmail, password: testAdminPassword });
    assert.equal(regNoAuth.status, 401, 'Register tanpa token harus 401');

    const regBySuper = await request(app)
      .post('/api/v1/auth/register')
      .set('Authorization', `Bearer ${superAccessToken}`)
      .send({
        name: 'Admin Baru',
        email: testAdminEmail,
        password: testAdminPassword,
        role: 'ADMIN',
      });
    assert.equal(regBySuper.status, 201, 'SUPER_ADMIN harus bisa register ADMIN');

    const loginAdminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: testAdminEmail, password: testAdminPassword });
    assert.equal(loginAdminRes.status, 200);
    const adminAccessToken = loginAdminRes.body.data.accessToken;

    const regByAdmin = await request(app)
      .post('/api/v1/auth/register')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({
        name: 'Admin Lain',
        email: `other.${Date.now()}@ciptaunggul.co.id`,
        password: testAdminPassword,
      });
    assert.equal(regByAdmin.status, 403, 'ADMIN biasa harus ditolak 403 saat register');
    console.log('PASS [Test 5]: RBAC register (401/201/403) terverifikasi.');

    // Test 6: Token Rotation & Reuse Detection
    const oldCookiePair = refreshCookie.split(';')[0];
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [oldCookiePair]);
    assert.equal(refreshRes.status, 200, 'Refresh dengan cookie valid harus 200');
    assert.ok(refreshRes.body.data.accessToken);
    const rotatedCookies = refreshRes.headers['set-cookie'] || [];
    const newRefreshCookie = rotatedCookies.find((c) => c.startsWith('refresh_token='));
    assert.ok(newRefreshCookie, 'Harus menerbitkan cookie refresh_token baru');
    const newCookiePair = newRefreshCookie.split(';')[0];

    // Reuse attack menggunakan cookie lama yang sudah dirotasi
    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [oldCookiePair]);
    assert.equal(reuseRes.status, 401, 'Reuse token lama harus ditolak 401');

    // Setelah reuse terdeteksi, cookie baru dalam family yang sama juga harus hangus
    const afterReuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [newCookiePair]);
    assert.equal(afterReuseRes.status, 401, 'Seluruh token family harus hangus setelah reuse');
    console.log('PASS [Test 6]: Token rotation & reuse detection terverifikasi.');

    // Test 7: Logout & Revocation (memakai cookie dari loginAdminRes)
    const adminCookies = loginAdminRes.headers['set-cookie'] || [];
    const adminRefreshCookie = adminCookies.find((c) => c.startsWith('refresh_token='));
    const adminCookiePair = adminRefreshCookie.split(';')[0];

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', [adminCookiePair]);
    assert.equal(logoutRes.status, 200);

    const refreshAfterLogout = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [adminCookiePair]);
    assert.equal(refreshAfterLogout.status, 401, 'Refresh setelah logout harus 401');
    console.log('PASS [Test 7]: Logout mencabut sesi dan memblokir refresh berikutnya.');

    // Test 8: Rate Limiter (percobaan ke-6 dalam 1 menit harus 429)
    let hit429 = false;
    for (let i = 0; i < 6; i += 1) {
      const r = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: SEED_EMAIL, password: 'WrongPassword!' });
      if (r.status === 429) {
        hit429 = true;
        break;
      }
    }
    assert.equal(hit429, true, 'Rate limiter harus mengembalikan 429 pada percobaan berlebih');
    console.log('PASS [Test 8]: Rate limiter 429 terverifikasi.');

    // Test 9: Audit Log (auth_logs)
    const logs = await prisma.authLog.findMany({
      orderBy: { id: 'desc' },
      take: 20,
      select: { action: true, emailAttempted: true, failureReason: true },
    });
    const actions = new Set(logs.map((l) => l.action));
    assert.ok(actions.has('LOGIN_SUCCESS'), 'Harus ada log LOGIN_SUCCESS');
    assert.ok(actions.has('LOGIN_FAILED'), 'Harus ada log LOGIN_FAILED');
    assert.ok(actions.has('REGISTER'), 'Harus ada log REGISTER');
    assert.ok(actions.has('REFRESH_FAILED'), 'Harus ada log REFRESH_FAILED');
    assert.ok(actions.has('LOGOUT'), 'Harus ada log LOGOUT');
    for (const l of logs) {
      assert.equal(
        String(l.failureReason || '').includes(SEED_PASSWORD),
        false,
        'Password tidak boleh tercatat di log'
      );
    }
    console.log('PASS [Test 9]: Audit log auth_logs lengkap dan bebas kredensial mentah.');
  } finally {
    // Cleanup data uji coba
    const testUser = await prisma.user.findUnique({
      where: { email: testAdminEmail },
      select: { id: true },
    });
    if (testUser) {
      await prisma.refreshToken.deleteMany({ where: { userId: testUser.id } });
      await prisma.authLog.deleteMany({ where: { userId: testUser.id } });
      await prisma.user.delete({ where: { id: testUser.id } });
    }
    await disconnectPrisma();
  }
}

runAuthTests().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
