import { useState } from 'react'
import { CONSUMERS } from '../data/mockData'
import type { Consumer } from '../types'
import { useAdminStore } from '../store/adminStore'

const RECENT_TOPUPS = [
  { date: '2025-01-15 09:40', customer: 'Li Wei', amount: 'AED 500', source: 'Internal Credit', processedBy: 'Emma Nguyen', status: 'Completed' },
  { date: '2025-01-15 08:55', customer: 'Ayaan Khan', amount: 'AED 1,000', source: 'Agent Network', processedBy: 'Frank Mensah', status: 'Completed' },
  { date: '2025-01-14 16:20', customer: 'Maria Santos', amount: 'AED 250', source: 'RTGS', processedBy: 'Emma Nguyen', status: 'Completed' },
  { date: '2025-01-14 14:10', customer: 'Sofia Andersen', amount: 'AED 750', source: 'Card', processedBy: 'Frank Mensah', status: 'Completed' },
]

export default function TopupStationPage() {
  const adminUser = useAdminStore(s => s.adminUser)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Consumer | null>(null)
  const [amount, setAmount] = useState('')
  const [source, setSource] = useState('Internal Credit')
  const [ref, setRef] = useState('')
  const [notes, setNotes] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [toast, setToast] = useState('')

  const filteredConsumers = search.length > 1
    ? CONSUMERS.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.accountNumber.includes(search))
    : []

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function processTopup() {
    setConfirm(false)
    setAmount('')
    setRef('')
    setNotes('')
    setSearch('')
    setSelected(null)
    showToast(`Top-up of AED ${amount} processed for ${selected?.name}`)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Top-up Station</div>
          <div className="page-subtitle">Process customer account top-ups and credits</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1a3c6e', marginBottom: 16 }}>New Top-up</div>

          <div style={{ marginBottom: 14 }}>
            <label className="form-label">Search Customer</label>
            <input
              className="form-input"
              placeholder="Name or account number…"
              value={search}
              onChange={e => { setSearch(e.target.value); setSelected(null) }}
            />
            {filteredConsumers.length > 0 && !selected && (
              <div style={{ border: '1px solid #d1d9f0', borderRadius: 8, marginTop: 4, overflow: 'hidden' }}>
                {filteredConsumers.map(c => (
                  <div
                    key={c.id}
                    style={{ padding: '9px 12px', cursor: 'pointer', fontSize: 13.5, borderBottom: '1px solid #f1f5f9' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f0f4ff')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'white')}
                    onClick={() => { setSelected(c); setSearch(c.name) }}
                  >
                    <span style={{ fontWeight: 600 }}>{c.name}</span>
                    <span style={{ color: '#64748b', marginLeft: 8 }}>{c.accountNumber}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selected && (
            <div style={{ background: '#f0f4ff', border: '1px solid #d1d9f0', borderRadius: 8, padding: '10px 14px', marginBottom: 14 }}>
              <div style={{ fontWeight: 700, color: '#1a3c6e' }}>{selected.name}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{selected.accountNumber} · Balance: {selected.balance}</div>
              {selected.frozen && <div style={{ marginTop: 4 }}><span className="badge badge-red">Account Frozen</span></div>}
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <label className="form-label">Amount (AED)</label>
            <input
              className="form-input"
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              min="1"
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="form-label">Source</label>
            <select className="form-select" value={source} onChange={e => setSource(e.target.value)}>
              <option>Internal Credit</option>
              <option>Agent Network</option>
              <option>RTGS</option>
              <option>Card</option>
            </select>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="form-label">Reference (optional)</label>
            <input className="form-input" placeholder="Reference number…" value={ref} onChange={e => setRef(e.target.value)} />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Notes (optional)</label>
            <textarea className="form-textarea" placeholder="Notes…" value={notes} onChange={e => setNotes(e.target.value)} style={{ minHeight: 60 }} />
          </div>

          <button
            className="btn btn-success"
            style={{ width: '100%' }}
            disabled={!selected || !amount || parseFloat(amount) <= 0 || (selected?.frozen ?? false)}
            onClick={() => setConfirm(true)}
          >
            Process Top-up
          </button>
          {selected?.frozen && <div style={{ marginTop: 8, fontSize: 12, color: '#dc2626', textAlign: 'center' }}>Cannot top up a frozen account</div>}
        </div>

        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1a3c6e', marginBottom: 14 }}>Recent Top-ups</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Source</th>
                  <th>By</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_TOPUPS.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontSize: 12, color: '#64748b' }}>{r.date}</td>
                    <td>{r.customer}</td>
                    <td style={{ fontWeight: 600 }}>{r.amount}</td>
                    <td style={{ fontSize: 12.5 }}>{r.source}</td>
                    <td style={{ fontSize: 12.5 }}>{r.processedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {confirm && selected && (
        <div className="modal-overlay" onClick={() => setConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Confirm Top-up</div>
            <div style={{ background: '#f8fafc', borderRadius: 8, padding: '14px', marginBottom: 16 }}>
              <div className="info-row"><span className="info-label">Customer</span><span className="info-value" style={{ fontWeight: 600 }}>{selected.name}</span></div>
              <div className="info-row"><span className="info-label">Account</span><span className="info-value">{selected.accountNumber}</span></div>
              <div className="info-row"><span className="info-label">Amount</span><span className="info-value" style={{ fontWeight: 700, color: '#16a34a', fontSize: 18 }}>AED {parseFloat(amount).toFixed(2)}</span></div>
              <div className="info-row"><span className="info-label">Source</span><span className="info-value">{source}</span></div>
              <div className="info-row"><span className="info-label">Processed By</span><span className="info-value">{adminUser?.fullName}</span></div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-success" onClick={processTopup}>Confirm Top-up</button>
              <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast-container"><div className="toast toast-success">{toast}</div></div>}
    </div>
  )
}
