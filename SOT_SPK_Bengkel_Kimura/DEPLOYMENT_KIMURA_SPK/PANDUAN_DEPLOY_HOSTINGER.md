# PANDUAN DEPLOYMENT MANUAL — KIMURA SPK (HOSTINGER `kimuraspk.my.id`)

> **Penting (Shared Hosting Bersama):**  
> Karena paket Hostinger *Unlimited* digunakan bersama teman sekelas, **JANGAN upload file ke `public_html/` utama akun.**  
> Selalu pilih folder khusus domain Anda:  
> **`domains/kimuraspk.my.id/public_html/`**

---

## 1. Isi Folder `DEPLOYMENT_KIMURA_SPK`
```text
DEPLOYMENT_KIMURA_SPK/
├── frontend/                  # Build React + Vite + .htaccess (siap upload ke Hostinger)
│   ├── .htaccess
│   ├── index.html
│   └── assets/
├── backend/                   # Source Express.js (tanpa node_modules & tanpa .env)
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── services/
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── .env.example
├── database/
│   └── kimura_spk.sql         # Skema 4 tabel + 2 view + data seed awal
├── .env.frontend.example      # Contoh variabel build frontend
├── .env.backend.example       # Contoh variabel runtime backend
└── PANDUAN_DEPLOY_HOSTINGER.md
```

> **Catatan Build Frontend Saat Ini:**  
> Folder `frontend/` saat ini di-build menggunakan URL API placeholder **`https://api.kimuraspk.my.id/api`** (bebas dari `localhost:5000`).  
> Jika URL backend final Anda berbeda (misalnya `https://kimura-api.onrender.com/api`), **wajib build ulang frontend** dengan URL tersebut sebelum upload final (lihat Langkah 3).

---

## 2. Cek Dukungan Node.js di Hostinger (Wajib Dicek Dulu!)
Masuk ke **hPanel Hostinger** → pilih domain **`kimuraspk.my.id`**:
- Paket shared hosting Hostinger (*PHP/HTML/MySQL*) **umumnya TIDAK mendukung server Express.js yang berjalan terus-menerus**.
- Cek apakah di hPanel Anda tersedia menu **Websites → Add Website → Node.js Web App** (atau menu Node.js).
  - **Skenario A (Umum — Tidak Ada Node.js di Hostinger):**
    - **Frontend:** Upload `frontend/` ke Hostinger (`domains/kimuraspk.my.id/public_html/`).
    - **Backend:** Deploy `backend/` ke **Render** *(Free Web Service)* atau Railway.
    - **Database:** Gunakan **MySQL Cloud (Aiven Free / TiDB Cloud Serverless)** — *disarankan dibanding Remote MySQL shared hosting karena IP Render bersifat dinamis dan koneksi cloud sudah mendukung TLS/SSL*.
  - **Skenario B (Jika Paket Hostinger Anda Mendukung Node.js):**
    - **Frontend:** Upload `frontend/` ke `domains/kimuraspk.my.id/public_html/`.
    - **Backend:** Deploy `backend/` di Node.js Web App Hostinger dengan subdomain `api.kimuraspk.my.id`.
    - **Database:** Buat database MySQL langsung di hPanel Hostinger (`DB_HOST=localhost`, `DB_SSL=false`).

---

## 3. Langkah Deployment (Skenario A — Paling Aman & Gratis)

### Langkah 1 — Siapkan Database MySQL
1. Jika ingin membawa **data terbaru dari Laragon lokal** (termasuk supplier tambahan di luar seed awal), ekspor terlebih dahulu dari HeidiSQL/Laragon (`Export database as SQL`: centang *Create tables* + *Data/INSERT*). Jika ingin mulai dari data awal 5 supplier + 4 kriteria, gunakan `database/kimura_spk.sql`.
2. Buat database kosong **`kimura_spk`** di Aiven MySQL / TiDB Cloud Serverless (atau hPanel Hostinger untuk Skenario B).
3. Import file `.sql` **satu kali saja** ke database kosong (jangan jalankan ulang setelah berisi data operasional karena mengandung `DROP TABLE IF EXISTS`).
4. Catat `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`.
5. **Wajib sebelum publik:** ganti password default akun `admin` dan `pemilik` di tabel `users` dengan hash `bcryptjs` baru yang kuat.

### Langkah 2 — Deploy Backend Express.js
1. Upload / hubungkan folder **`backend/`** ke **Render** (`New + → Web Service`):
   - **Root Directory:** `SOT_SPK_Bengkel_Kimura/sot_backend` (jika dari GitHub repo `ETRIDI267/Sot-Bengkel-Kimura`).
   - **Build Command:** `npm install --omit=dev`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/`
2. Isi **Environment Variables** di Render (mengacu ke `.env.backend.example`):
   ```env
   NODE_ENV=production
   PORT=10000
   DB_HOST=<host-mysql-cloud>
   DB_PORT=<port-mysql-cloud>
   DB_USER=<user-mysql-cloud>
   DB_PASSWORD=<password-mysql-cloud>
   DB_NAME=kimura_spk
   DB_SSL=true
   DB_SSL_REJECT_UNAUTHORIZED=true
   JWT_SECRET=<string-acak-minimal-32-karakter>
   JWT_EXPIRES_IN=24h
   LOGIN_RATE_LIMIT_MAX=10
   CORS_ORIGIN=https://kimuraspk.my.id,https://www.kimuraspk.my.id
   ```
   *(Buat `JWT_SECRET` acak di komputer lokal: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.)*
3. Tunggu hingga log menampilkan `✓ Terhubung ke database MySQL: kimura_spk` dan akses `https://<url-backend>/` mengembalikan JSON `{"success":true,...}`.

### Langkah 3 — Build Ulang Frontend (Jika URL Backend ≠ `https://api.kimuraspk.my.id/api`)
Jalankan di root proyek lokal (PowerShell):
```powershell
$env:VITE_API_BASE_URL='https://<url-backend-asli>/api'
.\node_modules\.bin\vite.cmd build --outDir DEPLOYMENT_KIMURA_SPK/frontend --emptyOutDir
```
*(Perintah ini tidak mengubah `.env.local` Anda. Setelah itu pastikan file `.htaccess` tetap ada di `DEPLOYMENT_KIMURA_SPK/frontend/`.)*

### Langkah 4 — Upload Frontend ke Hostinger (`kimuraspk.my.id`)
1. Masuk ke **hPanel Hostinger → File Manager** khusus domain **`kimuraspk.my.id`**.
2. Buka folder **`domains/kimuraspk.my.id/public_html/`**.
   - **Periksa ulang nama domain di path** agar tidak menimpa website teman sekelas.
3. Hapus file bawaan kosong Hostinger (`default.php`) **hanya** di dalam `domains/kimuraspk.my.id/public_html/` jika ada.
4. Upload **seluruh isi** dari `DEPLOYMENT_KIMURA_SPK/frontend/`:
   - `.htaccess`
   - `index.html`
   - folder `assets/` (beserta isi `.css` dan `.js`)
5. Aktifkan **SSL (HTTPS)** di hPanel Hostinger untuk `kimuraspk.my.id`.

### Langkah 5 — Verifikasi Online
1. Buka `https://kimuraspk.my.id/` → pastikan Landing Page tampil rapi dan HTTPS aktif.
2. Refresh halaman di `#dashboard` / `#suppliers` → tidak boleh muncul error `404`.
3. Uji login akun `admin` dan `pemilik`.
4. Uji Dashboard, Data Supplier (cari/CRUD), Kriteria, Bobot, Penilaian, Perhitungan SAW, Ranking, dan Cetak Laporan.
5. Pastikan `pemilik` bisa membaca data tetapi aksi ubah/hapus ditolak backend (`403`).
6. Uji dari browser HP untuk memastikan tampilan Native Mobile berjalan normal.

---

## 4. Routing React Saat di-Refresh
- Aplikasi ini sudah memakai **Hash Routing** (`#landing`, `#login`, `#dashboard`, `#suppliers`, dll.), sehingga ketika di-refresh browser tetap meminta `/index.html` dan tidak error `404`.
- File `.htaccess` tetap disertakan sebagai pengaman tambahan (rewrite ke `/index.html`, paksa HTTPS, blokir directory listing, dan header keamanan dasar).
