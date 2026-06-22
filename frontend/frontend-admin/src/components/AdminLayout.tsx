import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAdminStore } from '../store/adminStore';
import { ROLE_NAV, LEVEL_LABELS, getRoleLabel } from '../lib/permissions';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/onboarding': 'Onboarding Queue',
  '/customers': 'Customers',
  '/compliance': 'Compliance',
  '/sar': 'SAR Filing',
  '/escalations': 'Escalations',
  '/audit': 'Audit Log',
  '/alerts': 'Alert Queue',
  '/txn-monitor': 'Transaction Monitor',
  '/fraud': 'Fraud Cases',
  '/risk-reports': 'Risk Reports',
  '/txn-queue': 'Transaction Queue',
  '/support': 'Support Queue',
  '/topup': 'Top-up Station',
  '/reconciliation': 'Reconciliation',
  '/user-management': 'User Management',
  '/system-config': 'System Config',
  '/system-health': 'System Health',
};

const ROLE_BADGE_STYLES: Record<string, React.CSSProperties> = {
  compliance: { backgroundColor: '#dcfce7', color: '#16a34a' },
  risk: { backgroundColor: '#fef3c7', color: '#d97706' },
  operations: { backgroundColor: '#f0f4ff', color: '#2563eb' },
  superadmin: { backgroundColor: '#fee2e2', color: '#dc2626' },
};

// Session matches JWT admin token expiry (8 hours)
const SESSION_DURATION = 8 * 60 * 60;

function getInitials(fullName: string): string {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminUser: user, logout } = useAdminStore();

  const role = user?.role ?? 'operations';
  const level = user?.level ?? 1;
  const fullName = user?.fullName ?? '';

  const [secondsLeft, setSecondsLeft] = useState(SESSION_DURATION);

  // Reset timer on login
  useEffect(() => {
    setSecondsLeft(SESSION_DURATION);
  }, [user]);

  // Reset timer on any user activity
  useEffect(() => {
    const reset = () => setSecondsLeft(SESSION_DURATION);
    window.addEventListener('click', reset);
    window.addEventListener('keydown', reset);
    window.addEventListener('mousemove', reset);
    return () => {
      window.removeEventListener('click', reset);
      window.removeEventListener('keydown', reset);
      window.removeEventListener('mousemove', reset);
    };
  }, []);

  // Countdown — only auto-logout on true inactivity
  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          logout();
          navigate('/login');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [logout, navigate]);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  const timerLabel = hours > 0
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isWarning = secondsLeft <= 5 * 60 && secondsLeft > 0;

  const pageTitle =
    PAGE_TITLES[location.pathname] ??
    PAGE_TITLES[
      Object.keys(PAGE_TITLES).find((k) => location.pathname.startsWith(k)) ?? ''
    ] ??
    'Admin';

  const roleBadgeStyle: React.CSSProperties =
    ROLE_BADGE_STYLES[role] ?? ROLE_BADGE_STYLES['operations'];

  const navItems = (ROLE_NAV[role] ?? []).filter(
    (item: { l2Only?: boolean }) => !item.l2Only || level >= 2
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div
      className="admin-layout"
      style={{
        display: 'flex',
        height: '100vh',
        fontFamily: "'Inter', -apple-system, sans-serif",
        overflow: 'hidden',
      }}
    >
      {/* Sidebar */}
      <aside
        className="sidebar"
        style={{
          width: '220px',
          minWidth: '220px',
          backgroundColor: '#ffffff',
          borderRight: '1px solid #d1d9f0',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 100,
          overflowY: 'auto',
        }}
      >
        {/* Logo */}
        <div
          className="sidebar-logo"
          style={{
            padding: '20px 20px 16px 20px',
            borderBottom: '1px solid #d1d9f0',
          }}
        >
          <div
            className="sidebar-logo-text"
            style={{
              fontSize: '20px',
              fontWeight: 700,
              color: '#1a3c6e',
              letterSpacing: '-0.3px',
            }}
          >
            QB Admin
          </div>
          <div
            className="sidebar-logo-sub"
            style={{
              fontSize: '11px',
              color: '#64748b',
              marginTop: '2px',
              fontWeight: 500,
            }}
          >
            {getRoleLabel(role)}
          </div>
        </div>

        {/* Nav */}
        <nav
          className="sidebar-nav"
          style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}
        >
          {navItems.map(
            (item: { path: string; label: string; icon?: string }) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  ['nav-item', isActive ? 'active' : ''].filter(Boolean).join(' ')
                }
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '9px 20px',
                  fontSize: '14px',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#2563eb' : '#374151',
                  backgroundColor: isActive ? '#f0f4ff' : 'transparent',
                  textDecoration: 'none',
                  transition: 'background-color 0.15s, color 0.15s',
                  cursor: 'pointer',
                })}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  if (!el.classList.contains('active')) {
                    el.style.backgroundColor = '#f0f4ff';
                    el.style.color = '#2563eb';
                  }
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  if (!el.classList.contains('active')) {
                    el.style.backgroundColor = 'transparent';
                    el.style.color = '#374151';
                  }
                }}
              >
                {item.icon && (
                  <span style={{ fontSize: '16px', lineHeight: 1 }}>
                    {item.icon}
                  </span>
                )}
                <span>{item.label}</span>
              </NavLink>
            )
          )}
        </nav>

        {/* Footer */}
        <div
          className="sidebar-footer"
          style={{
            padding: '16px 20px',
            borderTop: '1px solid #d1d9f0',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              className="sidebar-avatar"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: '#1a3c6e',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {getInitials(fullName)}
            </div>
            <div className="sidebar-user" style={{ minWidth: 0, flex: 1 }}>
              <div
                className="sidebar-user-name"
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#1a3c6e',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {fullName}
              </div>
              <div
                className="sidebar-user-role"
                style={{
                  fontSize: '11px',
                  color: '#64748b',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {getRoleLabel(role)} &bull; {LEVEL_LABELS[level] ?? `L${level}`}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '7px 0',
              fontSize: '13px',
              fontWeight: 600,
              color: '#dc2626',
              backgroundColor: '#fee2e2',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'background-color 0.15s',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#fecaca';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#fee2e2';
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Right column */}
      <div
        style={{
          marginLeft: '220px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          overflow: 'hidden',
        }}
      >
        {/* Topbar */}
        <header
          className="topbar"
          style={{
            height: '60px',
            minHeight: '60px',
            backgroundColor: '#ffffff',
            borderBottom: '1px solid #d1d9f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
            position: 'sticky',
            top: 0,
            zIndex: 50,
          }}
        >
          <h1
            className="topbar-title"
            style={{
              fontSize: '18px',
              fontWeight: 700,
              color: '#1a3c6e',
              margin: 0,
            }}
          >
            {pageTitle}
          </h1>

          <div
            className="topbar-right"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            {/* Role badge */}
            <span
              className="badge"
              style={{
                ...roleBadgeStyle,
                padding: '4px 10px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2px',
              }}
            >
              {getRoleLabel(role)}
            </span>

            {/* Session timer */}
            <div
              className={`session-timer${isWarning ? ' warning' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '20px',
                backgroundColor: isWarning ? '#fef3c7' : '#f1f5f9',
                color: isWarning ? '#d97706' : '#64748b',
                fontSize: '13px',
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                transition: 'background-color 0.3s, color 0.3s',
              }}
            >
              <span style={{ fontSize: '12px' }}>{isWarning ? '⚠' : '⏱'}</span>
              <span>{timerLabel}</span>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              style={{
                padding: '7px 16px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#ffffff',
                backgroundColor: '#dc2626',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'background-color 0.15s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#b91c1c';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#dc2626';
              }}
            >
              Logout
            </button>
          </div>
        </header>

        {/* Main content */}
        <main
          className="main-content"
          style={{
            flex: 1,
            backgroundColor: '#f8fafc',
            overflowY: 'auto',
          }}
        >
          <div
            className="page-content"
            style={{
              padding: '28px',
              minHeight: '100%',
            }}
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
