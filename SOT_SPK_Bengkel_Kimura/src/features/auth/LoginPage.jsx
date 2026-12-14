import React, { useState } from 'react';
import { ApiService, TokenStorage } from '../../services/api';
import { IconAlert, IconArrowRight, IconShield } from '../../components/ui/Icons';

export default function LoginPage({ onLoginSuccess, onBackToLanding }) {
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
      <div className="auth-card">
        {onBackToLanding && (
          <div style={{ marginBottom: '20px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '7px 14px', fontSize: '13px' }}
              onClick={onBackToLanding}
              disabled={isSubmitting}
            >
              ← Kembali ke Landing Page
            </button>
          </div>
        )}

        <div className="auth-header">
          <div className="auth-brand">
            <div className="brand-icon">K</div>
            <h1 className="auth-title">KIMURA SPK</h1>
          </div>
          <p className="auth-subtitle">
            Sistem Pendukung Keputusan Pemilihan Supplier Sparepart Bengkel Kimura (Metode SAW)
          </p>
          <div style={{ marginTop: '10px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11.5px',
                fontWeight: '600',
                color: 'var(--brand-700)',
                background: 'var(--brand-50)',
                border: '1px solid var(--brand-100)',
                padding: '3px 10px',
                borderRadius: '9999px'
              }}
            >
              <IconShield size={13} />
              Portal Admin & Evaluator
            </span>
          </div>
        </div>

        <div className="auth-demo-banner" role="status">
          <strong>Autentikasi Backend API</strong>
          <p style={{ marginTop: '4px', fontSize: '12px' }}>
            Masuk menggunakan akun terdaftar pada Backend API KIMURA SPK untuk mengelola supplier, kriteria, bobot, dan penilaian.
          </p>
        </div>

        {error && (
          <div className="alert-box alert-warning" style={{ marginBottom: '16px', padding: '10px 14px' }} role="alert">
            <IconAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username
            </label>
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

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Kata Sandi (Password)
            </label>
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

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '8px', padding: '12px', opacity: isSubmitting ? 0.7 : 1 }}
            disabled={isSubmitting}
          >
            <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
            {!isSubmitting && <IconArrowRight size={16} />}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '12px', color: 'var(--ink-500)' }}>
          © 2026 Bengkel Kimura — Sistem Pendukung Keputusan Metode SAW
        </div>
      </div>
    </div>
  );
}
