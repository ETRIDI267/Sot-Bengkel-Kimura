# DOKUMENTASI SDLC FINAL & AUDIT PROYEK — KIMURA SPK

**Judul Proyek:** Sistem Pendukung Keputusan Pemilihan Supplier Sparepart pada Bengkel Kimura Menggunakan Metode Simple Additive Weighting (SAW) Berbasis Web  
**Mata Kuliah:** Rekayasa Perangkat Lunak (RPL)  
**Repository GitHub:** `https://github.com/ETRIDI267/Sot-Bengkel-Kimura.git`  
**URL Referensi Produksi:** `https://sot-bengkel-kimura-qqio.vercel.app/` `[PERLU VERIFIKASI]`  
**Tanggal Audit:** 24 Desember 2026

> **Catatan Keterbukaan Audit:** Dokumen ini disusun berdasarkan pemeriksaan langsung terhadap source code, skema database, riwayat Git, hasil build, dan unit test yang ada di workspace. Poin yang belum memiliki bukti eksekusi langsung atau berkas pendukungnya tidak tersedia di workspace ditandai **`[PERLU VERIFIKASI]`**.

---

## A. Identitas dan Analisis Proyek

### 1. Latar Belakang
Bengkel Kimura Motorindo membutuhkan pasokan suku cadang (sparepart) yang stabil dari sisi harga, kualitas material, ketersediaan stok (*fast-moving*), dan kecepatan layanan pengiriman. Pemilihan supplier secara manual/intuitif sering menimbulkan keputusan yang subjektif (misalnya hanya mengejar harga murah namun pengiriman lambat atau mutu kurang konsisten) serta tidak memiliki rekam evaluasi yang terukur.

### 2. Identifikasi Masalah
1. Belum ada pembobotan kriteria yang terstandar dan tervalidasi dalam menilai supplier sparepart.
2. Perbandingan antar-supplier dengan kriteria bertipe berlawanan (*Cost* vs *Benefit*) sulit dilakukan secara objektif tanpa normalisasi matematis.
3. Belum adanya dokumentasi hasil penilaian dan laporan rekomendasi resmi yang siap ditinjau oleh pemilik bengkel.

### 3. Rumusan Masalah
1. Bagaimana membangun aplikasi web untuk mengelola data supplier, kriteria, bobot preferensi, dan matriks penilaian secara terstruktur?
2. Bagaimana menerapkan metode *Simple Additive Weighting (SAW)* secara akurat (termasuk penanganan *Benefit*, *Cost*, dan pencegahan pembagian dengan nol)?
3. Bagaimana menyajikan hasil ranking dan laporan rekomendasi supplier yang transparan, aman diakses, dan mudah dicetak?

### 4. Tujuan dan Manfaat
- **Tujuan:** Menghasilkan aplikasi web SPK berbasis arsitektur *Client–Server* (React + Express + MySQL) yang mengimplementasikan metode SAW untuk memeringkat supplier sparepart Bengkel Kimura.
- **Manfaat:** Mempercepat proses evaluasi supplier, mengurangi subjektivitas keputusan pengadaan, menyediakan audit langkah perhitungan SAW, serta menghasilkan laporan formal siap cetak.

### 5. Ruang Lingkup dan Batasan
- **Dalam Ruang Lingkup:** Autentikasi pengguna, manajemen master supplier, manajemen kriteria & bobot (total wajib 100%), input matriks penilaian (skala 1–100), perhitungan SAW, perangkingan + detail rincian, laporan cetak, proteksi navigasi Back/Forward browser, dan auto-logout 60 detik.
- **Di Luar Ruang Lingkup:** Sistem kasir/POS, pencatatan transaksi servis bengkel, manajemen mekanik, inventaris stok gudang penuh, dan akuntansi keuangan.
- **Catatan Data:** 5 supplier dan 4 kriteria awal pada `kimura_spk.sql` berstatus data awal/contoh untuk pengujian sistem dan perlu divalidasi dengan data operasional aktual pemilik Bengkel Kimura `[PERLU VERIFIKASI]`.

### 6. Stakeholder dan Aktor
| Stakeholder / Aktor | Peran dalam Sistem |
| :--- | :--- |
| **Admin Bengkel (`admin`)** | Mengelola data supplier, kriteria, bobot preferensi, matriks penilaian, serta memantau hasil SAW & laporan. |
| **Pemilik Bengkel (`pemilik`)** | Meninjau ringkasan dashboard, hasil ranking, rincian audit SAW, dan mengesahkan laporan keputusan pengadaan. |
| **Tim Pengembang / Mahasiswa** | Merancang, mengimplementasikan, menguji, dan mendokumentasikan sistem untuk tugas mata kuliah RPL. |
| **Dosen Pengampu** | Mengevaluasi kelayakan aplikasi, kecocokan SDLC, dan kelengkapan dokumentasi proyek. |

---

## B. Model SDLC

### 1. Model SDLC yang Terjadi: *Evolutionary Prototyping* (Iteratif)
Berdasarkan riwayat commit Git dan artefak dokumen (`docs/PRD.md`, `docs/IMPLEMENTATION_PLAN.md`, `sot_backend/docs/implementation_plan.md`), proyek ini **tidak** berjalan dengan *Waterfall* murni maupun *Scrum* formal, melainkan menggunakan model **Evolutionary Prototyping (Iteratif)**:
- **Alasan Pemilihan Model:** Kebutuhan awal difokuskan pada validasi cepat antarmuka dan rumus SAW bersama pemilik bengkel dalam bentuk *front-end prototype* (`localStorage` + login simulasi, Step 1–8), lalu berevolusi secara bertahap menjadi sistem *full-stack* dengan REST API, database MySQL, keamanan sesi, dan peningkatan UI/UX tanpa membangun ulang aplikasi dari nol.

### 2. Dokumentasi Tahapan SDLC Aktual
| Fase SDLC | Aktivitas Aktual yang Ditemukan di Proyek | Bukti Artefak |
| :--- | :--- | :--- |
| **1. Planning** | Penentuan topik SPK Supplier Bengkel Kimura, pembagian 8 step front-end dan 10 step backend, serta batasan ruang lingkup. | `docs/PRD.md`, `docs/IMPLEMENTATION_PLAN.md`, `sot_backend/docs/prd.md` |
| **2. Requirement Analysis** | Identifikasi aktor (`admin`, `pemilik`), kebutuhan fungsional 9 modul, aturan bisnis SAW, serta spesifikasi REST API. | `docs/PRD.md`, `sot_backend/docs/API_SPECH.md`, `sot_backend/kimura_spk.sql` |
| **3. Design** | Penyusunan panduan desain SaaS (`docs/UI-GUIDELINE.md`), skema relasional 4 tabel + 2 SQL view, serta arsitektur modular MVC/Service. | `docs/UI-GUIDELINE.md`, `sot_backend/docs/implementation_plan.md`, `sot_backend/kimura_spk.sql` |
| **4. Implementation** | Iterasi 1: Front-end prototype (`c027e9a`). Iterasi 2: Backend Express+MySQL & integrasi API (`4b25db7`). Iterasi 3: Proteksi Back/Forward & Auto-logout 60 detik, Redesign SaaS `#C92335`/`#26364A`, dan Native Mobile UX (`728878d`, `67898c4`, serta edit lokal `Topbar.jsx` & `index.css`). | `src/**`, `sot_backend/**` |
| **5. Testing** | Unit test mesin SAW (`tests/saw.test.js`: 13/13 lulus) dan verifikasi production build Vite (`npm run build`). Uji live end-to-end dengan MySQL/browser & UAT/SUS resmi belum memiliki bukti tersimpan `[PERLU VERIFIKASI]`. | `tests/saw.test.js`, `sot_backend/test_api.js` |
| **6. Deployment** | Terdapat URL referensi Vercel (`https://sot-bengkel-kimura-qqio.vercel.app/`), namun belum ditemukan `vercel.json` atau konfigurasi hosting backend publik di repositori `[PERLU VERIFIKASI]`. | `src/services/api.js`, `sot_backend/.env.example` |
| **7. Maintenance** | Backup branch lokal (`backup/pre-ui-redesign`), pemisahan konfigurasi sensitif ke `.env` (diabaikan `.gitignore`), serta identifikasi item perbaikan minor pasca-audit. | `.gitignore`, `git branch` |

---

## C. Analisis Kebutuhan

### 1. Kebutuhan Fungsional (Aktual di Source Code)
- **FR-01 Autentikasi & Keamanan Sesi:** Login via JWT (`POST /api/auth/login`), validasi sesi (`GET /api/auth/me`), proteksi tombol Back/Forward browser, guard *bfcache*, serta auto-logout 60 detik tanpa aktivitas (`useIdleTimeout.js`).
- **FR-02 Dashboard Eksekutif:** Menampilkan jumlah supplier, jumlah kriteria, status akumulasi bobot, supplier peringkat #1 (`GET /api/dashboard/summary`), daftar kriteria aktif, dan tombol *Muat Ulang Data*.
- **FR-03 Manajemen Supplier:** Lihat, cari (`?q=`), tambah, ubah, dan hapus supplier dengan inisialisasi skor default (75) otomatis untuk seluruh kriteria aktif.
- **FR-04 Manajemen Kriteria:** Lihat, cari, tambah, ubah, dan hapus kriteria bertipe `benefit` atau `cost` beserta inisialisasi skor default pada seluruh supplier.
- **FR-05 Konfigurasi Bobot:** Ubah bobot seluruh kriteria secara massal (`PUT /api/criteria/weights/bulk`), fitur *Bagi Rata*, progress bar akumulasi, dan validasi total harus 100%.
- **FR-06 Matriks Penilaian:** Input skor 1–100 pada matriks `Supplier × Kriteria`, pengisian nilai standar (75), cek kelengkapan baris, dan simpan massal (`PUT /api/assessments/batch`).
- **FR-07 Mesin & Audit SAW:** Perhitungan Matriks Keputusan ($X$), Nilai Ekstrem ($\text{Min}/\text{Max}$), Matriks Ternormalisasi ($R$), Bobot Terbobot, dan Skor Preferensi ($V_i$) (`GET /api/saw/calculate`).
- **FR-08 Hasil Ranking:** Pengurutan dari $V_i$ tertinggi ke terendah, penanganan nilai seri (*tie*), label rekomendasi, dan modal rincian perhitungan per supplier.
- **FR-09 Laporan & Cetak:** Tampilan formal berkop surat, filter (`Semua Supplier` / `Top 3`), kolom tanda tangan Admin & Pemilik, dan cetak via browser (`window.print()`).

### 2. Kebutuhan Nonfungsional
- **NFR-01 Keamanan:** Password di-hash menggunakan `bcryptjs`, autentikasi endpoint write via JWT Bearer (`authMiddleware.js`), proteksi header HTTP dengan `helmet`, CORS terkontrol, dan parameterized raw SQL (`?`) untuk mencegah SQL Injection.
- **NFR-02 Usabilitas & Responsivitas:** Mendukung tampilan Desktop, Tablet, dan Native Mobile (bottom navigation bar, bottom-sheet modal, card-list tabel pada layar `<= 640px`, safe-area viewport).
- **NFR-03 Keandalan Matematis:** Mencegah pembagian dengan nol pada kriteria *Cost*, menolak bobot $\neq 100\%$, dan menggunakan transaksi atomik MySQL (`beginTransaction`/`commit`/`rollback`) saat operasi massal.
- **NFR-04 Maintainability:** Pemisahan jelas antara UI (`src/features`), state/API (`src/context`, `src/services`), hook keamanan (`src/hooks`), dan backend controller/route/service (`sot_backend/`).

### 3. Aktor dan Hak Akses
| Aktor | Hak Akses di Dokumen PRD | Kondisi Aktual di Kode |
| :--- | :--- | :--- |
| **Admin (`admin`)** | Akses penuh seluruh modul & CRUD | Login JWT valid; dapat mengakses semua menu & endpoint CRUD. |
| **Pemilik (`pemilik`)** | Fokus meninjau Dashboard, Ranking, SAW, Laporan | Login JWT valid; di database memiliki role `pemilik`, namun **pada kode saat ini tidak ada pembatasan menu/endpoint khusus berbasis role** — semua pengguna terautentikasi mendapat akses UI dan endpoint yang sama `[CATATAN AUDIT]`. |

### 4. Kriteria Penerimaan Terukur
1. Semua 8 modul internal + Landing Page + Login dapat dinavigasi tanpa error.
2. Total bobot kriteria selain 100% ditolak oleh frontend dan backend (`HTTP 400`).
3. Nilai `<= 0` pada kriteria *Cost* atau sel penilaian kosong ditolak oleh mesin SAW.
4. Hasil ranking backend (`sawEngine.js`) identik dengan perhitungan manual rumus SAW.
5. `npm run build` dan `node tests/saw.test.js` lulus 100% tanpa error.

---

## D. Desain Sistem dan UML

**Hasil Audit Kelengkapan UML:** Tidak ditemukan berkas diagram UML (gambar `.png/.svg`, `.drawio`, atau `.puml`) di dalam repositori. Oleh karena itu, diagram di bawah ini disusun ulang **langsung mengikuti alur source code dan skema database aktual**.

| Jenis Diagram | Status Sebelum Audit | Kondisi Setelah Dokumentasi Ini |
| :--- | :---: | :--- |
| **Use Case Diagram** | Belum tersedia di repo | Tersedia di dokumen ini sesuai fitur aktual (Catatan: pemisahan otorisasi role `admin` vs `pemilik` belum dibatasi di kode). |
| **Activity Diagram** | Belum tersedia di repo | Tersedia di dokumen ini sesuai alur aktual Login → Input → SAW → Cetak. |
| **Sequence Diagram** | Belum tersedia di repo | Tersedia di dokumen ini sesuai komunikasi `App`/`DataContext` ↔ `ApiService` ↔ Express ↔ MySQL. |
| **Class / Module Diagram** | Belum tersedia di repo | Tersedia di dokumen ini sesuai struktur modul aktual (bukan OOP backend karena memakai functional controllers + raw SQL). |
| **ERD** | Skema SQL tersedia (`kimura_spk.sql`), diagram visual belum ada | Tersedia di dokumen ini dan cocok 100% dengan 4 tabel + 2 view di `kimura_spk.sql`. |

### 1. Use Case Diagram (Aktual Sistem)
```mermaid
flowchart LR
  Admin["Admin (admin)"]
  Owner["Pemilik Bengkel (pemilik)"]

  subgraph KIMURA_SPK["Sistem KIMURA SPK"]
    UC1(["Login & Validasi Sesi JWT"])
    UC2(["Lihat Landing Page"])
    UC3(["Kelola Data Supplier (CRUD)"])
    UC4(["Kelola Kriteria & Bobot 100%"])
    UC5(["Input Matriks Penilaian"])
    UC6(["Lihat Dashboard & Audit SAW"])
    UC7(["Lihat Hasil Ranking & Detail"])
    UC8(["Cetak Laporan Rekapitulasi"])
    UC9(["Auto Logout 60s / Back-Guard"])
  end

  Admin --> UC1
  Admin --> UC2
  Admin --> UC3
  Admin --> UC4
  Admin --> UC5
  Admin --> UC6
  Admin --> UC7
  Admin --> UC8
  Admin --> UC9

  Owner --> UC1
  Owner --> UC2
  Owner --> UC6
  Owner --> UC7
  Owner --> UC8
  Owner --> UC9
```

### 2. Activity Diagram (Alur Utama SPK hingga Laporan)
```mermaid
flowchart TD
  Start([Mulai di Landing Page]) --> Login[Input Username & Password]
  Login --> AuthCheck{JWT Valid?}
  AuthCheck -- Tidak --> ErrLogin[Tampilkan Pesan Error] --> Login
  AuthCheck -- Ya --> Dash[Masuk Dashboard & Mulai Timer Idle 60s]
  Dash --> Kelola[Kelola Supplier, Kriteria, Bobot, & Matriks Nilai]
  Kelola --> WeightCheck{Total Bobot = 100% & Nilai > 0?}
  WeightCheck -- Tidak --> Warn[Tampilkan Peringatan Validasi] --> Kelola
  WeightCheck -- Ya --> Calc[Backend Jalankan computeSAW]
  Calc --> Rank[Tampilkan Audit SAW & Ranking Vi]
  Rank --> Report[Buka Laporan & Cetak PDF/Printer]
  Report --> ExitAction{Logout / Idle 60s / Back Keluar Area?}
  ExitAction -- Ya --> End([Hapus Token JWT & Arahkan ke Login])
```

### 3. Sequence Diagram (Login → Penilaian → Perhitungan SAW)
```mermaid
sequenceDiagram
  actor U as Pengguna (Admin/Pemilik)
  participant FE as React Frontend (ApiService)
  participant BE as Express Backend
  participant DB as MySQL (kimura_spk)

  U->>FE: Submit Login Form
  FE->>BE: POST /api/auth/login
  BE->>DB: SELECT user WHERE username = ?
  DB-->>BE: Data user & password_hash
  BE->>BE: Verifikasi bcryptjs & sign JWT
  BE-->>FE: 200 OK { token, user }
  FE->>FE: Simpan token di sessionStorage & muat data

  U->>FE: Simpan Matriks Penilaian
  FE->>BE: PUT /api/assessments/batch (Bearer JWT)
  BE->>BE: authenticateToken()
  BE->>DB: BEGIN TRANSACTION + INSERT ON DUPLICATE KEY UPDATE
  DB-->>BE: COMMIT OK
  BE-->>FE: 200 OK

  FE->>BE: GET /api/saw/calculate
  BE->>DB: SELECT suppliers, criteria, assessments
  DB-->>BE: Dataset lengkap
  BE->>BE: computeSAW() (Normalisasi R & Hitung Vi)
  BE-->>FE: 200 OK { matrixX, matrixR, rankedResults }
  FE-->>U: Tampilkan Tabel Audit SAW & Ranking
```

### 4. Class / Module Diagram (Arsitektur Fungsional Aktual)
```mermaid
classDiagram
  class App {
    +isAuthenticated: boolean
    +currentRoute: string
    +terminateSession(notice)
    +handleLogin(userData)
    +handleLogout()
  }
  class useIdleTimeout {
    +enabled: boolean
    +timeoutMs: 60000
    +onTimeout()
  }
  class DataContext {
    +suppliers: Array
    +criteria: Array
    +assessments: Object
    +refreshAllData()
    +fetchSawCalculation()
    +fetchDashboardSummary()
    +fetchReportsRecap(filter)
  }
  class ApiService {
    +auth
    +suppliers
    +criteria
    +assessments
    +saw
    +dashboard
    +reports
  }
  class BackendControllers {
    +authController
    +supplierController
    +criteriaController
    +assessmentController
    +sawController
    +dashboardController
  }
  class sawEngine {
    +computeSAW(suppliers, criteria, assessmentsMap)
  }

  App --> useIdleTimeout : uses
  App --> DataContext : consumes
  DataContext --> ApiService : calls
  ApiService --> BackendControllers : HTTP JSON + JWT
  BackendControllers --> sawEngine : delegates SAW
```

### 5. Entity Relationship Diagram (ERD — Aktual `kimura_spk.sql`)
```mermaid
erDiagram
  USERS {
    int id PK
    varchar username UK
    varchar password_hash
    varchar name
    enum role "admin | pemilik"
    timestamp created_at
    timestamp updated_at
  }
  SUPPLIERS {
    int id PK
    varchar code UK
    varchar name
    varchar contact
    text address
    text notes
    timestamp created_at
    timestamp updated_at
  }
  CRITERIA {
    int id PK
    varchar code UK
    varchar name
    enum type "benefit | cost"
    decimal weight "DECIMAL(5,2)"
    text description
    timestamp created_at
    timestamp updated_at
  }
  ASSESSMENTS {
    int id PK
    int supplier_id FK
    int criterion_id FK
    decimal score "DECIMAL(5,2)"
    timestamp created_at
    timestamp updated_at
  }

  SUPPLIERS ||--o{ ASSESSMENTS : "memiliki (ON DELETE CASCADE)"
  CRITERIA ||--o{ ASSESSMENTS : "dinilai pada (ON DELETE CASCADE)"
```
*(Database juga menyediakan 2 view bantuan: `v_matrix_keputusan` dan `v_kriteria_min_max`.)*

---

## E. Arsitektur dan UI/UX

### 1. Stack Teknologi Aktual
- **Frontend:** React `18.3.1`, Vite `6.0.7`, JavaScript ESM, **Vanilla CSS** dengan CSS Custom Properties (`src/styles/index.css`, bukan Tailwind CSS).
- **Backend:** Node.js (`v24.18.0` terpasang di mesin lokal), Express `4.21.2`, `mysql2` `3.12.0` (Raw SQL tanpa ORM), `jsonwebtoken` `9.0.2`, `bcryptjs` `2.4.3`, `cors` `2.8.5`, `helmet` `8.0.0`, `dotenv` `16.4.7`.
- **Database:** MySQL / MariaDB (`kimura_spk`).

### 2. Komunikasi Antarkomponen
Frontend berkomunikasi melalui `src/services/api.js` menggunakan `fetch` ke `VITE_API_BASE_URL` (default `http://localhost:5000/api`) dengan header `Authorization: Bearer <jwt_token>` yang disimpan di `sessionStorage`. Respons standar backend berformat `{ success, message, data, error }`. Jika backend mengembalikan HTTP `401`, frontend otomatis menghapus token dan memicu event `kimura:unauthorized`.

### 3. Struktur Folder Aktual
```text
SOT_SPK_Bengkel_Kimura/
├── index.html                  # Viewport cover, Google Fonts (Plus Jakarta Sans & Inter)
├── package.json                # Dependensi Frontend (React 18, Vite 6)
├── src/
│   ├── app/                    # App.jsx (router hash + auth/history guard) & routes.js
│   ├── components/layout/      # AppLayout.jsx (incl. mobile bottom nav), Sidebar.jsx, Topbar.jsx
│   ├── components/ui/          # Icons.jsx, Modal.jsx, PlaceholderView.jsx
│   ├── context/DataContext.jsx # State terpusat & sinkronisasi API
│   ├── features/               # landing, auth, dashboard, suppliers, criteria, weights, assessments, saw, ranking, reports
│   ├── hooks/useIdleTimeout.js # Auto logout 60 detik
│   ├── services/               # api.js, saw.js (lokal/unit test), storage.js (legacy prototype)
│   └── styles/index.css        # Design tokens, Native Mobile UX, & @media print
├── sot_backend/
│   ├── config/database.js      # Pool mysql2/promise
│   ├── controllers/            # 6 controller (auth, supplier, criteria, assessment, saw, dashboard)
│   ├── middlewares/            # authMiddleware.js, errorMiddleware.js
│   ├── routes/                 # 6 router Express
│   ├── services/sawEngine.js   # Mesin SAW server-side
│   ├── kimura_spk.sql          # Skema tabel, seed data, dan views
│   └── server.js               # Entry point port 5000
├── database/kimura_spk.sql     # Salinan skema database
├── tests/saw.test.js           # 13 unit test fungsi calculateSAW()
└── docs/                       # PRD.md, UI-GUIDELINE.md, IMPLEMENTATION_PLAN.md, PPT_PRESENTASI_UTS.md
```

### 4. UI/UX, Navigasi, Responsivitas & Validasi
- **Palet Desain Baru:** Primary Red `#C92335`, Slate Navy `#26364A` / `#1B2736`, Soft Background `#F4F6F9`, White `#FFFFFF`, Text `#202938` / `#718096`, Border `#E5E9F0`.
- **Alur Navigasi:** Hash routing (`#landing`, `#login`, `#dashboard`, `#suppliers`, `#criteria`, `#weights`, `#assessments`, `#saw`, `#ranking`, `#reports`).
- **Responsivitas Native Mobile:** Bottom navigation bar 5 tab (`<= 768px`), bottom-sheet modal dan konversi tabel CRUD/Ranking menjadi card-list (`<= 640px`), input `16px` untuk mencegah auto-zoom mobile, dan layout cetak `@media print`.
- **Validasi & Feedback:** Validasi field wajib di form modal & login, kunci tombol simpan saat bobot $\neq 100\%$, penandaan sel kosong/nol di matriks penilaian, banner loading/error API, dan modal konfirmasi hapus.

---

## F. Implementasi dan Metode SAW

### 1. Ringkasan Implementasi Fitur
- **Login & Keamanan Sesi:** Memeriksa username/password via `bcryptjs` dan menerbitkan JWT (`24h` default). Di sisi client, `App.jsx` mengakhiri sesi saat pengguna menekan *Back* keluar dari rute internal, memblokir *Forward* / URL langsung tanpa token, memantau *bfcache* (`pageshow`), dan logout otomatis setelah **60 detik** tidak aktif (`useIdleTimeout.js`).
- **Supplier & Kriteria:** CRUD terhubung ke MySQL via parameterized query (`?`) dan transaksi atomik. Penambahan supplier/kriteria baru otomatis mengisi nilai awal `75` di tabel `assessments`.
- **Bobot & Penilaian:** `bulkUpdateWeights` memvalidasi setiap bobot $> 0$ dan total $= 100$ sebelum `COMMIT`. `batchSaveMatrix` menyimpan skor `0–100` dengan `ON DUPLICATE KEY UPDATE`.
- **Perhitungan SAW, Ranking & Laporan:** Dieksekusi di backend (`sawEngine.js`) via `GET /api/saw/calculate`, `GET /api/dashboard/summary`, dan `GET /api/reports/recap`.

### 2. Kriteria Awal dan Bobot (`kimura_spk.sql`)
| Kode | Nama Kriteria | Tipe | Bobot ($W$) | Normalisasi ($r_{ij}$) |
| :---: | :--- | :---: | :---: | :--- |
| **C1** | Harga | `cost` | 25% ($0{,}25$) | $r_{ij} = \frac{\min(x_j)}{x_{ij}}$ |
| **C2** | Kualitas Barang | `benefit` | 30% ($0{,}30$) | $r_{ij} = \frac{x_{ij}}{\max(x_j)}$ |
| **C3** | Ketersediaan Stok | `benefit` | 25% ($0{,}25$) | $r_{ij} = \frac{x_{ij}}{\max(x_j)}$ |
| **C4** | Pelayanan & Pengiriman | `benefit` | 20% ($0{,}20$) | $r_{ij} = \frac{x_{ij}}{\max(x_j)}$ |

### 3. Nilai Preferensi & Hasil Perhitungan Aktual pada Data Seed
Rumus nilai preferensi:
$$V_i = \sum_{j=1}^{n} (w_j \times r_{ij})$$

Hasil eksekusi langsung `computeSAW()` (`sot_backend/services/sawEngine.js`) terhadap 5 supplier seed:
| Peringkat | Kode | Nama Supplier | C1 (80/70/85/75/90) | C2 (90/85/75/80/70) | C3 (85/90/80/70/75) | C4 (85/80/75/80/70) | Skor Akhir ($V_i$) | Rekomendasi |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **1** | SUP-02 | CV Sentosa Abadi Sparepart | $r=1{,}0000$ | $r=0{,}9444$ | $r=1{,}0000$ | $r=0{,}9412$ | **0.9716** | Pilihan Utama |
| **2** | SUP-01 | PT Sumber Motor Sejahtera | $r=0{,}8750$ | $r=1{,}0000$ | $r=0{,}9444$ | $r=1{,}0000$ | **0.9548** | Alternatif Cadangan |
| **3** | SUP-04 | Berkah Autoparts | $r=0{,}9333$ | $r=0{,}8889$ | $r=0{,}7778$ | $r=0{,}9412$ | **0.8827** | Alternatif Cadangan |
| **4** | SUP-03 | Toko Jaya Motor Parts | $r=0{,}8235$ | $r=0{,}8333$ | $r=0{,}8889$ | $r=0{,}8824$ | **0.8546** | Dipertimbangkan |
| **5** | SUP-05 | Mega Motorindo Supply | $r=0{,}7778$ | $r=0{,}7778$ | $r=0{,}8333$ | $r=0{,}8235$ | **0.8008** | Dipertimbangkan |

*(Catatan Audit: Di `src/services/saw.js`, penjumlahan `Vi` menjumlahkan hasil pembulatan 4 desimal per sel, sedangkan di `sot_backend/services/sawEngine.js` menjumlahkan nilai presisi penuh lalu membulatkan hasil akhir sehingga muncul selisih `0.0001` pada beberapa kasus, misal `0.9715` vs `0.9716` dan `0.9549` vs `0.9548`. Urutan ranking tetap sama.)*

---

## G. Pengujian

### 1. Pengujian Terotomatisasi yang Terverifikasi Saat Audit
- **Unit Test Mesin SAW (`node tests/saw.test.js`):** **13 LULUS, 0 GAGAL** (menguji normalisasi Benefit/Cost, penolakan bobot 50%, penolakan data tidak lengkap, dan pencegahan pembagian dengan nol pada kriteria Cost).
- **Production Build Frontend (`npm.cmd run build`):** **BERHASIL** (46 modul terkompilasi ke `dist/` tanpa error).
- **Verifikasi Output `sot_backend/services/sawEngine.js`:** **BERHASIL** (mengembalikan ranking valid terhadap data seed 5 supplier).

### 2. Tabel Black Box Testing
*(Pada saat audit dilakukan, server MySQL port `3306` dan Backend port `5000` tidak dalam kondisi aktif, sehingga pengujian UI end-to-end live belum dijalankan di sesi ini.)*

| ID | Fitur | Skenario | Input | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| BB-01 | Login | Login akun `admin` & `pemilik` valid | Username terdaftar + password valid | Token JWT disimpan, masuk ke `#dashboard` | `[PERLU VERIFIKASI]` (Logika ada di `LoginPage.jsx` & `authController.js`) | Belum diuji live |
| BB-02 | Login | Login dengan password salah / field kosong | Password salah atau input kosong | Muncul alert error, tetap di halaman login | `[PERLU VERIFIKASI]` | Belum diuji live |
| BB-03 | Keamanan Sesi | Tekan tombol Back keluar area Dashboard | Navigasi Back dari `#dashboard` ke `#login`/`#landing` | Token dihapus, diarahkan ke `#login`, Forward tidak bisa masuk | `[PERLU VERIFIKASI]` (Terimplementasi di `App.jsx`) | Belum diuji live |
| BB-04 | Auto Logout | Diamkan aplikasi 60 detik tanpa aktivitas | Tidak ada klik/keyboard/scroll/touch selama 60s | Token dihapus otomatis, kembali ke `#login` | `[PERLU VERIFIKASI]` (Terimplementasi di `useIdleTimeout.js`) | Belum diuji live |
| BB-05 | Supplier CRUD | Tambah, cari, ubah, dan hapus supplier | Data supplier valid (`SUP-06`, nama, kontak) | Data tersimpan/diperbarui/terhapus di MySQL | `[PERLU VERIFIKASI]` | Belum diuji live |
| BB-06 | Kriteria & Bobot | Simpan bobot total $\neq 100\%$ vs tepat $100\%$ | Bobot total 90% lalu diperbaiki ke 100% | Total $\neq 100\%$ ditolak; total $100\%$ tersimpan | `[PERLU VERIFIKASI]` (Unit test SAW menolak bobot $\neq 100\%$: PASS) | Sebagian terverifikasi |
| BB-07 | Penilaian | Input nilai matriks & validasi nilai 0 pada Cost | Skor 1–100 dan uji kasus nilai 0 pada Cost | Nilai valid tersimpan; nilai 0 pada Cost ditolak SAW | Terverifikasi di `tests/saw.test.js` (Test 4 PASS); UI live `[PERLU VERIFIKASI]` | Sebagian terverifikasi |
| BB-08 | SAW & Ranking | Hitung nilai $R$, $V_i$, dan urutan ranking | Dataset 5 supplier × 4 kriteria seed | `SUP-02` peringkat #1 (`0.9716`), `SUP-01` peringkat #2 (`0.9548`) | Terverifikasi langsung pada `sawEngine.js` & 13 unit test `saw.test.js` | Terverifikasi (Engine) |
| BB-09 | Laporan | Filter All/Top 3 & cetak laporan | Pilih filter `top3` dan klik *Cetak Dokumen Laporan* | Tampil 3 ranking & print preview bersih tanpa sidebar | `[PERLU VERIFIKASI]` | Belum diuji live |

### 3. Audit UAT dan SUS
- **UAT:** Di dalam `docs/PPT_PRESENTASI_UTS.md` (Slide 12) tercantum tabel UAT standar ISO 1210 (98.5%, 96.0%, 100%; rata-rata 98.17%). Namun, **tidak ditemukan berkas instrumen kuesioner, daftar nama/peran responden, maupun bukti pengujian lapangan** di dalam workspace. Status: **`[PERLU VERIFIKASI]`** (jangan diklaim sebagai bukti empiris sebelum kuesioner nyata dilakukan/dilampirkan).
- **SUS (System Usability Scale):** Belum ditemukan instrumen, data responden, maupun perhitungan skor SUS di workspace. Status: **Belum tersedia / `[PERLU VERIFIKASI]`**.

---

## H. Git dan Version Control

- **Platform & Remote:** GitHub (`origin` → `https://github.com/ETRIDI267/Sot-Bengkel-Kimura.git`).
- **Branch Aktif:** `main` (tersedia juga branch checkpoint lokal `backup/pre-ui-redesign`).
- **Riwayat Commit Terbaru (`git log`):**
  1. `da66e98` (2026-10-19) — *Initial commit*
  2. `a1c5942` (2026-11-16) — *update*
  3. `c027e9a` (2026-11-17) — *Update frontend SPK Bengkel Kimura*
  4. `4b25db7` (2026-12-14) — *Complete backend API (Express + MySQL SAW) and connect frontend*
  5. `728878d` (2026-12-21) — *Update seluruh project KIMURA SPK*
  6. `67898c4` (2026-12-21) — *Update seluruh project KIMURA SPK*
- **Status Working Tree Saat Ini:** Terdapat perubahan lokal yang **belum di-commit/push**:
  - `M src/components/layout/Topbar.jsx` dan `M src/styles/index.css` (penghapusan badge "Prototype Demo").
  - *(Catatan Audit Git: Commit `728878d` sempat menyertakan `sot_backend/node_modules/` dan struktur folder induk di luar sub-direktori frontend, sehingga repo terlihat memiliki folder `sot_backend/` di root Git maupun di dalam `SOT_SPK_Bengkel_Kimura/sot_backend/`.)*

---

## I. Deployment

- **URL Referensi:** `https://sot-bengkel-kimura-qqio.vercel.app/` (disebutkan oleh pengguna).
- **Platform Frontend:** Vercel (`[PERLU VERIFIKASI]` — tidak ada `vercel.json` di repositori, konfigurasi build & Root Directory berada di dashboard Vercel).
- **Lingkungan Backend & Database Produksi:** `[PERLU VERIFIKASI]` — Di kode (`src/services/api.js`), jika `VITE_API_BASE_URL` tidak diatur saat build di Vercel, frontend mengarah ke `http://localhost:5000/api`. Artinya, agar versi online di Vercel dapat login dan memproses data, backend Express + MySQL harus di-host di server publik dan `VITE_API_BASE_URL` + `CORS_ORIGIN` wajib dikonfigurasi.
- **Cara Mengakses Lokal (Untuk Demo Sidang/Presentasi Offline Aman):**
  1. Import `sot_backend/kimura_spk.sql` ke MySQL lokal.
  2. Salin `sot_backend/.env.example` menjadi `sot_backend/.env` dan sesuaikan kredensial MySQL lokal.
  3. Jalankan backend di `sot_backend/` (`npm start` → port `5000`) dan frontend di root proyek (`npm run dev` → port `5173`).

---

## J. Maintenance

- **Pemeliharaan Kode & Backup:** Checkpoint `backup/pre-ui-redesign` dan konfigurasi `.gitignore` menjaga agar `.env` tidak ikut terunggah ke source control.
- **Backup Database:** Dapat dilakukan berkala melalui `mysqldump` pada database `kimura_spk` atau mengembalikan kondisi awal dari `sot_backend/kimura_spk.sql`.
- **Temuan Inkonsistensi / Rekomendasi Perbaikan Ringan (Pasca-Sidang):**
  1. Footer `LandingPage.jsx` masih mencantumkan tag `"Tailwind CSS"`, padahal kode aktual memakai Vanilla CSS (`src/styles/index.css`).
  2. `Sidebar.jsx` masih memiliki teks fallback `'Administrator (Demo)'` jika properti `user.role` kosong.
  3. `Sidebar` dan backend belum membatasi hak akses menu CRUD khusus antara role `admin` dan `pemilik`.
  4. Selisih pembulatan `0.0001` antara `src/services/saw.js` dan `sot_backend/services/sawEngine.js` sebaiknya disamakan di pemeliharaan berikutnya.

---

## K. Audit Kesiapan Demonstrasi

| No | Aspek Pemeriksaan | Status | Penjelasan Kondisi Aktual |
| :-: | :--- | :--- | :--- |
| 1 | Aplikasi dapat di-build & dijalankan | **Terverifikasi (Build)** / **Perlu Verifikasi (Runtime Live)** | `npm run build` lulus tanpa error; server MySQL (`3306`) & Backend (`5000`) belum dijalankan saat audit ini. |
| 2 | Halaman Landing & Login dapat diakses | **Ditemukan di kode, belum diuji live** | Implementasi lengkap di `LandingPage.jsx`, `LoginPage.jsx`, `App.jsx`. |
| 3 | Akses akun Admin dan Pemilik | **Ditemukan di kode, belum diuji live** | Kedua akun tersedia di seed `kimura_spk.sql`, namun pembatasan hak akses per role belum dibedakan di backend/UI. |
| 4 | Fitur utama (Supplier, Kriteria, Bobot, Penilaian) | **Ditemukan di kode, belum diuji live** | Endpoint API dan UI CRUD lengkap terhubung melalui `DataContext.jsx` & `api.js`. |
| 5 | Alur perhitungan SAW sampai Ranking | **Terverifikasi (Engine)** / **Perlu Verifikasi (End-to-End UI)** | `tests/saw.test.js` (13/13 PASS) dan eksekusi langsung `sawEngine.js` (5 supplier seed) terverifikasi; alur UI live menunggu MySQL aktif. |
| 6 | Tampilan dan cetak Laporan (`window.print`) | **Ditemukan di kode, belum diuji live** | `ReportsPage.jsx` dan `@media print` tersedia lengkap di kode. |
| 7 | Konsistensi proteksi Back/Forward & Auto-logout 60s | **Ditemukan di kode, belum diuji live** | `useIdleTimeout.js` dan listener `hashchange`/`popstate`/`pageshow` ada di `App.jsx`, belum diuji di browser aktif. |

---

## L. Audit Kesiapan Tugas SDLC

| Materi yang Diminta Dosen | Kondisi Dokumentasi Saat Ini | Bukti yang Tersedia | Kekurangan | Tindakan yang Diperlukan |
| :--- | :--- | :--- | :--- | :--- |
| **Ketentuan Tugas PDF dari Dosen** | **Tidak ditemukan di workspace** `[PERLU VERIFIKASI]` | Tidak ada file `.pdf` di proyek. | Pembanding rubrik spesifik dosen belum bisa diaudit langsung. | Cocokkan daftar isi laporan PDF Anda dengan rubrik PDF dari dosen sebelum pengumpulan. |
| **Slide Presentasi (PPT)** | Baru ada draf teks `docs/PPT_PRESENTASI_UTS.md` (belum ada file `.pptx`) | `docs/PPT_PRESENTASI_UTS.md` | Materi PPT masih versi UTS (`localStorage`, login demo, tanpa backend MySQL, tanpa proteksi sesi/auto-logout, tanpa Native Mobile & palet `#C92335`/`#26364A`). | Perbarui PPT menggunakan data aktual dari `DOKUMENTASI_SDLC_FINAL.md` ini dan hapus klaim teknologi yang tidak sesuai (mis. Tailwind CSS). |
| **Analisis & Desain (SDLC + UML)** | Dokumen lama terpisah & belum ada diagram UML visual | `PRD.md`, `IMPLEMENTATION_PLAN.md`, `API_SPECH.md`, `kimura_spk.sql` | Belum ada file diagram UML tersendiri sebelumnya. | Gunakan 5 diagram Mermaid pada Bagian D dokumen ini untuk dimasukkan ke PPT dan laporan PDF. |
| **Implementasi & Version Control** | Kode aplikasi lengkap (Frontend + Backend + SQL) | `src/`, `sot_backend/`, `git log` (`67898c4`) | Perubahan penghapusan "Prototype Demo" (`Topbar.jsx`, `index.css`) belum di-commit/push; deployment publik Vercel belum terkonfirmasi API-nya. | Commit & push perubahan lokal (jika disetujui) dan pastikan environment demo lokal/Vercel siap sebelum presentasi. |
| **Pengujian (Black Box, UAT, SUS)** | Baru ada unit test SAW otomatis | `tests/saw.test.js` (13/13 PASS) | Belum ada screenshot/log hasil Black Box live, instrumen responden UAT, maupun hasil perhitungan SUS yang valid. | Jalankan skenario BB-01 s/d BB-09 secara langsung sambil direkam/di-screenshot, dan kumpulkan data UAT/SUS asli bila diwajibkan dosen. |

---

## M. Kesimpulan Kesiapan

### 1. Kesiapan Aplikasi untuk Demonstrasi: **SIAP DENGAN CATATAN**
- **Alasan:** Secara arsitektur dan source code, seluruh fitur utama (Landing Page, Login JWT, Proteksi Back/Forward, Auto-Logout 60 detik, CRUD Supplier/Kriteria/Bobot, Matriks Penilaian, Mesin SAW, Ranking, Laporan Cetak, serta tampilan Desktop & Native Mobile) sudah selesai, `tests/saw.test.js` lulus 13/13, dan `npm run build` sukses tanpa error.
- **Catatan:** Saat audit ini dilakukan, MySQL dan backend belum dijalankan sehingga belum ada verifikasi end-to-end live, serta URL Vercel (`https://sot-bengkel-kimura-qqio.vercel.app/`) belum terbukti tersambung ke backend publik.

### 2. Kesiapan Proyek sebagai Objek Tugas SDLC: **SIAP DENGAN CATATAN**
- **Alasan:** Artefak perencanaan, spesifikasi API, skema database, implementasi *full-stack*, riwayat Git, unit test, dan kini dokumentasi terpadu (`DOKUMENTASI_SDLC_FINAL.md`) sudah lengkap dan selaras.
- **Catatan:** Bukti pengujian empiris (screenshot Black Box live, instrumen + hasil responden UAT/SUS asli) dan kecocokan dengan PDF ketentuan dosen masih perlu dilengkapi/diverifikasi.

### 3. Kesiapan Materi Presentasi: **BELUM SIAP**
- **Alasan:** File `.pptx` final belum ada di workspace, dan draf yang tersedia (`docs/PPT_PRESENTASI_UTS.md`) masih berisi materi fase UTS (`localStorage`, login demo, serta klaim UAT 98.17% tanpa lampiran data responden) yang bertentangan dengan kondisi aplikasi final saat ini.

### Daftar Prioritas Sebelum Presentasi & Pengumpulan
1. **Jalankan & Uji Live End-to-End (Prioritas Utama):** Aktifkan MySQL, import `sot_backend/kimura_spk.sql`, nyalakan backend (`npm start` di `sot_backend/`) dan frontend (`npm run dev`), lalu uji penuh skenario `BB-01` s/d `BB-09` untuk akun `admin` dan `pemilik` sambil mengambil screenshot bukti untuk laporan PDF & video demo.
2. **Perbarui Materi PPT & Laporan PDF:** Gunakan `DOKUMENTASI_SDLC_FINAL.md` ini untuk mengganti isi PPT UTS lama agar 100% sinkron dengan sistem final (*Express + MySQL + JWT + SAW + Security Guard + Native Mobile UX*).
3. **Lengkapi Bukti Pengujian Lapangan (jika diminta di PDF dosen):** Lakukan pengisian kuesioner UAT/SUS dengan responden nyata atau lampirkan bukti Black Box testing hasil eksekusi langsung.
4. **Sinkronkan GitHub & Verifikasi Hosting (Opsional sebelum final):** Commit & push 2 file UI terakhir (`Topbar.jsx`, `index.css`) setelah disetujui, serta pastikan apakah demo presentasi akan menggunakan localhost atau hosting online.
