# PRD v1.1: Website & Sistem Pemesanan Cepat Sewa Alat Berat (Crane & Forklift) Terintegrasi WhatsApp Bot

*PT. Cipta Unggul Lintas Samudra · Bandung Raya & jaringan kota lain · Versi 1.1 · 6 Desember 2026*

## 1. Problem Statement (Pernyataan Masalah)

Saat ini pemesanan sewa crane dan forklift masih dilayani secara manual melalui chat WhatsApp admin. Akibatnya:

- Calon penyewa sering menunggu lama saat admin sedang sibuk atau di luar jam kerja.
- Informasi ketersediaan unit tidak terpantau secara real-time.
- Data calon penyewa tidak terekam rapi di sistem, sehingga admin kesulitan merekap dan menindaklanjuti.

## 2. Goals (Tujuan yang Ingin Dicapai)

- **Mempercepat respons awal:** calon penyewa langsung dilayani WA Bot otomatis 24 jam melalui tombol WhatsApp kontekstual (per unit, per wilayah, dan floating button).
- **Mengotomatisasi tanya-jawab awal:** WA Bot mengumpulkan data kebutuhan proyek berdasarkan daftar pertanyaan yang diatur admin.
- **Memberi kontrol penuh ke admin:** admin mengatur daftar alat, wilayah layanan, konten website, dan alur pertanyaan WA Bot langsung dari Dashboard Web tanpa mengedit kode.
- **Merapikan proses persetujuan:** seluruh pesanan masuk tercatat di database MySQL sehingga proses approval oleh admin lebih terstruktur sebelum unit dijadwalkan.

## 3. Target User (Target Pengguna)

1. **Calon Penyewa (Pelanggan B2B / Kontraktor / Staf Gudang):** membuka website, melihat spesifikasi Crane/Forklift dan area layanan di Bandung Raya, lalu memesan lewat WhatsApp dengan cepat tanpa proses berbelit.
2. **Admin / Marketing PT. Cipta Unggul Lintas Samudra:** mengelola isi website dan data armada, memperbarui status ketersediaan alat, mengatur pertanyaan WA Bot, serta memverifikasi dan menyetujui pesanan yang masuk di Dashboard Admin.

## 4. User Stories (Cerita Pengguna)

**Dari sisi Penyewa**

- Sebagai **calon penyewa**, saya ingin **klik logo WA langsung pada foto alat yang saya pilih**, supaya **WA Bot otomatis tahu alat mana yang mau saya sewa tanpa saya harus mengetik ulang**.
- Sebagai **calon penyewa**, saya ingin **klik logo WA pada kartu wilayah proyek saya**, supaya **WA Bot langsung mengunci lokasi dan menanyakan kebutuhan unit saya**.
- Sebagai **calon penyewa**, saya ingin **mengklik tombol WA melayang kapan saja saat membaca website**, supaya **saya bisa langsung dipandu memilih jenis alat tanpa mencari kontak**.
- Sebagai **calon penyewa**, saya ingin **mengetik BATAL atau MENU di tengah percakapan**, supaya **saya bisa mengulang dari awal bila salah menjawab**.

**Dari sisi Admin**

- Sebagai **admin**, saya ingin **mengubah daftar pertanyaan WA Bot lewat dashboard**, supaya **saya bisa menyesuaikan informasi yang ditanyakan ke penyewa kapan saja tanpa minta bantuan programmer**.
- Sebagai **admin**, saya ingin **mengubah status unit antara Tersedia dan Sedang Disewa**, supaya **calon penyewa melihat ketersediaan alat yang akurat**.
- Sebagai **admin**, saya ingin **menekan tombol Setujui pada pesanan masuk**, supaya **WA Bot otomatis mengirimkan pesan persetujuan jadwal ke calon penyewa**.
- Sebagai **admin**, saya ingin **menolak atau menjadwalkan ulang pesanan**, supaya **unit yang tidak bisa dipenuhi tidak dijanjikan ke penyewa**.
- Sebagai **admin**, saya ingin **melihat status koneksi WA Bot dan menautkan ulang lewat QR Code**, supaya **bot tetap aktif tanpa bantuan teknis**.

## 5. Functional Requirements (Kebutuhan Fungsional)

Ringkasan: **Website Utama** menampilkan katalog alat, wilayah Bandung Raya, dokumentasi, logo merek, FAQ, serta tombol WA pada foto alat, kartu wilayah, dan pojok kanan bawah. **WA Bot** menerima pesan pemicu dari website, menanyakan pertanyaan berurutan sesuai pengaturan di database, menyimpan jawaban sebagai pesanan, dan mengirim pesan persetujuan saat disetujui admin. **Dashboard Admin** menyediakan login, CRUD seluruh konten, serta tombol Approve/Reject pesanan.

### 5.1 Website Publik (Modul A)

Tata letak berfokus konversi dan responsif untuk mobile maupun desktop.

- **WEB-01 Header & Hero Section:** logo perusahaan, navigasi cepat, badge kepercayaan (kapasitas Crane & Forklift, operator SIO, layanan 24 jam), dan ringkasan layanan area Bandung Raya.
- **WEB-02 Informasi Alat (Katalog Unit):** daftar unit Crane dan Forklift dari database (foto, nama, kapasitas tonase, keterangan teknis, badge status Tersedia / Disewa). Setiap kartu alat punya logo/tombol WA yang membuka WhatsApp dengan teks pemicu khusus alat tersebut, contoh: `Halo Admin, saya ingin menyewa unit [Forklift 3 Ton]`.
- **WEB-03 Kebutuhan Pekerjaan:** kategori penggunaan alat (Gudang & Bongkar Muat, Konstruksi & Lifting, Industri & Pemindahan Mesin) beserta panduan spesifikasi yang dibutuhkan.
- **WEB-04 Wilayah Layanan (Bandung Raya):** 5 kartu wilayah utama: Kota Bandung, Cimahi, Bandung Barat, Bandung Timur, dan Kabupaten Bandung. Setiap kartu punya logo/tombol WA dengan teks pemicu wilayah, contoh: `Halo Admin, saya butuh sewa alat untuk area proyek di [Cimahi]`.
- **WEB-05 Profil Perusahaan:** kredibilitas PT. Cipta Unggul Lintas Samudra, legalitas armada (SILO), dan sertifikasi operator (SIO).
- **WEB-06 Alur Penyewaan:** infografis 4 langkah: 1) Pilih Alat/Wilayah, 2) Isi Data di WA Bot, 3) Verifikasi & Persetujuan Admin, 4) Pengiriman Unit.
- **WEB-07 Dokumentasi Alat & Logo Merek:** galeri foto aktivitas unit di lapangan (social proof) dan deretan logo merek alat berat yang dioperasikan.
- **WEB-08 Pertanyaan Umum (FAQ):** daftar tanya-jawab format accordion seputar syarat sewa, operator, BBM, dan mobilisasi.
- **WEB-09 Footer & Jaringan Cabang Kota Lain:** alamat garasi/pool, kontak resmi, dan tautan website perusahaan untuk kota lain (Jabodetabek, Bekasi, Cikarang, Jakarta, Bogor, Depok).
- **WEB-10 Floating WA Button:** ikon WhatsApp melayang di pojok kanan bawah layar, selalu terlihat saat scroll, terhubung ke menu utama WA Bot.

### 5.2 WA Bot (Modul B)

WA Bot berfungsi sebagai resepsionis digital 24 jam yang terhubung langsung ke database MySQL.

- **BOT-01 Deteksi Pemicu Kontekstual:** bot membaca pesan awal dari website. Dari Floating WA Button, bot mengirim salam dan meminta pelanggan memilih jenis alat (Crane / Forklift). Dari Kartu Alat, bot mengunci pilihan alat lalu masuk ke pertanyaan pertama. Dari Kartu Wilayah, bot mengunci lokasi wilayah lalu menanyakan kebutuhan unitnya.
- **BOT-02 Pertanyaan Dinamis dari Admin:** bot mengambil daftar pertanyaan aktif dari tabel `bot_questions` secara berurutan (misalnya lokasi detail proyek, durasi sewa, estimasi berat beban, tanggal mulai sewa).
- **BOT-03 Penyimpanan Order & Notifikasi Admin:** setelah semua pertanyaan dijawab, bot menyimpan data dengan status `PENDING`, mengirim konfirmasi ke penyewa bahwa data sedang diperiksa, dan meneruskan ringkasan order ke nomor WhatsApp admin.
- **BOT-04 Pesan Persetujuan Otomatis:** saat admin menekan Setujui di dashboard, sistem otomatis memicu bot mengirim konfirmasi persetujuan jadwal beserta rincian penawaran/pembayaran DP kepada penyewa.
- **BOT-05 Perintah Reset / Bantuan:** pelanggan dapat mengetik `BATAL` atau `MENU` kapan saja untuk mengulang sesi dari awal.

### 5.3 Dashboard Admin (Modul C)

Halaman terproteksi login (email dan password) untuk mengelola seluruh konten website dan logika WA Bot.

- **ADM-01 Manajemen Pesanan & Persetujuan:** daftar pesanan masuk dari WA Bot (nama/nomor WA penyewa, alat, wilayah, jawaban detail) dengan tombol Setujui Pesanan (memicu balasan otomatis WA Bot) atau Tolak / Jadwalkan Ulang.
- **ADM-02 Pengaturan Pertanyaan WA Bot:** tambah, edit, hapus, dan urutkan pertanyaan, serta aktifkan/nonaktifkan pertanyaan tertentu.
- **ADM-03 Manajemen Informasi Alat:** CRUD unit Crane & Forklift (foto, nama, kategori, kapasitas tonase, deskripsi) dan toggle status Tersedia / Sedang Disewa.
- **ADM-04 Manajemen Wilayah & Cabang:** CRUD wilayah layanan Bandung Raya (beserta keterangan akses/mobilisasi) dan tautan cabang kota lain di footer.
- **ADM-05 Manajemen Dokumentasi & Logo Alat:** upload foto galeri lapangan (dengan judul/keterangan) dan logo merek alat berat.
- **ADM-06 Manajemen Pertanyaan Umum (FAQ):** CRUD tanya-jawab yang tampil di bagian FAQ website.
- **ADM-07 Status Koneksi WA Bot:** indikator Connected / Disconnected dan tampilan QR Code untuk menautkan ulang perangkat WA.

## 6. Non-Functional Requirements (Kebutuhan Non-Fungsional)

- **Keandalan (Reliability):** WA Bot di Node.js harus berjalan 24 jam penuh tanpa mati sendiri, memakai process manager (PM2) atau Docker di server dengan auto-restart bila terjadi gangguan jaringan.
- **Kecepatan & SEO (Performance):** website utama dibangun dengan Next.js (Server-Side Rendering) agar cepat dibuka di HP, memiliki skor Core Web Vitals yang baik, dan mudah muncul di Google untuk kata kunci lokal seperti Sewa Forklift Bandung dan Sewa Crane Cimahi.
- **Keamanan (Security):** rute `/admin/*` dikunci autentikasi (JWT/Session) agar orang luar tidak bisa mengubah data alat atau menyetujui pesanan, dengan validasi input pada seluruh API untuk mencegah SQL Injection dan XSS.
- **Responsif (Usability):** tampilan website dan dashboard rapi dibuka lewat layar HP maupun laptop.

## 7. Scope (Ruang Lingkup Proyek)

**Termasuk (In-Scope)**

- Pembuatan Website Utama (Next.js) untuk area Bandung Raya, ditambah tautan cabang kota lain.
- Pembuatan Dashboard Admin lengkap, termasuk pengaturan pertanyaan WA Bot.
- Pembuatan Backend (Node.js), database MySQL, serta WA Bot pemesanan dan notifikasi persetujuan admin.

**Tidak Termasuk (Out-of-Scope)**

- Sistem pembayaran otomatis (Payment Gateway seperti Midtrans atau QRIS otomatis).
- Pelacakan GPS posisi truk/crane secara live di peta.
- Pembuatan website terpisah untuk cabang kota lain (hanya berupa tautan di footer).

## Lampiran A. Arsitektur Teknologi

- **Frontend:** Next.js (App Router / SSR untuk SEO lokal Bandung Raya) + Tailwind CSS.
- **Backend & WA Bot Engine:** Node.js (Express.js) + library WhatsApp Gateway (Baileys / WhatsApp Cloud API).
- **Database:** MySQL dengan Prisma ORM atau Sequelize.
- **Infrastruktur:** VPS (Ubuntu Linux) dengan PM2 atau Docker agar Backend dan WA Bot berjalan 24/7.

## Lampiran B. Rancangan Skema Database (MySQL)

1. `users`: id, name, email, password\_hash, role, created\_at
2. `units`: id, name, category (CRANE / FORKLIFT), capacity, description, image\_url, is\_available, created\_at
3. `areas`: id, name, description, is\_main\_coverage (Bandung Raya vs kota lain), external\_url, created\_at
4. `bot_questions`: id, step\_order, question\_text, field\_label, is\_active
5. `bot_sessions`: phone\_number (PK), selected\_unit\_id, selected\_area\_id, current\_step, answers\_json, updated\_at
6. `orders`: id, order\_code, customer\_phone, unit\_id, area\_id, answers\_json, admin\_notes, status (PENDING, APPROVED, REJECTED, COMPLETED), created\_at
7. `documentations`: id, title, image\_url, created\_at
8. `brand_logos`: id, brand\_name, logo\_url
9. `faqs`: id, question, answer, sort\_order

## Lampiran C. Alur Pengguna (End-to-End)

1. Pengunjung membuka website, lalu klik salah satu tombol WA: Floating (pojok kanan bawah), logo WA di foto alat, atau logo WA di kartu wilayah. WhatsApp terbuka dengan teks pemicu yang sesuai.
2. WA Bot membalas otomatis dan menanyakan daftar pertanyaan dari `bot_questions`.
3. Jawaban tersimpan di tabel `orders` dengan status PENDING, dan ringkasan dikirim ke WA Admin.
4. Admin login ke Dashboard Web, mengecek jadwal, lalu klik tombol Setujui.
5. WA Bot mengirim pesan persetujuan ke nomor WA calon penyewa.

## Lampiran D. Tahapan Pengembangan (Milestones)

- **Fase 1 (Setup & Database):** inisialisasi repositori Next.js dan Express.js, perancangan tabel MySQL, autentikasi admin.
- **Fase 2 (Dashboard Admin):** modul CRUD untuk Alat, Wilayah, Pertanyaan Bot, Dokumentasi, Logo Merek, dan FAQ.
- **Fase 3 (Halaman Utama Website):** UI responsif yang menarik data dari API, serta tombol WA dinamis (Floating, Alat, Wilayah).
- **Fase 4 (Integrasi WA Bot & Approval):** logika session WA Bot, pembacaan pertanyaan dinamis dari MySQL, dan fitur persetujuan order dari dashboard.
- **Fase 5 (Testing & Deployment):** uji alur pemesanan end-to-end dan deployment ke VPS produksi.
