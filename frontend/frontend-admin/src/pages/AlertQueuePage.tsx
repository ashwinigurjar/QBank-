import { useState } from 'react'
import { RISK_ALERTS } from '../data/mockData'
import type { RiskAlert } from '../types'

type Filter = 'All' | 'open' | 'under_review' | 'escalated' | 'closed'

function riskChip(score: number) {
  if (score >= 85) return <span className="risk-chip risk-critical">{score}</span>
  if (score >= 70) return <span className="risk-chip risk-high">{score}</span>
  if (score >= 40) return <span className="risk-chip risk-medium">{score}</span>
  return <span className="risk-chip risk-low">{score}</span>
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    open: 'badge-red', under_review: 'badge-amber', escalated: 'badge-orange', closed: 'badge-gray'
  }
  return <span className={`badge ${map[status] ?? 'badge-gray'}`}>{status.replace('_', ' ')}</span>
}

export default function AlertQueuePage() {
  const [filter, setFilter] = useState<Filter>('All')
  const [alerts, setAlerts] = useState<RiskAlert[]>(RISK_ALERTS)
  const [modal, setModal] = useState<{ alert: RiskAlert; action: 'investigate' | 'dismiss' } | null>(null)
  const [notes, setNotes] = useState('')
  const [toast, setToast] = useState('')

  const filters: Filter[] = ['All', 'open', 'under_review', 'escalated', 'closed']
  const filtered = filter === 'All' ? alerts : alerts.filter(a => a.status === filter)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  function handleAction() {
    if (!modal) return
    const newStatus = modal.action === 'investigate' ? 'under_review' : 'closed'
    setAlerts(prev => prev.map(a => a.id === modal.alert.id ? { ...a, status: newStatus } : a))
    showToast(modal.action === 'investigate' ? `Alert ${modal.alert.id} moved to Under Review` : `Alert ${modal.alert.id} dismissed`)
    setModal(null)
    setNotes('')
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Alert Queue</div>
          <div className="page-subtitle">AML and risk alerts requiring investigation</div>
        </div>
      </div>

      <div className="tab-bar">
        {filters.map(f => (
          <div key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'All' ? 'All' : f.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
            {f === 'All' && <span className="ml-1 text-xs">({alerts.length})</span>}
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Alert ID</th>
              <th>Created</th>
              <th>Type</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Risk Score</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon">⚠</div><div className="empty-state-text">No alerts match this filter</div></div></td></tr>
            )}
            {filtered.map(alert => (
              <tr key={alert.id}>
                <td><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{alert.id}</span></td>
                <td style={{ color: '#64748b', fontSize: 12 }}>{alert.created}</td>
                <td>{alert.type}</td>
                <td>{alert.customer}</td>
                <td style={{ fontWeight: 600 }}>{alert.amount}</td>
                <td>{riskChip(alert.score)}</td>
                <td>{statusBadge(alert.status)}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {alert.status !== 'closed' && (
                      <button className="btn btn-sm btn-blue" onClick={() => setModal({ alert, action: 'investigate' })}>
                        Investigate
                      </button>
                    )}
                    {alert.status === 'open' && (
                      <button className="btn btn-sm btn-ghost" onClick={() => setModal({ alert, action: 'dismiss' })}>
                        Dismiss
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <>
          <div className="modal-overlay" onClick={() => setModal(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-title">
                {modal.action === 'investigate' ? 'Investigate Alert' : 'Dismiss Alert'}: {modal.alert.id}
              </div>
              <div style={{ marginBottom: 12, fontSize: 13.5, color: '#64748b' }}>
                <strong>{modal.alert.type}</strong> — {modal.alert.customer} — {modal.alert.amount}
              </div>
              <label className="form-label">Investigation Notes</label>
              <textarea
                className="form-textarea"
                placeholder="Add notes about this alert..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <button className={`btn ${modal.action === 'investigate' ? 'btn-blue' : 'btn-danger'}`} onClick={handleAction}>
                  {modal.action === 'investigate' ? 'Mark Under Review' : 'Dismiss Alert'}
                </button>
                <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              </div>
            </div>
          </div>
        </>
      )}

      {toast && (
        <div className="toast-container">
          <div className="toast toast-success">{toast}</div>
        </div>
      )}
    </div>
  )
}
