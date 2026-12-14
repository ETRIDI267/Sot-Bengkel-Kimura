# Backend Implementation Plan — KIMURA SPK

- **Proyek:** Backend API SPK Pemilihan Supplier Sparepart Bengkel Kimura
- **Stack:** Node.js, Express.js, MySQL (`mysql2/promise`), Raw SQL (Tanpa ORM)
- **Status:** Panduan Implementasi Bertahap (Step-by-Step)
- **Versi:** 1.0 (Source of Truth)

---

## 1. Struktur Folder Usulan (Struktur Modular Bersih)

```text
sot_backend/
├── config/
│   └── database.js          # Inisialisasi pool koneksi MySQL (mysql2/promise)
├── controllers/
│   ├── authController.js     # Logika login & profil user
│   ├── supplierController.js # CRUD supplier sparepart
│   ├── criteriaController.js # CRUD kriteria & konfigurasi bobot
│   ├── assessmentController.js# Matriks nilai penilaian supplier
│   ├── sawController.js      # Perhitungan SAW & ranking
│   └── dashboardController.js# Metrik ringkasan eksekutif & laporan
├── middlewares/
│   ├── authMiddleware.js     # Verifikasi token JWT
│   └── errorMiddleware.js    # Penanganan error global (try/catch handler)
├── routes/
│   ├── authRoutes.js         # Endpoint /api/auth
│   ├── supplierRoutes.js     # Endpoint /api/suppliers
│   ├── criteriaRoutes.js     # Endpoint /api/criteria
│   ├── assessmentRoutes.js   # Endpoint /api/assessments
│   ├── sawRoutes.js          # Endpoint /api/saw
│   └── dashboardRoutes.js    # Endpoint /api/dashboard & /api/reports
├── services/
│   └── sawEngine.js          # Komputasi matematis SAW murni
├── docs/
│   ├── prd.md
│   ├── implementation_plan.md
│   └── API_SPECH.md
├── kimura_spk.sql            # Skema database & data demo awal
├── agent.md                  # Panduan agen AI & standar kode
├── .env.example              # Template variabel lingkungan
├── package.json              # Konfigurasi dependensi project
└── server.js                 # Entry point aplikasi Express
```

---

## 2. Rincian Langkah Implementasi (Step-by-Step)

### Step 1: Inisialisasi Project & Dependensi
1. Jalankan `npm init -y`.
2. Pasang dependensi utama:
   ```bash
   npm install express mysql2 dotenv cors bcryptjs jsonwebtoken helmet
   ```
3. Pasang dependensi development:
   ```bash
   npm install -D nodemon
   ```
4. Tambahkan `"type": "module"` pada `package.json` untuk mendukung ES Modules (`import`/`export`).
5. Buat berkas `.env` dan `.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=kimura_spk
   DB_PORT=3306
   JWT_SECRET=kimura_spk_super_secret_jwt_key_2026
   JWT_EXPIRES_IN=24h
   CORS_ORIGIN=http://localhost:5173
   ```

---

### Step 2: Konfigurasi Database Pool (Raw SQL via `mysql2/promise`)
Buat file `config/database.js` dengan pola *Connection Pool*:
```javascript
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kimura_spk',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Uji koneksi saat startup
export async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✓ Terhubung ke database MySQL kimura_spk');
    connection.release();
  } catch (error) {
    console.error('✗ Gagal terhubung ke database:', error.message);
    process.exit(1);
  }
}

export default pool;
```

---

### Step 3: Modul Autentikasi & JWT Middleware
1. **`middlewares/authMiddleware.js`**:
   - Membaca header `Authorization: Bearer <token>`.
   - Menggunakan `jwt.verify(token, process.env.JWT_SECRET)`.
   - Menolak request jika token tidak valid atau kadaluarsa (status 401).
2. **`controllers/authController.js`**:
   - Fungsi `login`:
     ```sql
     SELECT id, username, password_hash, name, role FROM users WHERE username = ? LIMIT 1
     ```
   - Membandingkan hash menggunakan `bcrypt.compare(password, user.password_hash)`.
   - Menghasilkan token JWT dengan payload `{ id, username, role }`.

---

### Step 4: Modul CRUD Data Supplier
Implementasikan `controllers/supplierController.js` dengan parameterized SQL:
- **`getAllSuppliers`**:
  ```sql
  SELECT id, code, name, contact, address, notes, created_at FROM suppliers 
  WHERE name LIKE ? OR code LIKE ? ORDER BY id ASC
  ```
- **`createSupplier`**:
  ```sql
  INSERT INTO suppliers (code, name, contact, address, notes) VALUES (?, ?, ?, ?, ?)
  ```
  *Lalu inisialisasi penilaian default (skor 75) di tabel `assessments` untuk semua kriteria aktif.*
- **`updateSupplier`**:
  ```sql
  UPDATE suppliers SET name = ?, contact = ?, address = ?, notes = ? WHERE id = ?
  ```
- **`deleteSupplier`**:
  ```sql
  DELETE FROM suppliers WHERE id = ?
  ```

---

### Step 5: Modul CRUD Data Kriteria & Bobot
Implementasikan `controllers/criteriaController.js`:
- **`getAllCriteria`**:
  ```sql
  SELECT id, code, name, type, weight, description FROM criteria ORDER BY id ASC
  ```
- **`createCriterion`**:
  - Insert ke `criteria`.
  - Inisialisasi nilai awal (75) di `assessments` untuk semua supplier aktif.
- **`updateCriterion`**:
  - Update nama, tipe (`benefit`/`cost`), bobot, dan deskripsi.
- **`deleteCriterion`**:
  - Delete kriteria (relasi di assessments terhapus otomatis via cascade).
- **`bulkUpdateWeights`**:
  - Menerima array `[{ id: 1, weight: 25 }, { id: 2, weight: 30 }, ...]`.
  - Validasi: akumulasi bobot harus tepat 100%.
  - Jalankan transaksi database (`connection.beginTransaction()`) untuk memperbarui semua bobot secara atomik.

---

### Step 6: Modul Penilaian Supplier (Matriks Penilaian)
Implementasikan `controllers/assessmentController.js`:
- **`getMatrix`**:
  - Mengambil data seluruh supplier, kriteria, dan nilai yang tersimpan di `assessments`.
  - Membentuk format respons matriks JSON:
    ```json
    {
      "suppliers": [...],
      "criteria": [...],
      "matrix": {
        "1": { "1": 80, "2": 90, "3": 85, "4": 85 },
        "2": { "1": 70, "2": 85, "3": 90, "4": 80 }
      }
    }
    ```
- **`updateCell`**:
  - Memperbarui atau insert satu sel nilai:
    ```sql
    INSERT INTO assessments (supplier_id, criterion_id, score) VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE score = VALUES(score)
    ```
- **`batchSaveMatrix`**:
  - Menyimpan pembaruan matriks penilaian secara massal menggunakan MySQL multi-insert query.

---

### Step 7: Mesin Kalkulasi SAW di Sisi Server (`services/sawEngine.js`)
Pindahkan logika kalkulasi dari front-end ke backend:
1. Validasi: supplier minimal 1, kriteria minimal 1, total bobot = 100%, seluruh nilai sel terisi > 0.
2. Cari nilai ekstrem per kolom kriteria:
   ```javascript
   const max = Math.max(...columnScores);
   const min = Math.min(...columnScores);
   ```
3. Hitung matriks $R$ ($r_{ij}$):
   - Benefit: $x_{ij} / \max$
   - Cost: $\min / x_{ij}$ (cegah $x_{ij} = 0$)
4. Kalikan dengan bobot $w_j = \text{weight} / 100$ dan jumlahkan menjadi $V_i$.
5. Urutkan dari nilai tertinggi ke terendah, berikan ranking, dan kembalikan audit rincian nilai.

---

### Step 8: Modul Dashboard & Laporan
- **`getDashboardSummary`**:
  - Query hitung jumlah supplier: `SELECT COUNT(*) AS total FROM suppliers`
  - Query hitung kriteria: `SELECT COUNT(*) AS total, SUM(weight) AS total_weight FROM criteria`
  - Jalankan mesin SAW untuk mendapatkan supplier urutan #1.
- **`getReportRecap`**:
  - Format data lengkap siap cetak beserta tanggal rekapitulasi.

---

### Step 9: Error Handling & Middleware Terpusat
- Tangani error 404 (Route Not Found).
- Buat middleware penangkap error global (`errorMiddleware.js`):
  - Error duplikasi data unik (MySQL `ER_DUP_ENTRY`).
  - Error foreign key constraint.
  - Error kalkulasi matematis.

---

### Step 10: Pengujian & Verifikasi Endpoint
- Uji seluruh endpoint menggunakan cURL, Postman, atau Thunder Client.
- Hubungkan dengan front-end React dengan mengganti service penyimpanan `storage.js` menjadi pemanggilan API `fetch('http://localhost:5000/api/...')`.
