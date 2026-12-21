# API Specification (API_SPECH) — KIMURA SPK Backend

- **Base URL:** `http://localhost:5000/api`
- **Format Pertukaran:** `application/json`
- **Autentikasi:** Bearer Token via Header HTTP `Authorization: Bearer <jwt_token>`
- **Versi:** 1.0 (Source of Truth)

---

## 1. Standar Format Respons

### Respons Berhasil (HTTP 200, 201)
```json
{
  "success": true,
  "message": "Operasi berhasil dijalankan",
  "data": { ... }
}
```

### Respons Gagal / Error (HTTP 400, 401, 403, 404, 500)
```json
{
  "success": false,
  "message": "Deskripsi kesalahan yang mudah dipahami",
  "error": "Detail pesan error teknis (opsional)"
}
```

---

## 2. Modul Autentikasi (`/api/auth`)

### 2.1. Login Pengguna
- **Method:** `POST`
- **Endpoint:** `/auth/login`
- **Akses:** Publik
- **Request Body:**
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login berhasil",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "username": "admin",
        "name": "Admin Bengkel",
        "role": "admin"
      }
    }
  }
  ```

### 2.2. Profil Pengguna Aktif
- **Method:** `GET`
- **Endpoint:** `/auth/me`
- **Akses:** Privat (Membutuhkan Header `Authorization: Bearer <token>`)
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": 1,
      "username": "admin",
      "name": "Admin Bengkel",
      "role": "admin"
    }
  }
  ```

---

## 3. Modul Data Supplier (`/api/suppliers`)

### 3.1. Ambil Semua Supplier
- **Method:** `GET`
- **Endpoint:** `/suppliers`
- **Query Params (Opsional):** `?q=astra` (pencarian nama, kode, kontak)
- **Akses:** Publik / Privat
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 1,
        "code": "SUP-01",
        "name": "PT Sumber Motor Sejahtera",
        "contact": "0812-3456-7890",
        "address": "Jl. Otista Raya No. 45, Jakarta Timur",
        "notes": "Distributor resmi kampas rem dan filter oli",
        "created_at": "2026-11-01T08:00:00.000Z"
      }
    ]
  }
  ```

### 3.2. Tambah Supplier Baru
- **Method:** `POST`
- **Endpoint:** `/suppliers`
- **Akses:** Privat (Admin)
- **Request Body:**
  ```json
  {
    "code": "SUP-06",
    "name": "PT Astra Otoparts Tbk",
    "contact": "0811-9988-7766",
    "address": "Jl. Pegangsaan Dua Km 2.2, Kelapa Gading",
    "notes": "Pemasok part genuine OEM"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Supplier berhasil ditambahkan",
    "data": {
      "id": 6,
      "code": "SUP-06",
      "name": "PT Astra Otoparts Tbk"
    }
  }
  ```

### 3.3. Ubah Detail Supplier
- **Method:** `PUT`
- **Endpoint:** `/suppliers/:id`
- **Akses:** Privat (Admin)
- **Request Body:**
  ```json
  {
    "name": "PT Sumber Motor Sejahtera (Pusat)",
    "contact": "0812-3456-9999",
    "address": "Jl. Otista Raya No. 45-47, Jakarta Timur",
    "notes": "Update kontak CS baru"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Data supplier berhasil diperbarui"
  }
  ```

### 3.4. Hapus Supplier
- **Method:** `DELETE`
- **Endpoint:** `/suppliers/:id`
- **Akses:** Privat (Admin)
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Supplier berhasil dihapus beserta data penilaian terkait"
  }
  ```

---

## 4. Modul Data Kriteria & Bobot (`/api/criteria`)

### 4.1. Ambil Semua Kriteria
- **Method:** `GET`
- **Endpoint:** `/criteria`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "criteria": [
        {
          "id": 1,
          "code": "C1",
          "name": "Harga",
          "type": "cost",
          "weight": 25.0,
          "description": "Tingkat harga produk dan fleksibilitas diskon kuantiti"
        },
        {
          "id": 2,
          "code": "C2",
          "name": "Kualitas Barang",
          "type": "benefit",
          "weight": 30.0,
          "description": "Keaslian komponen, mutu material, dan ketahanan part"
        }
      ],
      "totalWeight": 100.0,
      "isWeightsValid": true
    }
  }
  ```

### 4.2. Tambah Kriteria Baru
- **Method:** `POST`
- **Endpoint:** `/criteria`
- **Request Body:**
  ```json
  {
    "code": "C5",
    "name": "Garansi & Retur",
    "type": "benefit",
    "weight": 10.0,
    "description": "Kemudahan klaim garansi part rusak"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Kriteria berhasil ditambahkan"
  }
  ```

### 4.3. Ubah Kriteria
- **Method:** `PUT`
- **Endpoint:** `/criteria/:id`
- **Request Body:**
  ```json
  {
    "name": "Harga Komponen",
    "type": "cost",
    "weight": 20.0,
    "description": "Deskripsi diperbarui"
  }
  ```

### 4.4. Update Bobot Massal (Bulk Update Weights)
- **Method:** `PUT`
- **Endpoint:** `/criteria/weights/bulk`
- **Request Body:**
  ```json
  {
    "weights": [
      { "id": 1, "weight": 25 },
      { "id": 2, "weight": 30 },
      { "id": 3, "weight": 25 },
      { "id": 4, "weight": 20 }
    ]
  }
  ```
- **Validasi:** Jika total bobot $\neq 100$, sistem mengembalikan status HTTP 400.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Konfigurasi seluruh bobot kriteria berhasil disimpan (Total: 100%)"
  }
  ```

---

## 5. Modul Penilaian Supplier (`/api/assessments`)

### 5.1. Ambil Matriks Penilaian
- **Method:** `GET`
- **Endpoint:** `/assessments/matrix`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "suppliers": [ ... ],
      "criteria": [ ... ],
      "matrix": {
        "1": { "1": 80, "2": 90, "3": 85, "4": 85 },
        "2": { "1": 70, "2": 85, "3": 90, "4": 80 }
      },
      "completeness": {
        "totalSuppliers": 5,
        "completedSuppliers": 5,
        "isFullyComplete": true
      }
    }
  }
  ```

### 5.2. Update Satu Sel Penilaian
- **Method:** `PUT`
- **Endpoint:** `/assessments/cell`
- **Request Body:**
  ```json
  {
    "supplierId": 1,
    "criterionId": 2,
    "score": 95
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Nilai kriteria berhasil diperbarui"
  }
  ```

### 5.3. Simpan Matriks Penilaian Sekaligus (Batch Save)
- **Method:** `PUT`
- **Endpoint:** `/assessments/batch`
- **Request Body:**
  ```json
  {
    "matrix": {
      "1": { "1": 80, "2": 90, "3": 85, "4": 85 },
      "2": { "1": 70, "2": 85, "3": 90, "4": 80 }
    }
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Matriks penilaian berhasil disimpan"
  }
  ```

---

## 6. Modul Perhitungan SAW & Ranking (`/api/saw`)

### 6.1. Eksekusi Perhitungan & Audit SAW
- **Method:** `GET`
- **Endpoint:** `/saw/calculate`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "isValid": true,
      "matrixX": {
        "1": { "1": 80, "2": 90, "3": 85, "4": 85 },
        "2": { "1": 70, "2": 85, "3": 90, "4": 80 }
      },
      "extremeValues": {
        "1": { "min": 70, "max": 90, "type": "cost" },
        "2": { "min": 70, "max": 90, "type": "benefit" }
      },
      "matrixR": {
        "1": { "1": 0.875, "2": 1.0, "3": 0.9444, "4": 1.0 },
        "2": { "1": 1.0, "2": 0.9444, "3": 1.0, "4": 0.9412 }
      },
      "normalizedWeights": {
        "1": 0.25,
        "2": 0.30,
        "3": 0.25,
        "4": 0.20
      },
      "rankedResults": [
        {
          "rank": 1,
          "supplierId": 1,
          "supplierCode": "SUP-01",
          "supplierName": "PT Sumber Motor Sejahtera",
          "finalScore": 0.9549,
          "recommendation": "Sangat Direkomendasikan (Pilihan Utama)"
        },
        {
          "rank": 2,
          "supplierId": 2,
          "supplierCode": "SUP-02",
          "supplierName": "CV Sentosa Abadi Sparepart",
          "finalScore": 0.9466,
          "recommendation": "Direkomendasikan (Alternatif Cadangan)"
        }
      ]
    }
  }
  ```

---

## 7. Modul Dashboard & Laporan (`/api/dashboard` & `/api/reports`)

### 7.1. Ringkasan Metrik Dashboard
- **Method:** `GET`
- **Endpoint:** `/dashboard/summary`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "totalSuppliers": 5,
      "totalCriteria": 4,
      "totalWeight": 100.0,
      "isWeightsValid": true,
      "topSupplier": {
        "name": "PT Sumber Motor Sejahtera",
        "code": "SUP-01",
        "finalScore": 0.9549
      }
    }
  }
  ```

### 7.2. Data Rekapitulasi Laporan Formal
- **Method:** `GET`
- **Endpoint:** `/reports/recap`
- **Query Params:** `?filter=all` atau `?filter=top3`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "documentNo": "SPK-KMR/2026/001",
      "reportDate": "30 November 2026",
      "criteria": [ ... ],
      "rankings": [ ... ],
      "topRecommendation": { ... }
    }
  }
  ```
