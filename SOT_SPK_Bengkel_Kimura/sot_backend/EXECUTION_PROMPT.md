# Prompt Eksekusi Backend — KIMURA SPK

Bertindaklah sebagai **Senior Node.js Backend Engineer & Database Specialist**. Tugas Anda adalah membangun dan mengimplementasikan **Backend RESTful API** untuk proyek **KIMURA SPK (Sistem Pendukung Keputusan Pemilihan Supplier Sparepart Bengkel Kimura Menggunakan Metode Simple Additive Weighting [SAW] Berbasis Web)** secara tuntas, aman, dan siap produksi.

---

## 1. Konteks & Dokumen Acuan (Source of Truth)

Sebelum menulis kode atau membuat file, **BACA DAN PATUHI SECARA MUTLAK** berkas-berkas berikut di folder `sot_backend`:
1. **`agent.md`** — Aturan operasional, arsitektur, dan standar kode.
2. **`docs/prd.md`** — *Product Requirements Document* dan aturan bisnis sistem.
3. **`docs/implementation_plan.md`** — Urutan langkah kerja bertahap.
4. **`docs/API_SPECH.md`** — Kontrak resmi endpoint, request, dan response JSON.
5. **`kimura_spk.sql`** — Skema basis data MySQL dan data awal (seed).

---

## 2. Aturan Wajib & Batasan Keras (CRITICAL RULES)

1. **MURNI TANPA ORM (STRICTLY NO ORM):**
   - **DILARANG** menggunakan Prisma, Sequelize, TypeORM, MikroORM, ataupun Mongoose.
   - Gunakan driver resmi **`mysql2/promise`** dengan pola **Connection Pool**.
   - Seluruh kueri wajib berupa **Raw SQL** yang ditulis secara eksplisit.
2. **KEAMANAN SQL INJECTION (Wajib Parameterized Queries `?`):**
   - Seluruh kueri yang melibatkan variabel input pengguna wajib menggunakan placeholder `?` (`pool.execute(sql, [params])`).
   - **Dilarang keras** menggunakan string concatenation atau template literal (`${...}`) di dalam klausa SQL.
3. **MODERN JAVASCRIPT (ES MODULES):**
   - Gunakan sintaks `import` dan `export` (pastikan `"type": "module"` ada pada `package.json`).
4. **FORMAT RESPONS KONSISTEN (Sesuai `API_SPECH.md`):**
   - Sukses: `{ "success": true, "message": "...", "data": ... }`
   - Gagal: `{ "success": false, "message": "...", "error": ... }`
5. **INTEGRITAS PERHITUNGAN SAW:**
   - Normalisasi Benefit: $r_{ij} = \frac{x_{ij}}{\max(x_j)}$
   - Normalisasi Cost: $r_{ij} = \frac{\min(x_j)}{x_{ij}}$
   - Nilai Preferensi: $V_i = \sum (w_j \times r_{ij})$
   - Pencegahan pembagian dengan nol jika ada nilai 0 pada Cost.
   - Validasi ketat total bobot kriteria wajib tepat 100% sebelum kalkulasi dieksekusi.

---

## 3. Tahapan Pengerjaan Bertahap (Execution Phases)

Kerjakan implementasi backend ini secara teratur mengikuti urutan di bawah ini:

### Fase 1 — Setup Project & Koneksi Database
1. Siapkan `package.json`, pasang dependensi:
   `express`, `mysql2`, `dotenv`, `cors`, `bcryptjs`, `jsonwebtoken`, `helmet`, `nodemon`.
2. Buat file konfigurasi `.env` dari `.env.example`.
3. Buat modul pool database di `config/database.js` menggunakan `mysql2/promise`.
4. Pastikan skema database `kimura_spk.sql` telah diimpor dan terhubung dengan baik saat server pertama kali dijalankan.

### Fase 2 — Server Shell & Modul Autentikasi (`/api/auth`)
1. Buat entry point `server.js` dengan konfigurasi middleware dasar (`cors`, `express.json()`, `helmet`).
2. Buat middleware `middlewares/authMiddleware.js` untuk verifikasi token JWT.
3. Implementasikan `controllers/authController.js` dan `routes/authRoutes.js`:
   - `POST /api/auth/login` (verifikasi hash `bcryptjs` dan return JWT).
   - `GET /api/auth/me` (profil admin terautentikasi).

### Fase 3 — Modul Master Data Supplier & Kriteria
1. **Modul Supplier (`/api/suppliers`):**
   - `GET /api/suppliers` (daftar supplier + pencarian nama/kode).
   - `POST /api/suppliers` (tambah supplier baru & auto-inisialisasi sel nilai di `assessments`).
   - `PUT /api/suppliers/:id` (edit supplier).
   - `DELETE /api/suppliers/:id` (hapus supplier dengan cascade delete).
2. **Modul Kriteria & Bobot (`/api/criteria`):**
   - `GET /api/criteria` (daftar kriteria, tipe Benefit/Cost, bobot, dan validasi total bobot).
   - `POST /api/criteria` (tambah kriteria baru).
   - `PUT /api/criteria/:id` (edit kriteria).
   - `DELETE /api/criteria/:id` (hapus kriteria).
   - `PUT /api/criteria/weights/bulk` (update seluruh bobot secara atomik menggunakan transaksi DB dan validasi total = 100%).

### Fase 4 — Matriks Penilaian & Mesin Kalkulasi SAW di Server
1. **Modul Penilaian (`/api/assessments`):**
   - `GET /api/assessments/matrix` (ambil matriks lengkap $X$).
   - `PUT /api/assessments/cell` (update satu sel nilai via `ON DUPLICATE KEY UPDATE`).
   - `PUT /api/assessments/batch` (simpan pembaruan matriks secara massal).
2. **Modul SAW (`/api/saw`):**
   - Buat service komputasi `services/sawEngine.js`.
   - `GET /api/saw/calculate` (audit langkah matematis: Matriks X, Min/Max ekstrem, Matriks Normalisasi R, Vektor Bobot W, Matriks Terbobot, dan Hasil Ranking terurut).

### Fase 5 — Dashboard, Laporan, & Error Handling
1. **Modul Dashboard & Laporan (`/api/dashboard` & `/api/reports`):**
   - `GET /api/dashboard/summary` (metrik jumlah supplier, kriteria, total bobot, dan supplier ranking #1).
   - `GET /api/reports/recap` (data rekapitulasi formal siap cetak).
2. **Middleware Error Handling:**
   - Tangani error 404 (Route not found).
   - Tangani error global 500 (`errorMiddleware.js`).

---

## 4. Instruksi Pengujian & Validasi

Setelah seluruh kode backend selesai ditulis:
1. Jalankan backend menggunakan perintah: `npm run dev` atau `node server.js`.
2. Lakukan pengujian endpoint menggunakan `curl` atau skrip uji untuk memverifikasi:
   - Login admin berhasil dan menghasilkan token.
   - Endpoint CRUD supplier dan kriteria berfungsi normal.
   - Perhitungan SAW mengembalikan urutan ranking yang identik dengan data demo:
     - **Peringkat #1:** PT Sumber Motor Sejahtera ($V_i \approx 0.9549$).
     - **Peringkat #2:** CV Sentosa Abadi Sparepart ($V_i \approx 0.9466$).

---

## 5. Output Laporan Setelah Pengerjaan Selesai

Berikan laporan akhir yang mencakup:
1. **Daftar Berkas yang Dibuat:** Struktur file backend yang diimplementasikan.
2. **Langkah Menjalankan Server:** Perintah setup database, instalasi dependensi, dan start server.
3. **Hasil Pengujian Endpoint:** Bukti respons API dari endpoint utama (Login, Supplier, Kriteria, dan Kalkulasi SAW).
4. **Panduan Integrasi Front-End:** Panduan singkat menghubungkan frontend React ke backend Express ini.
