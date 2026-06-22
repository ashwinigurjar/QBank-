import { useState } from 'react'
import { STAFF_USERS } from '../data/mockData'
import type { StaffUser, AdminRole } from '../types'
import { ROLE_COLORS } from '../lib/permissions'

function roleBadge(role: AdminRole) {
  const cls = ROLE_COLORS[role]?.badge ?? 'bg-gray-100 text-gray-700'
  return <span className={`badge ${cls}`}>{role}</span>
}

function levelBadge(level: number) {
  const map: Record<number, string> = { 1: 'badge-gray', 2: 'badge-blue', 4: 'badge-purple' }
  const labels: Record<number, string> = { 1: 'L1 Analyst', 2: 'L2 Officer', 4: 'Super Admin' }
  return <span className={`badge ${map[level] ?? 'badge-gray'}`}>{labels[level] ?? `L${level}`}</span>
}

const EMPTY_FORM = { name: '', email: '', role: 'compliance' as AdminRole, level: 1, title: '' }

export default function UserManagementPage() {
  const [users, setUsers] = useState<StaffUser[]>(STAFF_USERS)
  const [modal, setModal] = useState<{ mode: 'add' | 'edit'; user?: StaffUser } | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [toast, setToast] = useState('')

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function openAdd() { setForm(EMPTY_FORM); setModal({ mode: 'add' }) }

  function openEdit(u: StaffUser) {
    setForm({ name: u.name, email: u.email, role: u.role, level: u.level, title: u.title })
    setModal({ mode: 'edit', user: u })
  }

  function toggleStatus(id: string) {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u))
    showToast('User status updated')
  }

  function saveUser() {
    if (modal?.mode === 'add') {
      const newUser: StaffUser = {
        id: `S-${Date.now()}`,
        ...form,
        status: 'active',
        lastLogin: '—',
      }
      setUsers(prev => [...prev, newUser])
      showToast(`Staff user ${form.name} created`)
    } else if (modal?.user) {
      setUsers(prev => prev.map(u => u.id === modal.user!.id ? { ...u, ...form } : u))
      showToast(`User ${form.name} updated`)
    }
    setModal(null)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">User Management</div>
          <div className="page-subtitle">Manage staff accounts, roles, and access levels</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Staff User</button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ borderTopColor: '#2563eb' }}>
          <div className="kpi-label">Total Staff</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>{users.length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="kpi-label">Active</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>{users.filter(u => u.status === 'active').length}</div>
        </div>
        <div className="kpi-card" style={{ borderTopColor: '#64748b' }}>
          <div className="kpi-label">Inactive</div>
          <div className="kpi-value" style={{ color: '#64748b' }}>{users.filter(u => u.status === 'inactive').length}</div>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Level</th>
              <th>Title</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600 }}>{u.name}</td>
                <td style={{ fontSize: 12.5, color: '#64748b' }}>{u.email}</td>
                <td>{roleBadge(u.role)}</td>
                <td>{levelBadge(u.level)}</td>
                <td style={{ fontSize: 12.5 }}>{u.title}</td>
                <td>
                  <span className={`badge ${u.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                    {u.status}
                  </span>
                </td>
                <td style={{ fontSize: 12, color: '#64748b' }}>{u.lastLogin}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-outline" onClick={() => openEdit(u)}>Edit</button>
                    <button
                      className={`btn btn-sm ${u.status === 'active' ? 'btn-ghost' : 'btn-success'}`}
                      onClick={() => toggleStatus(u.id)}
                    >
                      {u.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-title">{modal.mode === 'add' ? 'Add Staff User' : 'Edit Staff User'}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="user@qbank.demo" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="form-label">Role</label>
                  <select className="form-select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as AdminRole }))}>
                    <option value="compliance">Compliance</option>
                    <option value="risk">Risk</option>
                    <option value="operations">Operations</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Level</label>
                  <select className="form-select" value={form.level} onChange={e => setForm(f => ({ ...f, level: Number(e.target.value) }))}>
                    <option value={1}>L1 Analyst</option>
                    <option value={2}>L2 Officer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">Title</label>
                <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Job title" />
              </div>
              {modal.mode === 'add' && (
                <div>
                  <label className="form-label">Auto-Generated Password</label>
                  <div style={{ background: '#f0f4ff', border: '1px solid #d1d9f0', borderRadius: 8, padding: '9px 12px', fontFamily: 'monospace', fontSize: 14, color: '#1a3c6e', fontWeight: 600 }}>
                    Demo@1234
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>User must change on first login</div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
              <button className="btn btn-primary" onClick={saveUser} disabled={!form.name || !form.email}>
                {modal.mode === 'add' ? 'Create User' : 'Save Changes'}
              </button>
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast-container"><div className="toast toast-success">{toast}</div></div>}
    </div>
  )
}
