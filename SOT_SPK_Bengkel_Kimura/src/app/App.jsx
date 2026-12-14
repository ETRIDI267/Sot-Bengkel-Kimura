import React, { useState, useEffect } from 'react';
import { DataProvider, useAppData } from '../context/DataContext';
import { ApiService, TokenStorage } from '../services/api';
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
    return resolveRouteFromHash(window.location.hash);
  });

  // Verifikasi sesi JWT ke /auth/me saat aplikasi pertama kali dimuat jika token tersedia
  useEffect(() => {
    let active = true;
    const token = TokenStorage.getToken();
    if (!token) return;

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
          TokenStorage.clear();
          setIsAuthenticated(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const resolved = resolveRouteFromHash(window.location.hash);
      setCurrentRoute(resolved);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (routeId) => {
    setCurrentRoute(routeId);
    window.location.hash = `#${routeId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    TokenStorage.setUser(userData);
    setCurrentRoute('dashboard');
    window.location.hash = '#dashboard';
    await refreshAllData();
  };

  const handleLogout = () => {
    TokenStorage.clear();
    setIsAuthenticated(false);
    setCurrentRoute('landing');
    window.location.hash = '#landing';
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
  if (currentRoute === 'login' || !isAuthenticated) {
    return (
      <LoginPage
        onLoginSuccess={handleLogin}
        onBackToLanding={() => handleNavigate('landing')}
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
