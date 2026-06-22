import { useState } from 'react'
import { SUPPORT_TICKETS } from '../data/mockData'
import type { SupportTicket } from '../types'
import { useAdminStore } from '../store/adminStore'

type StatusFilter = 'All' | 'open' | 'in_progress' | 'escalated' | 'resolved'
type PriorityFilter = 'All' | 'Critical' | 'High' | 'Medium' | 'Low'

function priorityBadge(p: string) {
  const map: Record<string, string> = { Critical: 'badge-red', High: 'badge-orange', Medium: 'badge-amber', Low: 'badge-gray' }
  return <span className={`badge ${map[p] ?? 'badge-gray'}`}>{p}</span>
}

function statusBadge(s: string) {
  const map: Record<string, string> = { open: 'badge-blue', in_progress: 'badge-amber', escalated: 'badge-orange', resolved: 'badge-green' }
  return <span className={`badge ${map[s] ?? 'badge-gray'}`}>{s.replace('_', ' ')}</span>
}

export default function SupportQueuePage() {
  const adminUser = useAdminStore(s => s.adminUser)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All')
  const [tickets, setTickets] = useState<SupportTicket[]>(SUPPORT_TICKETS)
  const [toast, setToast] = useState('')

  const statuses: StatusFilter[] = ['All', 'open', 'in_progress', 'escalated', 'resolved']
  const priorities: PriorityFilter[] = ['All', 'Critical', 'High', 'Medium', 'Low']

  const filtered = tickets
    .filter(t => statusFilter === 'All' || t.status === statusFilter)
    .filter(t => priorityFilter === 'All' || t.priority === priorityFilter)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function assignToMe(id: string) {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, assignee: adminUser?.fullName ?? 'You', status: 'in_progress' } : t))
    showToast(`Ticket ${id} assigned to you`)
  }

  function resolve(id: string) {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'resolved' } : t))
    showToast(`Ticket ${id} resolved`)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Support Queue</div>
          <div className="page-subtitle">Customer support tickets and issue management</div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ borderTopColor: '#2563eb' }}>
          <div className="kpi-label">Total Open</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>{tickets.filter(t => t.status === 'open').length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#dc2626' }}>
          <div className="kpi-label">Critical</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>{tickets.filter(t => t.priority === 'Critical').length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#d97706' }}>
          <div className="kpi-label">In Progress</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{tickets.filter(t => t.status === 'in_progress').length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="kpi-label">Resolved Today</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>{tickets.filter(t => t.status === 'resolved').length}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="tab-bar" style={{ marginBottom: 0, borderBottom: 'none', gap: 4 }}>
          {statuses.map(s => (
            <div key={s} className={`tab ${statusFilter === s ? 'active' : ''}`} style={{ paddingTop: 7, paddingBottom: 7 }} onClick={() => setStatusFilter(s)}>
              {s === 'All' ? 'All Status' : s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
            </div>
          ))}
        </div>
        <select className="form-select" style={{ width: 160 }} value={priorityFilter} onChange={e => setPriorityFilter(e.target.value as PriorityFilter)}>
          {priorities.map(p => <option key={p} value={p}>{p === 'All' ? 'All Priorities' : p}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Opened</th>
              <th>Customer</th>
              <th>Issue</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon">◉</div><div className="empty-state-text">No tickets match these filters</div></div></td></tr>
            )}
            {filtered.map(t => (
              <tr key={t.id}>
                <td><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{t.id}</span></td>
                <td style={{ color: '#64748b', fontSize: 12 }}>{t.opened}</td>
                <td>{t.customer}</td>
                <td style={{ maxWidth: 200, fontSize: 13 }}>{t.issue}</td>
                <td>{priorityBadge(t.priority)}</td>
                <td>{statusBadge(t.status)}</td>
                <td style={{ fontSize: 12.5, color: t.assignee === 'Unassigned' ? '#94a3b8' : '#1e293b' }}>{t.assignee}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {t.assignee === 'Unassigned' && (
                      <button className="btn btn-sm btn-blue" onClick={() => assignToMe(t.id)}>Assign to Me</button>
                    )}
                    {t.status === 'in_progress' && (
                      <button className="btn btn-sm btn-success" onClick={() => resolve(t.id)}>Resolve</button>
                    )}
                    {t.status !== 'in_progress' && t.assignee !== 'Unassigned' && t.status !== 'resolved' && (
                      <button className="btn btn-sm btn-ghost" onClick={() => showToast('Ticket details coming soon')}>View</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {toast && <div className="toast-container"><div className="toast toast-success">{toast}</div></div>}
    </div>
  )
}
