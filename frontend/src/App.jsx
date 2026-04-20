import React from 'react';
import { useAuth } from './context/AuthContext';
import { useApp } from './context/AppContext';
import AuthPage from './components/Auth/AuthPage';
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import AnalyticsView from './components/Analytics/AnalyticsView';
import ZoneDetail from './components/ZoneDetail/ZoneDetail';
import WelcomePage from './components/Welcome/WelcomePage';
import DataManager from './components/DataManager/DataManager';

export default function App() {
  const { isAuthenticated, loading: authLoading } = useAuth();

  /* ── Auth loading screen ─────────────────────────── */
  if (authLoading) {
    return (
      <div className="app-layout">
        <div className="loading-screen">
          <div className="auth-loading-logo">
            <div className="auth-logo-icon pulse-glow">UP</div>
          </div>
          <div className="spinner" />
          <div className="loading-text">Initializing UrbanPulse…</div>
        </div>
      </div>
    );
  }

  /* ── Not authenticated → show Auth page ──────────── */
  if (!isAuthenticated) {
    return <AuthPage />;
  }

  /* ── Authenticated → show main app ───────────────── */
  return <MainApp />;
}

function MainApp() {
  const { zones, activeTab, selectedZone, loading, error } = useApp();

  /* Error state */
  if (error) {
    return (
      <div className="app-layout">
        <Header />
        <div className="seed-banner">
          <div className="empty-state-icon">⚠️</div>
          <h2 style={{ color: 'var(--accent-amber)' }}>Connection Error</h2>
          <p>{error}</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            Make sure MongoDB is running and the backend server is started on port 5000.
          </p>
        </div>
      </div>
    );
  }

  /* Loading state */
  if (loading) {
    return (
      <div className="app-layout">
        <Header />
        <div className="loading-screen">
          <div className="spinner" />
          <div className="loading-text">Loading zone data…</div>
        </div>
      </div>
    );
  }

  /* No data and NOT in manage tab → show stunning welcome page */
  if (zones.length === 0 && activeTab !== 'manage') {
    return (
      <div className="app-layout">
        <Header />
        <div className="main-content" style={{ overflow: 'auto' }}>
          <WelcomePage />
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Header />
      <div className="app-body">
        { /* Only show Sidebar if we have zones and are not full-screen in manage tab */ }
        {zones.length > 0 && <Sidebar />}
        <div className="main-content">
          {activeTab === 'dashboard'  && zones.length > 0 && <Dashboard />}
          {activeTab === 'analytics'  && zones.length > 0 && <AnalyticsView />}
          {activeTab === 'manage'     && <DataManager />}
          {selectedZone && <ZoneDetail />}
        </div>
      </div>
    </div>
  );
}
