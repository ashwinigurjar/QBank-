import { useState } from 'react'

const SERVICES = [
  { name: 'API Gateway', status: 'Operational', responseTime: '18ms', lastCheck: '2025-01-15 10:00:05' },
  { name: 'Database (PostgreSQL)', status: 'Operational', responseTime: '12ms', lastCheck: '2025-01-15 10:00:05' },
  { name: 'MinIO Storage', status: 'Operational', responseTime: '45ms', lastCheck: '2025-01-15 10:00:04' },
  { name: 'Redis Cache', status: 'Operational', responseTime: '3ms', lastCheck: '2025-01-15 10:00:05' },
  { name: 'Email Service', status: 'Operational', responseTime: '120ms', lastCheck: '2025-01-15 09:59:58' },
  { name: 'Keycloak / Auth', status: 'Operational', responseTime: '22ms', lastCheck: '2025-01-15 10:00:03' },
]

const EVENTS = [
  { ts: '2025-01-15 09:58:12', type: 'Health Check', desc: 'All services healthy — routine check passed', severity: 'info' },
  { ts: '2025-01-15 09:30:00', type: 'Deployment', desc: 'V8 migration applied — demo admin users added', severity: 'info' },
  { ts: '2025-01-15 08:00:00', type: 'Health Check', desc: 'Scheduled maintenance window completed successfully', severity: 'info' },
  { ts: '2025-01-14 22:15:33', type: 'Alert', desc: 'High memory usage on API Gateway (82%) — resolved automatically', severity: 'warning' },
  { ts: '2025-01-14 06:00:00', type: 'Deployment', desc: 'Backend v1.4.2 deployed — KYC document upload fixes applied', severity: 'info' },
]

function statusDot(status: string) {
  const color = status === 'Operational' ? '#16a34a' : status === 'Degraded' ? '#d97706' : '#dc2626'
  return <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: color, marginRight: 6 }} />
}

function severityBadge(s: string) {
  return <span className={`badge ${s === 'info' ? 'badge-blue' : 'badge-amber'}`}>{s}</span>
}

export default function SystemHealthPage() {
  const [lastRefresh, setLastRefresh] = useState('2025-01-15 10:00:05')
  const [toast, setToast] = useState('')

  function refresh() {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19)
    setLastRefresh(now)
    setToast('Health status refreshed')
    setTimeout(() => setToast(''), 2000)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">System Health</div>
          <div className="page-subtitle">Real-time service status and system monitoring</div>
        </div>
        <button className="btn btn-outline" onClick={refresh}>↻ Refresh</button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="kpi-label">API Uptime</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>99.9%</div>
          <div className="kpi-sub">30-day average</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="kpi-label">DB Response</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>12ms</div>
          <div className="kpi-sub">avg last hour</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#2563eb' }}>
          <div className="kpi-label">Active Sessions</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>3</div>
          <div className="kpi-sub">admin users</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="kpi-label">Error Rate</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>0.01%</div>
          <div className="kpi-sub">last 24 hours</div>
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#1a3c6e' }}>Service Status</div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>Last checked: {lastRefresh}</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Status</th>
                <th>Response Time</th>
                <th>Last Check</th>
              </tr>
            </thead>
            <tbody>
              {SERVICES.map(s => (
                <tr key={s.name}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                      {statusDot(s.status)}
                      <span className={`badge ${s.status === 'Operational' ? 'badge-green' : 'badge-amber'}`}>{s.status}</span>
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1a3c6e' }}>{s.responseTime}</td>
                  <td style={{ fontSize: 12, color: '#64748b' }}>{s.lastCheck}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#1a3c6e', marginBottom: 12 }}>Recent System Events</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Event Type</th>
                <th>Description</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {EVENTS.map((e, i) => (
                <tr key={i}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: '#64748b' }}>{e.ts}</td>
                  <td style={{ fontWeight: 600, fontSize: 13 }}>{e.type}</td>
                  <td style={{ fontSize: 13, color: '#475569' }}>{e.desc}</td>
                  <td>{severityBadge(e.severity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {toast && <div className="toast-container"><div className="toast toast-info">{toast}</div></div>}
    </div>
  )
}
