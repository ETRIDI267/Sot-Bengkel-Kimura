import React, { useState } from 'react';
import { ApiService, TokenStorage } from '../../services/api';
import {
  IconAlert,
  IconArrowRight,
  IconShield,
  IconUser,
  IconLock
} from '../../components/ui/Icons';

export default function LoginPage({ onLoginSuccess, onBackToLanding, authNotice = '' }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Username wajib diisi.');
      return;
    }
    if (!password) {
      setError('Kata sandi (password) wajib diisi.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const data = await ApiService.auth.login(username.trim(), password);
      if (!data?.token) {
        throw new Error('Token autentikasi tidak ditemukan pada respons server.');
      }
      TokenStorage.setToken(data.token);
      TokenStorage.setUser(data.user || { username: username.trim(), name: username.trim(), role: 'admin' });
      onLoginSuccess(data.user || { username: username.trim(), name: username.trim(), role: 'admin' });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali username dan password Anda.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-shell">
        <aside className="auth-aside" aria-hidden="true">
          <div className="auth-aside-top">
            <span className="auth-aside-badge">
              <IconShield size={13} />
              <span>Bengkel Kimura Motorindo</span>
            </span>
            <h2 className="auth-aside-heading">
              Sistem Pendukung Keputusan Pemilihan Supplier Sparepart
            </h2>
            <p className="auth-aside-desc">
              Platform evaluasi mitra pemasok suku cadang berbasis metode Simple Additive Weighting (SAW) untuk keputusan pengadaan yang objektif dan terukur.
            </p>
            <div className="auth-aside-points">
              <div className="auth-aside-point">
                <span className="auth-aside-point-dot" />
                <span>Pengelolaan Data Supplier &amp; Kriteria</span>
              </div>
              <div className="auth-aside-point">
                <span className="auth-aside-point-dot" />
                <span>Validasi Bobot &amp; Matriks Penilaian</span>
              </div>
              <div className="auth-aside-point">
                <span className="auth-aside-point-dot" />
                <span>Perhitungan SAW &amp; Laporan Cetak Resmi</span>
              </div>
            </div>
          </div>

          <div className="auth-aside-footer">
            Metode Simple Additive Weighting (SAW) • Portal Resmi Internal
          </div>
        </aside>

        <div className="auth-card">
          <div className="auth-mobile-banner" aria-hidden="true">
            <div className="auth-mobile-banner-brand">
              <div className="brand-icon">K</div>
              <div>
                <div className="auth-mobile-banner-title">KIMURA SPK</div>
                <div className="auth-mobile-banner-sub">Bengkel Kimura Motorindo • Metode SAW</div>
              </div>
            </div>
          </div>

          <div className="auth-top-bar">
            {onBackToLanding ? (
              <button
                type="button"
                className="btn btn-secondary auth-back-btn"
                onClick={onBackToLanding}
                disabled={isSubmitting}
              >
                ← Kembali ke Landing Page
              </button>
            ) : (
              <span />
            )}

            <span className="auth-portal-pill">
              <IconShield size={13} />
              <span>Portal Admin &amp; Evaluator</span>
            </span>
          </div>

          <div className="auth-header">
            <div className="auth-brand">
              <div className="brand-icon">K</div>
              <div>
                <h1 className="auth-title">KIMURA SPK</h1>
              </div>
            </div>
            <p className="auth-subtitle">
              Masuk ke akun Anda untuk mengelola supplier, kriteria, bobot, dan hasil evaluasi SAW.
            </p>
          </div>

          <div className="auth-demo-banner" role="status">
            <strong>Autentikasi Backend API</strong>
            <p style={{ marginTop: '4px', fontSize: '12px' }}>
              Masuk menggunakan akun terdaftar pada Backend API KIMURA SPK untuk mengelola supplier, kriteria, bobot, dan penilaian.
            </p>
          </div>

          {(error || authNotice) && (
            <div className="alert-box alert-warning" style={{ marginBottom: '16px', padding: '10px 14px' }} role="alert">
              <IconAlert size={16} />
              <span>{error || authNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <div className="input-with-icon">
                <span className="input-icon-prefix" aria-hidden="true">
                  <IconUser size={16} />
                </span>
                <input
                  id="username"
                  type="text"
                  className="form-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  autoComplete="username"
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Kata Sandi (Password)
              </label>
              <div className="input-with-icon">
                <span className="input-icon-prefix" aria-hidden="true">
                  <IconLock size={16} />
                </span>
                <input
                  id="password"
                  type="password"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '6px', padding: '12px', opacity: isSubmitting ? 0.7 : 1 }}
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
              {!isSubmitting && <IconArrowRight size={16} />}
            </button>
          </form>

          <div className="auth-footer-note">
            © 2026 Bengkel Kimura — Sistem Pendukung Keputusan Metode SAW
          </div>
        </div>
      </div>
    </div>
  );
}
