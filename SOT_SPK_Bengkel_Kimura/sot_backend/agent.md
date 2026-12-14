# AGENT.MD — Panduan AI Agent & Developer Backend KIMURA SPK

Dokumen ini adalah **Source of Truth (SOT) Pedoman Operasional** bagi seluruh AI Coding Agent maupun Developer manusia yang membangun, memelihara, atau mengembangkan Backend API KIMURA SPK.

---

## 1. Prinsip Utama & Batasan Keras (CRITICAL RULES)

1. **STRICTLY NO ORM (Dilarang Menggunakan ORM):**
   - **JANGAN** pernah memasang atau menggunakan ORM seperti Sequelize, Prisma, TypeORM, MikroORM, ataupun Mongoose.
   - Gunakan driver resmi `mysql2/promise` untuk koneksi langsung ke MySQL / MariaDB.
   - Seluruh kueri database **wajib ditulis dalam bentuk Raw SQL** (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).

2. **Wajib Parameterized Queries (`?`):**
   - Untuk mencegah kerentanan fatal **SQL Injection**, dilarang menggabungkan string kueri secara langsung (*string concatenation / template literal* dengan nilai input user).
   - **BENAR:** `const [rows] = await pool.execute('SELECT * FROM suppliers WHERE id = ?', [id]);`
   - **SALAH:** `const [rows] = await pool.query(\`SELECT * FROM suppliers WHERE id = ${id}\`);`

3. **Integritas Matematis Metode SAW:**
   - Rumus Benefit: $r_{ij} = \frac{x_{ij}}{\max(x_j)}$
   - Rumus Cost: $r_{ij} = \frac{\min(x_j)}{x_{ij}}$
   - Penanganan pembagian dengan nol: Jika $x_{ij} = 0$ pada kriteria Cost, tolak kalkulasi dan kembalikan pesan validasi yang jelas.
   - Validasi bobot: Total bobot kriteria wajib diverifikasi di backend bernilai 100% sebelum kalkulasi SAW dieksekusi.

4. **Karakteristik Arsitektur & Stack:**
   - **Framework:** Express.js
   - **Modul Sistem:** ES Modules (`import`/`export`), bukan CommonJS (`require`).
   - **Format Respons:** Mengikuti standar `API_SPECH.md` (`success`, `message`, `data`, `error`).

---

## 2. Standar Struktur Kode & Pola Penulisan

### 2.1. Pola Koneksi Database (`config/database.js`)
Gunakan connection pool tunggal (`pool`) yang diekspor dan diimpor oleh setiap controller/service:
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

export default pool;
```

### 2.2. Pola Penulisan Controller (Async/Await & Try-Catch)
Setiap method controller wajib membungkus operasi dengan `try/catch` dan meneruskan error tak terduga ke middleware error atau mengembalikan format error standar:
```javascript
import pool from '../config/database.js';

export async function getAllSuppliers(req, res, next) {
  try {
    const searchQuery = req.query.q ? `%${req.query.q.trim()}%` : null;
    let sql = 'SELECT * FROM suppliers';
    let params = [];

    if (searchQuery) {
      sql += ' WHERE name LIKE ? OR code LIKE ? OR contact LIKE ?';
      params = [searchQuery, searchQuery, searchQuery];
    }
    sql += ' ORDER BY id ASC';

    const [rows] = await pool.execute(sql, params);

    return res.status(200).json({
      success: true,
      message: 'Data supplier berhasil diambil',
      data: rows
    });
  } catch (error) {
    next(error);
  }
}
```

### 2.3. Pola Transaksi Database (Atomic Operations)
Saat melakukan operasi massal seperti pembaruan bobot kriteria atau penyimpanan matriks penilaian, gunakan transaksi manual:
```javascript
const connection = await pool.getConnection();
try {
  await connection.beginTransaction();

  for (const item of items) {
    await connection.execute('UPDATE criteria SET weight = ? WHERE id = ?', [item.weight, item.id]);
  }

  await connection.commit();
} catch (error) {
  await connection.rollback();
  throw error;
} finally {
  connection.release();
}
```

---

## 3. Checklist Verifikasi Sebelum Menyelesaikan Tugas

Sebelum melaporkan pekerjaan selesai kepada user, AI Agent wajib memeriksa:
- [ ] Database schema sesuai dengan `kimura_spk.sql`.
- [ ] Tidak ada dependensi ORM yang terpasang di `package.json`.
- [ ] Seluruh endpoint diuji dan mengembalikan format respons sesuai `docs/API_SPECH.md`.
- [ ] Seluruh query database menggunakan parameterized queries (`?`).
- [ ] Logika SAW menghasilkan output ranking yang sama persis dengan modul front-end.
- [ ] Variabel lingkungan sensitif (kunci JWT, password DB) disimpan di `.env`, bukan di hard-code dalam source code.
