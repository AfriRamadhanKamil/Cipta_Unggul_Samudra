const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createUnitService } = require('../src/services/unit.service');
const { createOrderService } = require('../src/services/order.service');

async function runUnitTests() {
  // Unit Test 1: unitService dengan mock repository (tanpa DB)
  const mockUnitRepo = {
    findMany: async () => ({
      items: [
        {
          id: 1n,
          name: 'Mock Forklift',
          slug: 'mock-forklift',
          category: 'FORKLIFT',
          capacity: '3 Ton',
          description: null,
          imageUrl: null,
          isAvailable: true,
          sortOrder: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      total: 1,
    }),
    findBySlug: async () => null,
    findById: async () => null,
  };
  const unitSvc = createUnitService({ unitRepository: mockUnitRepo });
  const listRes = await unitSvc.listUnits({ page: '1', limit: '10' });
  assert.equal(listRes.items.length, 1);
  assert.equal(listRes.items[0].id, '1');
  assert.equal(listRes.meta.total_pages, 1);
  console.log('PASS [Unit 1]: unitService DI mock bekerja tanpa database.');

  // Unit Test 2: orderService Idempotency-Key conflict (409) & COMPLETED status lock (422)
  const payloadA = { customer_phone: '628123456789' };
  const hashA = crypto.createHash('sha256').update(JSON.stringify(payloadA)).digest('hex');

  const mockOrderRepo = {
    findIdempotencyKey: async () => ({
      requestHash: hashA,
      responseStatus: 201,
      responseBody: { success: true },
      expiresAt: new Date(Date.now() + 60000),
    }),
    findById: async () => ({
      id: 10n,
      orderCode: 'ORD-20261206-TEST',
      status: 'COMPLETED',
      customerPhone: '628123456789',
    }),
  };

  let enqueuedJobId = null;
  const orderSvc = createOrderService({
    orderRepository: mockOrderRepo,
    enqueueJob: (jobId) => {
      enqueuedJobId = jobId;
    },
  });

  await assert.rejects(
    () =>
      orderSvc.createOrder(
        { customer_phone: '628999999999' },
        { idempotencyKey: 'same-key-diff-body' }
      ),
    (err) => err.statusCode === 409
  );

  await assert.rejects(
    () => orderSvc.updateOrderStatus('10', { status: 'APPROVED' }, '1'),
    (err) => err.statusCode === 422
  );
  assert.equal(enqueuedJobId, null);
  console.log('PASS [Unit 2]: orderService DI mock memvalidasi idempotency conflict (409) & status lock (422).');
}

runUnitTests().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
