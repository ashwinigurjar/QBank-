import { useState } from 'react'

const REPORT_CARDS = [
  { title: 'Monthly AML Summary', desc: 'Comprehensive summary of AML alerts, investigations, and resolutions for the month' },
  { title: 'Transaction Pattern Analysis', desc: 'Deep dive into transaction patterns, anomalies, and behavioral trends' },
  { title: 'Customer Risk Profile', desc: 'Risk scoring distribution and high-risk customer portfolio overview' },
  { title: 'Sanctions Screening Report', desc: 'OFAC, UN, and EU list screening results and hit analysis' },
  { title: 'Fraud Trend Analysis', desc: 'Fraud case trends, typologies, and financial impact assessment' },
  { title: 'Regulatory Filing Summary', desc: 'SAR filings, CTR reports, and regulatory submission status' },
]

const RECENT_REPORTS = [
  { name: 'Monthly AML Summary — Dec 2024', generated: '2025-01-01 09:00', status: 'Completed', size: '2.4 MB' },
  { name: 'Customer Risk Profile — Q4 2024', generated: '2024-12-31 17:30', status: 'Completed', size: '1.8 MB' },
  { name: 'Fraud Trend Analysis — Dec 2024', generated: '2024-12-30 14:15', status: 'Completed', size: '1.2 MB' },
  { name: 'Sanctions Screening — Jan 2025', generated: '2025-01-15 08:00', status: 'Processing', size: '—' },
]

export default function RiskReportsPage() {
  const [toast, setToast] = useState('')

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Risk Reports</div>
          <div className="page-subtitle">Generate and download regulatory and risk analytics reports</div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ borderTopColor: '#d97706' }}>
          <div className="kpi-label">Monthly SARs Filed</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>2</div>
          <div className="kpi-sub">this month</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#dc2626' }}>
          <div className="kpi-label">High-Risk Accounts</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>8</div>
          <div className="kpi-sub">score &gt; 70</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#2563eb' }}>
          <div className="kpi-label">AML Alerts</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>15</div>
          <div className="kpi-sub">this month</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#ea580c' }}>
          <div className="kpi-label">Fraud Cases</div>
          <div className="kpi-value" style={{ color: '#ea580c' }}>3</div>
          <div className="kpi-sub">active</div>
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#1a3c6e', marginBottom: 14 }}>Available Reports</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {REPORT_CARDS.map(r => (
            <div key={r.title} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{r.title}</div>
              <div style={{ fontSize: 13, color: '#64748b', flex: 1 }}>{r.desc}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-sm btn-primary" onClick={() => showToast(`${r.title} — report generation queued`)}>
                  Generate
                </button>
                <button className="btn btn-sm btn-ghost" onClick={() => showToast('Schedule feature coming soon')}>
                  Schedule
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#1a3c6e', marginBottom: 14 }}>Recent Reports</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Generated</th>
                <th>Status</th>
                <th>Size</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_REPORTS.map(r => (
                <tr key={r.name}>
                  <td style={{ fontWeight: 500 }}>{r.name}</td>
                  <td style={{ color: '#64748b', fontSize: 12 }}>{r.generated}</td>
                  <td>
                    <span className={`badge ${r.status === 'Completed' ? 'badge-green' : 'badge-amber'}`}>{r.status}</span>
                  </td>
                  <td style={{ color: '#64748b', fontSize: 13 }}>{r.size}</td>
                  <td>
                    {r.status === 'Completed' ? (
                      <button className="btn btn-sm btn-outline" onClick={() => showToast('Download started (demo)')}>
                        Download
                      </button>
                    ) : (
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>Processing…</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {toast && (
        <div className="toast-container"><div className="toast toast-info">{toast}</div></div>
      )}
    </div>
  )
}
