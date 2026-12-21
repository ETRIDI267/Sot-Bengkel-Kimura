import React, { useState, useEffect } from 'react';
import { useAppData } from '../../context/DataContext';
import {
  IconSuppliers,
  IconCriteria,
  IconRanking,
  IconCheck,
  IconAlert,
  IconInfo
} from '../../components/ui/Icons';

export default function DashboardPage({ onNavigate }) {
  const {
    suppliers,
    criteria,
    totalCriteriaWeight,
    isWeightsValid,
    storageMeta,
    refreshAllData,
    fetchDashboardSummary,
    apiError
  } = useAppData();

  const [notification, setNotification] = useState('');
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let active = true;
    fetchDashboardSummary()
      .then((data) => {
        if (active && data) setSummary(data);
      })
      .catch(() => {
        // Fallback ditangani oleh state context
      });
    return () => {
      active = false;
    };
  }, [fetchDashboardSummary, suppliers, criteria]);

  const totalSuppliersCount = summary?.totalSuppliers ?? suppliers.length;
  const totalCriteriaCount = summary?.totalCriteria ?? criteria.length;
  const displayWeight = summary?.totalWeight ?? totalCriteriaWeight;
  const displayWeightsValid = summary?.isWeightsValid ?? isWeightsValid;
  const topSupplier = summary?.topSupplier || null;

  const handleRefresh = async () => {
    await refreshAllData();
    setNotification('Data berhasil disinkronkan ulang dari server API.');
    setTimeout(() => setNotification(''), 4000);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h2>Ringkasan Eksekutif & Dashboard</h2>
          <p>
            Sistem Pendukung Keputusan Pemilihan Supplier Sparepart Bengkel Kimura berbasis Simple Additive Weighting (SAW).
          </p>
        </div>
        <div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleRefresh}
            title="Sinkronkan ulang data dari Backend API"
          >
            Muat Ulang Data
          </button>
        </div>
      </div>

      {notification && (
        <div className="alert-box alert-info" style={{ marginBottom: '16px' }}>
          <IconInfo size={18} />
          <span>{notification}</span>
        </div>
      )}

      {apiError && (
        <div className="alert-box alert-warning" style={{ marginBottom: '16px' }} role="alert">
          <IconAlert size={18} />
          <span>{apiError}</span>
        </div>
      )}

      {/* Banner Status Koneksi API */}
      <div className="alert-box alert-info" role="note">
        <IconInfo size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>Status Penyimpanan: {storageMeta.type} ({storageMeta.baseUrl})</strong>
          <div style={{ marginTop: '4px', fontSize: '13px' }}>
            Data supplier, kriteria, bobot, matriks penilaian, dan perhitungan SAW terhubung langsung dengan Backend RESTful API KIMURA SPK.
          </div>
        </div>
      </div>

      {/* Grid Metrik Dinamis */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Total Supplier Terdaftar</span>
            <div className="metric-icon-box">
              <IconSuppliers size={18} />
            </div>
          </div>
          <div className="metric-value">{totalSuppliersCount}</div>
          <div className="metric-hint">
            Tersimpan di {storageMeta.type}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Jumlah Kriteria Aktif</span>
            <div className="metric-icon-box navy">
              <IconCriteria size={18} />
            </div>
          </div>
          <div className="metric-value">{totalCriteriaCount}</div>
          <div className="metric-hint">
            {criteria.map((c) => c.code).join(', ') || '-'}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Supplier Rekomendasi Teratas</span>
            <div className="metric-icon-box">
              <IconRanking size={18} />
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: '19px', paddingTop: '6px' }}>
            {topSupplier ? (topSupplier.name || topSupplier.supplierName) : 'Belum Terhitung'}
          </div>
          <div className="metric-hint">
            {topSupplier ? (
              <span>
                <span className="demo-tag" style={{ padding: '2px 8px', fontSize: '11px' }}>
                  Peringkat #1
                </span>{' '}
                Skor Vi: <strong>{Number(topSupplier.finalScore).toFixed(4)}</strong>
              </span>
            ) : (
              <span style={{ color: 'var(--ink-500)' }}>Lengkapi nilai penilaian</span>
            )}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Akumulasi Bobot Kriteria</span>
            <div
              className="metric-icon-box"
              style={{
                background: displayWeightsValid ? 'var(--success-bg)' : 'var(--danger-bg)',
                borderColor: displayWeightsValid ? 'var(--success-border)' : 'var(--danger-border)',
                color: displayWeightsValid ? 'var(--success)' : 'var(--danger)'
              }}
            >
              <IconCheck size={18} />
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: '24px' }}>
            {displayWeight}%
          </div>
          <div className="metric-hint">
            {displayWeightsValid ? (
              <span style={{ color: 'var(--success)', fontWeight: '600' }}>
                ✓ Bobot valid (tepat 100%)
              </span>
            ) : (
              <span style={{ color: 'var(--danger)', fontWeight: '600' }}>
                ⚠ Total bobot harus 100%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Ringkasan Kriteria & Navigasi Cepat */}
      <div className="dashboard-split-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Daftar Kriteria Terkonfigurasi</h3>
            <span style={{ fontSize: '12px', color: 'var(--ink-500)', fontWeight: '600' }}>
              {criteria.length} Kriteria
            </span>
          </div>
          <div className="dashboard-criterion-list">
            {criteria.map((c) => (
              <div key={c.id} className="dashboard-criterion-row">
                <div>
                  <span className="dashboard-criterion-code">{c.code}</span>
                  <span style={{ fontWeight: '600', color: 'var(--ink-950)' }}>{c.name}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className={`badge ${c.type === 'benefit' ? 'badge-benefit' : 'badge-cost'}`}>
                    {c.type}
                  </span>
                  <span style={{ fontWeight: '700', color: 'var(--ink-950)', minWidth: '40px', textAlign: 'right' }}>
                    {c.weight}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Akses Modul SPK Cepat</h3>
          </div>
          <p style={{ fontSize: '13.5px', color: 'var(--ink-500)', marginBottom: '18px', lineHeight: '1.6' }}>
            Modul perhitungan dan perankingan telah aktif sepenuhnya berdasarkan mesin matematis SAW:
          </p>
          <div className="dashboard-quick-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('ranking')}
            >
              Lihat Hasil Ranking
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('saw')}
            >
              Audit Perhitungan SAW
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('assessments')}
            >
              Ubah Nilai Penilaian
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('weights')}
            >
              Sesuaikan Bobot
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
