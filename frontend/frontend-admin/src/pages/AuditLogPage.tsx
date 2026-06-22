import React, { useState, useMemo } from 'react';
import { AUDIT_LOG } from '../data/mockData';

const badge = (color: 'amber' | 'green' | 'red' | 'blue' | 'gray' | 'orange' | 'purple', label: string) => {
  const map: Record<string, { bg: string; color: string }> = {
    amber:  { bg: '#fef3c7', color: '#d97706' },
    green:  { bg: '#dcfce7', color: '#16a34a' },
    red:    { bg: '#fee2e2', color: '#dc2626' },
    blue:   { bg: '#f0f4ff', color: '#2563eb' },
    gray:   { bg: '#f1f5f9', color: '#64748b' },
    orange: { bg: '#ffedd5', color: '#ea580c' },
    purple: { bg: '#ede9fe', color: '#7c3aed' },
  };
  const s = map[color];
  return (
    <span style={{
      backgroundColor: s.bg,
      color: s.color,
      borderRadius: 6,
      padding: '2px 10px',
      fontSize: 12,
      fontWeight: 600,
      display: 'inline-block',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
};

const roleBadge = (role: string) => {
  const r = (role || '').toLowerCase();
  if (r === 'compliance') return badge('green', role);
  if (r === 'risk') return badge('amber', role);
  if (r === 'operations') return badge('blue', role);
  if (r === 'superadmin' || r === 'super admin') return badge('red', role);
  return badge('gray', role);
};

interface AuditEntry {
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  detail: string;
  ipAddress: string;
}

const AuditLogPage: React.FC = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const entries: AuditEntry[] = Array.isArray(AUDIT_LOG) ? AUDIT_LOG : [];

  const filtered = useMemo(() => {
    return entries.filter(entry => {
      const entryDate = entry.timestamp ? entry.timestamp.split('T')[0] : '';
      if (fromDate && entryDate < fromDate) return false;
      if (toDate && entryDate > toDate) return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          entry.actor?.toLowerCase().includes(s) ||
          entry.action?.toLowerCase().includes(s) ||
          entry.detail?.toLowerCase().includes(s) ||
          entry.role?.toLowerCase().includes(s) ||
          entry.ipAddress?.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [entries, fromDate, toDate, search]);

  const styles: Record<string, React.CSSProperties> = {
    page: {
      fontFamily: "'Inter', -apple-system, sans-serif",
      background: '#f8fafc',
      minHeight: '100vh',
      padding: 28,
    },
    topRow: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: 20,
      flexWrap: 'wrap' as const,
      gap: 12,
    },
    heading: {
      fontSize: 22,
      fontWeight: 700,
      color: '#1a3c6e',
      marginBottom: 2,
    },
    subheading: {
      fontSize: 14,
      color: '#64748b',
    },
    btnExport: {
      background: '#1a3c6e',
      color: 'white',
      border: 'none',
      borderRadius: 8,
      padding: '10px 20px',
      fontWeight: 600,
      fontSize: 14,
      cursor: 'pointer',
      alignSelf: 'flex-start' as const,
    },
    filterCard: {
      background: 'white',
      border: '1px solid #d1d9f0',
      borderRadius: 12,
      padding: '16px 20px',
      marginBottom: 20,
      display: 'flex',
      gap: 16,
      flexWrap: 'wrap' as const,
      alignItems: 'flex-end',
    },
    filterGroup: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: 4,
    },
    filterLabel: {
      fontSize: 12,
      fontWeight: 600,
      color: '#374151',
    },
    filterInput: {
      border: '1px solid #d1d9f0',
      borderRadius: 8,
      padding: '8px 12px',
      fontSize: 13,
      fontFamily: "'Inter', -apple-system, sans-serif",
      outline: 'none',
      minWidth: 160,
    },
    searchInput: {
      border: '1px solid #d1d9f0',
      borderRadius: 8,
      padding: '8px 12px',
      fontSize: 13,
      fontFamily: "'Inter', -apple-system, sans-serif",
      outline: 'none',
      minWidth: 240,
    },
    tableContainer: {
      border: '1px solid #d1d9f0',
      borderRadius: 12,
      overflow: 'hidden',
      background: 'white',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse' as const,
      fontSize: 13,
    },
    th: {
      background: '#1a3c6e',
      color: 'white',
      padding: '12px 14px',
      textAlign: 'left' as const,
      fontWeight: 600,
      whiteSpace: 'nowrap' as const,
    },
    td: {
      padding: '11px 14px',
      borderBottom: '1px solid #e2e8f0',
      color: '#1e293b',
      verticalAlign: 'middle' as const,
    },
    countBar: {
      padding: '10px 16px',
      borderBottom: '1px solid #e2e8f0',
      fontSize: 13,
      color: '#64748b',
      background: '#f8fafc',
    },
    toast: {
      position: 'fixed' as const,
      bottom: 28,
      right: 28,
      background: '#1a3c6e',
      color: 'white',
      padding: '12px 22px',
      borderRadius: 8,
      fontWeight: 600,
      fontSize: 14,
      zIndex: 9999,
      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.topRow}>
        <div>
          <div style={styles.heading}>Audit Log</div>
          <div style={styles.subheading}>Read-only system activity log for compliance and investigation.</div>
        </div>
        <button style={styles.btnExport} onClick={() => showToast('Export queued')}>
          Export CSV
        </button>
      </div>

      <div style={styles.filterCard}>
        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>From Date</span>
          <input
            style={styles.filterInput}
            type="date"
            value={fromDate}
            onChange={e => setFromDate(e.target.value)}
          />
        </div>
        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>To Date</span>
          <input
            style={styles.filterInput}
            type="date"
            value={toDate}
            onChange={e => setToDate(e.target.value)}
          />
        </div>
        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>Search</span>
          <input
            style={styles.searchInput}
            type="text"
            placeholder="Actor, action, detail, IP..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {(fromDate || toDate || search) && (
          <button
            style={{ alignSelf: 'flex-end', background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: 13, fontWeight: 600, padding: '8px 4px' }}
            onClick={() => { setFromDate(''); setToDate(''); setSearch(''); }}
          >
            Clear Filters
          </button>
        )}
      </div>

      <div style={styles.tableContainer}>
        <div style={styles.countBar}>
          Showing <strong>{filtered.length}</strong> of <strong>{entries.length}</strong> entries
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Timestamp', 'Actor', 'Role', 'Action', 'Detail', 'IP Address'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry, i) => (
                <tr
                  key={i}
                  style={{ background: i % 2 === 0 ? 'white' : '#f0f4ff' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#e8eeff')}
                  onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? 'white' : '#f0f4ff')}
                >
                  <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: 12, whiteSpace: 'nowrap' }}>
                    {entry.timestamp}
                  </td>
                  <td style={{ ...styles.td, fontWeight: 600 }}>{entry.actor}</td>
                  <td style={styles.td}>{roleBadge(entry.role)}</td>
                  <td style={{ ...styles.td, color: '#1a3c6e', fontWeight: 500 }}>{entry.action}</td>
                  <td style={{ ...styles.td, maxWidth: 300, color: '#475569' }}>{entry.detail}</td>
                  <td style={{ ...styles.td, fontFamily: 'monospace', fontSize: 12 }}>{entry.ipAddress}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ ...styles.td, textAlign: 'center', color: '#64748b', padding: 40 }}>
                    No audit log entries match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
};

export default AuditLogPage;
