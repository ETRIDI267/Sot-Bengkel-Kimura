import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ApiService, API_BASE_URL, TokenStorage } from '../services/api';

const DataContext = createContext(null);

/**
 * Menormalkan dan melengkapi struktur hasil SAW dari API agar kompatibel
 * dengan tampilan audit di SawPage, RankingPage, dan ReportsPage.
 */
function enrichSawResult(rawData, suppliers, criteria) {
  if (!rawData) {
    return { isValid: false, error: 'Data perhitungan SAW belum tersedia.' };
  }

  if (rawData.isValid === false) {
    return rawData;
  }

  const matrixX = rawData.matrixX || {};
  const matrixR = rawData.matrixR || {};
  const extremeValues = rawData.extremeValues || {};
  const normalizedWeights = rawData.normalizedWeights || {};

  // Hitung weightedMatrix jika backend belum menyertakannya
  const weightedMatrix = rawData.weightedMatrix || {};
  if (!rawData.weightedMatrix) {
    suppliers.forEach((s) => {
      weightedMatrix[s.id] = {};
      criteria.forEach((c) => {
        const r = Number(matrixR?.[s.id]?.[c.id] ?? 0);
        const w = Number(normalizedWeights?.[c.id] ?? 0);
        weightedMatrix[s.id][c.id] = Number((r * w).toFixed(4));
      });
    });
  }

  const supplierMap = new Map(suppliers.map((s) => [String(s.id), s]));

  const rankedResults = (rawData.rankedResults || []).map((item) => {
    const sId = item.supplierId;
    const sup = supplierMap.get(String(sId));
    const scoresByCriterion = item.scoresByCriterion || matrixX[sId] || {};
    const normalizedByCriterion = item.normalizedByCriterion || matrixR[sId] || {};
    const weightedByCriterion = item.weightedByCriterion || weightedMatrix[sId] || {};

    return {
      ...item,
      contact: item.contact ?? sup?.contact ?? '-',
      finalScore: Number(item.finalScore ?? 0),
      scoresByCriterion,
      normalizedByCriterion,
      weightedByCriterion
    };
  });

  return {
    ...rawData,
    isValid: rawData.isValid !== false,
    matrixX,
    matrixR,
    extremeValues,
    normalizedWeights,
    weightedMatrix,
    rankedResults
  };
}

export function DataProvider({ children }) {
  const [suppliers, setSuppliers] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [assessments, setAssessments] = useState({});
  const [totalCriteriaWeight, setTotalCriteriaWeight] = useState(0);
  const [isWeightsValid, setIsWeightsValid] = useState(false);
  const [completeness, setCompleteness] = useState({
    totalSuppliers: 0,
    completedSuppliers: 0,
    isFullyComplete: false
  });
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const storageMeta = {
    type: 'REST API',
    baseUrl: API_BASE_URL
  };

  const refreshAllData = useCallback(async () => {
    if (!TokenStorage.getToken()) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setApiError('');
    try {
      const [suppliersData, criteriaRes, matrixRes] = await Promise.all([
        ApiService.suppliers.getAll(),
        ApiService.criteria.getAll(),
        ApiService.assessments.getMatrix()
      ]);

      setSuppliers(suppliersData);
      setCriteria(criteriaRes.criteria);
      setTotalCriteriaWeight(criteriaRes.totalWeight);
      setIsWeightsValid(criteriaRes.isWeightsValid);
      setAssessments(matrixRes.matrix || {});
      setCompleteness(
        matrixRes.completeness || {
          totalSuppliers: suppliersData.length,
          completedSuppliers: 0,
          isFullyComplete: false
        }
      );
    } catch (err) {
      setApiError(err.message || 'Gagal memuat data dari server API.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // ======================= CRUD SUPPLIERS =======================
  const addSupplier = async (supplierData) => {
    const payload = {
      code: supplierData.code?.trim(),
      name: supplierData.name.trim(),
      contact: supplierData.contact.trim(),
      address: supplierData.address?.trim() || '',
      notes: supplierData.notes?.trim() || ''
    };
    const res = await ApiService.suppliers.create(payload);
    await refreshAllData();
    return res.data;
  };

  const updateSupplier = async (id, supplierData) => {
    const payload = {
      code: supplierData.code?.trim(),
      name: supplierData.name.trim(),
      contact: supplierData.contact.trim(),
      address: supplierData.address?.trim() || '',
      notes: supplierData.notes?.trim() || ''
    };
    await ApiService.suppliers.update(id, payload);
    await refreshAllData();
  };

  const deleteSupplier = async (id) => {
    await ApiService.suppliers.remove(id);
    await refreshAllData();
  };

  // ======================= CRUD CRITERIA =======================
  const addCriterion = async (criterionData) => {
    const payload = {
      code: criterionData.code?.trim(),
      name: criterionData.name.trim(),
      type: criterionData.type || 'benefit',
      weight: Number(criterionData.weight) || 0,
      description: criterionData.description?.trim() || ''
    };
    const res = await ApiService.criteria.create(payload);
    await refreshAllData();
    return res.data;
  };

  const updateCriterion = async (id, criterionData) => {
    const payload = {
      code: criterionData.code?.trim(),
      name: criterionData.name.trim(),
      type: criterionData.type || 'benefit',
      weight: Number(criterionData.weight) || 0,
      description: criterionData.description?.trim() || ''
    };
    await ApiService.criteria.update(id, payload);
    await refreshAllData();
  };

  const deleteCriterion = async (id) => {
    await ApiService.criteria.remove(id);
    await refreshAllData();
  };

  // ======================= BOBOT (WEIGHTS) HELPER =======================
  const saveAllWeights = async (weightsMap) => {
    const weights = criteria.map((c) => ({
      id: Number(c.id),
      weight: Number(weightsMap[c.id] ?? c.weight) || 0
    }));
    await ApiService.criteria.bulkUpdateWeights(weights);
    await refreshAllData();
  };

  // ======================= PENILAIAN (ASSESSMENTS) HELPER =======================
  const updateAssessmentCell = async (supplierId, criterionId, score) => {
    const numericScore = Math.max(0, Math.min(100, Number(score) || 0));
    await ApiService.assessments.updateCell(Number(supplierId), Number(criterionId), numericScore);
    await refreshAllData();
  };

  const saveMatrixAssessments = async (newMatrix) => {
    const sanitized = {};
    Object.keys(newMatrix || {}).forEach((sId) => {
      sanitized[sId] = {};
      Object.keys(newMatrix[sId] || {}).forEach((cId) => {
        const val = newMatrix[sId][cId];
        if (val !== '' && val !== null && val !== undefined && !isNaN(Number(val))) {
          sanitized[sId][cId] = Number(val);
        }
      });
    });
    await ApiService.assessments.saveBatch(sanitized);
    await refreshAllData();
  };

  // ======================= SAW, DASHBOARD & REPORTS API =======================
  const fetchSawCalculation = useCallback(async () => {
    const raw = await ApiService.saw.calculate();
    return enrichSawResult(raw, suppliers, criteria);
  }, [suppliers, criteria]);

  const fetchDashboardSummary = useCallback(async () => {
    return ApiService.dashboard.getSummary();
  }, []);

  const fetchReportsRecap = useCallback(async (filter = 'all') => {
    return ApiService.reports.getRecap(filter);
  }, []);

  // Verifikasi kelengkapan penilaian supplier
  const checkSupplierCompleteness = (supplierId) => {
    if (!criteria.length) return false;
    const supValues = assessments[supplierId] || {};
    return criteria.every((crit) => {
      const val = supValues[crit.id];
      return typeof val === 'number' && !isNaN(val) && val > 0;
    });
  };

  const completeSuppliersCount =
    completeness?.completedSuppliers ??
    suppliers.filter((s) => checkSupplierCompleteness(s.id)).length;
  const isAllAssessmentsComplete =
    completeness?.isFullyComplete ??
    (suppliers.length > 0 && completeSuppliersCount === suppliers.length);

  const value = {
    suppliers,
    criteria,
    assessments,
    isLoading,
    apiError,
    refreshAllData,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addCriterion,
    updateCriterion,
    deleteCriterion,
    saveAllWeights,
    updateAssessmentCell,
    saveMatrixAssessments,
    fetchSawCalculation,
    fetchDashboardSummary,
    fetchReportsRecap,
    checkSupplierCompleteness,
    completeSuppliersCount,
    isAllAssessmentsComplete,
    storageMeta,
    totalCriteriaWeight,
    isWeightsValid
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useAppData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useAppData must be used within a DataProvider');
  }
  return context;
}
