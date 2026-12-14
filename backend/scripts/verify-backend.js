const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const request = require('supertest');
const { app } = require('../src/app');
const { prisma, disconnectPrisma } = require('../src/config/prisma');

const SEED_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@ciptaunggul.co.id';
const SEED_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeDev123!';

async function runBackendTests() {
  const uploadedPaths = [];
  let createdUnitId = null;
  let createdOrderId = null;
  const idempotencyKey = `test-idem-${Date.now()}`;

  try {
    // Login admin dulu untuk endpoint terproteksi
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: SEED_EMAIL, password: SEED_PASSWORD });
    assert.equal(loginRes.status, 200);
    const token = loginRes.body.data.accessToken;

    // Test 1: Health & Correlation ID
    const healthRes = await request(app).get('/health');
    const apiHealthRes = await request(app).get('/api/v1/health');
    assert.equal(healthRes.status, 200);
    assert.equal(apiHealthRes.status, 200);
    assert.ok(healthRes.headers['x-request-id'], 'Header X-Request-Id wajib ada');
    assert.equal(healthRes.body.success, true);
    assert.equal(healthRes.body.data.database, 'CONNECTED');
    console.log('PASS [Test 1]: Health check & Correlation ID (X-Request-Id) valid.');

    // Test 2: Endpoint Publik + Pagination/Sorting/Limit
    const unitsRes = await request(app).get(
      '/api/v1/units?page=1&limit=2&sort_by=sort_order&order=asc'
    );
    assert.equal(unitsRes.status, 200);
    assert.equal(unitsRes.body.success, true);
    assert.ok(Array.isArray(unitsRes.body.data));
    assert.equal(unitsRes.body.meta.limit, 2);

    const badLimitRes = await request(app).get('/api/v1/units?limit=101');
    assert.equal(badLimitRes.status, 422, 'limit > 100 harus ditolak 422');

    for (const ep of [
      '/api/v1/areas',
      '/api/v1/documentations',
      '/api/v1/brand-logos',
      '/api/v1/faqs',
      '/api/v1/unit-categories',
      '/api/v1/contact/whatsapp-number',
    ]) {
      const r = await request(app).get(ep);
      assert.equal(r.status, 200, `${ep} harus 200`);
      assert.equal(r.body.success, true);
    }
    console.log('PASS [Test 2]: Endpoint publik, paginasi, sorting, & batas limit<=100 valid.');

    // Test 3: Proteksi Admin & Zod Strict
    const noAuthAdmin = await request(app).post('/api/v1/admin/units').send({});
    assert.equal(noAuthAdmin.status, 401);

    const extraFieldAdmin = await request(app)
      .post('/api/v1/admin/units')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Test',
        category: 'CRANE',
        capacity: '10 Ton',
        unknown_field: 'hack',
      });
    assert.equal(extraFieldAdmin.status, 422, 'Field asing harus ditolak 422');
    console.log('PASS [Test 3]: Proteksi admin (401) & Zod strict (422) valid.');

    // Test 4: Admin CRUD & Soft Delete
    const categoriesRes = await request(app)
      .get('/api/v1/admin/unit-categories')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(categoriesRes.status, 200);
    const forkliftCategory = categoriesRes.body.data.find((category) => category.code === 'FORKLIFT');
    assert.ok(forkliftCategory, 'Kategori seed FORKLIFT harus tersedia');

    const createUnitRes = await request(app)
      .post('/api/v1/admin/units')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: `Test Crane ${Date.now()}`,
        category_id: forkliftCategory.id,
        capacity: '15 Ton',
        capacity_tons: 15,
        max_lift_height_m: 12,
        quantity: 2,
        prices: { daily: 1000000, weekly: 5000000, monthly: null, per_job: null },
        is_available: true,
      });
    assert.equal(createUnitRes.status, 201);
    createdUnitId = createUnitRes.body.data.id;
    const createdSlug = createUnitRes.body.data.slug;

    const toggleRes = await request(app)
      .patch(`/api/v1/admin/units/${createdUnitId}/availability`)
      .set('Authorization', `Bearer ${token}`)
      .send({ is_available: false });
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.data.is_available, false);

    const delRes = await request(app)
      .delete(`/api/v1/admin/units/${createdUnitId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const getDeletedRes = await request(app).get(`/api/v1/units/${createdSlug}`);
    assert.equal(getDeletedRes.status, 404, 'Unit yang di-soft-delete harus 404 di publik');
    console.log('PASS [Test 4]: Admin CRUD & soft delete terverifikasi.');

    // Test 5: Upload File Aman (Magic Bytes & 5MB)
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const uploadOk = await request(app)
      .post('/api/v1/admin/uploads?folder=units')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', validPng, 'valid.png');
    assert.equal(uploadOk.status, 201, 'Upload PNG valid harus 201');
    uploadedPaths.push(path.resolve(__dirname, '..', uploadOk.body.data.url.replace(/^\//, '')));

    const fakeJpg = Buffer.from('<?php echo "evil"; ?>', 'utf8');
    const uploadFake = await request(app)
      .post('/api/v1/admin/uploads?folder=units')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', fakeJpg, 'fake.jpg');
    assert.equal(uploadFake.status, 422, 'File teks direname .jpg harus ditolak 422');

    const tooBig = Buffer.alloc(5 * 1024 * 1024 + 10, 0xff);
    const uploadBig = await request(app)
      .post('/api/v1/admin/uploads?folder=units')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', tooBig, 'big.jpg');
    assert.equal(uploadBig.status, 422, 'File > 5MB harus ditolak 422');
    console.log('PASS [Test 5]: Upload aman (magic bytes & batas 5MB) terverifikasi.');

    // Test 6: POST /api/v1/orders & Idempotency-Key
    const orderPayload = {
      customer_name: 'PT Uji Backend',
      customer_phone: '628111222333',
      requested_category: 'FORKLIFT',
      scheduled_date: '2026-12-10',
      scheduled_end_date: '2026-12-11',
      duration_type: 'daily',
      duration_count: 2,
      quantity: 1,
      project_location: 'Jl. Uji Backend, Cimahi',
      answers: [
        {
          step_order: 1,
          field_label_snapshot: 'Lokasi',
          question_text_snapshot: 'Lokasi proyek?',
          answer_text: 'Cimahi',
        },
      ],
    };
    const order1 = await request(app)
      .post('/api/v1/orders')
      .set('Idempotency-Key', idempotencyKey)
      .send(orderPayload);
    assert.equal(order1.status, 201);
    createdOrderId = order1.body.data.id;

    const order2 = await request(app)
      .post('/api/v1/orders')
      .set('Idempotency-Key', idempotencyKey)
      .send(orderPayload);
    assert.equal(order2.status, 201);
    assert.equal(order2.body.data.id, createdOrderId, 'Idempotency-Key harus mengembalikan order yang sama');

    const orderConflict = await request(app)
      .post('/api/v1/orders')
      .set('Idempotency-Key', idempotencyKey)
      .send({ ...orderPayload, customer_phone: '628999888777' });
    assert.equal(orderConflict.status, 409, 'Idempotency-Key sama beda payload harus 409');
    console.log('PASS [Test 6]: POST /api/v1/orders & Idempotency-Key terverifikasi.');

    // Test 7: Approval order does not invoke the retired WhatsApp bot/outbox flow.
    const invalidDecisionRes = await request(app)
      .patch(`/api/v1/admin/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'COMPLETED' });
    assert.equal(invalidDecisionRes.status, 422, 'Status selain diterima/ditolak harus ditolak');

    const approveRes = await request(app)
      .patch(`/api/v1/admin/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        status: 'APPROVED',
        admin_notes: 'Unit siap dikirim pukul 08.00',
      });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.status, 'APPROVED');

    const secondDecisionRes = await request(app)
      .patch(`/api/v1/admin/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'REJECTED' });
    assert.equal(secondDecisionRes.status, 422, 'Keputusan permintaan tidak dapat diubah kembali');

    const jobs = await prisma.waNotificationJob.findMany({
      where: { orderId: BigInt(createdOrderId) },
      select: { eventType: true, status: true },
    });
    assert.equal(jobs.length, 0, 'Alur baru tidak membuat pesan WhatsApp bot otomatis');
    console.log('PASS [Test 7]: Pesanan dapat diproses tanpa WhatsApp Bot.');

    // Test 8: Admin dapat mengekspor semua pesanan sebagai workbook Excel.
    const exportRes = await request(app)
      .get('/api/v1/admin/orders/export')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(exportRes.status, 200);
    assert.match(
      exportRes.headers['content-type'],
      /application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet/
    );
    console.log('PASS [Test 8]: Export pesanan menghasilkan file Excel.');
  } finally {
    for (const p of uploadedPaths) {
      await fs.unlink(p).catch(() => {});
    }
    if (createdOrderId) {
      await prisma.order.delete({ where: { id: BigInt(createdOrderId) } }).catch(() => {});
    }
    await prisma.idempotencyKey
      .deleteMany({ where: { idempotencyKey } })
      .catch(() => {});
    if (createdUnitId) {
      await prisma.unit.delete({ where: { id: BigInt(createdUnitId) } }).catch(() => {});
    }
    await disconnectPrisma();
  }
}

runBackendTests().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
