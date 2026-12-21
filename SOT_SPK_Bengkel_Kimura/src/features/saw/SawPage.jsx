import React, { useState, useEffect } from 'react';
import { useAppData } from '../../context/DataContext';
import {
  IconSaw,
  IconCheck,
  IconAlert,
  IconInfo,
  IconRanking
} from '../../components/ui/Icons';

export default function SawPage() {
  const { suppliers, criteria, assessments, totalCriteriaWeight, fetchSawCalculation } = useAppData();
  const [calculationResult, setCalculationResult] = useState({ isValid: false, error: 'Memuat perhitungan SAW...' });
  const [isLoadingSaw, setIsLoadingSaw] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoadingSaw(true);
    fetchSawCalculation()
      .then((res) => {
        if (active) setCalculationResult(res);
      })
      .catch((err) => {
        if (active) {
          setCalculationResult({
            isValid: false,
            error: err.message || 'Gagal mengambil hasil perhitungan SAW dari server.'
          });
        }
      })
      .finally(() => {
        if (active) setIsLoadingSaw(false);
      });
    return () => {
      active = false;
    };
  }, [fetchSawCalculation, suppliers, criteria, assessments]);

  const {
    isValid,
    error,
    details,
    matrixX,
    matrixR,
    extremeValues,
    normalizedWeights,
    weightedMatrix,
    rankedResults
  } = calculationResult;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">
          <h2>Perhitungan Metode SAW</h2>
          <p>
            Audit transparansi pembentukan matriks keputusan, normalisasi Benefit/Cost, dan perkalian vektor bobot.
          </p>
        </div>
      </div>

      {/* Banner Status Kelayakan Kalkulasi */}
      {isValid ? (
        <div className="alert-box alert-info" style={{ marginBottom: '24px' }}>
          <IconCheck size={22} style={{ color: 'var(--success)', flexShrink: 0 }} />
          <div>
            <strong>Kalkulasi SAW Valid & Siap Diaudit</strong>
            <div style={{ marginTop: '3px', fontSize: '13px' }}>
              Seluruh data supplier ({suppliers.length}), kriteria ({criteria.length}), dan bobot total (
              {totalCriteriaWeight}%) telah memenuhi syarat perhitungan matematis metode Simple Additive Weighting.
            </div>
          </div>
        </div>
      ) : (
        <div className="alert-box alert-warning" style={{ marginBottom: '24px' }}>
          <IconAlert size={22} style={{ color: 'var(--brand-600)', flexShrink: 0 }} />
          <div>
            <strong>Kalkulasi SAW Belum Dapat Diproses</strong>
            <div style={{ marginTop: '3px', fontSize: '13px' }}>{error}</div>
            {details && (
              <ul style={{ marginTop: '8px', paddingLeft: '18px', fontSize: '12.5px' }}>
                {details.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {isValid && (
        <>
          {/* Highlight Rekomendasi Teratas */}
          {rankedResults && rankedResults.length > 0 && (
            <div className="saw-highlight-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--brand-50)',
                      border: '1px solid var(--brand-100)',
                      color: 'var(--brand-600)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <IconRanking size={24} />
                  </div>
                  <div>
                    <span className="demo-tag" style={{ fontSize: '11px', padding: '2px 8px', marginBottom: '5px' }}>
                      Rekomendasi Prioritas #1
                    </span>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: '700', color: 'var(--ink-950)' }}>
                      {rankedResults[0].supplierName} ({rankedResults[0].supplierCode})
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--ink-500)', margin: 0 }}>
                      Memperoleh nilai preferensi akhir tertinggi: <strong style={{ color: 'var(--ink-950)' }}>{rankedResults[0].finalScore}</strong>
                    </p>
                  </div>
                </div>

                <div style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                  <div style={{ fontSize: '12px', color: 'var(--ink-500)', fontWeight: '600' }}>Skor Preferensi (Vi)</div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: '800', color: 'var(--brand-600)' }}>
                    {rankedResults[0].finalScore}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* LANGKAH 1: MATRIKS KEPUTUSAN (X) */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  <span className="saw-step-badge">Langkah 1</span>
                  Matriks Keputusan (X)
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--ink-500)', marginTop: '4px' }}>
                  Tabel data rating kinerja asli hasil evaluasi setiap alternatif supplier pada masing-masing kriteria.
                </p>
              </div>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>No</th>
                    <th style={{ width: '100px' }}>Kode</th>
                    <th>Alternatif Supplier</th>
                    {criteria.map((c) => (
                      <th key={c.id} style={{ textAlign: 'center' }}>
                        <div>{c.code} ({c.name})</div>
                        <span
                          className={`badge ${c.type === 'benefit' ? 'badge-benefit' : 'badge-cost'}`}
                          style={{ fontSize: '10px', padding: '1px 6px', marginTop: '4px' }}
                        >
                          {c.type}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s, idx) => (
                    <tr key={s.id}>
                      <td style={{ color: 'var(--ink-500)' }}>{idx + 1}</td>
                      <td>
                        <span className="code-pill">{s.code}</span>
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--ink-950)' }}>{s.name}</td>
                      {criteria.map((c) => (
                        <td key={c.id} style={{ textAlign: 'center', fontWeight: '600', fontVariantNumeric: 'tabular-nums' }}>
                          {matrixX[s.id]?.[c.id] ?? '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {/* Baris Nilai Ekstrem (Max / Min) */}
                  <tr style={{ backgroundColor: 'var(--canvas)', fontWeight: '700' }}>
                    <td colSpan={3} style={{ textAlign: 'right', color: 'var(--navy-900)' }}>
                      Nilai Rujukan Ekstrem (Max / Min):
                    </td>
                    {criteria.map((c) => {
                      const ext = extremeValues[c.id];
                      return (
                        <td key={c.id} style={{ textAlign: 'center', color: 'var(--brand-600)', fontVariantNumeric: 'tabular-nums' }}>
                          {c.type === 'benefit' ? `Max: ${ext.max}` : `Min: ${ext.min}`}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* LANGKAH 2: MATRIKS TERNORMALISASI (R) */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  <span className="saw-step-badge">Langkah 2</span>
                  Matriks Ternormalisasi (R)
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--ink-500)', marginTop: '4px' }}>
                  Normalisasi skala metrik: <code>rij = xij / Max(xj)</code> untuk kriteria <strong>Benefit</strong> dan{' '}
                  <code>rij = Min(xj) / xij</code> untuk kriteria <strong>Cost</strong>.
                </p>
              </div>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>No</th>
                    <th style={{ width: '100px' }}>Kode</th>
                    <th>Alternatif Supplier</th>
                    {criteria.map((c) => (
                      <th key={c.id} style={{ textAlign: 'center' }}>
                        <div>r_{c.code}</div>
                        <div style={{ fontSize: '11px', color: 'var(--ink-500)', fontWeight: '500', textTransform: 'none', letterSpacing: '0' }}>
                          {c.type === 'benefit' ? 'x / Max' : 'Min / x'}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s, idx) => (
                    <tr key={s.id}>
                      <td style={{ color: 'var(--ink-500)' }}>{idx + 1}</td>
                      <td>
                        <span className="code-pill">{s.code}</span>
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--ink-950)' }}>{s.name}</td>
                      {criteria.map((c) => (
                        <td key={c.id} style={{ textAlign: 'center', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: '600', fontVariantNumeric: 'tabular-nums' }}>
                          {matrixR[s.id]?.[c.id]?.toFixed(4) ?? '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* LANGKAH 3: PERKALIAN BOBOT & NILAI PREFERENSI (Vi) */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  <span className="saw-step-badge">Langkah 3</span>
                  Perkalian Terbobot &amp; Skor Preferensi Akhir (Vi)
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--ink-500)', marginTop: '4px' }}>
                  Perhitungan nilai akhir <code>Vi = Σ(wj × rij)</code> dari perkalian nilai ternormalisasi dengan bobot preferensi kriteria.
                </p>
              </div>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>No</th>
                    <th style={{ width: '100px' }}>Kode</th>
                    <th>Alternatif Supplier</th>
                    {criteria.map((c) => (
                      <th key={c.id} style={{ textAlign: 'center' }}>
                        <div>{c.code} × W</div>
                        <div style={{ fontSize: '11px', color: 'var(--ink-500)', fontWeight: '500', textTransform: 'none', letterSpacing: '0' }}>
                          W = {normalizedWeights[c.id]}
                        </div>
                      </th>
                    ))}
                    <th style={{ width: '150px', textAlign: 'center', backgroundColor: 'var(--brand-50)', color: 'var(--brand-700)' }}>
                      Nilai Preferensi (Vi)
                    </th>
                    <th style={{ width: '110px', textAlign: 'center' }}>Peringkat</th>
                  </tr>
                </thead>
                <tbody>
                  {rankedResults.map((item, idx) => (
                    <tr key={item.supplierId} style={{ backgroundColor: item.rank === 1 ? 'var(--brand-50)' : undefined }}>
                      <td style={{ color: 'var(--ink-500)' }}>{idx + 1}</td>
                      <td>
                        <span className="code-pill">{item.supplierCode}</span>
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--ink-950)' }}>
                        {item.supplierName}
                        {item.rank === 1 && (
                          <span className="demo-tag" style={{ marginLeft: '8px', fontSize: '10.5px', padding: '1px 7px' }}>
                            Terbaik
                          </span>
                        )}
                      </td>

                      {criteria.map((c) => (
                        <td key={c.id} style={{ textAlign: 'center', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontVariantNumeric: 'tabular-nums' }}>
                          {item.weightedByCriterion[c.id]?.toFixed(4) ?? '-'}
                        </td>
                      ))}

                      <td style={{ textAlign: 'center', fontWeight: '800', fontSize: '15px', color: 'var(--brand-600)', backgroundColor: 'var(--brand-50)', fontVariantNumeric: 'tabular-nums' }}>
                        {item.finalScore.toFixed(4)}
                      </td>

                      <td style={{ textAlign: 'center' }}>
                        <span className={`rank-circle ${item.rank === 1 ? 'rank-1' : ''}`}>
                          {item.rank}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
