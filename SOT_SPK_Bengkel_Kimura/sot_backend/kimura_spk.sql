-- =====================================================================
-- KIMURA SPK DATABASE SCHEMA & SEED DATA
-- Sistem Pendukung Keputusan Pemilihan Supplier Sparepart Bengkel Kimura
-- Menggunakan Metode Simple Additive Weighting (SAW) Berbasis Web
-- Stack Backend: Express.js + MySQL (Raw SQL, Tanpa ORM)
-- =====================================================================

-- Buat Database
CREATE DATABASE IF NOT EXISTS `kimura_spk` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `kimura_spk`;

-- Matikan foreign key check sementara saat drop table
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `assessments`;
DROP TABLE IF EXISTS `criteria`;
DROP TABLE IF EXISTS `suppliers`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- 1. TABEL: users (Pengguna & Hak Akses)
-- =====================================================================
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL COMMENT 'Hash password bcrypt/argon2',
  `name` VARCHAR(100) NOT NULL,
  `role` ENUM('admin', 'pemilik') NOT NULL DEFAULT 'admin',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Data: Users
INSERT INTO `users` (`id`, `username`, `password_hash`, `name`, `role`) VALUES
(1, 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin Bengkel', 'admin'),
(2, 'pemilik', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Pemilik Bengkel Kimura', 'pemilik');
-- Catatan: Password default akun demo adalah: 'admin123' (atau 'password')

-- =====================================================================
-- 2. TABEL: suppliers (Data Alternatif Supplier Sparepart)
-- =====================================================================
CREATE TABLE `suppliers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(20) NOT NULL UNIQUE COMMENT 'Kode unik supplier (misal: SUP-01)',
  `name` VARCHAR(150) NOT NULL COMMENT 'Nama badan usaha / supplier',
  `contact` VARCHAR(50) NOT NULL COMMENT 'Nomor telepon / WhatsApp',
  `address` TEXT NOT NULL COMMENT 'Alamat lengkap fisik supplier',
  `notes` TEXT NULL COMMENT 'Catatan spesialisasi produk supplier',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Data: Suppliers (5 Alternatif Supplier dari DEMO_SUPPLIERS)
INSERT INTO `suppliers` (`id`, `code`, `name`, `contact`, `address`, `notes`) VALUES
(1, 'SUP-01', 'PT Sumber Motor Sejahtera', '0812-3456-7890', 'Jl. Otista Raya No. 45, Jakarta Timur', 'Distributor resmi kampas rem dan filter oli'),
(2, 'SUP-02', 'CV Sentosa Abadi Sparepart', '0813-8899-1122', 'Jl. Raden Inten II No. 12, Duren Sawit', 'Spesialis rantai, gir, dan belt transmisi'),
(3, 'SUP-03', 'Toko Jaya Motor Parts', '0857-1234-5678', 'Jl. Bekasi Timur Raya No. 88', 'Toko grosir busi, aki, dan kelistrikan'),
(4, 'SUP-04', 'Berkah Autoparts', '0878-9900-3344', 'Kawasan Industri Pulogadung Blok C', 'Pemasok bearing, seal, dan suspensi'),
(5, 'SUP-05', 'Mega Motorindo Supply', '0819-0505-6789', 'Jl. Raya Pondok Kelapa No. 10', 'Supplier ban motor dan pelumas mesin');

-- =====================================================================
-- 3. TABEL: criteria (Data Kriteria Penilaian & Bobot)
-- =====================================================================
CREATE TABLE `criteria` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(10) NOT NULL UNIQUE COMMENT 'Kode kriteria (misal: C1, C2)',
  `name` VARCHAR(100) NOT NULL COMMENT 'Nama kriteria penilaian',
  `type` ENUM('benefit', 'cost') NOT NULL COMMENT 'Sifat kriteria SAW: benefit (makin tinggi makin baik) atau cost (makin rendah makin baik)',
  `weight` DECIMAL(5,2) NOT NULL COMMENT 'Bobot preferensi kriteria dalam persen (Total harus 100%)',
  `description` TEXT NULL COMMENT 'Penjelasan indikator penilaian',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Data: Criteria (4 Kriteria dari DEMO_CRITERIA, Total Bobot = 100%)
INSERT INTO `criteria` (`id`, `code`, `name`, `type`, `weight`, `description`) VALUES
(1, 'C1', 'Harga', 'cost', 25.00, 'Tingkat harga produk dan fleksibilitas diskon kuantiti'),
(2, 'C2', 'Kualitas Barang', 'benefit', 30.00, 'Keaslian komponen, mutu material, dan ketahanan part'),
(3, 'C3', 'Ketersediaan Stok', 'benefit', 25.00, 'Kemampuan pemenuhan pesanan rutin dan stok barang fast moving'),
(4, 'C4', 'Pelayanan & Pengiriman', 'benefit', 20.00, 'Kecepatan pengiriman, garansi retur cacat, dan respon CS');

-- =====================================================================
-- 4. TABEL: assessments (Matriks Keputusan X - Nilai Supplier per Kriteria)
-- =====================================================================
CREATE TABLE `assessments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `supplier_id` INT NOT NULL,
  `criterion_id` INT NOT NULL,
  `score` DECIMAL(5,2) NOT NULL COMMENT 'Nilai evaluasi supplier (skala 1 - 100)',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_supplier_criterion` (`supplier_id`, `criterion_id`),
  CONSTRAINT `fk_assessments_supplier` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_assessments_criterion` FOREIGN KEY (`criterion_id`) REFERENCES `criteria` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Data: Assessments (Matriks Keputusan dari DEMO_ASSESSMENTS)
INSERT INTO `assessments` (`supplier_id`, `criterion_id`, `score`) VALUES
-- SUP-01: PT Sumber Motor Sejahtera
(1, 1, 80.00), -- Harga (C1)
(1, 2, 90.00), -- Kualitas (C2)
(1, 3, 85.00), -- Stok (C3)
(1, 4, 85.00), -- Pelayanan (C4)

-- SUP-02: CV Sentosa Abadi Sparepart
(2, 1, 70.00), -- Harga (C1)
(2, 2, 85.00), -- Kualitas (C2)
(2, 3, 90.00), -- Stok (C3)
(2, 4, 80.00), -- Pelayanan (C4)

-- SUP-03: Toko Jaya Motor Parts
(3, 1, 85.00), -- Harga (C1)
(3, 2, 75.00), -- Kualitas (C2)
(3, 3, 80.00), -- Stok (C3)
(3, 4, 75.00), -- Pelayanan (C4)

-- SUP-04: Berkah Autoparts
(4, 1, 75.00), -- Harga (C1)
(4, 2, 80.00), -- Kualitas (C2)
(4, 3, 70.00), -- Stok (C3)
(4, 4, 80.00), -- Pelayanan (C4)

-- SUP-05: Mega Motorindo Supply
(5, 1, 90.00), -- Harga (C1)
(5, 2, 70.00), -- Kualitas (C2)
(5, 3, 75.00), -- Stok (C3)
(5, 4, 70.00); -- Pelayanan (C4)

-- =====================================================================
-- 5. VIEW BANTUAN: v_matrix_keputusan (Tampilan Matriks Keputusan X)
-- =====================================================================
CREATE OR REPLACE VIEW `v_matrix_keputusan` AS
SELECT 
    s.id AS supplier_id,
    s.code AS supplier_code,
    s.name AS supplier_name,
    c.code AS criterion_code,
    c.name AS criterion_name,
    c.type AS criterion_type,
    c.weight AS criterion_weight,
    a.score AS nilai_x
FROM `suppliers` s
JOIN `assessments` a ON s.id = a.supplier_id
JOIN `criteria` c ON c.id = a.criterion_id
ORDER BY s.id, c.id;

-- =====================================================================
-- 6. VIEW BANTUAN: v_kriteria_min_max (Nilai Ekstrem untuk Normalisasi SAW)
-- =====================================================================
CREATE OR REPLACE VIEW `v_kriteria_min_max` AS
SELECT 
    c.id AS criterion_id,
    c.code AS criterion_code,
    c.name AS criterion_name,
    c.type AS criterion_type,
    c.weight AS weight,
    MIN(a.score) AS min_val,
    MAX(a.score) AS max_val
FROM `criteria` c
JOIN `assessments` a ON c.id = a.criterion_id
GROUP BY c.id, c.code, c.name, c.type, c.weight;

-- Selesai
