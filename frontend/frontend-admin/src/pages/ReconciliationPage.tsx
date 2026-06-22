import { useState } from 'react'
import { useAdminStore } from '../store/adminStore'

const UNRECON = [
  { id: 'TXN-6010', date: '2025-01-15', type: 'Transfer Out', expected: 'AED 2,000.00', actual: 'AED 1,998.50', variance: '-AED 1.50' },
  { id: 'TXN-6007', date: '2025-01-15', type: 'Top-up', expected: 'AED 500.00', actual: 'AED 500.00', variance: 'AED 0.00' },
  { id: 'TXN-5998', date: '2025-01-14', type: 'Bulk Transfer', expected: 'AED 250,000.00', actual: 'AED 249,750.00', variance: '-AED 250.00' },
  { id: 'TXN-5991', date: '2025-01-14', type: 'Transfer In', expected: 'AED 1,200.00', actual: 'AED 1,131.50', variance: '-AED 68.50' },
]

export default function ReconciliationPage() {
  const adminUser = useAdminStore(s => s.adminUser)
  const level = adminUser?.level ?? 1
  const [date, setDate] = useState('2025-01-15')
  const [rows, setRows] = useState(UNRECON)
  const [toast, setToast] = useState('')

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function markReconciled(id: string) {
    setRows(prev => prev.filter(r => r.id !== id))
    showToast(`${id} marked as reconciled`)
  }

  const totalVariance = rows.reduce((sum, r) => {
    const n = parseFloat(r.variance.replace(/[^0-9.-]/g, ''))
    return sum + (isNaN(n) ? 0 : Math.abs(n))
  }, 0)

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Reconciliation</div>
          <div className="page-subtitle">Daily transaction reconciliation and variance management</div>
        </div>
        <button className="btn btn-outline" onClick={() => showToast('Report generated (demo)')}>
          Generate Report
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <label className="form-label" style={{ marginBottom: 0 }}>Reconciliation Date:</label>
        <input
          type="date"
          className="form-input"
          style={{ width: 180 }}
          value={date}
          onChange={e => setDate(e.target.value)}
        />
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ borderTopColor: '#2563eb' }}>
          <div className="kpi-label">Total Transactions</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>156</div>
          <div className="kpi-sub">for {date}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="kpi-label">Reconciled</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>{156 - rows.length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#dc2626' }}>
          <div className="kpi-label">Unreconciled</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>{rows.length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#d97706' }}>
          <div className="kpi-label">Total Variance</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>AED {totalVariance.toFixed(2)}</div>
        </div>
      </div>

      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#1a3c6e', marginBottom: 12 }}>Unreconciled Items</div>
        {rows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✓</div>
            <div className="empty-state-text">All transactions reconciled for {date}</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>TXN ID</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Expected Amount</th>
                  <th>Actual Amount</th>
                  <th>Variance</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.id}>
                    <td><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{r.id}</span></td>
                    <td style={{ color: '#64748b', fontSize: 12 }}>{r.date}</td>
                    <td>{r.type}</td>
                    <td>{r.expected}</td>
                    <td>{r.actual}</td>
                    <td style={{ fontWeight: 600, color: r.variance === 'AED 0.00' ? '#16a34a' : '#dc2626' }}>
                      {r.variance}
                    </td>
                    <td>
                      {level >= 2 ? (
                        <button className="btn btn-sm btn-success" onClick={() => markReconciled(r.id)}>
                          Mark Reconciled
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>L2 required</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toast && <div className="toast-container"><div className="toast toast-success">{toast}</div></div>}
    </div>
  )
}
