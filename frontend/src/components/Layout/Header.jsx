import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, BarChart3, RefreshCw, Download, LogOut, User, ChevronDown, Database } from 'lucide-react';

export default function Header() {
  const { activeTab, dispatch, loadData, zones, comparison } = useApp();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef(null);

  const setTab = (tab) => {
    dispatch({ type: 'CLOSE_DETAIL' });
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  };

  // Close menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const exportCSV = () => {
    if (!comparison || comparison.length === 0) return;
    const headers = ['Zone', 'Growth Score', 'Price/SqFt', 'Rental Yield %', 'Appreciation %', 'Rating', 'Active Projects'];
    const rows = comparison.map((z) => [
      z.name, z.growthVelocityScore, z.currentPricePerSqFt,
      z.rentalYield, z.priceAppreciation, z.investmentRating, z.activeProjects,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `urbanpulse-zones-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  const roleLabel = {
    admin: 'Administrator',
    analyst: 'Analyst',
    user: 'Member',
  };

  return (
    <header className="header" id="app-header">
      <div className="header-brand">
        <div className="header-logo">UP</div>
        <div>
          <div className="header-title">UrbanPulse</div>
          <div className="header-subtitle">Growth Intelligence Platform</div>
        </div>
      </div>

      <nav className="header-nav" id="main-nav">
        <button
          className={`header-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setTab('dashboard')}
          id="nav-dashboard"
          disabled={zones.length === 0}
        >
          <LayoutDashboard size={15} /> Dashboard
        </button>
        <button
          className={`header-nav-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setTab('analytics')}
          id="nav-analytics"
          disabled={zones.length === 0}
        >
          <BarChart3 size={15} /> Analytics
        </button>
        <button
          className={`header-nav-btn ${activeTab === 'manage' ? 'active' : ''}`}
          onClick={() => setTab('manage')}
          id="nav-manage"
        >
          <Database size={15} /> Manage Data
        </button>
      </nav>

      <div className="header-actions">
        <button className="header-action-btn" onClick={loadData} id="btn-refresh">
          <RefreshCw size={14} /> Refresh
        </button>
        <button className="header-action-btn primary" onClick={exportCSV} id="btn-export" disabled={zones.length === 0}>
          <Download size={14} /> Export CSV
        </button>

        {/* User menu */}
        <div className="user-menu-container" ref={menuRef}>
          <button
            className="user-menu-trigger"
            onClick={() => setShowUserMenu(!showUserMenu)}
            id="btn-user-menu"
          >
            <div className="user-avatar">{initials}</div>
            <div className="user-info-compact">
              <div className="user-name-compact">{user?.name || 'User'}</div>
              <div className="user-role-compact">{roleLabel[user?.role] || 'Member'}</div>
            </div>
            <ChevronDown size={14} className={`user-chevron ${showUserMenu ? 'open' : ''}`} />
          </button>

          {showUserMenu && (
            <div className="user-dropdown" id="user-dropdown">
              <div className="user-dropdown-header">
                <div className="user-avatar-lg">{initials}</div>
                <div>
                  <div className="user-dropdown-name">{user?.name}</div>
                  <div className="user-dropdown-email">{user?.email}</div>
                </div>
              </div>
              <div className="user-dropdown-divider" />
              <button className="user-dropdown-item" id="btn-profile">
                <User size={14} />
                <span>Profile Settings</span>
              </button>
              <button className="user-dropdown-item danger" onClick={logout} id="btn-logout">
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
