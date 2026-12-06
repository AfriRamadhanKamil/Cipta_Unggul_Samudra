# Issue Tracker: Fase 3 — Implementasi & Pengelolaan Backend REST API

**Proyek:** Website & Sistem Pemesanan Cepat Sewa Alat Berat (Crane & Forklift) Terintegrasi WhatsApp Bot — PT. Cipta Unggul Lintas Samudra  
**Sumber Spesifikasi:** [PRD v1.1 Website & WA Bot Sewa Alat Berat.md](./docs/PRD%20v1.1%20Website%20%26%20WA%20Bot%20Sewa%20Alat%20Berat.md)  
**Aturan Wajib:** [4.Aturan Backend.md](./rules/4.Aturan%20Backend.md) (serta kepatuhan migrasi dari [2.Aturan Pembuatan dan Pengelolaan DataBase.md](./rules/2.Aturan%20Pembuatan%20dan%20Pengelolaan%20DataBase.md) dan proteksi RBAC dari [3.Aturan Endpoint Autentikasi.md](./rules/3.Aturan%20Endpoint%20Autentikasi.md))  
**Target Pelaksana:** Junior Programmer / Model AI Hemat Biaya  
**Lingkup Pekerjaan:** **HANYA LAYER BACKEND REST API** (Arsitektur berlapis Controller–Service–Repository, CRUD publik & admin, upload gambar aman, manajemen pesanan + idempotency, background job outbox WA, health check, structured logging, dan pengujian otomatis).

---

## 0. Aturan Main & Batasan Ketat (WAJIB BACA SEBELUM MULAI)

1. **Hanya Backend REST API:** Pada `issue.md` ini, Anda membangun API backend di dalam folder `backend/` di atas fondasi Database (Fase 1) dan Autentikasi (Fase 2) yang sudah ada.
2. **DILARANG Membuat Fitur di Luar Scope Backend API:**
   - ❌ **Jangan** menulis implementasi koneksi WhatsApp live (Baileys QR WebSocket / event listener pesan masuk) — cukup sediakan *service adapter/interface* untuk notifikasi outbox & status bot agar mudah disambung pada fase WA Bot berikutnya.
   - ❌ **Jangan** membuat kode Frontend Next.js (`frontend/`, komponen React, Tailwind CSS) — itu tugas fase Frontend (`rules/5.Aturan Frontend.md`).
   - ❌ **Jangan** merusak kontrak endpoint `/api/v1/auth/*` yang sudah berjalan (`npm.cmd run auth:verify` wajib tetap lulus 9/9).
   - ❌ **Jangan** mengubah tabel MySQL manual tanpa file migrasi Prisma.

### Keputusan Arsitektur yang Sudah Ditetapkan (Jangan Mengubah Sendiri)
1. **Strict Layered Architecture + Dependency Injection:**
   - `routes/` & `controllers/`: hanya parsing input HTTP, validasi Zod di boundary, memanggil `service`, dan mengembalikan response JSON. **DILARANG** mengimpor `prisma` atau menulis logika bisnis di controller!
   - `services/`: seluruh aturan bisnis, transisi status order, kalkulasi, dan pemanggilan background job. Wajib menerima dependency (`repository`, `waNotifier`, dll.) lewat parameter/factory `createXxxService(deps)` (*Dependency Injection*) dengan default binding agar mudah di-unit-test tanpa DB asli.
   - `repositories/`: seluruh query Prisma dengan `select` eksplisit (dilarang `SELECT *`), filter `deletedAt: null`, dan *eager loading* relasi (dilarang melakukan query di dalam `for`/`map` — cegah N+1!).
2. **Format Amplop JSON (`rules/4`) & Kompatibilitas Auth (`rules/3`):**
   - Seluruh endpoint baru di fase Backend (`/health`, `/api/v1/health`, `/api/v1/units`, `/api/v1/admin/*`, `/api/v1/orders`, dll.) **WAJIB** menggunakan amplop standar `rules/4`:
     ```json
     {
       "success": true,
       "message": "Data berhasil diambil",
       "data": {},
       "meta": { "page": 1, "limit": 10, "total": 100, "total_pages": 10 }
     }
     ```
     dan untuk error:
     ```json
     {
       "success": false,
       "message": "Pesan error yang aman",
       "data": null,
       "request_id": "..."
     }
     ```
   - **Khusus `/api/v1/auth/*`:** Pertahankan format `{ status: "success|error", message, data }` pada `auth.controller.js` dan pada `error_handler.js` bila `req.originalUrl.startsWith('/api/v1/auth')` agar pengujian Fase 2 (`auth:verify`) tetap 100% lulus.
3. **Konversi `BigInt` & `Decimal` Prisma:**
   - Semua field `BigInt` (`id`, `unitId`, `areaId`, `userId`, `orderId`, `botQuestionId`) wajib dikonversi ke `String(...)` di DTO/mapper sebelum `res.json()`.
   - Semua field `Decimal(15, 2)` (`quotedPrice`, `dpAmount`) wajib dikonversi dengan aman (misal `val !== null && val !== undefined ? Number(val) : null`) agar konsisten di JSON.
4. **Pagination, Filtering & Sorting Wajib:**
   - Semua endpoint daftar (`GET`) wajib menerima `page` (default `1`), `limit` (default `10`, maksimal **`100`**), `sort_by` (di-whitelist per tabel, dilarang langsung passing string user ke `orderBy`), dan `order` (`asc` | `desc`).
5. **Upload File Aman (`rules/4` Tips & PRD `ADM-03`/`ADM-05`):**
   - Batas maksimal **`5MB`** per file.
   - Wajib memeriksa **magic bytes** asli isi buffer file (`JPEG`, `PNG`, `WebP`), **bukan** sekadar ekstensi nama file atau header `mimetype` dari klien!

---

## 1. Blueprint Tambahan Skema Database Pendukung Backend

Untuk mendukung **`Idempotency-Key`** (`rules/4` Bagian 5) dan **Background Job Notifikasi WA** (`rules/4` Bagian 4 & PRD `BOT-04`) tanpa memerlukan server Redis tambahan, tambahkan 2 tabel berikut lewat migrasi Prisma baru (mengikuti `rules/2`):

### 1.1 Tabel `idempotency_keys`
| Kolom | Tipe Data MySQL | Nullable | Default | Constraint / Keterangan |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `idempotency_key` | `VARCHAR(120)` | NO | - | `UNIQUE` (`idx_idempotency_keys_key`), nilai header `Idempotency-Key` |
| `request_path` | `VARCHAR(150)` | NO | - | Contoh: `/api/v1/orders` |
| `request_hash` | `VARCHAR(64)` | NO | - | SHA-256 payload body untuk deteksi key sama dengan body berbeda (`409`) |
| `response_status` | `SMALLINT UNSIGNED` | NO | - | Kode HTTP yang pernah dikembalikan |
| `response_body` | `JSON` | NO | - | Salinan respons JSON yang pernah dikembalikan |
| `expires_at` | `DATETIME(0)` | NO | - | Masa berlaku idempotency key (misal 24 jam) |
| `created_at` | `TIMESTAMP(0)` | NO | `CURRENT_TIMESTAMP(0)` | Audit waktu buat |
| `updated_at` | `TIMESTAMP(0)` | NO | `CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0)` | Audit waktu ubah |
- **Indexes:** `UNIQUE(idempotency_key)`, `INDEX(expires_at)`

### 1.2 Tabel `wa_notification_jobs` (Outbox Background Queue)
| Kolom | Tipe Data MySQL | Nullable | Default | Constraint / Keterangan |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `order_id` | `BIGINT UNSIGNED` | NO | - | `FK -> orders.id` (`ON DELETE CASCADE ON UPDATE CASCADE`) |
| `recipient_phone` | `VARCHAR(25)` | NO | - | Nomor WA tujuan (calon penyewa / admin) |
| `event_type` | `ENUM('ORDER_CREATED', 'ORDER_APPROVED', 'ORDER_REJECTED', 'ORDER_RESCHEDULED')` | NO | - | Jenis event notifikasi |
| `message_text` | `TEXT` | NO | - | Isi pesan WA yang siap dikirim oleh worker |
| `status` | `ENUM('PENDING', 'PROCESSING', 'SENT', 'FAILED')` | NO | `'PENDING'` | Status antrean background job |
| `attempts` | `TINYINT UNSIGNED` | NO | `0` | Jumlah percobaan pengiriman |
| `last_error` | `TEXT` | YES | `NULL` | Pesan error terakhir bila gagal |
| `processed_at` | `TIMESTAMP(0)` | YES | `NULL` | Waktu job berhasil dikirim |
| `created_at` | `TIMESTAMP(0)` | NO | `CURRENT_TIMESTAMP(0)` | Audit waktu buat |
| `updated_at` | `TIMESTAMP(0)` | NO | `CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0)` | Audit waktu ubah |
- **Indexes:** `INDEX(order_id)`, `INDEX(status, created_at)`

---

## 2. Daftar Issue / Tahapan Implementasi Berurutan (`BE-01` s.d. `BE-08`)

Kerjakan **secara berurutan** dari `BE-01` hingga `BE-08`. Jangan melompat ke tahap berikutnya sebelum *Acceptance Criteria* pada tahap saat ini lulus.

---

### Issue `BE-01`: Migrasi Penambahan Tabel `idempotency_keys` & `wa_notification_jobs`
**Target:** Menambahkan tabel pendukung idempotency dan background job outbox ke MySQL secara terkontrol melalui Prisma Migration.

- **Tugas:**
  1. Tambahkan enum `NotificationEventType`, `NotificationJobStatus`, serta model `IdempotencyKey` (`@@map("idempotency_keys")`) dan `WaNotificationJob` (`@@map("wa_notification_jobs")`) ke `backend/prisma/schema.prisma`, serta relasi `waNotificationJobs WaNotificationJob[]` pada model `Order`.
  2. Pastikan `id` dan `orderId` bertipe `@db.UnsignedBigInt`, `expiresAt` bertipe `@db.DateTime(0)` (menghindari error MySQL/MariaDB `1067` pada `TIMESTAMP NOT NULL` tanpa default), dan seluruh kolom memakai `@map("snake_case")`.
  3. Buat file migrasi dulu tanpa langsung dijalankan:
     ```powershell
     npx.cmd prisma migrate dev --name add_backend_support_tables --create-only
     ```
  4. Inspeksi `migration.sql` dan pastikan seluruh kolom `updated_at` memiliki `DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0)`.
  5. Terapkan migrasi dan generate ulang Prisma Client:
     ```powershell
     npx.cmd prisma migrate deploy
     npx.cmd prisma generate
     ```
- **Acceptance Criteria (DoD):**
  - [ ] `npx.cmd prisma validate` berhasil tanpa error.
  - [ ] File migrasi `*_add_backend_support_tables/migration.sql` memiliki `ON UPDATE CURRENT_TIMESTAMP(0)` pada `updated_at`.
  - [ ] `npx.cmd prisma migrate status` menunjukkan database *up to date*.

---

### Issue `BE-02`: Fondasi Backend (Structured Logger, Correlation ID, Response Helper, Pagination & Health Check)
**Target:** Menyediakan komponen infrastruktur lintas-modul yang diwajibkan `rules/4.Aturan Backend.md` sebelum membuat modul bisnis.

- **Tugas:**
  1. **Structured Logger & Correlation ID (`backend/src/utils/logger.js` & `backend/src/middlewares/request_context.js`):**
     - Middleware menghasilkan `requestId = req.get('x-request-id') || crypto.randomUUID()`, menyimpannya di `req.requestId`, mengembalikannya di header `X-Request-Id`, dan mencatat log JSON terstruktur (`timestamp`, `level: 'INFO'|'WARN'|'ERROR'`, `request_id`, `method`, `path`, `status_code`, `duration_ms`) saat response selesai.
  2. **Response Helper (`backend/src/utils/api_response.js`):**
     - Fungsi `sendSuccess(res, { statusCode = 200, message, data = null, meta = undefined })` dengan format `{ success: true, message, data, ...(meta ? { meta } : {}) }`.
  3. **Pagination, Filtering & Sorting Helper (`backend/src/utils/pagination.js`):**
     - Fungsi `parseListQuery(query, { allowedSortFields, defaultSortBy = 'createdAt', defaultOrder = 'desc' })` yang memvalidasi `page >= 1`, `1 <= limit <= 100` (tolak `limit > 100` atau kembalikan `422`), dan mencocokkan `sort_by` terhadap whitelist mapping agar aman dari injection/error Prisma.
     - Fungsi `buildPaginationMeta({ page, limit, total })` -> `{ page, limit, total, total_pages }`.
  4. **DTO Helper (`backend/src/utils/dto.js`):**
     - Helper `toIdString(val)` dan `toMoneyNumber(val)` untuk konversi `BigInt` dan `Decimal` secara konsisten.
  5. **Update `backend/src/middlewares/error_handler.js`:**
     - Pertahankan format `{ status: 'error', message, data }` **khusus** bila `req.originalUrl.startsWith('/api/v1/auth')` (menjaga `auth:verify` tetap hijau!).
     - Untuk semua rute backend lainnya, kembalikan `{ success: false, message, data, request_id: req.requestId || null }`.
     - Catat error tak terduga dengan `logger.error` (sertakan `request_id`), dan pastikan `stack` tidak pernah dikirim ke respons klien saat `NODE_ENV === 'production'`.
  6. **Health Check Endpoint (`backend/src/routes/health.routes.js`):**
     - Sediakan `GET /health` dan `GET /api/v1/health` yang menjalankan `await prisma.$queryRaw\`SELECT 1\``. Kembalikan HTTP `200` (`status: 'UP'`, `database: 'CONNECTED'`) jika sehat, atau `503` jika koneksi MySQL gagal.
- **Acceptance Criteria (DoD):**
  - [ ] Setiap request memiliki `X-Request-Id` dan menghasilkan log JSON terstruktur dengan `request_id`.
  - [ ] `GET /health` dan `GET /api/v1/health` mengembalikan `200` saat MySQL aktif.
  - [ ] `npm.cmd run auth:verify` tetap lulus 9/9 tanpa regresi.

---

### Issue `BE-03`: Upload Gambar Aman (`multer` + Validasi Magic Bytes, Max `5MB`)
**Target:** Menyediakan layanan upload foto unit, dokumentasi lapangan, dan logo merek (`ADM-03`, `ADM-05`) yang memvalidasi tipe file asli (bukan ekstensi) dengan batas `5MB`.

- **Tugas:**
  1. Install `multer` di `backend/`:
     ```powershell
     npm.cmd install multer
     ```
  2. Buat `backend/src/utils/file_signature.js`:
     - Fungsi `detectImageMimeFromBuffer(buffer)` yang memeriksa *magic bytes* asli buffer:
       - JPEG: `FF D8 FF` -> `'image/jpeg'` (ekstensi `.jpg`)
       - PNG: `89 50 4E 47 0D 0A 1A 0A` -> `'image/png'` (ekstensi `.png`)
       - WebP: `RIFF` (`0..3`) + `WEBP` (`8..11`) -> `'image/webp'` (ekstensi `.webp`)
     - Mengembalikan `null` bila bukan salah satu dari 3 format gambar di atas (sehingga file teks/script `.exe`/`.php` yang diganti namanya menjadi `.jpg` pasti ditolak!).
  3. Buat `backend/src/middlewares/upload_image.js`:
     - Gunakan `multer.memoryStorage()` dengan `limits: { fileSize: 5 * 1024 * 1024 }` (`5MB`).
     - Tangani error `LIMIT_FILE_SIZE` menjadi HTTP `422` (`"Ukuran file maksimal 5MB"`).
     - Pastikan folder tujuan (`backend/uploads/units`, `backend/uploads/documentations`, `backend/uploads/brands`) di-whitelist dan nama file ditulis menggunakan `crypto.randomUUID() + ext`.
  4. Buat endpoint terproteksi:
     - `POST /api/v1/admin/uploads` (`authenticate`, `authorizeRoles('SUPER_ADMIN', 'ADMIN')`, query/body `folder: 'units' | 'documentations' | 'brands'`) -> mengembalikan `{ url: '/uploads/...' }` dengan HTTP `201`.
     - Sajikan folder `backend/uploads` secara statis di `app.js` pada `/uploads` dengan header `X-Content-Type-Options: nosniff`.
- **Acceptance Criteria (DoD):**
  - [ ] Upload file gambar valid (<= 5MB) sukses tersimpan dengan nama UUID dan mengembalikan URL.
  - [ ] Upload file > 5MB ditolak dengan `422`.
  - [ ] Upload file non-gambar yang diganti ekstensi menjadi `.jpg` tetap ditolak dengan `422` karena gagal validasi *magic bytes*.

---

### Issue `BE-04`: Modul Katalog Unit (`units`) & Wilayah Layanan (`areas`)
**Target:** Mengimplementasikan endpoint publik (read-only) dan endpoint admin (CRUD + toggle ketersediaan) untuk `units` (`WEB-02`, `ADM-03`) dan `areas` (`WEB-04`, `WEB-09`, `ADM-04`).

- **Tugas:**
  1. **Repositories (`unit.repository.js` & `area.repository.js`):**
     - Seluruh query memakai `select` eksplisit dan `deletedAt: null`.
     - Mendukung paginasi (`skip`, `take`), filtering, dan sorting whitelisted.
  2. **Services (`unit.service.js` & `area.service.js` via Dependency Injection):**
     - `createUnitService({ unitRepository })` & `createAreaService({ areaRepository })`.
     - Auto-generate `slug` unik jika tidak dikirim atau validasi keunikan `slug` (`409` bila duplikat).
     - Validasi aturan bisnis `areas`: jika `isMainCoverage === false` (cabang kota lain), `externalUrl` disarankan/divalidasi sebagai URL valid.
  3. **Validators Zod `.strict()` (`unit.validator.js` & `area.validator.js`):**
     - Validasi seluruh body & params (`id` numerik positif) di boundary; tolak field asing.
  4. **Controllers & Routes:**
     - **Publik:**
       - `GET /api/v1/units` (filter `category`, `is_available`, `search`; paginasi & sorting)
       - `GET /api/v1/units/:slug` (`404` bila tidak ditemukan / terhapus)
       - `GET /api/v1/areas` (filter `is_main_coverage`, `search`; paginasi & sorting)
     - **Admin (`authenticate` + `authorizeRoles('SUPER_ADMIN', 'ADMIN')`):**
       - `GET /api/v1/admin/units`, `POST /api/v1/admin/units`, `PUT /api/v1/admin/units/:id`, `PATCH /api/v1/admin/units/:id/availability`, `DELETE /api/v1/admin/units/:id` (*soft delete*).
       - `GET /api/v1/admin/areas`, `POST /api/v1/admin/areas`, `PUT /api/v1/admin/areas/:id`, `DELETE /api/v1/admin/areas/:id` (*soft delete*).
- **Acceptance Criteria (DoD):**
  - [ ] Endpoint publik hanya mengembalikan data `deletedAt: null` dan mendukung `page`, `limit`, `sort_by`, `order`.
  - [ ] Endpoint `/api/v1/admin/*` menolak akses tanpa token (`401`) dan menerima `ADMIN` / `SUPER_ADMIN`.
  - [ ] `DELETE` melakukan *soft delete* (`deletedAt` terisi), bukan *hard delete*.

---

### Issue `BE-05`: Modul Konten Website (`documentations`, `brand_logos`, `faqs`) & Pertanyaan Bot (`bot_questions`)
**Target:** Mengimplementasikan endpoint publik dan admin untuk galeri dokumentasi, logo merek (`WEB-07`, `ADM-05`), FAQ (`WEB-08`, `ADM-06`), serta pengaturan pertanyaan dinamis WA Bot (`BOT-02`, `ADM-02`).

- **Tugas:**
  1. Terapkan pola Repository -> Service (DI) -> Validator Zod `.strict()` -> Controller -> Routes untuk keempat resource:
     - **Publik (hanya `isPublished: true, deletedAt: null`, mendukung paginasi & sorting):**
       - `GET /api/v1/documentations`
       - `GET /api/v1/brand-logos`
       - `GET /api/v1/faqs`
     - **Admin (`authenticate` + `authorizeRoles('SUPER_ADMIN', 'ADMIN')`):**
       - `GET/POST/PUT/DELETE /api/v1/admin/documentations` (dan `/:id`)
       - `GET/POST/PUT/DELETE /api/v1/admin/brand-logos` (dan `/:id`)
       - `GET/POST/PUT/DELETE /api/v1/admin/faqs` (dan `/:id`)
       - `GET/POST/PUT/DELETE /api/v1/admin/bot-questions` (dan `/:id`), ditambah `PATCH /api/v1/admin/bot-questions/order` (menerima array `[{ id, step_order }]` dan memperbarui urutan secara atomik dalam `prisma.$transaction`).
- **Acceptance Criteria (DoD):**
  - [ ] Endpoint publik hanya menampilkan item dengan `isPublished: true` dan `deletedAt: null`.
  - [ ] Endpoint `PATCH /api/v1/admin/bot-questions/order` memperbarui banyak `step_order` dalam satu transaksi ACID.
  - [ ] Seluruh payload dengan field asing ditolak dengan HTTP `422`.

---

### Issue `BE-06`: Modul Pesanan (`orders`), `Idempotency-Key` & Background Job Outbox (`BOT-04`)
**Target:** Mengimplementasikan endpoint pembuatan pesanan (idempoten & ACID), daftar/detail pesanan admin anti-N+1, serta pembaruan status persetujuan pesanan (`ADM-01`) dengan background job notifikasi WA.

- **Tugas:**
  1. **Background Job Runner (`backend/src/jobs/wa_notification.worker.js`):**
     - Buat interface adapter `waNotifier` (default adapter mencatat/mensimulasikan pengiriman hingga Baileys dihubungkan pada fase WA Bot, dan mudah diganti/di-mock saat unit test).
     - Fungsi `dispatchNotificationJob(jobId, { waNotificationRepository, waNotifier, logger })` dijalankan secara asinkron non-blocking (`setImmediate`) agar respons HTTP admin **tidak tertahan**.
     - Update status job di `wa_notification_jobs` menjadi `'SENT'` (`processedAt = new Date()`) atau `'FAILED'` (`attempts + 1`, `lastError`).
  2. **Repository (`order.repository.js`):**
     - `findOrdersPaginated(...)` **wajib** memakai *eager loading* `select` untuk `unit`, `area`, `user`, dan `orderAnswers` dalam satu query Prisma — **dilarang keras** melakukan query tambahan di dalam loop (`for`/`map`)!
     - `createOrderWithIdempotencyTransaction(...)`: dalam `prisma.$transaction`, simpan `orders`, `order_answers`, `wa_notification_jobs` (`ORDER_CREATED`), dan `idempotency_keys`.
     - `updateOrderStatusWithOutboxTransaction(...)`: dalam `prisma.$transaction`, update `orders` (`status`, `quotedPrice`, `dpAmount`, `scheduledDate`, `adminNotes`, `userId`, `approvedAt`) dan buat record `wa_notification_jobs` (`ORDER_APPROVED` / `ORDER_REJECTED` / `ORDER_RESCHEDULED`) dengan pesan berisi rincian penawaran/DP bila disetujui (`BOT-04`).
  3. **Service (`order.service.js` dengan DI) & Idempotency:**
     - `createOrder(payload, { idempotencyKey })`:
       - Jika header `Idempotency-Key` dikirim dan sudah ada di `idempotency_keys`: bila `request_hash` sama -> kembalikan `response_status` & `response_body` yang tersimpan tanpa membuat order baru!; bila `request_hash` berbeda -> tolak `409 Conflict`.
       - Generate `orderCode` unik (misal `ORD-YYYYMMDD-XXXX`).
     - `updateOrderStatus(orderId, payload, adminUserId)`:
       - Validasi transisi status (misal order `COMPLETED` tidak bisa balik ke `PENDING`).
       - Setelah transaksi DB commit, panggil `enqueueWaNotification(jobId)` di latar belakang (non-blocking) sebelum mengembalikan response.
  4. **Routes:**
     - `POST /api/v1/orders` (mendukung header `Idempotency-Key`, validasi Zod `.strict()`, untuk input order terstruktur / internal / testing).
     - Admin (`authenticate` + `authorizeRoles('SUPER_ADMIN', 'ADMIN')`):
       - `GET /api/v1/admin/orders` (filter `status`, `unit_id`, `area_id`, `search`; paginasi & sorting)
       - `GET /api/v1/admin/orders/:id`
       - `PATCH /api/v1/admin/orders/:id/status`
       - `DELETE /api/v1/admin/orders/:id` (*soft delete*)
- **Acceptance Criteria (DoD):**
  - [ ] `POST /api/v1/orders` dengan `Idempotency-Key` yang sama dua kali hanya menghasilkan 1 baris di tabel `orders` dan mengembalikan respons identik.
  - [ ] `GET /api/v1/admin/orders` bebas N+1 query (eager loading relasi dalam 1 query).
  - [ ] `PATCH /api/v1/admin/orders/:id/status` menyimpan `DECIMAL(15, 2)` (`quotedPrice`, `dpAmount`), mencatat `userId`, membuat `wa_notification_jobs` secara ACID, dan memicu background job tanpa memblokir respons HTTP.

---

### Issue `BE-07`: Hardening Keamanan Produksi, Rate Limiting API & Kontrak Status WA Bot (`ADM-07`)
**Target:** Memastikan konfigurasi keamanan API sesuai produksi (`rules/4` Bagian 5) dan menyediakan endpoint kontrak status koneksi WA Bot (`ADM-07`) yang siap disambungkan ke Baileys.

- **Tugas:**
  1. **CORS & Security Headers (`app.js` & `env.js`):**
     - Validasi `CORS_ORIGIN` di `env.js`: jika `NODE_ENV === 'production'`, tolak nilai `*` (wajib daftar origin eksplisit).
     - Pasang rate limiter umum untuk rute API publik/admin (`apiRateLimiter`: misal max `100` request/menit per IP) agar aman dari *abuse* tanpa mengganggu `authRateLimiter` (5 req/menit).
  2. **Kontrak Modul Status WA Bot (`src/services/wa_bot_status.service.js`, `wa_bot.controller.js`, `wa_bot.routes.js`):**
     - Gunakan Dependency Injection `waGatewayAdapter` (default mengembalikan status terstruktur `{ connection_status: 'DISCONNECTED', qr_code: null, updated_at: ... }` sampai engine Baileys live dipasang di fase WA Bot).
     - Endpoint Admin (`authenticate` + `authorizeRoles('SUPER_ADMIN', 'ADMIN')`):
       - `GET /api/v1/admin/wa-bot/status` (untuk indikator Connected / Disconnected & QR Code di dashboard `ADM-07`).
       - `POST /api/v1/admin/wa-bot/sessions` (memicu permintaan tautan ulang / generasi QR Code lewat `waGatewayAdapter`).
- **Acceptance Criteria (DoD):**
  - [ ] Aplikasi menolak `CORS_ORIGIN="*"` saat `NODE_ENV=production`.
  - [ ] `GET /api/v1/admin/wa-bot/status` & `POST /api/v1/admin/wa-bot/sessions` terproteksi auth admin dan mengembalikan amplop JSON `rules/4`.

---

### Issue `BE-08`: Unit Test Service (DI Mock) & Pengujian Terintegrasi End-to-End Backend
**Target:** Membuktikan kualitas arsitektur *Dependency Injection*, kontrak REST API, upload aman, idempotency, dan background job melalui pengujian otomatis.

- **Tugas:**
  1. **Unit Test Service dengan Mock (`backend/scripts/test-services.unit.js`):**
     - Uji `unit.service.js` dan `order.service.js` dengan menyuntikkan *mock repository* dan *mock waNotifier* (berjalan tanpa koneksi MySQL!) untuk memverifikasi Dependency Injection & aturan bisnis (validasi status, penolakan `Idempotency-Key` dengan payload berbeda, dll.).
     - Tambahkan `"test:unit": "node scripts/test-services.unit.js"` di `backend/package.json`.
  2. **Integration Test End-to-End (`backend/scripts/verify-backend.js`):**
     - Tambahkan `"backend:verify": "node scripts/verify-backend.js"` di `backend/package.json` menggunakan `supertest` terhadap `app.js`:
       - **Test 1 — Health & Correlation ID:** `GET /health` & `GET /api/v1/health` -> `200` + header `X-Request-Id`.
       - **Test 2 — Endpoint Publik + Pagination/Sorting/Limit:** `GET /api/v1/units?page=1&limit=2&sort_by=sort_order&order=asc`, `GET /api/v1/areas`, `GET /api/v1/documentations`, `GET /api/v1/brand-logos`, `GET /api/v1/faqs` mengembalikan amplop `{ success: true, data, meta }`; `limit=101` ditolak `422`.
       - **Test 3 — Proteksi Admin & Zod Strict:** Akses `/api/v1/admin/*` tanpa token -> `401`; kirim field asing pada `POST /api/v1/admin/units` -> `422`.
       - **Test 4 — Admin CRUD + Soft Delete:** Buat, ubah availability, dan soft delete unit sementara; pastikan unit yang di-soft-delete hilang dari `GET /api/v1/units`.
       - **Test 5 — Upload File Aman:** Upload PNG valid -> `201`; upload file teks berekstensi `.jpg` (palsu) -> ditolak `422`; upload buffer > 5MB -> ditolak `422`.
       - **Test 6 — `POST /api/v1/orders` & `Idempotency-Key`:** Kirim `POST /api/v1/orders` dengan `Idempotency-Key` sama 2 kali -> keduanya sukses tanpa duplikasi baris order; kirim key sama dengan body berbeda -> `409`.
       - **Test 7 — Approval Order & Background Job (`BOT-04`):** Hit `PATCH /api/v1/admin/orders/:id/status` dengan `APPROVED`, `quoted_price`, `dp_amount`, `scheduled_date` -> `200`, cek record `wa_notification_jobs` terbentuk dan diproses asinkron.
       - **Test 8 — Status WA Bot (`ADM-07`):** `GET /api/v1/admin/wa-bot/status` -> `200`.
       - *(Bersihkan seluruh file upload uji dan record DB uji coba di blok `finally`.)*
  3. **Jalankan seluruh verifikasi & anti-regresi di `backend/`:**
     ```powershell
     npx.cmd prisma migrate status
     npm.cmd run test:unit
     npm.cmd run db:verify
     npm.cmd run auth:verify
     npm.cmd run backend:verify
     ```
- **Acceptance Criteria (DoD):**
  - [ ] `npm.cmd run test:unit` lulus (`PASS`).
  - [ ] `npm.cmd run backend:verify` lulus seluruh 8 pengujian (`PASS`).
  - [ ] `npm.cmd run db:verify` (4/4) dan `npm.cmd run auth:verify` (9/9) tetap lulus tanpa regresi.
  - [ ] `git status` bersih dari `.env`, `node_modules/`, maupun file gambar uji di `uploads/`.

---

## 3. Panduan Eksekusi untuk Junior Programmer / Model AI Hemat Biaya

1. **Kerjakan 1 Issue per Sesi/Prompt:** Jangan menyuruh model AI lebih murah mengerjakan `BE-01` s.d. `BE-08` sekaligus dalam satu prompt agar tidak melanggar pemisahan lapisan (Controller vs Service vs Repository) atau lupa konversi `BigInt`/`Decimal`.
2. **Template Prompt per Issue:**
   > *"Kerjakan HANYA Issue `BE-0X` dari file `issue.md`. Patuhi seluruh aturan di `rules/4.Aturan Backend.md` serta batasan scope yang ada. Jangan membuat WA Bot live (Baileys) atau Frontend Next.js, dan jangan merusak endpoint `/api/v1/auth/*`. Setelah selesai, jalankan perintah verifikasi di Acceptance Criteria `BE-0X` dan laporkan hasilnya."*
3. **Checkpoint Review Manusia (Wajib):**
   - Setelah `BE-01`: pastikan `migration.sql` memakai `DATETIME(0)` untuk `expires_at` dan `ON UPDATE CURRENT_TIMESTAMP(0)` untuk `updated_at`.
   - Setelah `BE-03`: uji langsung upload file teks yang direname ke `.jpg` untuk memastikan validasi *magic bytes* bekerja.
   - Setelah `BE-06`: cek `order.repository.js` bahwa tidak ada query Prisma di dalam perulangan (`for`/`map`).
   - Setelah `BE-08`: pastikan keempat perintah verifikasi (`test:unit`, `db:verify`, `auth:verify`, `backend:verify`) benar-benar lulus semuanya.
