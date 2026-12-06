# Laporan Pekerjaan: Fase 1 — Perancangan & Implementasi Database (MySQL)

**Proyek:** Website & Sistem Pemesanan Cepat Sewa Alat Berat (Crane & Forklift) Terintegrasi WhatsApp Bot — PT. Cipta Unggul Lintas Samudra  
**Tanggal:** 6 Desember 2026  
**Status:** Selesai & Terverifikasi (`PASS`)

---

## 1. Perancangan & Dokumentasi Issue (`issue.md`)
- Membuat file `issue.md` di root repositori berdasarkan:
  - `docs/PRD v1.1 Website & WA Bot Sewa Alat Berat.md`
  - `rules/2.Aturan Pembuatan dan Pengelolaan DataBase.md`
- Menyelaraskan rancangan draf PRD Lampiran B terhadap aturan database:
  - Menetapkan `id` (`BIGINT UNSIGNED AUTO_INCREMENT`) sebagai Primary Key pada seluruh 10 tabel (termasuk `bot_sessions`, dengan `phone_number` menjadi `UNIQUE NOT NULL`).
  - Menyeragamkan penamaan Foreign Key menjadi `[nama_tabel_tunggal]_id` (`unit_id`, `area_id`, `user_id`, `order_id`, `bot_question_id`).
  - Menormalisasi `orders.answers_json` menjadi tabel `order_answers` (3NF) serta mempertahankan `bot_sessions.answers_json` sebagai denormalisasi terukur untuk buffer sementara sesi chat WA.
  - Melengkapi `created_at` dan `updated_at` pada seluruh 10 tabel, serta `deleted_at` (*soft delete*) pada 9 tabel master dan transaksi.
  - Menetapkan tipe `DECIMAL(15, 2)` untuk `quoted_price` dan `dp_amount`.

---

## 2. Pengajuan GitHub Issues (`DB-01` s.d. `DB-07`)
Membuat label `database` dan 7 GitHub Issues pada repository `AfriRamadhanKamil/Cipta_Unggul_Samudra`:
1. `#1` — `[DB-01] Persetujuan Skema & Checklist Aturan Database (Schema-First Gate)`
2. `#2` — `[DB-02] Setup MySQL Lokal, .gitignore, dan Inisialisasi Proyek Database (backend/)`
3. `#3` — `[DB-03] Implementasi backend/prisma/schema.prisma (10 Model & Relasi)`
4. `#4` — `[DB-04] Pembuatan & Inspeksi File Migrasi SQL Pertama (init_database)`
5. `#5` — `[DB-05] Pembuatan Seeder Data Awal PRD (backend/prisma/seed.js)`
6. `#6` — `[DB-06] Helper Koneksi Singleton, Pola Query Aman & Transaksi ACID`
7. `#7` — `[DB-07] Pengujian Verifikasi End-to-End Database & Checklist Handover`

---

## 3. Implementasi Layer Database (`DB-01` s.d. `DB-07`)

### A. Setup Proyek & Konfigurasi (`DB-02`)
- Membuat `.gitignore` (mengabaikan `node_modules/`, `.env`, `.env.local`, dll.).
- Membuat `docker-compose.yml` untuk MySQL 8.0 (`utf8mb4_unicode_ci`).
- Menginisialisasi `backend/package.json` dengan dependensi database saja: `@prisma/client@6`, `prisma@6`, `dotenv`, dan `bcryptjs`.
- Membuat `backend/.env.example` dan `backend/.env` yang terhubung ke MySQL lokal XAMPP (`cipta_unggul_db` di `localhost:3306`).

### B. Skema & Migrasi Prisma (`DB-03` & `DB-04`)
- Mengimplementasikan 10 model dan 4 enum (`UserRole`, `UnitCategory`, `BotSessionState`, `OrderStatus`) di `backend/prisma/schema.prisma` dengan `@@map`, `@map`, `@db.UnsignedBigInt`, `@@index`, dan relasi `onDelete`/`onUpdate` eksplisit.
- Menjalankan `npx prisma format`, `npx prisma validate`, dan `npx prisma generate` (sukses).
- Membuat migrasi `backend/prisma/migrations/20261205200803_init_database/migration.sql`, menambahkan `DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0)` pada seluruh kolom `updated_at`, dan menerapkannya ke MySQL (`npx prisma migrate status` -> `Database schema is up to date!`).

### C. Seeder Data Awal (`DB-05`)
- Membuat `backend/prisma/seed.js` secara idempoten (`upsert`) berisi:
  - 1 akun admin (`SUPER_ADMIN`) dengan password ter-hash `bcryptjs` (cost 12).
  - 4 unit armada (`Forklift 3 Ton`, `Forklift 5 Ton`, `Mobile Crane 25 Ton`, `Mobile Crane 50 Ton`).
  - 11 wilayah (`5` cakupan utama Bandung Raya + `6` tautan cabang kota lain).
  - 5 pertanyaan aktif `bot_questions`.
  - 3 dokumentasi lapangan, 4 logo merek, 4 FAQ, serta 1 contoh `orders` + 5 `order_answers` dalam transaksi.
- Menjalankan `npx prisma db seed` sebanyak 2 kali berturut-turut tanpa error.

### D. Helper Transaksi ACID & Verifikasi (`DB-06` & `DB-07`)
- Membuat `backend/src/config/prisma.js` (singleton `PrismaClient` & `disconnectPrisma()`).
- Membuat `backend/src/db/order_transaction_helper.js` (query dengan `select` eksplisit, filter `deletedAt: null`, *soft delete*, dan transaksi ACID `finalizeBotSessionToOrder`).
- Membuat dan menjalankan `backend/scripts/verify-db.js` (`npm run db:verify`) dengan hasil seluruh 4 pengujian **PASS**:
  1. Koneksi MySQL & jumlah data seed pada 10 tabel valid.
  2. Explicit `select` tidak mengekspos `passwordHash`.
  3. *Soft delete* berfungsi dan terfilter dari query aktif.
  4. Transaksi ACID *rollback* (saat simulasi error) dan *commit* berjalan sempurna.

---

## 4. Fase 2 — Perancangan & Implementasi Endpoint Autentikasi (`AUTH-01` s.d. `AUTH-07`)

### A. Perancangan `issue.md` & Pengajuan GitHub Issues (`#9` s.d. `#15`)
- Menyusun `issue.md` berdasarkan `docs/PRD v1.1 Website & WA Bot Sewa Alat Berat.md` dan `rules/3.Aturan Endpoint Autentikasi.md`.
- Membuat label `auth` dan 7 GitHub Issues pada repository `AfriRamadhanKamil/Cipta_Unggul_Samudra`:
  1. `#9` — `[AUTH-01] Migrasi Penambahan Tabel refresh_tokens & auth_logs`
  2. `#10` — `[AUTH-02] Setup Paket Auth, Validasi Env & Bootstrap Express Minimal`
  3. `#11` — `[AUTH-03] Repository Autentikasi (auth.repository.js) & DTO Aman`
  4. `#12` — `[AUTH-04] Validator Input, Rate Limiter & Service Autentikasi`
  5. `#13` — `[AUTH-05] Middleware authenticate (401) & authorizeRoles (403)`
  6. `#14` — `[AUTH-06] Controller (auth.controller.js) & Routes (/api/v1/auth/*)`
  7. `#15` — `[AUTH-07] Pengujian Otomatis End-to-End Autentikasi & Kebersihan Audit Log`

### B. Implementasi & Verifikasi (`AUTH-01` s.d. `AUTH-07`)
- **Migrasi DB (`AUTH-01`):** Menambahkan enum `AuthAction` serta model `RefreshToken` (`refresh_tokens`) dan `AuthLog` (`auth_logs`) ke `backend/prisma/schema.prisma`, lalu menerapkan migrasi `backend/prisma/migrations/20261205204145_add_auth_tables/migration.sql` ke MySQL (`Database schema is up to date!`).
- **Bootstrap & Keamanan (`AUTH-02`):** Memasang `express`, `jsonwebtoken`, `zod`, `cookie-parser`, `express-rate-limit`, `helmet`, `cors`, dan `supertest`; membuat `backend/src/config/env.js` (validasi `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` min 32 karakter), `backend/src/middlewares/error_handler.js`, `backend/src/app.js`, dan `backend/src/server.js`.
- **Repository & Service (`AUTH-03` & `AUTH-04`):** Membuat `backend/src/utils/user_dto.js` (`toSafeUserDto` dengan konversi `BigInt` -> `String` tanpa `passwordHash`), `backend/src/repositories/auth.repository.js`, `backend/src/validators/auth.validator.js`, `backend/src/middlewares/rate_limiter.js` (5 req/menit per IP), `backend/src/utils/token.js` (JWT + SHA-256), dan `backend/src/services/auth.service.js` (anti user enumeration `"Email atau password salah"`, rotasi token ACID + deteksi *token reuse*, serta audit log `auth_logs`).
- **Middleware, Controller & Routes (`AUTH-05` & `AUTH-06`):** Membuat `backend/src/middlewares/authenticate.js` (`401`), `backend/src/middlewares/authorize.js` (`403`), `backend/src/controllers/auth.controller.js` (cookie `HttpOnly; SameSite=Strict`), dan `backend/src/routes/auth.routes.js` (`/api/v1/auth/{register,login,refresh,logout,me}`).
- **Pengujian (`AUTH-07`):** Menjalankan `npm.cmd run db:verify` (4/4 `PASS`) dan `npm.cmd run auth:verify` (`backend/scripts/verify-auth.js` — 9/9 `PASS`).

---

## 5. Fase 3 — Perancangan & Implementasi Backend REST API (`BE-01` s.d. `BE-08`)

### A. Perancangan `issue.md` & Pengajuan GitHub Issues (`#17` s.d. `#24`)
- Menyusun `issue.md` berdasarkan `docs/PRD v1.1 Website & WA Bot Sewa Alat Berat.md` dan `rules/4.Aturan Backend.md`.
- Membuat label `backend` dan 8 GitHub Issues pada repository `AfriRamadhanKamil/Cipta_Unggul_Samudra`:
  1. `#17` — `[BE-01] Migrasi Penambahan Tabel idempotency_keys & wa_notification_jobs`
  2. `#18` — `[BE-02] Fondasi Backend (Structured Logger, Correlation ID, Response Helper, Pagination & Health Check)`
  3. `#19` — `[BE-03] Upload Gambar Aman (multer + Validasi Magic Bytes, Max 5MB)`
  4. `#20` — `[BE-04] Modul Katalog Unit (units) & Wilayah Layanan (areas)`
  5. `#21` — `[BE-05] Modul Konten Website (documentations, brand_logos, faqs) & Pertanyaan Bot (bot_questions)`
  6. `#22` — `[BE-06] Modul Pesanan (orders), Idempotency-Key & Background Job Outbox (BOT-04)`
  7. `#23` — `[BE-07] Hardening Keamanan Produksi, Rate Limiting API & Kontrak Status WA Bot (ADM-07)`
  8. `#24` — `[BE-08] Unit Test Service (DI Mock) & Pengujian Terintegrasi End-to-End Backend`

### B. Implementasi & Verifikasi (`BE-01` s.d. `BE-08`)
- **Migrasi Pendukung (`BE-01`):** Menambahkan `IdempotencyKey` (`idempotency_keys`) dan `WaNotificationJob` (`wa_notification_jobs`) ke `backend/prisma/schema.prisma`, serta menerapkan migrasi `backend/prisma/migrations/20261206044045_add_backend_support_tables/migration.sql` (`Database schema is up to date!`).
- **Fondasi & Health Check (`BE-02`):** Membuat `logger.js`, `request_context.js` (`X-Request-Id`), `api_response.js`, `pagination.js` (`limit <= 100`, whitelist `sort_by`), `dto.js`, memperbarui `error_handler.js` (menjaga kompatibilitas `/api/v1/auth/*`), dan menambahkan `GET /health` + `GET /api/v1/health`.
- **Upload Gambar Aman (`BE-03`):** Memasang `multer` (batas `5MB`), validasi *magic bytes* buffer asli (`file_signature.js` untuk JPEG/PNG/WebP), `POST /api/v1/admin/uploads`, serta static serving `/uploads` (`X-Content-Type-Options: nosniff`).
- **Modul Bisnis & Konten (`BE-04` & `BE-05`):** Mengimplementasikan arsitektur berlapis (`repository` → `service` dengan *Dependency Injection* → `validator` Zod `.strict()` → `controller` → `routes`) untuk `units`, `areas`, `documentations`, `brand_logos`, `faqs`, dan `bot_questions` (termasuk `PATCH /api/v1/admin/bot-questions/order` dalam `prisma.$transaction`).
- **Pesanan, Idempotency, Outbox & Hardening (`BE-06` & `BE-07`):** Mengimplementasikan `POST /api/v1/orders` (`Idempotency-Key`), daftar/detail/status pesanan admin bebas N+1, antrean non-blocking `wa_notification.worker.js`, validasi `CORS_ORIGIN` non-wildcard di production, `apiRateLimiter`, serta kontrak status WA Bot (`GET /api/v1/admin/wa-bot/status`, `POST /api/v1/admin/wa-bot/sessions`).
- **Pengujian (`BE-08`) & Pull Request:**
  - `npm.cmd run test:unit` (`2/2 PASS`), `npm.cmd run db:verify` (`4/4 PASS`), `npm.cmd run auth:verify` (`9/9 PASS`), `npm.cmd run backend:verify` (`8/8 PASS`).
  - Seluruh pekerjaan di-commit ke branch `backend` (`2f721ea`) dan diajukan melalui Pull Request `#25` (`backend` → `main`).
