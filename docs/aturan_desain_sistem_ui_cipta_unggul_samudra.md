# Aturan Desain (Design System) — Website & Booking Sewa Crane & Forklift
**Referensi Proyek:** PT. Cipta Unggul Lintas Samudra (`sewa-crane-forklift-bandung-fajar`)
**Cakupan Halaman:** Landing Page Utama, Form Konsultasi / Booking WhatsApp, Katalog Unit, & Dashboard Admin

---

## 1. Layout (Tata Letak & Grid Halaman)

Aturan kerangka penempatan elemen, lebar maksimal kontainer, jarak antar bagian (*spacing*), dan pembagian kolom agar tampilan tetap proporsional, kokoh, dan responsif di perangkat *mobile* maupun *desktop*.

### A. Container & Grid System
* **Lebar Maksimal Konten (*Container*):** `1280px` (`max-w-7xl`) berada di tengah layar (`mx-auto`).
* **Padding Tepi Layar (*Container Margin*):**
  * **Mobile (`< 768px`):** `16px` (`px-4`) di sisi kiri dan kanan.
  * **Tablet (`768px – 1024px`):** `24px` (`px-6`).
  * **Desktop (`> 1024px`):** `32px` (`px-8`).
* **Sistem Grid Kolom:**
  * **Hero & Booking Section:** `1 kolom` di Mobile, `2 kolom asimetris` (`7 kolom` konten utama + `5 kolom` *Booking Card* `KONSULTASI KEBUTUHAN UNIT`) di Desktop.
  * **Katalog Unit (`02 / PILIHAN UNIT`):** `1 kolom` di Mobile, `2 kolom` di Tablet (`md:grid-cols-2`), `4 kolom` atau `2x2 grid` di Desktop (`lg:grid-cols-2` / `xl:grid-cols-4`) untuk 4 kategori utama (*Forklift, Mobile Crane, Foco Crane, Forklift Elektrik*).
  * **Kebutuhan Pekerjaan (`03 / KEBUTUHAN PEKERJAAN`):** `1 kolom` di Mobile, `3 kolom` di Desktop (`lg:grid-cols-3` — *Gudang & distribusi, Konstruksi & lifting, Industri & pemindahan mesin*).
  * **Area Layanan (`04 / AREA LAYANAN`):** `1 kolom` di Mobile, `2 kolom` di Tablet, `4 kolom` di Desktop (`lg:grid-cols-4` — *Kota Bandung, Cimahi, Kabupaten Bandung, Bandung Barat*).
  * **Alur Penyewaan (`06 / ALUR PENYEWAAN`):** `1 kolom` di Mobile, `3 kolom` horizontal di Desktop (`lg:grid-cols-3` — langkah `01 /`, `02 /`, `03 /`).
  * **Dokumentasi Alat (`07 / DOKUMENTASI ALAT`):** *Masonry* atau grid `2 kolom` di Mobile, `3–4 kolom` di Desktop.
  * **Dashboard Admin:** *Fixed Sidebar* di sisi kiri selebar `256px` (`w-64`) dan area konten utama fleksibel (`flex-1`).

### B. Skala Jarak (*Spacing System*)
Menggunakan kelipatan dasar **8px** untuk menjaga ritme visual yang konsisten:
* **Jarak Antar Section (*Vertical Section Padding*):** `48px` (`py-12`) di Mobile dan `64px – 80px` (`py-16` / `py-20`) di Desktop.
* **Jarak Antar Kartu (*Grid Gap*):** `16px` (`gap-4`) di Mobile dan `24px` (`gap-6`) di Desktop.
* **Jarak Internal Elemen Form & Kartu:** `12px` (`gap-3`) antar kolom input dan `20px – 24px` (`p-5` / `p-6`) untuk padding dalam kartu.

---

## 2. Warna (Color Tokens & Aturan Pemakaian)

Palet warna dirancang dengan karakter **Industrial Heavy-Duty** yang tegas, terpercaya, dan mengarahkan fokus pengguna langsung ke konversi konsultasi WhatsApp.

### A. Brand & Accent Colors
* **Primary Brand (Industrial Amber / Kuning Alat Berat):**
  * Default: `#F59E0B` (`amber-500`) — Digunakan untuk penanda nomor section (`02 /`, `03 /`), aksen garis/border aktif, ikon highlight, dan tombol aksi utama non-WhatsApp.
  * Hover / Pressed: `#D97706` (`amber-600`).
  * Soft Tint (Latar Badge/Highlight): `#FEF3C7` (`amber-100`) dengan teks `#92400E` (`amber-800`).
* **Dark Industrial (Hitam Baja / Slate Gelap):**
  * Primary Dark: `#0F172A` (`slate-900`) — Digunakan untuk latar *Hero Section*, *Header/Navbar* gelap, *Sidebar Admin*, dan *Footer*.
  * Secondary Dark: `#1E293B` (`slate-800`) — Digunakan untuk kartu atau kontainer di atas latar gelap.

### B. Neutral Colors (Permukaan, Garis, & Teks)
* **Background Halaman Utama:** `#F8FAFC` (`slate-50`) dan `#FFFFFF` (bergantian antar section untuk memisahkan hierarki konten).
* **Surface / Card Background:** `#FFFFFF` (Putih bersih untuk *Booking Card*, *Unit Card*, dan *FAQ Accordion*).
* **Border / Garis Pemisah:** `#E2E8F0` (`slate-200`) untuk garis kartu tipis, serta `#CBD5E1` (`slate-300`) untuk garis tepi kolom input.
* **Teks Utama (Heading):** `#0F172A` (`slate-900`) di atas latar terang, dan `#F8FAFC` (`slate-50`) di atas latar gelap.
* **Teks Body / Deskripsi:** `#334155` (`slate-700`) untuk paragraf utama.
* **Teks Sekunder / Keterangan / Disclaimer:** `#64748B` (`slate-500`) untuk catatan teknis seperti *"Unit dan jadwal mengikuti konfirmasi marketing"*.

### C. Semantic & Conversion Colors
* **WhatsApp Action / Available Status:**
  * Default: `#25D366` (Hijau WhatsApp) — Digunakan secara eksklusif untuk tombol CTA utama (*"Lanjut ke WhatsApp ↗"*, *"Konsultasi Forklift ↗"*, *Floating WA Button*) serta badge status unit `Tersedia`.
  * Hover: `#1EBE5D`.
* **Warning / Menunggu Konfirmasi:** `#F59E0B` (Kuning Amber).
* **Error / Validasi Form Wajib (`*`):** `#DC2626` (`red-600`) untuk tanda bintang wajib diisi dan pesan error validasi.

---

## 3. Tipografi (Aturan Skala Font Seluruh Halaman)

Menggunakan kombinasi font yang modern, tegas, namun tetap mudah dibaca untuk spesifikasi teknis maupun tabel admin:
* **Font Heading & Nomor Section:** `Plus Jakarta Sans` (karakter geometris kokoh untuk judul industrial).
* **Font Body, Form, & Spesifikasi:** `Inter` (keterbacaan tinggi di layar kecil dan formulir panjang).

| Peran Teks | Font Family | Ukuran Desktop | Ukuran Mobile | Ketebalan | Line-Height | Penggunaan di Halaman |
| --- | --- | --- | --- | --- | --- | --- |
| **H1 (Hero Title)** | Plus Jakarta Sans | `44px` (`2.75rem`) | `30px` (`1.875rem`) | `ExtraBold (800)` | `1.15` | Judul utama: *"Sewa Crane dan Forklift Bandung."* |
| **Section Eyebrow** | Plus Jakarta Sans | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `Bold (700)` | `1.4` | Label berpenomoran: `02 / PILIHAN UNIT`, `03 / KEBUTUHAN PEKERJAAN` (`tracking-wider`, uppercase) |
| **H2 (Section Title)** | Plus Jakarta Sans | `32px` (`2rem`) | `24px` (`1.5rem`) | `Bold (700)` | `1.25` | Sub-judul tiap bagian: *"Pilih alat dari jenis pekerjaannya."* |
| **H3 (Card & Form Title)** | Plus Jakarta Sans | `20px` (`1.25rem`) | `18px` (`1.125rem`) | `SemiBold (600)` | `1.35` | Judul form booking, nama unit (*Forklift, Mobile Crane*), nama area layanan |
| **Subtitle / Kapasitas** | Inter | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `SemiBold (600)` | `1.4` | Highlight kapasitas alat (misal: *"3–15 ton"*, *"Angkut sekaligus lifting"*) |
| **Body Text** | Inter | `16px` (`1rem`) | `15px` (`0.9375rem`) | `Regular (400)` | `1.6` | Deskripsi layanan, penjelasan syarat lokasi/radius, jawaban FAQ |
| **Form Label & Small** | Inter | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `Medium (500)` | `1.45` | Label input (`Unit yang dibutuhkan *`), isi tabel dashboard admin |
| **Caption / Micro-copy** | Inter | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `Regular (400)` | `1.5` | Catatan kaki form (*"Isian dibawa ke WhatsApp..."*), disclaimer, copyright |

---

## 4. Komponen (Aturan Bentuk UI Dasar)

Spesifikasi standar elemen antarmuka yang wajib seragam di halaman publik maupun halaman admin.

### A. Tombol (*Buttons*)
* **Ukuran & Proporsi Standar:** Tinggi `44px` (`h-11`), padding horizontal `20px` (`px-5`), sudut membulat `8px` (`rounded-lg`), ketebalan teks `600 (SemiBold)`, ukuran font `14px–15px`.
* **Variasi Tombol:**
  1. **Primary WhatsApp Button (`Lanjut ke WhatsApp ↗`):**
     * Latar `#25D366`, teks putih `#FFFFFF`, ikon WhatsApp di sisi kiri dan panah `↗` di sisi kanan.
     * Lebar penuh (`w-full`) di dalam kartu form booking dan kartu katalog unit.
  2. **Secondary / Outline Button (`Diskusikan Proyek Bandung ↗`):**
     * Latar transparan atau putih `#FFFFFF`, garis tepi `1.5px solid #0F172A`, teks `#0F172A`. Saat *hover*, latar berubah menjadi `#0F172A` dan teks menjadi `#FFFFFF`.
  3. **Text / Ghost Link (`Lewati form, chat Pak Fajar langsung`):**
     * Tanpa latar belakang, teks `#334155` dengan garis bawah tipis (`underline underline-offset-4`), berubah menjadi `#25D366` saat di-*hover*.
  4. **Admin Action Buttons:**
     * *Simpan / Tambah:* Latar `#0F172A` teks `#FFFFFF`.
     * *Setujui / Konfirmasi:* Latar `#16A34A` teks `#FFFFFF`.
     * *Hapus / Tolak:* Latar `#DC2626` teks `#FFFFFF`.

### B. Kartu (*Cards*)
* **Booking Card (`#booking` — Konsultasi Kebutuhan Unit):**
  * Latar `#FFFFFF`, garis tepi `1px solid #E2E8F0`, aksen garis atas `4px solid #F59E0B`, sudut membulat `16px` (`rounded-2xl`), padding `24px` (`p-6`), bayangan elevasi sedang (`0 10px 25px -5px rgba(15, 23, 42, 0.08)`).
* **Unit Card (`02 / PILIHAN UNIT`):**
  * Latar `#FFFFFF`, garis tepi `1px solid #E2E8F0`, sudut membulat `12px` (`rounded-xl`), struktur vertikal:
    1. **Media Thumbnail:** Rasio wajib `16:10` atau `4:3` di bagian atas kartu (`object-cover`) dengan sudut atas mengikuti kartu.
    2. **Badge Kapasitas:** Teks sorotan berwarna amber (`#92400E` di atas `#FEF3C7`) tepat di bawah atau di atas judul unit.
    3. **Konten Deskripsi:** Padding `20px` (`p-5`), memisahkan deskripsi kegunaan dan daftar poin parameter teknis yang perlu disiapkan pengguna.
    4. **Footer Kartu:** Tombol CTA WhatsApp spesifik per unit di bagian paling bawah (`mt-auto`) agar tinggi seluruh kartu sejajar.
* **Area & Job Card (`03` & `04`):**
  * Latar `#FFFFFF`, garis tepi `1px solid #E2E8F0`, sudut membulat `12px` (`rounded-xl`), padding `20px` (`p-5`), tanpa gambar (berfokus pada tipografi bersih dan keterbacaan parameter lokasi).

### C. Kolom Input & Form (`#booking` & Dashboard Admin)
* **Struktur Label:** Selalu ditempatkan di atas kolom input (`mb-1.5`), warna `#0F172A`, tanda bintang wajib (`*`) berwarna merah `#DC2626`.
* **Input Field & Select Dropdown:**
  * Tinggi `44px` (`h-11`), padding horizontal `14px` (`px-3.5`), sudut membulat `8px` (`rounded-lg`), latar `#FFFFFF`, teks `14px` `#0F172A`.
  * *Default State:* Garis tepi `1px solid #CBD5E1`.
  * *Focus State:* Garis tepi `2px solid #F59E0B` disertai *ring* lembut `rgba(245, 158, 11, 0.2)`.
  * *Error State:* Garis tepi `1.5px solid #DC2626` dengan pesan bantuan `12px` berwarna `#DC2626` di bawah kolom.
* **Textarea (`Detail pekerjaan`):** Tinggi minimal `96px` (`min-h-[96px]`), padding `12px 14px`, sudut membulat `8px`.
* **Progressive Disclosure (Toggle Opsional):** Tombol ekspansi *"Tambah kapasitas & detail (opsional)"* menggunakan gaya accordion ringan agar formulir awal tetap ringkas (4 kolom utama) namun dapat diperluas saat pengguna ingin mengisi tonase dan detail lapangan.

### D. Accordion FAQ (`08 / PERTANYAAN UMUM`)
* Setiap item pertanyaan dibungkus kontainer dengan garis pemisah bawah `1px solid #E2E8F0` atau kartu putih terpisah (`rounded-xl`).
* Padding vertikal `16px`, judul pertanyaan `16px SemiBold` `#0F172A` dengan ikon chevron/plus di sisi kanan yang berotasi `180deg` saat terbuka.

---

## 5. Detail (Micro-Styling, Navigasi, & Interaksi Kecil)

Sentuhan akhir yang memastikan pengalaman pengguna terasa responsif, informatif, dan bebas kebingungan.

* **Sticky Navigation Header:**
  * Tinggi `64px` (`h-16`), latar semi-transparan gelap (`rgba(15, 23, 42, 0.95)`) dengan efek `backdrop-blur-md`, menempel di atas layar (`sticky top-0 z-40`).
  * Menampilkan logo perusahaan di kiri, 3 tautan navigasi cepat (*Unit, Area, Perusahaan*), dan 1 tombol CTA ringkas (*Konsultasi ↗*) di kanan.
* **Kelengkungan Sudut (*Border Radius Hierarchy*):**
  * `8px` (`rounded-lg`): Input form, select dropdown, tombol standar.
  * `12px` (`rounded-xl`): Kartu unit, kartu wilayah, kartu dokumentasi galeri, item FAQ.
  * `16px` (`rounded-2xl`): Kartu utama Form Booking.
  * `9999px` (`rounded-full`): Badge status/kapasitas kecil dan *Floating WhatsApp Button*.
* **Gaya Ikon (*Iconography*):**
  * Menggunakan paket ikon vektor seragam **Lucide Icons** dengan ketebalan garis `2px` (`stroke-width="2"`) untuk elemen navigasi, chevron FAQ, kalender, dan lokasi, dipadukan dengan ikon resmi **WhatsApp** khusus untuk tombol pemesanan.
* **Transisi & Micro-Interactions:**
  * Semua elemen interaktif (tombol, kartu unit saat *hover*, dan *accordion* FAQ) menggunakan transisi `transition-all duration-200 ease-in-out`.
  * Kartu unit mendapatkan sedikit efek angkat halus (`hover:-translate-y-0.5 hover:shadow-md`) saat diarahkan kursor di desktop.
* **Aksesibilitas & No-JS Fallback:**
  * Menyediakan tautan aksesibilitas *"Lewati ke konten utama"* di bagian paling atas DOM.
  * Menyediakan tautan chat WhatsApp langsung di bawah form sebagai cadangan apabila JavaScript tidak aktif atau pengguna ingin langsung terhubung ke nomor marketing (`0813-1700-0098`).
* **Feedback Sistem (Toast & Status):**
  * Saat form dikirim, tombol menampilkan status transisi singkat (*"Menyiapkan pesan WhatsApp..."*) sebelum membuka tautan `wa.me` dengan format pesan terstruktur.
  * Pada Dashboard Admin, setiap perubahan data unit atau persetujuan jadwal memunculkan notifikasi *toast* di pojok kanan atas selama `3 detik`.