import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DataProvider, useAppData } from '../context/DataContext';
import { ApiService, TokenStorage } from '../services/api';
import { useIdleTimeout } from '../hooks/useIdleTimeout';
import AppLayout from '../components/layout/AppLayout';
import LandingPage from '../features/landing/LandingPage';
import LoginPage from '../features/auth/LoginPage';
import DashboardPage from '../features/dashboard/DashboardPage';
import SuppliersPage from '../features/suppliers/SuppliersPage';
import CriteriaPage from '../features/criteria/CriteriaPage';
import WeightsPage from '../features/weights/WeightsPage';
import AssessmentsPage from '../features/assessments/AssessmentsPage';
import SawPage from '../features/saw/SawPage';
import RankingPage from '../features/ranking/RankingPage';
import ReportsPage from '../features/reports/ReportsPage';

const APP_INTERNAL_ROUTES = [
  'dashboard',
  'suppliers',
  'criteria',
  'weights',
  'assessments',
  'saw',
  'ranking',
  'reports'
];

const IDLE_TIMEOUT_MS = 60 * 1000; // 60 detik (1 menit)

function resolveRouteFromHash(hashString) {
  const cleanHash = (hashString || '').replace(/^#/, '').trim();
  if (cleanHash === 'login') {
    return 'login';
  }
  if (APP_INTERNAL_ROUTES.includes(cleanHash)) {
    return cleanHash;
  }
  return 'landing';
}

function MainApp() {
  const { refreshAllData } = useAppData();

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(TokenStorage.getToken());
  });

  const [user, setUser] = useState(() => {
    return TokenStorage.getUser() || {
      name: 'Admin Bengkel',
      role: 'admin'
    };
  });

  const [currentRoute, setCurrentRoute] = useState(() => {
    const resolved = resolveRouteFromHash(window.location.hash);
    const hasToken = Boolean(TokenStorage.getToken());
    if (APP_INTERNAL_ROUTES.includes(resolved) && !hasToken) {
      return 'login';
    }
    return resolved;
  });

  const [authNotice, setAuthNotice] = useState('');

  // Ref untuk memastikan listener browser history selalu membaca status autentikasi terbaru
  const isAuthenticatedRef = useRef(isAuthenticated);
  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  const terminateSession = useCallback((noticeMessage = '') => {
    TokenStorage.clear();
    isAuthenticatedRef.current = false;
    setIsAuthenticated(false);
    setAuthNotice(noticeMessage);
    setCurrentRoute('login');
    if (window.location.hash !== '#login') {
      window.history.replaceState(null, '', '#login');
    }
  }, []);

  // Auto Logout setelah 60 detik tanpa aktivitas (Admin & Pemilik)
  useIdleTimeout({
    enabled: isAuthenticated,
    timeoutMs: IDLE_TIMEOUT_MS,
    onTimeout: () => {
      terminateSession('Sesi Anda berakhir otomatis karena tidak ada aktivitas selama 1 menit. Silakan login kembali.');
    }
  });

  // Verifikasi sesi JWT ke /auth/me saat aplikasi pertama kali dimuat jika token tersedia
  useEffect(() => {
    let active = true;
    const token = TokenStorage.getToken();
    if (!token) return undefined;

    ApiService.auth
      .me()
      .then((meUser) => {
        if (!active) return;
        if (meUser) {
          setUser(meUser);
          TokenStorage.setUser(meUser);
          setIsAuthenticated(true);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401 || err.status === 403) {
          terminateSession('Sesi Anda tidak valid atau telah kadaluarsa. Silakan login kembali.');
        }
      });

    return () => {
      active = false;
    };
  }, [terminateSession]);

  // Sinkronisasi apabila API mengembalikan HTTP 401 Unauthorized
  useEffect(() => {
    const handleUnauthorized = () => {
      terminateSession('Sesi autentikasi Anda telah berakhir. Silakan login kembali.');
    };
    window.addEventListener('kimura:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('kimura:unauthorized', handleUnauthorized);
  }, [terminateSession]);

  // Proteksi Tombol Back & Forward Browser + bfcache (pageshow)
  useEffect(() => {
    const evaluateNavigation = () => {
      const resolved = resolveRouteFromHash(window.location.hash);
      const hasToken = Boolean(TokenStorage.getToken());
      const authed = isAuthenticatedRef.current && hasToken;

      // 1. Jika pengguna sedang login dan keluar dari area Dashboard/Admin/Pemilik (misal tekan Back ke #login/#landing)
      if (authed && !APP_INTERNAL_ROUTES.includes(resolved)) {
        terminateSession('Sesi Anda telah diakhiri karena keluar dari area Dashboard.');
        return;
      }

      // 2. Jika tidak memiliki sesi valid tetapi mencoba mengakses rute terlindungi (Forward / URL langsung)
      if (!authed && APP_INTERNAL_ROUTES.includes(resolved)) {
        TokenStorage.clear();
        isAuthenticatedRef.current = false;
        setIsAuthenticated(false);
        setCurrentRoute('login');
        if (window.location.hash !== '#login') {
          window.history.replaceState(null, '', '#login');
        }
        return;
      }

      // 3. Navigasi valid di dalam area terlindungi atau area publik
      setCurrentRoute(resolved);
    };

    const handlePageShow = (event) => {
      if (event.persisted) {
        evaluateNavigation();
      }
    };

    window.addEventListener('hashchange', evaluateNavigation);
    window.addEventListener('popstate', evaluateNavigation);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      window.removeEventListener('hashchange', evaluateNavigation);
      window.removeEventListener('popstate', evaluateNavigation);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [terminateSession]);

  const handleNavigate = (routeId) => {
    if (APP_INTERNAL_ROUTES.includes(routeId) && (!isAuthenticatedRef.current || !TokenStorage.getToken())) {
      terminateSession('Silakan login terlebih dahulu untuk mengakses halaman tersebut.');
      return;
    }
    setCurrentRoute(routeId);
    window.location.hash = `#${routeId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (userData) => {
    setUser(userData);
    isAuthenticatedRef.current = true;
    setIsAuthenticated(true);
    setAuthNotice('');
    TokenStorage.setUser(userData);
    setCurrentRoute('dashboard');
    window.location.hash = '#dashboard';
    await refreshAllData();
  };

  const handleLogout = () => {
    TokenStorage.clear();
    isAuthenticatedRef.current = false;
    setIsAuthenticated(false);
    setAuthNotice('');
    setCurrentRoute('landing');
    window.history.replaceState(null, '', '#landing');
  };

  // 1. Tampilan Khusus Landing Page Publik (Default)
  if (currentRoute === 'landing') {
    return (
      <LandingPage
        onGoToLogin={() => handleNavigate('login')}
        onGoToDashboard={() => handleNavigate('dashboard')}
        isAuthenticated={isAuthenticated}
      />
    );
  }

  // 2. Tampilan Khusus Login atau rute internal tanpa sesi aktif
  if (currentRoute === 'login' || !isAuthenticated || !TokenStorage.getToken()) {
    return (
      <LoginPage
        onLoginSuccess={handleLogin}
        onBackToLanding={() => handleNavigate('landing')}
        authNotice={authNotice}
      />
    );
  }

  // 3. Router Konten Dashboard Internal
  const renderContent = () => {
    switch (currentRoute) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'suppliers':
        return <SuppliersPage />;
      case 'criteria':
        return <CriteriaPage />;
      case 'weights':
        return <WeightsPage />;
      case 'assessments':
        return <AssessmentsPage />;
      case 'saw':
        return <SawPage />;
      case 'ranking':
        return <RankingPage />;
      case 'reports':
        return <ReportsPage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <AppLayout
      currentRoute={currentRoute}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
      user={user}
    >
      {renderContent()}
    </AppLayout>
  );
}

export default function App() {
  return (
    <DataProvider>
      <MainApp />
    </DataProvider>
  );
}
