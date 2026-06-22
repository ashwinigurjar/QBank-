import React from 'react';
import { useAdminStore } from '../store/adminStore';
import { KYC_APPS, RISK_ALERTS, OPS_TRANSACTIONS, AUDIT_LOG } from '../data/mockData';
import { AdminRole } from '../types';

// ─── Badge helpers ────────────────────────────────────────────────────────────

const BADGE_STYLES: Record<string, React.CSSProperties> = {
  pending:    { background: '#fef3c7', color: '#d97706' },
  approved:   { background: '#dcfce7', color: '#16a34a' },
  rejected:   { background: '#fee2e2', color: '#dc2626' },
  flagged:    { background: '#fee2e2', color: '#dc2626' },
  review:     { background: '#f0f4ff', color: '#2563eb' },
  open:       { background: '#fef3c7', color: '#d97706' },
  resolved:   { background: '#dcfce7', color: '#16a34a' },
  closed:     { background: '#f1f5f9', color: '#64748b' },
  failed:     { background: '#fee2e2', color: '#dc2626' },
  processed:  { background: '#dcfce7', color: '#16a34a' },
  completed:  { background: '#dcfce7', color: '#16a34a' },
  processing: { background: '#f0f4ff', color: '#2563eb' },
  cancelled:  { background: '#f1f5f9', color: '#64748b' },
  high:       { background: '#ffedd5', color: '#ea580c' },
  medium:     { background: '#fef3c7', color: '#d97706' },
  low:        { background: '#dcfce7', color: '#16a34a' },
  critical:   { background: '#fee2e2', color: '#dc2626' },
  info:       { background: '#ede9fe', color: '#7c3aed' },
  warning:    { background: '#fef3c7', color: '#d97706' },
  error:      { background: '#fee2e2', color: '#dc2626' },
};

const badgeBaseStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: '9999px',
  fontSize: '12px',
  fontWeight: 600,
  textTransform: 'capitalize',
  whiteSpace: 'nowrap',
};

function statusBadge(status: string): JSX.Element {
  const key = status.toLowerCase().replace(/\s+/g, '_');
  const style = BADGE_STYLES[key] ?? { background: '#f1f5f9', color: '#64748b' };
  return (
    <span style={{ ...badgeBaseStyle, ...style }}>
      {status}
    </span>
  );
}

function riskChip(score: number): JSX.Element {
  let label: string;
  let style: React.CSSProperties;

  if (score < 40) {
    label = `${score} Low`;
    style = { background: '#dcfce7', color: '#16a34a' };
  } else if (score < 70) {
    label = `${score} Medium`;
    style = { background: '#fef3c7', color: '#d97706' };
  } else if (score <= 85) {
    label = `${score} High`;
    style = { background: '#ffedd5', color: '#ea580c' };
  } else {
    label = `${score} Critical`;
    style = { background: '#fee2e2', color: '#dc2626' };
  }

  return (
    <span style={{ ...badgeBaseStyle, ...style }}>
      {label}
    </span>
  );
}

// ─── KPI Card ────────────────────────────────────────────────────────────────

interface KpiCardProps {
  label: string;
  value: string | number;
  borderColor: string;
}

function KpiCard({ label, value, borderColor }: KpiCardProps): JSX.Element {
  return (
    <div
      className="kpi-card"
      style={{
        background: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #d1d9f0',
        borderTop: `3px solid ${borderColor}`,
        padding: '20px',
        flex: '1 1 180px',
        minWidth: 0,
      }}
    >
      <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginBottom: '8px' }}>
        {label}
      </div>
      <div style={{ fontSize: '28px', fontWeight: 700, color: '#1a3c6e', lineHeight: 1 }}>
        {value}
      </div>
    </div>
  );
}

// ─── Table shared styles ─────────────────────────────────────────────────────

const tableWrapStyle: React.CSSProperties = {
  border: '1px solid #d1d9f0',
  borderRadius: '12px',
  overflow: 'hidden',
  marginTop: '28px',
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontFamily: "'Inter', -apple-system, sans-serif",
  fontSize: '13px',
};

const theadStyle: React.CSSProperties = {
  background: '#1a3c6e',
  color: '#ffffff',
};

const thStyle: React.CSSProperties = {
  padding: '12px 16px',
  textAlign: 'left',
  fontWeight: 600,
  fontSize: '12px',
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
};

function tdStyle(idx: number): React.CSSProperties {
  return {
    padding: '11px 16px',
    color: '#1e293b',
    background: idx % 2 === 0 ? '#ffffff' : '#f0f4ff',
    borderBottom: '1px solid #e8eeff',
    whiteSpace: 'nowrap',
  };
}

// ─── Role-specific dashboards ────────────────────────────────────────────────

function ComplianceDashboard(): JSX.Element {
  const rows = KYC_APPS.slice(0, 5);
  return (
    <>
      <div className="kpi-grid" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <KpiCard label="Pending KYC"     value={12} borderColor="#2563eb" />
        <KpiCard label="Action Required" value={3}  borderColor="#d97706" />
        <KpiCard label="Flagged"         value={2}  borderColor="#dc2626" />
        <KpiCard label="Approved Today"  value={8}  borderColor="#16a34a" />
      </div>

      <div className="table-wrap" style={tableWrapStyle}>
        <table style={tableStyle}>
          <thead style={theadStyle}>
            <tr>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Risk Score</th>
              <th style={thStyle}>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any, i: number) => (
              <tr key={row.id ?? i}>
                <td style={tdStyle(i)}>{row.name ?? row.applicantName ?? '—'}</td>
                <td style={tdStyle(i)}>{row.type ?? row.kycType ?? '—'}</td>
                <td style={tdStyle(i)}>{statusBadge(String(row.status ?? '—'))}</td>
                <td style={tdStyle(i)}>{riskChip(Number(row.riskScore ?? row.risk ?? 0))}</td>
                <td style={tdStyle(i)}>{row.submittedDate ?? row.submitted ?? row.createdAt ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function RiskDashboard(): JSX.Element {
  const rows = RISK_ALERTS.slice(0, 5);
  return (
    <>
      <div className="kpi-grid" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <KpiCard label="Open Alerts"    value={4} borderColor="#dc2626" />
        <KpiCard label="High Risk"      value={2} borderColor="#d97706" />
        <KpiCard label="Cases Open"     value={3} borderColor="#ea580c" />
        <KpiCard label="Resolved Today" value={7} borderColor="#16a34a" />
      </div>

      <div className="table-wrap" style={tableWrapStyle}>
        <table style={tableStyle}>
          <thead style={theadStyle}>
            <tr>
              <th style={thStyle}>Alert ID</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Customer</th>
              <th style={thStyle}>Amount</th>
              <th style={thStyle}>Score</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any, i: number) => (
              <tr key={row.id ?? i}>
                <td style={tdStyle(i)}>{row.id ?? `ALT-${i + 1}`}</td>
                <td style={tdStyle(i)}>{row.type ?? row.alertType ?? '—'}</td>
                <td style={tdStyle(i)}>{row.customer ?? row.customerName ?? '—'}</td>
                <td style={tdStyle(i)}>{row.amount != null ? `$${Number(row.amount).toLocaleString()}` : '—'}</td>
                <td style={tdStyle(i)}>{riskChip(Number(row.score ?? row.riskScore ?? 0))}</td>
                <td style={tdStyle(i)}>{statusBadge(String(row.status ?? '—'))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function OperationsDashboard(): JSX.Element {
  const rows = OPS_TRANSACTIONS.slice(0, 5);
  return (
    <>
      <div className="kpi-grid" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <KpiCard label="Pending Txns"    value={8}   borderColor="#2563eb" />
        <KpiCard label="Support Tickets" value={4}   borderColor="#d97706" />
        <KpiCard label="Failed Txns"     value={2}   borderColor="#dc2626" />
        <KpiCard label="Processed Today" value={156} borderColor="#16a34a" />
      </div>

      <div className="table-wrap" style={tableWrapStyle}>
        <table style={tableStyle}>
          <thead style={theadStyle}>
            <tr>
              <th style={thStyle}>Txn ID</th>
              <th style={thStyle}>Customer</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Amount</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Channel</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any, i: number) => (
              <tr key={row.id ?? i}>
                <td style={tdStyle(i)}>{row.id ?? `TXN-${i + 1}`}</td>
                <td style={tdStyle(i)}>{row.customer ?? row.customerName ?? '—'}</td>
                <td style={tdStyle(i)}>{row.type ?? row.txnType ?? '—'}</td>
                <td style={tdStyle(i)}>{row.amount != null ? `$${Number(row.amount).toLocaleString()}` : '—'}</td>
                <td style={tdStyle(i)}>{statusBadge(String(row.status ?? '—'))}</td>
                <td style={tdStyle(i)}>{row.channel ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function SuperAdminDashboard(): JSX.Element {
  const rows = AUDIT_LOG.slice(0, 5);
  return (
    <>
      <div className="kpi-grid" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <KpiCard label="Total Staff"     value={7}       borderColor="#2563eb" />
        <KpiCard label="Active Sessions" value={3}       borderColor="#16a34a" />
        <KpiCard label="System Uptime"   value="99.9%"   borderColor="#16a34a" />
        <KpiCard label="Alerts Today"    value={6}       borderColor="#d97706" />
      </div>

      <div className="table-wrap" style={tableWrapStyle}>
        <table style={tableStyle}>
          <thead style={theadStyle}>
            <tr>
              <th style={thStyle}>Timestamp</th>
              <th style={thStyle}>Actor</th>
              <th style={thStyle}>Action</th>
              <th style={thStyle}>Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any, i: number) => (
              <tr key={row.id ?? i}>
                <td style={tdStyle(i)}>{row.timestamp ?? row.createdAt ?? '—'}</td>
                <td style={tdStyle(i)}>{row.actor ?? row.user ?? row.performedBy ?? '—'}</td>
                <td style={tdStyle(i)}>{row.action ?? row.event ?? '—'}</td>
                <td style={tdStyle(i)}>{row.detail ?? row.description ?? row.meta ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ─── Page header config per role ─────────────────────────────────────────────

const ROLE_META: Record<AdminRole, { title: string; subtitle: string; badgeStyle: React.CSSProperties }> = {
  compliance: {
    title: 'Compliance Dashboard',
    subtitle: 'KYC reviews, risk assessments and regulatory compliance',
    badgeStyle: { background: '#dcfce7', color: '#16a34a' },
  },
  risk: {
    title: 'Risk Dashboard',
    subtitle: 'Alert management, risk scoring and case tracking',
    badgeStyle: { background: '#fef3c7', color: '#d97706' },
  },
  operations: {
    title: 'Operations Dashboard',
    subtitle: 'Transaction processing, support tickets and channel monitoring',
    badgeStyle: { background: '#f0f4ff', color: '#2563eb' },
  },
  superadmin: {
    title: 'Super Admin Dashboard',
    subtitle: 'System health, staff management and audit activity',
    badgeStyle: { background: '#fee2e2', color: '#dc2626' },
  },
};

// ─── Main page ────────────────────────────────────────────────────────────────

const DashboardPage: React.FC = () => {
  const user = useAdminStore((s: any) => s.adminUser);
  const role: AdminRole = user?.role ?? 'compliance';
  const meta = ROLE_META[role] ?? ROLE_META.compliance;

  return (
    <div
      style={{
        fontFamily: "'Inter', -apple-system, sans-serif",
        background: '#f8fafc',
        minHeight: '100%',
        padding: '28px',
        boxSizing: 'border-box',
      }}
    >
      {/* Page header */}
      <div
        className="page-header"
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: '24px',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#1a3c6e', margin: 0 }}>
              {meta.title}
            </h1>
            <span
              style={{
                ...badgeBaseStyle,
                ...meta.badgeStyle,
                textTransform: 'capitalize',
              }}
            >
              {role}
            </span>
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
            {meta.subtitle}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            {user?.name ?? 'User'}{user?.level ? ` — ${user.level}` : ''}
          </span>
        </div>
      </div>

      {/* KPI grid + table */}
      {role === 'compliance' && <ComplianceDashboard />}
      {role === 'risk'       && <RiskDashboard />}
      {role === 'operations' && <OperationsDashboard />}
      {role === 'superadmin' && <SuperAdminDashboard />}
    </div>
  );
};

export default DashboardPage;
