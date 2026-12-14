require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@ciptaunggul.co.id';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeDev123!';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: 'Super Admin Cipta Unggul',
      role: 'SUPER_ADMIN',
      isActive: true,
      deletedAt: null,
    },
    create: {
      name: 'Super Admin Cipta Unggul',
      email: adminEmail,
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });

  const unitsData = [
    {
      name: 'Forklift 3 Ton',
      slug: 'forklift-3-ton',
      category: 'FORKLIFT',
      capacity: '3 Ton',
      description: 'Forklift kapasitas 3 ton untuk kebutuhan gudang, pabrik, dan bongkar muat area Bandung Raya.',
      imageUrl: '/images/units/forklift-3-ton.jpg',
      isAvailable: true,
      sortOrder: 1,
    },
    {
      name: 'Forklift 5 Ton',
      slug: 'forklift-5-ton',
      category: 'FORKLIFT',
      capacity: '5 Ton',
      description: 'Forklift kapasitas 5 ton bertenaga diesel untuk pemindahan mesin dan material industri berat.',
      imageUrl: '/images/units/forklift-5-ton.jpg',
      isAvailable: true,
      sortOrder: 2,
    },
    {
      name: 'Mobile Crane 25 Ton',
      slug: 'mobile-crane-25-ton',
      category: 'CRANE',
      capacity: '25 Ton',
      description: 'Mobile Crane 25 ton dengan operator bersertifikat SIO dan armada berizin SILO untuk konstruksi & lifting.',
      imageUrl: '/images/units/mobile-crane-25-ton.jpg',
      isAvailable: true,
      sortOrder: 3,
    },
    {
      name: 'Mobile Crane 50 Ton',
      slug: 'mobile-crane-50-ton',
      category: 'CRANE',
      capacity: '50 Ton',
      description: 'Mobile Crane kapasitas 50 ton untuk proyek infrastruktur, pabrik, dan pengangkatan beban ekstra berat.',
      imageUrl: '/images/units/mobile-crane-50-ton.jpg',
      isAvailable: false,
      sortOrder: 4,
    },
  ];

  const categoriesData = [
    { code: 'CRANE', name: 'Crane', sortOrder: 1 },
    { code: 'FORKLIFT', name: 'Forklift', sortOrder: 2 },
  ];
  for (const category of categoriesData) {
    await prisma.unitCategoryRecord.upsert({
      where: { code: category.code },
      update: { name: category.name, sortOrder: category.sortOrder, deletedAt: null },
      create: category,
    });
  }

  for (const unit of unitsData) {
    const category = await prisma.unitCategoryRecord.findUnique({
      where: { code: unit.category },
      select: { id: true },
    });
    const { category: _legacyCategory, ...unitFields } = unit;
    const capacityTons = Number.parseFloat(unit.capacity);
    await prisma.unit.upsert({
      where: { slug: unit.slug },
      update: {
        ...unitFields,
        categoryId: category.id,
        capacityTons: Number.isFinite(capacityTons) ? capacityTons : null,
        deletedAt: null,
      },
      create: {
        ...unitFields,
        categoryId: category.id,
        capacityTons: Number.isFinite(capacityTons) ? capacityTons : null,
      },
    });
  }

  const areasData = [
    { name: 'Kota Bandung', slug: 'kota-bandung', description: 'Layanan cepat area pusat Kota Bandung dan sekitarnya.', isMainCoverage: true, externalUrl: null, sortOrder: 1 },
    { name: 'Cimahi', slug: 'cimahi', description: 'Cakupan area industri dan pergudangan Cimahi & Leuwigajah.', isMainCoverage: true, externalUrl: null, sortOrder: 2 },
    { name: 'Bandung Barat', slug: 'bandung-barat', description: 'Area Padalarang, Batujajar, Ngamprah, dan Lembang.', isMainCoverage: true, externalUrl: null, sortOrder: 3 },
    { name: 'Bandung Timur', slug: 'bandung-timur', description: 'Area Gedebage, Rancaekek, Cileunyi, dan Ujungberung.', isMainCoverage: true, externalUrl: null, sortOrder: 4 },
    { name: 'Kabupaten Bandung', slug: 'kabupaten-bandung', description: 'Area Dayeuhkolot, Baleendah, Banjaran, dan Soreang.', isMainCoverage: true, externalUrl: null, sortOrder: 5 },
    { name: 'Jabodetabek', slug: 'jabodetabek', description: 'Cabang jaringan layanan Jabodetabek.', isMainCoverage: false, externalUrl: 'https://jabodetabek.ciptaunggul.co.id', sortOrder: 6 },
    { name: 'Bekasi', slug: 'bekasi', description: 'Cabang jaringan layanan Bekasi.', isMainCoverage: false, externalUrl: 'https://bekasi.ciptaunggul.co.id', sortOrder: 7 },
    { name: 'Cikarang', slug: 'cikarang', description: 'Cabang kawasan industri Cikarang.', isMainCoverage: false, externalUrl: 'https://cikarang.ciptaunggul.co.id', sortOrder: 8 },
    { name: 'Jakarta', slug: 'jakarta', description: 'Cabang jaringan layanan DKI Jakarta.', isMainCoverage: false, externalUrl: 'https://jakarta.ciptaunggul.co.id', sortOrder: 9 },
    { name: 'Bogor', slug: 'bogor', description: 'Cabang jaringan layanan Bogor.', isMainCoverage: false, externalUrl: 'https://bogor.ciptaunggul.co.id', sortOrder: 10 },
    { name: 'Depok', slug: 'depok', description: 'Cabang jaringan layanan Depok.', isMainCoverage: false, externalUrl: 'https://depok.ciptaunggul.co.id', sortOrder: 11 },
  ];

  for (const area of areasData) {
    await prisma.area.upsert({
      where: { slug: area.slug },
      update: { ...area, deletedAt: null },
      create: area,
    });
  }

  const questionsData = [
    { stepOrder: 1, fieldKey: 'company_name', fieldLabel: 'Nama Perusahaan / Proyek', questionText: 'Halo! Boleh informasikan nama perusahaan atau proyek Anda?', isRequired: true, isActive: true },
    { stepOrder: 2, fieldKey: 'project_location', fieldLabel: 'Lokasi Detail Proyek', questionText: 'Di mana alamat atau lokasi detail proyek Anda?', isRequired: true, isActive: true },
    { stepOrder: 3, fieldKey: 'rental_duration', fieldLabel: 'Durasi Sewa', questionText: 'Berapa lama rencana durasi sewa alatnya (harian / mingguan / bulanan)?', isRequired: true, isActive: true },
    { stepOrder: 4, fieldKey: 'estimated_load', fieldLabel: 'Estimasi Berat Beban', questionText: 'Berapa estimasi berat beban terberat yang akan diangkat (dalam Ton)?', isRequired: true, isActive: true },
    { stepOrder: 5, fieldKey: 'start_date', fieldLabel: 'Tanggal Mulai Sewa', questionText: 'Kapan rencana tanggal mulai penggunaan alat?', isRequired: true, isActive: true },
  ];

  for (const q of questionsData) {
    await prisma.botQuestion.upsert({
      where: { fieldKey: q.fieldKey },
      update: { ...q, deletedAt: null },
      create: q,
    });
  }

  const existingDocs = await prisma.documentation.count({ where: { deletedAt: null } });
  if (existingDocs === 0) {
    await prisma.documentation.createMany({
      data: [
        { title: 'Lifting Mesin Pabrik Cimahi', caption: 'Pengangkatan mesin produksi menggunakan Mobile Crane 25 Ton.', imageUrl: '/images/docs/lifting-cimahi.jpg', sortOrder: 1, isPublished: true },
        { title: 'Bongkar Muat Gudang Gedebage', caption: 'Operasional Forklift 3 Ton untuk bongkar muat kontainer.', imageUrl: '/images/docs/forklift-gedebage.jpg', sortOrder: 2, isPublished: true },
        { title: 'Proyek Konstruksi Padalarang', caption: 'Pemasangan rangka baja dengan operator bersertifikat SIO.', imageUrl: '/images/docs/crane-padalarang.jpg', sortOrder: 3, isPublished: true },
      ],
    });
  }

  const existingBrands = await prisma.brandLogo.count({ where: { deletedAt: null } });
  if (existingBrands === 0) {
    await prisma.brandLogo.createMany({
      data: [
        { brandName: 'Tadano', logoUrl: '/images/brands/tadano.png', sortOrder: 1, isPublished: true },
        { brandName: 'Kato', logoUrl: '/images/brands/kato.png', sortOrder: 2, isPublished: true },
        { brandName: 'Toyota Forklift', logoUrl: '/images/brands/toyota-forklift.png', sortOrder: 3, isPublished: true },
        { brandName: 'Kobelco', logoUrl: '/images/brands/kobelco.png', sortOrder: 4, isPublished: true },
      ],
    });
  }

  const existingFaqs = await prisma.faq.count({ where: { deletedAt: null } });
  if (existingFaqs === 0) {
    await prisma.faq.createMany({
      data: [
        { question: 'Apakah sewa unit sudah termasuk operator?', answer: 'Ya, setiap penyewaan Crane dan Forklift sudah termasuk operator berpengalaman yang memiliki sertifikat SIO resmi.', sortOrder: 1, isPublished: true },
        { question: 'Apakah armada memiliki izin SILO?', answer: 'Seluruh unit kami terawat rutin dan dilengkapi legalitas SILO (Surat Izin Layak Operasi) yang masih berlaku.', sortOrder: 2, isPublished: true },
        { question: 'Bagaimana ketentuan BBM dan mobilisasi unit?', answer: 'Biaya mobilisasi dan BBM disesuaikan dengan durasi sewa serta lokasi proyek di area Bandung Raya.', sortOrder: 3, isPublished: true },
        { question: 'Bagaimana cara memperpanjang durasi sewa?', answer: 'Anda dapat menghubungi admin melalui WhatsApp minimal H-1 sebelum masa sewa berakhir untuk pengecekan jadwal.', sortOrder: 4, isPublished: true },
      ],
    });
  }

  const sampleOrderCode = 'ORD-20261206-0001';
  const existingOrder = await prisma.order.findUnique({
    where: { orderCode: sampleOrderCode },
    select: { id: true },
  });

  if (!existingOrder) {
    const sampleUnit = await prisma.unit.findUnique({ where: { slug: 'forklift-3-ton' }, select: { id: true } });
    const sampleArea = await prisma.area.findUnique({ where: { slug: 'cimahi' }, select: { id: true } });
    const activeQuestions = await prisma.botQuestion.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: { stepOrder: 'asc' },
      select: { id: true, stepOrder: true, fieldKey: true, fieldLabel: true, questionText: true },
    });

    const sampleAnswersMap = {
      company_name: 'PT Maju Jaya Industri',
      project_location: 'Jl. Industri Raya No. 12, Cimahi Selatan',
      rental_duration: '3 Hari',
      estimated_load: '2.5 Ton',
      start_date: '2026-12-08',
    };

    await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          orderCode: sampleOrderCode,
          customerName: 'Budi Santoso',
          customerPhone: '6281234567890',
          unitId: sampleUnit ? sampleUnit.id : null,
          areaId: sampleArea ? sampleArea.id : null,
          status: 'PENDING',
        },
        select: { id: true },
      });

      if (activeQuestions.length > 0) {
        await tx.orderAnswer.createMany({
          data: activeQuestions.map((q) => ({
            orderId: createdOrder.id,
            botQuestionId: q.id,
            stepOrder: q.stepOrder,
            fieldLabelSnapshot: q.fieldLabel,
            questionTextSnapshot: q.questionText,
            answerText: sampleAnswersMap[q.fieldKey] || '-',
          })),
        });
      }
    });
  }

  console.log('Seed database berhasil dijalankan secara idempoten.');
}

main()
  .catch((err) => {
    console.error('Seed database gagal:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
