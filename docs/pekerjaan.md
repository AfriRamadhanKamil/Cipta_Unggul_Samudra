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
