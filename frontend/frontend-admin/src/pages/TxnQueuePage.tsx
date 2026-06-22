import { useState } from 'react'
import { OPS_TRANSACTIONS } from '../data/mockData'
import type { OpsTransaction } from '../types'
import { useAdminStore } from '../store/adminStore'

type Filter = 'All' | 'pending' | 'requires_approval' | 'completed' | 'failed'

function statusBadge(status: string) {
  const map: Record<string, string> = {
    pending: 'badge-amber', requires_approval: 'badge-blue', completed: 'badge-green', failed: 'badge-red'
  }
  const label: Record<string, string> = {
    pending: 'Pending', requires_approval: 'Requires Approval', completed: 'Completed', failed: 'Failed'
  }
  return <span className={`badge ${map[status] ?? 'badge-gray'}`}>{label[status] ?? status}</span>
}

export default function TxnQueuePage() {
  const adminUser = useAdminStore(s => s.adminUser)
  const level = adminUser?.level ?? 1

  const [filter, setFilter] = useState<Filter>('All')
  const [txns, setTxns] = useState<OpsTransaction[]>(OPS_TRANSACTIONS)
  const [modal, setModal] = useState<{ txn: OpsTransaction; action: 'process' | 'approve' } | null>(null)
  const [toast, setToast] = useState('')

  const filters: Filter[] = ['All', 'pending', 'requires_approval', 'completed', 'failed']
  const filtered = filter === 'All' ? txns : txns.filter(t => t.status === filter)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function handleAction() {
    if (!modal) return
    const newStatus = 'completed'
    setTxns(prev => prev.map(t => t.id === modal.txn.id ? { ...t, status: newStatus } : t))
    showToast(`Transaction ${modal.txn.id} processed successfully`)
    setModal(null)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Transaction Queue</div>
          <div className="page-subtitle">Pending and queued transactions requiring processing</div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ borderTopColor: '#2563eb' }}>
          <div className="kpi-label">Total Queue</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>{txns.length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#d97706' }}>
          <div className="kpi-label">Pending</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{txns.filter(t => t.status === 'pending').length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#dc2626' }}>
          <div className="kpi-label">Requires Approval</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>{txns.filter(t => t.status === 'requires_approval').length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="kpi-label">Processed Today</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>156</div>
        </div>
      </div>

      <div className="tab-bar">
        {filters.map(f => (
          <div key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'All' ? 'All' : f.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>TXN ID</th>
              <th>Time</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Channel</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon">◈</div><div className="empty-state-text">No transactions match this filter</div></div></td></tr>
            )}
            {filtered.map(t => (
              <tr key={t.id}>
                <td><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{t.id}</span></td>
                <td style={{ color: '#64748b', fontSize: 12 }}>{t.ts}</td>
                <td>{t.customer}</td>
                <td>{t.type}</td>
                <td style={{ fontWeight: 600 }}>{t.amount}</td>
                <td>{statusBadge(t.status)}</td>
                <td style={{ fontSize: 12.5 }}>{t.channel}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {t.status === 'pending' && (
                      <button className="btn btn-sm btn-success" onClick={() => setModal({ txn: t, action: 'process' })}>
                        Process
                      </button>
                    )}
                    {t.status === 'requires_approval' && level >= 2 && (
                      <button className="btn btn-sm btn-blue" onClick={() => setModal({ txn: t, action: 'approve' })}>
                        Approve
                      </button>
                    )}
                    {t.status === 'requires_approval' && level < 2 && (
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>L2 required</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">
              {modal.action === 'process' ? 'Process Transaction' : 'Approve Transaction'}
            </div>
            <div style={{ marginBottom: 16, background: '#f8fafc', borderRadius: 8, padding: '12px 14px' }}>
              <div className="info-row"><span className="info-label">TXN ID</span><span className="info-value">{modal.txn.id}</span></div>
              <div className="info-row"><span className="info-label">Customer</span><span className="info-value">{modal.txn.customer}</span></div>
              <div className="info-row"><span className="info-label">Amount</span><span className="info-value" style={{ fontWeight: 700 }}>{modal.txn.amount}</span></div>
              <div className="info-row"><span className="info-label">Type</span><span className="info-value">{modal.txn.type}</span></div>
            </div>
            <label className="form-label">Notes (optional)</label>
            <textarea className="form-textarea" placeholder="Add processing notes..." />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn btn-success" onClick={handleAction}>Confirm & Process</button>
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast-container"><div className="toast toast-success">{toast}</div></div>}
    </div>
  )
}
