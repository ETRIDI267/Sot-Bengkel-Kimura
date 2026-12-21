# Product Requirements Document (PRD) — Backend KIMURA SPK

- **Nama Sistem:** Backend API Sistem Pendukung Keputusan Pemilihan Supplier Sparepart Bengkel Kimura
- **Metode SPK:** Simple Additive Weighting (SAW)
- **Teknologi Backend:** Node.js, Express.js
- **Database:** MySQL (MariaDB kompatibel)
- **Akses Database:** Raw SQL dengan `mysql2/promise` (**Murni Tanpa ORM**)
- **Autentikasi:** JSON Web Token (JWT) & bcryptjs
- **Format Pertukaran Data:** JSON (RESTful API)
- **Versi:** 1.0 (Source of Truth)

---

## 1. Latar Belakang & Tujuan
Bengkel Kimura Motorindo membutuhkan sistem backend yang handal, cepat, dan terpusat untuk menyimpan data supplier, kriteria penilaian, matriks evaluasi, serta melakukan komputasi matematis metode Simple Additive Weighting (SAW) secara aman di sisi server (*server-side calculation*).

Backend ini bertindak sebagai penyedia API (*API Provider*) utama yang melayani aplikasi front-end React.js yang telah dibangun sebelumnya, menggantikan penyimpanan sementara *LocalStorage*.

---

## 2. Pengguna Sistem (User Roles)
1. **Admin Bengkel:**
   - Mengelola data supplier (Tambah, Lihat, Ubah, Hapus).
   - Mengelola kriteria evaluasi (Benefit/Cost dan nilai bobot).
   - Memasukkan dan mengubah nilai penilaian supplier.
   - Menjalankan audit perhitungan SAW.
2. **Pemilik Bengkel (Owner):**
   - Melihat dashboard ringkasan eksekutif.
   - Melihat hasil akhir perankingan supplier terbaik.
   - Mengakses dan mencetak laporan rekomendasi pemilihan supplier.

---

## 3. Ruang Lingkup Fungsional Backend

### 3.1. Modul Autentikasi & Otorisasi
- Login dengan verifikasi username dan hash password (`bcryptjs`).
- Penerbitan access token berbasis JWT (JSON Web Token) dengan masa berlaku (misal: 1x24 jam).
- Middleware verifikasi token (`authMiddleware`) untuk melindungi endpoint privat.
- Endpoint profil pengguna yang sedang login (`/api/auth/me`).

### 3.2. Modul Pengelolaan Supplier (Alternatif $A_i$)
- Menampilkan seluruh supplier dengan dukungan filter pencarian (*search by name, code, contact, address*).
- Menambah supplier baru dengan generate kode otomatis atau manual (`SUP-01`, `SUP-02`, dst).
- Mengubah detail supplier yang sudah ada.
- Menghapus supplier dengan penghapusan kaskade (*cascade delete*) pada data penilaian terkait.

### 3.3. Modul Pengelolaan Kriteria ($C_j$) & Bobot ($W_j$)
- Menampilkan daftar kriteria penilaian.
- Menambah kriteria baru dengan tipe:
  - `benefit` (makin tinggi nilai, makin baik)
  - `cost` (makin rendah nilai, makin baik)
- Mengubah atribut kriteria.
- Mengubah bobot secara massal (*bulk update weights*) dengan validasi ketat: **Total bobot seluruh kriteria aktif wajib tepat 100%**.
- Menghapus kriteria dengan penghapusan nilai kaskade.

### 3.4. Modul Penilaian Supplier (Matriks Keputusan $X$)
- Menampilkan matriks penilaian lengkap ($m$ supplier $\times$ $n$ kriteria).
- Memperbarui nilai per sel individu (`supplier_id`, `criterion_id`, `score`).
- Menyimpan matriks penilaian secara massal (*batch save*).
- Mengisi nilai standar default jika ada sel yang kosong.
- Reset data ke kondisi demo bawaan (*seed reset*).

### 3.5. Modul Mesin Perhitungan SAW (Core Engine)
Backend mengeksekusi perhitungan matematis SAW:
1. **Pembentukan Matriks Keputusan ($X$):**
   $$X = \begin{bmatrix} x_{11} & x_{12} & \dots & x_{1n} \\ x_{21} & x_{22} & \dots & x_{2n} \\ \vdots & \vdots & \ddots & \vdots \\ x_{m1} & x_{m2} & \dots & x_{mn} \end{bmatrix}$$
2. **Penentuan Nilai Ekstrem:**
   - Untuk Benefit: $\max(x_j)$
   - Untuk Cost: $\min(x_j)$
3. **Normalisasi Matriks ($R$):**
   - Kriteria Benefit: $r_{ij} = \frac{x_{ij}}{\max(x_j)}$
   - Kriteria Cost: $r_{ij} = \frac{\min(x_j)}{x_{ij}}$
4. **Vektor Bobot Ternormalisasi ($W$):**
   - $w_j = \frac{\text{bobot}_j}{100}$
5. **Perhitungan Nilai Preferensi ($V_i$):**
   - $V_i = \sum_{j=1}^{n} (w_j \times r_{ij})$
6. **Perangkingan:**
   - Pengurutan nilai $V_i$ dari yang terbesar ke terkecil.
   - Penanganan nilai seri (*tie-breaking*) secara adil.
   - Penentuan peringkat #1 sebagai rekomendasi prioritas utama.

### 3.6. Modul Dashboard & Laporan
- Ringkasan metrik dashboard (jumlah supplier, kriteria, status bobot, dan supplier ranking #1).
- Rekapitulasi laporan lengkap untuk kebutuhan cetak formal.

---

## 4. Arsitektur & Teknologi

| Komponen | Spesifikasi / Library | Keterangan |
| :--- | :--- | :--- |
| **Runtime** | Node.js (v18+) | JavaScript Runtime |
| **Framework** | Express.js | Web framework minimalis & cepat |
| **Database** | MySQL 8.x / MariaDB 10.x | Relational Database Management System |
| **DB Client** | `mysql2/promise` | Driver MySQL resmi tanpa ORM |
| **Pola Kueri** | Parameterized Raw SQL (`?`) | Mencegah celah SQL Injection |
| **Keamanan Auth** | `jsonwebtoken`, `bcryptjs` | Enkripsi sandi & otentikasi stateless |
| **Keamanan HTTP** | `cors`, `helmet`, `express-rate-limit` | Proteksi request cross-origin & brute force |
| **Konfigurasi** | `dotenv` | Manajemen variabel lingkungan (`.env`) |

---

## 5. Aturan Non-Fungsional & Keamanan (Non-Functional Requirements)

1. **Tanpa ORM (Strict):** Seluruh interaksi database wajib menggunakan kueri SQL murni (*raw SQL*) melalui prepared statements `pool.execute(sql, [params])`. Dilarang menggunakan Sequelize, Prisma, TypeORM, atau Mongoose.
2. **Validasi Input:** Setiap data masuk divalidasi tipe data, batas nilai (skor 0–100, bobot > 0, total 100%), serta sanitasi string.
3. **Format Respons Standar:**
   ```json
   {
     "success": true,
     "message": "Pesan status deskriptif",
     "data": { ... }
   }
   ```
   Format error:
   ```json
   {
     "success": false,
     "message": "Pesan error spesifik",
     "error": "Detail pesan teknis jika mode development"
   }
   ```
4. **CORS Friendly:** Mengizinkan domain front-end (misal: `http://localhost:5173` atau domain Vercel).
