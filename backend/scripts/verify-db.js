const assert = require('node:assert/strict');
const { prisma, disconnectPrisma } = require('../src/config/prisma');
const {
  getPublicCatalogUnits,
  getOrderDetailByCode,
  softDeleteUnit,
  finalizeBotSessionToOrder,
} = require('../src/db/order_transaction_helper');

async function runTests() {
  // Test 1: Koneksi & jumlah baris seed
  const [usersCount, unitsCount, areasCount, questionsCount, ordersCount, answersCount, docsCount, brandsCount, faqsCount] =
    await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.unit.count({ where: { deletedAt: null } }),
      prisma.area.count({ where: { deletedAt: null } }),
      prisma.botQuestion.count({ where: { deletedAt: null } }),
      prisma.order.count({ where: { deletedAt: null } }),
      prisma.orderAnswer.count({ where: { deletedAt: null } }),
      prisma.documentation.count({ where: { deletedAt: null } }),
      prisma.brandLogo.count({ where: { deletedAt: null } }),
      prisma.faq.count({ where: { deletedAt: null } }),
    ]);

  assert.ok(usersCount >= 1, 'usersCount harus >= 1');
  assert.ok(unitsCount >= 4, 'unitsCount harus >= 4');
  assert.equal(areasCount, 11, 'areasCount harus 11');
  assert.equal(questionsCount, 5, 'questionsCount harus 5');
  assert.ok(ordersCount >= 1, 'ordersCount harus >= 1');
  assert.ok(answersCount >= 5, 'answersCount harus >= 5');
  assert.ok(docsCount >= 3, 'docsCount harus >= 3');
  assert.ok(brandsCount >= 4, 'brandsCount harus >= 4');
  assert.ok(faqsCount >= 4, 'faqsCount harus >= 4');
  console.log('PASS [Test 1]: Koneksi MySQL & jumlah seed 10 tabel valid.');

  // Test 2: Explicit select tidak mengekspos passwordHash
  const safeUser = await prisma.user.findFirst({
    where: { deletedAt: null },
    select: { id: true, name: true, email: true, role: true },
  });
  assert.ok(safeUser, 'User seed harus ditemukan');
  assert.equal('passwordHash' in safeUser, false, 'passwordHash tidak boleh ikut pada explicit select');
  console.log('PASS [Test 2]: Explicit select aman (passwordHash tidak terekspos).');

  // Test 3: Soft Delete
  const tempSlug = `temp-unit-${Date.now()}`;
  const tempUnit = await prisma.unit.create({
    data: {
      name: 'Temp Test Unit',
      slug: tempSlug,
      category: 'FORKLIFT',
      capacity: '2 Ton',
      isAvailable: true,
    },
    select: { id: true },
  });
  await softDeleteUnit(tempUnit.id);
  const catalogAfterSoftDelete = await getPublicCatalogUnits();
  assert.equal(
    catalogAfterSoftDelete.some((u) => u.id === tempUnit.id),
    false,
    'Unit yang di-soft-delete tidak boleh muncul di query aktif'
  );
  await prisma.unit.delete({ where: { id: tempUnit.id } });
  console.log('PASS [Test 3]: Soft delete berfungsi dan terfilter dari query aktif.');

  // Test 4: ACID Rollback & Commit
  const testPhone = '6289999999999';
  const rollbackOrderCode = `ORD-TEST-RB-${Date.now()}`;
  const commitOrderCode = `ORD-TEST-OK-${Date.now()}`;

  await prisma.botSession.upsert({
    where: { phoneNumber: testPhone },
    update: { sessionState: 'ANSWERING_QUESTIONS', currentStep: 5 },
    create: { phoneNumber: testPhone, sessionState: 'ANSWERING_QUESTIONS', currentStep: 5 },
  });

  let rollbackTriggered = false;
  try {
    await finalizeBotSessionToOrder(testPhone, {
      orderCode: rollbackOrderCode,
      customerName: 'Tester Rollback',
      simulateFailureAfterOrderCreate: true,
    });
  } catch {
    rollbackTriggered = true;
  }
  assert.equal(rollbackTriggered, true, 'Simulasi error transaksi harus melempar exception');

  const rolledBackOrder = await getOrderDetailByCode(rollbackOrderCode);
  assert.equal(rolledBackOrder, null, 'Order hasil rollback tidak boleh tersimpan di MySQL');

  const committed = await finalizeBotSessionToOrder(testPhone, {
    orderCode: commitOrderCode,
    customerName: 'Tester Commit',
    requestedCategory: 'FORKLIFT',
    answers: [
      {
        botQuestionId: null,
        stepOrder: 1,
        fieldLabelSnapshot: 'Lokasi Detail Proyek',
        questionTextSnapshot: 'Di mana lokasi proyek?',
        answerText: 'Bandung Timur',
      },
    ],
  });

  const savedOrder = await getOrderDetailByCode(committed.orderCode);
  assert.ok(savedOrder, 'Order hasil commit harus tersimpan');
  assert.equal(savedOrder.orderAnswers.length, 1, 'order_answers harus tersimpan atomik');

  const sessionAfterCommit = await prisma.botSession.findUnique({
    where: { phoneNumber: testPhone },
    select: { sessionState: true, currentStep: true },
  });
  assert.equal(sessionAfterCommit.sessionState, 'IDLE', 'bot_sessions harus ter-reset ke IDLE');
  assert.equal(sessionAfterCommit.currentStep, 0, 'current_step harus ter-reset ke 0');

  // Cleanup data uji Test 4
  await prisma.order.delete({ where: { id: savedOrder.id } });
  await prisma.botSession.delete({ where: { phoneNumber: testPhone } });
  console.log('PASS [Test 4]: Transaksi ACID rollback & commit berjalan sempurna.');
}

runTests()
  .catch((err) => {
    console.error('FAIL:', err);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectPrisma();
  });
