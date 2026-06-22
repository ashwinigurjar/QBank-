import React, { useState, useMemo, useEffect } from 'react';
import { KycApp } from '../types';
import ReviewDrawer from '../components/ReviewDrawer';
import api from '../lib/api';

type StatusFilter =
  | 'All'
  | 'Pending'
  | 'Action Required'
  | 'Under Review'
  | 'Flagged'
  | 'Approved'
  | 'Rejected';

const STATUS_TABS: StatusFilter[] = [
  'All',
  'Pending',
  'Action Required',
  'Under Review',
  'Flagged',
  'Approved',
  'Rejected',
];

const statusBadgeStyle = (status: string): React.CSSProperties => {
  const map: Record<string, React.CSSProperties> = {
    Pending: { background: '#fef3c7', color: '#d97706' },
    'Action Required': { background: '#ffedd5', color: '#ea580c' },
    'Under Review': { background: '#f0f4ff', color: '#2563eb' },
    Flagged: { background: '#ede9fe', color: '#7c3aed' },
    Approved: { background: '#dcfce7', color: '#16a34a' },
    Rejected: { background: '#fee2e2', color: '#dc2626' },
  };
  return map[status] ?? { background: '#f1f5f9', color: '#64748b' };
};

const riskChipStyle = (score: number): React.CSSProperties => {
  if (score <= 30) return { background: '#dcfce7', color: '#16a34a' };
  if (score <= 60) return { background: '#fef3c7', color: '#d97706' };
  if (score <= 80) return { background: '#ffedd5', color: '#ea580c' };
  return { background: '#fee2e2', color: '#dc2626' };
};

const riskLabel = (score: number): string => {
  if (score <= 30) return 'Low';
  if (score <= 60) return 'Medium';
  if (score <= 80) return 'High';
  return 'Critical';
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    fontFamily: "'Inter', -apple-system, sans-serif",
    background: '#f8fafc',
    minHeight: '100vh',
    padding: '28px',
  },
  pageTitle: {
    fontSize: '22px',
    fontWeight: 700,
    color: '#1a3c6e',
    marginBottom: '4px',
  },
  pageSubtitle: {
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '24px',
  },
  filtersRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '20px',
    gap: '16px',
    flexWrap: 'wrap' as const,
  },
  tabsContainer: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap' as const,
  },
  tab: (active: boolean): React.CSSProperties => ({
    padding: '7px 14px',
    borderRadius: '8px',
    border: active ? '1.5px solid #2563eb' : '1.5px solid #d1d9f0',
    background: active ? '#f0f4ff' : 'white',
    color: active ? '#2563eb' : '#64748b',
    fontWeight: active ? 600 : 400,
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.15s',
  }),
  searchInput: {
    padding: '8px 14px',
    borderRadius: '8px',
    border: '1px solid #d1d9f0',
    fontSize: '14px',
    width: '240px',
    outline: 'none',
    background: 'white',
    color: '#1a3c6e',
  },
  tableCard: {
    background: 'white',
    borderRadius: '12px',
    border: '1px solid #d1d9f0',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    fontSize: '14px',
  },
  thead: {
    background: '#1a3c6e',
    color: 'white',
  },
  th: {
    padding: '12px 16px',
    textAlign: 'left' as const,
    fontWeight: 600,
    fontSize: '13px',
    letterSpacing: '0.03em',
    whiteSpace: 'nowrap' as const,
  },
  td: {
    padding: '12px 16px',
    color: '#1e293b',
    verticalAlign: 'middle' as const,
  },
  badge: (style: React.CSSProperties): React.CSSProperties => ({
    ...style,
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
  }),
  riskChip: (score: number): React.CSSProperties => ({
    ...riskChipStyle(score),
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
  }),
  reviewBtn: {
    background: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '6px 14px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.15s',
  },
  emptyRow: {
    padding: '40px',
    textAlign: 'center' as const,
    color: '#64748b',
    fontSize: '14px',
  },
};

const OnboardingPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<KycApp | null>(null);
  const [apps, setApps] = useState<KycApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const userLevel = 1;

  useEffect(() => {
    api.get('/api/admin/kyc')
      .then((res) => setApps(res.data))
      .catch(() => setError('Failed to load KYC applications.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return apps.filter((app) => {
      const matchesStatus =
        statusFilter === 'All' || app.status === statusFilter;
      const matchesSearch = app.name
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [apps, statusFilter, search]);

  const openReview = (app: KycApp) => {
    setSelectedApp(app);
    setDrawerOpen(true);
  };

  const handleAction = (id: string, action: string, notes: string) => {
    setDrawerOpen(false);
    setSelectedApp(null);
    api.patch(`/api/admin/kyc/applications/${id}/review`, { action, notes })
      .then(() => api.get('/api/admin/kyc'))
      .then((res) => setApps(res.data))
      .catch((err) => {
        const msg = err.response?.data?.message ?? 'Action failed. Please try again.';
        setError(msg);
      });
  };

  if (loading) return (
    <div style={{ padding: 40, color: '#64748b', fontFamily: "'Inter', sans-serif" }}>
      Loading KYC applications...
    </div>
  );

  if (error) return (
    <div style={{ padding: 40, color: '#dc2626', fontFamily: "'Inter', sans-serif" }}>
      {error}
    </div>
  );

  return (
    <div style={styles.container}>
      <div style={styles.pageTitle}>KYC Onboarding Queue</div>
      <div style={styles.pageSubtitle}>
        Review and action incoming KYC applications
      </div>

      <div style={styles.filtersRow}>
        <div style={styles.tabsContainer}>
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              style={styles.tab(statusFilter === tab)}
              onClick={() => setStatusFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search applicant name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      <div style={styles.tableCard}>
        <table style={styles.table}>
          <thead style={styles.thead}>
            <tr>
              <th style={styles.th}>Applicant</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Submitted</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Risk Score</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={styles.emptyRow}>
                  No applications match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((app, idx) => (
                <tr
                  key={app.id}
                  style={{
                    background: idx % 2 === 0 ? 'white' : '#f0f4ff',
                    transition: 'background 0.15s',
                    cursor: 'default',
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLTableRowElement).style.background =
                      '#e8eeff')
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLTableRowElement).style.background =
                      idx % 2 === 0 ? 'white' : '#f0f4ff')
                  }
                >
                  <td style={styles.td}>
                    <div style={{ fontWeight: 600, color: '#1a3c6e' }}>
                      {app.name}
                    </div>
                    {app.email && (
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {app.email}
                      </div>
                    )}
                  </td>
                  <td style={styles.td}>
                    <span
                      style={styles.badge({
                        background: '#f0f4ff',
                        color: '#2563eb',
                      })}
                    >
                      {app.type}
                    </span>
                  </td>
                  <td style={{ ...styles.td, color: '#64748b', fontSize: '13px' }}>
                    {app.submitted ? new Date(app.submitted).toLocaleDateString() : '—'}
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge(statusBadgeStyle(app.status))}>
                      {app.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.riskChip(app.risk)}>
                      {app.risk} — {riskLabel(app.risk)}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button
                      style={styles.reviewBtn}
                      onClick={() => openReview(app)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ReviewDrawer
        open={drawerOpen}
        app={selectedApp}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedApp(null);
        }}
        userLevel={userLevel}
        onAction={(id, action, notes) => handleAction(id, action, notes)}
      />
    </div>
  );
};

export default OnboardingPage;
