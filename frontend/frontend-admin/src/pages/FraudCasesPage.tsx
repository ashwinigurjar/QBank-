import { useState } from 'react'
import { FRAUD_CASES } from '../data/mockData'
import type { FraudCase } from '../types'

type Filter = 'All' | 'open' | 'investigating' | 'closed'

function statusBadge(status: string) {
  const map: Record<string, string> = { open: 'badge-red', investigating: 'badge-amber', closed: 'badge-gray' }
  return <span className={`badge ${map[status] ?? 'badge-gray'}`}>{status}</span>
}

export default function FraudCasesPage() {
  const [filter, setFilter] = useState<Filter>('All')
  const [cases, setCases] = useState<FraudCase[]>(FRAUD_CASES)
  const [selected, setSelected] = useState<FraudCase | null>(null)
  const [toast, setToast] = useState('')

  const filters: Filter[] = ['All', 'open', 'investigating', 'closed']
  const filtered = filter === 'All' ? cases : cases.filter(c => c.status === filter)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  function closeCase(id: string) {
    setCases(prev => prev.map(c => c.id === id ? { ...c, status: 'closed' } : c))
    showToast(`Case ${id} closed successfully`)
    setSelected(null)
  }

  function openInvestigation(id: string) {
    setCases(prev => prev.map(c => c.id === id ? { ...c, status: 'investigating' } : c))
    showToast(`Case ${id} moved to Investigating`)
    setSelected(null)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Fraud Cases</div>
          <div className="page-subtitle">Active fraud investigation case management</div>
        </div>
        <button className="btn btn-primary" onClick={() => showToast('Case creation form coming soon')}>
          + New Case
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ borderTopColor: '#dc2626' }}>
          <div className="kpi-label">Open Cases</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>{cases.filter(c => c.status === 'open').length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#d97706' }}>
          <div className="kpi-label">Investigating</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{cases.filter(c => c.status === 'investigating').length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#64748b' }}>
          <div className="kpi-label">Closed</div>
          <div className="kpi-value" style={{ color: '#64748b' }}>{cases.filter(c => c.status === 'closed').length}</div>
        </div>
      </div>

      <div className="tab-bar">
        {filters.map(f => (
          <div key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'All' ? `All (${cases.length})` : f.charAt(0).toUpperCase() + f.slice(1)}
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Case ID</th>
              <th>Opened</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon">🔍</div><div className="empty-state-text">No cases match this filter</div></div></td></tr>
            )}
            {filtered.map(c => (
              <tr key={c.id}>
                <td><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{c.id}</span></td>
                <td style={{ color: '#64748b', fontSize: 12 }}>{c.opened}</td>
                <td>{c.customer}</td>
                <td>{c.type}</td>
                <td style={{ fontWeight: 600 }}>{c.amount}</td>
                <td>{statusBadge(c.status)}</td>
                <td style={{ fontSize: 12.5 }}>{c.assignee}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-blue" onClick={() => setSelected(c)}>Open Case</button>
                    {c.status !== 'closed' && (
                      <button className="btn btn-sm btn-ghost" onClick={() => closeCase(c.id)}>Close</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-title">Case Details: {selected.id}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', marginBottom: 16 }}>
              {[
                ['Customer', selected.customer],
                ['Type', selected.type],
                ['Amount', selected.amount],
                ['Status', selected.status],
                ['Opened', selected.opened],
                ['Assignee', selected.assignee],
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2, fontWeight: 600, textTransform: 'uppercase' }}>{label}</div>
                  <div style={{ fontSize: 13.5, color: '#1e293b', fontWeight: 500 }}>{value}</div>
                </div>
              ))}
            </div>
            <label className="form-label">Case Notes</label>
            <textarea className="form-textarea" placeholder="Add investigation notes..." />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              {selected.status === 'open' && (
                <button className="btn btn-amber" onClick={() => openInvestigation(selected.id)}>Start Investigation</button>
              )}
              {selected.status !== 'closed' && (
                <button className="btn btn-ghost" onClick={() => closeCase(selected.id)}>Close Case</button>
              )}
              <button className="btn btn-ghost" onClick={() => setSelected(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast-container"><div className="toast toast-success">{toast}</div></div>
      )}
    </div>
  )
}
