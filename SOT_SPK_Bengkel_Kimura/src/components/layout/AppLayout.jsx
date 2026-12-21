import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import {
  IconDashboard,
  IconSuppliers,
  IconAssessments,
  IconRanking,
  IconMenu
} from '../ui/Icons';

const MOBILE_TABS = [
  { id: 'dashboard', label: 'Beranda', Icon: IconDashboard },
  { id: 'suppliers', label: 'Supplier', Icon: IconSuppliers },
  { id: 'assessments', label: 'Nilai', Icon: IconAssessments },
  { id: 'ranking', label: 'Ranking', Icon: IconRanking }
];

export default function AppLayout({ currentRoute, onNavigate, onLogout, user, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="app-container">
      <Sidebar
        currentRoute={currentRoute}
        onNavigate={onNavigate}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={onLogout}
        user={user}
      />

      <div className="main-wrapper">
        <Topbar
          currentRoute={currentRoute}
          onNavigate={onNavigate}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />
        <main className="page-content" id="main-content">
          {children}
        </main>
      </div>

      {/* Native Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav no-print" aria-label="Navigasi Cepat Mobile">
        {MOBILE_TABS.map(({ id, label, Icon }) => {
          const isActive = currentRoute === id;
          return (
            <button
              key={id}
              type="button"
              className={`mobile-bottom-tab ${isActive ? 'active' : ''}`}
              onClick={() => {
                setIsSidebarOpen(false);
                onNavigate(id);
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="mobile-bottom-tab-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="mobile-bottom-tab-label">{label}</span>
            </button>
          );
        })}

        <button
          type="button"
          className={`mobile-bottom-tab ${isSidebarOpen ? 'active' : ''}`}
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          aria-label="Menu lainnya"
        >
          <span className="mobile-bottom-tab-icon" aria-hidden="true">
            <IconMenu size={20} />
          </span>
          <span className="mobile-bottom-tab-label">Menu</span>
        </button>
      </nav>
    </div>
  );
}
