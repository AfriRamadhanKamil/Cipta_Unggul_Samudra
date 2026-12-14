const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createUnitService } = require('../src/services/unit.service');
const { createOrderService } = require('../src/services/order.service');
const { updateOrderStatusSchema } = require('../src/validators/order.validator');

async function runUnitTests() {
  // Unit Test 1: unitService dengan mock repository (tanpa DB)
  const mockUnitRepo = {
    findMany: async () => ({
      items: [
        {
          id: 1n,
          name: 'Mock Forklift',
          slug: 'mock-forklift',
          categoryId: 2n,
          categoryDefinition: { code: 'FORKLIFT', name: 'Forklift' },
          capacity: '3 Ton',
          capacityTons: 3,
          maxLiftHeightM: 4,
          quantity: 3,
          dailyPrice: 100000,
          weeklyPrice: 500000,
          monthlyPrice: null,
          perJobPrice: null,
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

  // Unit Test 2: dated stock availability accounts for approved rental quantities
  const availabilitySvc = createUnitService({
    unitRepository: {
      findAllForAvailability: async () => [
        {
          id: 1n,
          name: 'Mock Forklift',
          slug: 'mock-forklift',
          categoryId: 2n,
          categoryDefinition: { code: 'FORKLIFT', name: 'Forklift' },
          capacity: '3 Ton',
          capacityTons: 3,
          maxLiftHeightM: 4,
          quantity: 3,
          dailyPrice: 100000,
          weeklyPrice: null,
          monthlyPrice: null,
          perJobPrice: null,
          description: null,
          imageUrl: null,
          isAvailable: true,
          sortOrder: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      findReservations: async () => [{ unitId: 1n, quantity: 2 }],
    },
  });
  const availability = await availabilitySvc.getAvailability({
    start_date: '2026-12-10',
    end_date: '2026-12-11',
  });
  assert.equal(availability[0].available_quantity, 1);
  assert.equal(availability[0].is_available, true);
  await assert.rejects(
    () => availabilitySvc.getAvailability({ start_date: 'invalid', end_date: 'invalid' }),
    (err) => err.statusCode === 422
  );
  console.log('PASS [Unit 2]: ketersediaan bertanggal menghitung stok yang sudah direservasi.');

  // Unit Test 3: orderService Idempotency-Key conflict (409) & COMPLETED status lock (422)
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

  const orderSvc = createOrderService({ orderRepository: mockOrderRepo });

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
  console.log('PASS [Unit 3]: orderService DI mock memvalidasi idempotency conflict (409) & status lock (422).');

  const pendingOrder = {
    id: 11n,
    orderCode: 'ORD-20261206-PENDING',
    customerName: null,
    customerPhone: '628123456789',
    requestedCategory: null,
    status: 'PENDING',
    quotedPrice: null,
    dpAmount: null,
    scheduledDate: null,
    scheduledEndDate: null,
    durationType: null,
    durationCount: 1,
    quantity: 1,
    projectLocation: null,
    projectLatitude: null,
    projectLongitude: null,
    distanceKm: null,
    rentalEstimate: null,
    towingEstimate: null,
    adminNotes: null,
    approvedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    unit: null,
    area: null,
    user: null,
    orderAnswers: [],
  };
  let currentDecisionOrder = { ...pendingOrder };
  const decisionRepo = {
    findById: async () => ({ ...currentDecisionOrder }),
    updateOrderStatusWithOutboxTransaction: async ({ updateData }) => {
      currentDecisionOrder = { ...currentDecisionOrder, status: updateData.status };
      return { order: currentDecisionOrder };
    },
  };
  const decisionService = createOrderService({ orderRepository: decisionRepo });
  assert.equal(
    (await decisionService.updateOrderStatus('11', { status: 'APPROVED' }, '1')).status,
    'APPROVED'
  );
  await assert.rejects(
    () => decisionService.updateOrderStatus('11', { status: 'REJECTED' }, '1'),
    (err) => err.statusCode === 422
  );
  assert.throws(
    () => updateOrderStatusSchema.parse({ status: 'COMPLETED' }),
    /Invalid option/
  );
  console.log('PASS [Unit 4]: permintaan hanya menerima keputusan terima/tolak.');
}

runUnitTests().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
