/**
 * SAW (Simple Additive Weighting) Calculation Engine — KIMURA SPK Backend
 *
 * Aturan bisnis:
 * - Benefit: rij = xij / max(xj)
 * - Cost:    rij = min(xj) / xij
 * - Preferensi: Vi = Σ(wj × rij), dengan wj = weight / 100
 * - Mencegah pembagian dengan nol dan memvalidasi total bobot = 100%.
 */

function getRecommendationLabel(rank) {
  if (rank === 1) return 'Sangat Direkomendasikan (Pilihan Utama)';
  if (rank <= 3) return 'Direkomendasikan (Alternatif Cadangan)';
  return 'Dipertimbangkan';
}

export function computeSAW(suppliers, criteria, assessmentsMap) {
  if (!suppliers || suppliers.length === 0) {
    return {
      isValid: false,
      error: 'Daftar supplier kosong. Minimal dibutuhkan 1 supplier.'
    };
  }

  if (!criteria || criteria.length === 0) {
    return {
      isValid: false,
      error: 'Daftar kriteria kosong. Minimal dibutuhkan 1 kriteria.'
    };
  }

  const totalWeight = criteria.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);
  if (Math.abs(totalWeight - 100) > 0.001) {
    return {
      isValid: false,
      error: `Total bobot kriteria saat ini adalah ${Number(totalWeight.toFixed(2))}%. Harus tepat 100% untuk menghitung SAW.`
    };
  }

  const matrixX = {};
  const missingData = [];

  for (const s of suppliers) {
    matrixX[s.id] = {};
    for (const c of criteria) {
      const rawVal = assessmentsMap?.[s.id]?.[c.id];
      const numVal = Number(rawVal);

      if (rawVal === undefined || rawVal === null || rawVal === '' || Number.isNaN(numVal)) {
        missingData.push(`Nilai ${s.name} (${c.name}) belum diisi.`);
        matrixX[s.id][c.id] = 0;
      } else if (numVal <= 0 && c.type === 'cost') {
        missingData.push(
          `Nilai ${s.name} (${c.name}) bernilai 0 atau negatif pada kriteria Cost (pembagian dengan nol tidak diizinkan).`
        );
        matrixX[s.id][c.id] = numVal;
      } else {
        matrixX[s.id][c.id] = numVal;
      }
    }
  }

  if (missingData.length > 0) {
    return {
      isValid: false,
      error: 'Data penilaian belum lengkap atau memiliki nilai tidak valid.',
      details: missingData
    };
  }

  const extremeValues = {};
  for (const c of criteria) {
    const columnValues = suppliers.map((s) => matrixX[s.id][c.id]);
    extremeValues[c.id] = {
      min: Math.min(...columnValues),
      max: Math.max(...columnValues),
      type: c.type
    };
  }

  const matrixR = {};
  for (const s of suppliers) {
    matrixR[s.id] = {};
    for (const c of criteria) {
      const xij = matrixX[s.id][c.id];
      const { max, min, type } = extremeValues[c.id];
      let rij = 0;

      if (type === 'benefit') {
        rij = max > 0 ? xij / max : 0;
      } else {
        rij = xij > 0 ? min / xij : 0;
      }

      matrixR[s.id][c.id] = Number(rij.toFixed(4));
    }
  }

  const normalizedWeights = {};
  for (const c of criteria) {
    normalizedWeights[c.id] = Number(((Number(c.weight) || 0) / 100).toFixed(4));
  }

  const weightedMatrix = {};
  const unsortedResults = suppliers.map((s) => {
    weightedMatrix[s.id] = {};
    let sumVi = 0;

    for (const c of criteria) {
      const rij = matrixR[s.id][c.id];
      const wj = normalizedWeights[c.id];
      const contrib = Number((wj * rij).toFixed(4));
      weightedMatrix[s.id][c.id] = contrib;
      sumVi += wj * rij;
    }

    return {
      supplierId: s.id,
      supplierCode: s.code,
      supplierName: s.name,
      contact: s.contact || '-',
      finalScore: Number(sumVi.toFixed(4)),
      scoresByCriterion: matrixX[s.id],
      normalizedByCriterion: matrixR[s.id],
      weightedByCriterion: weightedMatrix[s.id]
    };
  });

  unsortedResults.sort((a, b) => {
    if (Math.abs(b.finalScore - a.finalScore) > 0.00001) {
      return b.finalScore - a.finalScore;
    }
    return String(a.supplierCode).localeCompare(String(b.supplierCode));
  });

  const rankedResults = unsortedResults.map((item, idx) => {
    const rank = idx + 1;
    return {
      rank,
      ...item,
      recommendation: getRecommendationLabel(rank)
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
