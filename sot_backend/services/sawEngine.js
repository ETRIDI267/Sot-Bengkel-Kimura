import pool from '../config/database.js';

/**
 * SAW Engine — Simple Additive Weighting
 * Komputasi matematis SAW murni di sisi server
 *
 * Langkah:
 * 1. Validasi data (supplier ≥ 1, kriteria ≥ 1, total bobot = 100%, semua sel terisi > 0)
 * 2. Bentuk Matriks Keputusan X
 * 3. Tentukan nilai ekstrem per kolom (max untuk Benefit, min untuk Cost)
 * 4. Normalisasi Matriks R
 *    - Benefit: r_ij = x_ij / max(x_j)
 *    - Cost:    r_ij = min(x_j) / x_ij
 * 5. Kalikan dengan bobot w_j = weight / 100
 * 6. Hitung nilai preferensi V_i = Σ(w_j × r_ij)
 * 7. Ranking dari V_i tertinggi ke terendah
 */
export async function calculateSAW() {
  // 1. Ambil data dari database
  const [suppliers] = await pool.execute(
    'SELECT id, code, name FROM suppliers ORDER BY id ASC'
  );
  const [criteria] = await pool.execute(
    'SELECT id, code, name, type, weight FROM criteria ORDER BY id ASC'
  );
  const [assessments] = await pool.execute(
    'SELECT supplier_id, criterion_id, score FROM assessments ORDER BY supplier_id ASC, criterion_id ASC'
  );

  // 2. Validasi
  if (suppliers.length === 0) {
    return {
      isValid: false,
      message: 'Tidak ada data supplier. Tambahkan minimal 1 supplier sebelum menjalankan perhitungan.'
    };
  }
  if (criteria.length === 0) {
    return {
      isValid: false,
      message: 'Tidak ada data kriteria. Tambahkan minimal 1 kriteria sebelum menjalankan perhitungan.'
    };
  }

  // Validasi total bobot = 100%
  const totalWeight = criteria.reduce((sum, c) => sum + parseFloat(c.weight), 0);
  if (Math.abs(totalWeight - 100) > 0.01) {
    return {
      isValid: false,
      message: `Total bobot kriteria belum tepat 100%. Saat ini: ${totalWeight.toFixed(2)}%. Silakan atur ulang bobot.`
    };
  }

  // 3. Bentuk Matriks Keputusan X
  const matrixX = {};
  for (const supplier of suppliers) {
    matrixX[supplier.id] = {};
    for (const criterion of criteria) {
      matrixX[supplier.id][criterion.id] = 0;
    }
  }
  for (const a of assessments) {
    if (matrixX[a.supplier_id] !== undefined && matrixX[a.supplier_id][a.criterion_id] !== undefined) {
      matrixX[a.supplier_id][a.criterion_id] = parseFloat(a.score);
    }
  }

  // 4. Validasi semua sel terisi > 0 dan cek pembagian nol pada Cost
  for (const supplier of suppliers) {
    for (const criterion of criteria) {
      const val = matrixX[supplier.id][criterion.id];
      if (val <= 0 && criterion.type === 'cost') {
        return {
          isValid: false,
          message: `Nilai 0 ditemukan pada supplier "${supplier.name}" untuk kriteria Cost "${criterion.name}". Pembagian dengan nol tidak diizinkan. Silakan isi nilai > 0.`
        };
      }
    }
  }

  // 5. Tentukan nilai ekstrem per kolom kriteria
  const extremeValues = {};
  for (const criterion of criteria) {
    const columnScores = suppliers.map(s => matrixX[s.id][criterion.id]);
    extremeValues[criterion.id] = {
      min: Math.min(...columnScores),
      max: Math.max(...columnScores),
      type: criterion.type
    };
  }

  // 6. Normalisasi Matriks R
  const matrixR = {};
  for (const supplier of suppliers) {
    matrixR[supplier.id] = {};
    for (const criterion of criteria) {
      const xij = matrixX[supplier.id][criterion.id];
      const extreme = extremeValues[criterion.id];

      if (criterion.type === 'benefit') {
        // Benefit: r_ij = x_ij / max(x_j)
        matrixR[supplier.id][criterion.id] = extreme.max > 0
          ? parseFloat((xij / extreme.max).toFixed(4))
          : 0;
      } else {
        // Cost: r_ij = min(x_j) / x_ij
        matrixR[supplier.id][criterion.id] = xij > 0
          ? parseFloat((extreme.min / xij).toFixed(4))
          : 0;
      }
    }
  }

  // 7. Vektor Bobot Ternormalisasi W (w_j = weight / 100)
  const normalizedWeights = {};
  for (const criterion of criteria) {
    normalizedWeights[criterion.id] = parseFloat(criterion.weight) / 100;
  }

  // 8. Hitung Matriks Terbobot dan Nilai Preferensi V_i
  const weightedMatrix = {};
  const preferenceScores = [];

  for (const supplier of suppliers) {
    weightedMatrix[supplier.id] = {};
    let Vi = 0;

    for (const criterion of criteria) {
      const rij = matrixR[supplier.id][criterion.id];
      const wj = normalizedWeights[criterion.id];
      const weighted = parseFloat((wj * rij).toFixed(4));
      weightedMatrix[supplier.id][criterion.id] = weighted;
      Vi += weighted;
    }

    Vi = parseFloat(Vi.toFixed(4));

    preferenceScores.push({
      supplierId: supplier.id,
      supplierCode: supplier.code,
      supplierName: supplier.name,
      finalScore: Vi
    });
  }

  // 9. Ranking dari V_i tertinggi ke terendah
  preferenceScores.sort((a, b) => b.finalScore - a.finalScore);

  const rankedResults = preferenceScores.map((item, index) => {
    let recommendation;
    if (index === 0) {
      recommendation = 'Sangat Direkomendasikan (Pilihan Utama)';
    } else if (index === 1) {
      recommendation = 'Direkomendasikan (Alternatif Cadangan)';
    } else if (index === 2) {
      recommendation = 'Cukup Direkomendasikan';
    } else {
      recommendation = 'Tidak Diprioritaskan';
    }

    return {
      rank: index + 1,
      supplierId: item.supplierId,
      supplierCode: item.supplierCode,
      supplierName: item.supplierName,
      finalScore: item.finalScore,
      recommendation
    };
  });

  return {
    isValid: true,
    matrixX,
    extremeValues,
    matrixR,
    normalizedWeights,
    weightedMatrix,
    rankedResults
  };
}
