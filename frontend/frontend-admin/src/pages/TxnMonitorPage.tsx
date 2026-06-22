import { FLAGGED_TXNS } from '../data/mockData'

function riskBadge(risk: string) {
  const map: Record<string, string> = { Critical: 'badge-red', High: 'badge-orange', Medium: 'badge-amber', Low: 'badge-green' }
  return <span className={`badge ${map[risk] ?? 'badge-gray'}`}>{risk}</span>
}

function statusBadge(status: string) {
  const map: Record<string, string> = { open: 'badge-red', under_review: 'badge-amber', escalated: 'badge-orange', closed: 'badge-gray' }
  return <span className={`badge ${map[status] ?? 'badge-gray'}`}>{status.replace('_', ' ')}</span>
}

export default function TxnMonitorPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Transaction Monitor</div>
          <div className="page-subtitle">Real-time AML pattern detection and transaction surveillance</div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ borderTopColor: '#2563eb' }}>
          <div className="kpi-label">Monitored Today</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>1,247</div>
          <div className="kpi-sub">transactions</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#dc2626' }}>
          <div className="kpi-label">Flagged</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>4</div>
          <div className="kpi-sub">requiring review</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="kpi-label">Reviewed</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>12</div>
          <div className="kpi-sub">cleared today</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#d97706' }}>
          <div className="kpi-label">Escalated</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>2</div>
          <div className="kpi-sub">pending L2 action</div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#1a3c6e', marginBottom: 12 }}>Flagged Transactions</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>TXN ID</th>
                <th>Date / Time</th>
                <th>From</th>
                <th>To</th>
                <th>Amount</th>
                <th>Pattern Detected</th>
                <th>Risk Level</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {FLAGGED_TXNS.map(txn => (
                <tr key={txn.id}>
                  <td><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{txn.id}</span></td>
                  <td style={{ fontSize: 12, color: '#64748b' }}>{txn.date}</td>
                  <td style={{ fontSize: 13 }}>{txn.from}</td>
                  <td style={{ fontSize: 13 }}>{txn.to}</td>
                  <td style={{ fontWeight: 600 }}>{txn.amount}</td>
                  <td style={{ maxWidth: 200, fontSize: 12, color: '#475569' }}>{txn.reason}</td>
                  <td>{riskBadge(txn.risk)}</td>
                  <td>{statusBadge(txn.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#1a3c6e', marginBottom: 12 }}>Pattern Detection Rules Active</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { rule: 'Velocity Breach', desc: 'Daily transfer >AED 50,000', active: true },
            { rule: 'Structuring', desc: '3+ deposits just below threshold', active: true },
            { rule: 'Sanctions Screening', desc: 'OFAC / UN / EU list match', active: true },
            { rule: 'Dormant Account Activity', desc: 'Activity after 90+ days idle', active: true },
            { rule: 'Round-Tripping', desc: 'Funds return within 24 hours', active: true },
            { rule: 'Shell Entity Transfer', desc: 'Transfer to new entity <30 days old', active: false },
          ].map(r => (
            <div key={r.rule} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', background: r.active ? '#f0f4ff' : '#f8fafc', borderRadius: 8, border: '1px solid #d1d9f0' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: r.active ? '#16a34a' : '#94a3b8', marginTop: 5, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{r.rule}</div>
                <div style={{ fontSize: 11.5, color: '#64748b' }}>{r.desc}</div>
              </div>
              <span className={`badge ${r.active ? 'badge-green' : 'badge-gray'}`} style={{ marginLeft: 'auto' }}>{r.active ? 'Active' : 'Disabled'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
