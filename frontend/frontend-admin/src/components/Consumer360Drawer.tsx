import React, { useState } from 'react';
import { Consumer } from '../types';

interface Consumer360DrawerProps {
  open: boolean;
  consumer: Consumer | null;
  onClose: () => void;
  userRole: string;
  userLevel: number;
}

type Tab = 'Profile' | 'Accounts' | 'Transactions' | 'Top-up' | 'Notes';

// ---- Badge helpers ----
const kycBadge = (status: string): React.CSSProperties => {
  switch (status) {
    case 'Verified': return { background: '#dcfce7', color: '#16a34a', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 12, display: 'inline-block' };
    case 'Pending':  return { background: '#fef3c7', color: '#d97706', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 12, display: 'inline-block' };
    case 'Flagged':  return { background: '#fee2e2', color: '#dc2626', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 12, display: 'inline-block' };
    default:         return { background: '#f1f5f9', color: '#64748b', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 12, display: 'inline-block' };
  }
};

const typeBadge = (type: string): React.CSSProperties => {
  switch (type) {
    case 'Business': return { background: '#ede9fe', color: '#7c3aed', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 12, display: 'inline-block' };
    case 'Personal': return { background: '#f0f4ff', color: '#2563eb', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 12, display: 'inline-block' };
    default:         return { background: '#f1f5f9', color: '#64748b', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 12, display: 'inline-block' };
  }
};

// ---- Mock data ----
const MOCK_TRANSACTIONS = [
  { id: 't1', date: '2025-06-10', description: 'Salary Credit',         amount: 12500,  type: 'credit', status: 'Completed' },
  { id: 't2', date: '2025-06-12', description: 'Utility Bill Payment',  amount: -340,   type: 'debit',  status: 'Completed' },
  { id: 't3', date: '2025-06-15', description: 'ATM Withdrawal',        amount: -500,   type: 'debit',  status: 'Completed' },
  { id: 't4', date: '2025-06-18', description: 'Online Transfer In',    amount: 2200,   type: 'credit', status: 'Completed' },
  { id: 't5', date: '2025-06-20', description: 'Supermarket Purchase',  amount: -185,   type: 'debit',  status: 'Pending'   },
];

const MOCK_TOPUPS = [
  { id: 'tp1', date: '2025-06-01', amount: 5000,  source: 'Internal Credit', processedBy: 'ops.user1' },
  { id: 'tp2', date: '2025-05-15', amount: 10000, source: 'RTGS',            processedBy: 'ops.user2' },
  { id: 'tp3', date: '2025-04-28', amount: 2500,  source: 'Agent Network',   processedBy: 'ops.user1' },
];

const MOCK_NOTES = [
  { id: 'n1', timestamp: '2025-06-10 09:15', author: 'compliance.jane', text: 'Customer called to inquire about balance discrepancy. Referred to operations team.' },
  { id: 'n2', timestamp: '2025-05-22 14:30', author: 'risk.mike',       text: 'Flagged for manual KYC re-verification. Documents submitted, under review.' },
];

// ---- Sub-components ----

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', padding: '11px 0', borderBottom: '1px solid #f0f4ff' }}>
    <span style={{ width: 160, color: '#64748b', fontSize: 13, fontWeight: 500, flexShrink: 0 }}>{label}</span>
    <span style={{ color: '#1e293b', fontSize: 14 }}>{value}</span>
  </div>
);

const TableHead: React.FC<{ cols: string[] }> = ({ cols }) => (
  <thead>
    <tr style={{ background: '#1a3c6e' }}>
      {cols.map(col => (
        <th key={col} style={{ padding: '10px 14px', textAlign: 'left', color: 'white', fontWeight: 600, fontSize: 12 }}>{col}</th>
      ))}
    </tr>
  </thead>
);

// ---- Main Drawer ----
const Consumer360Drawer: React.FC<Consumer360DrawerProps> = ({ open, consumer, onClose, userRole, userLevel }) => {
  const [activeTab, setActiveTab] = useState<Tab>('Profile');
  const [frozen, setFrozen] = useState<boolean>(consumer?.frozen ?? false);
  const [topupAmount, setTopupAmount] = useState('');
  const [topupSource, setTopupSource] = useState('Internal Credit');
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState(MOCK_NOTES);

  // Sync frozen state when consumer changes
  React.useEffect(() => {
    setFrozen(consumer?.frozen ?? false);
    setActiveTab('Profile');
  }, [consumer]);

  if (!open || !consumer) return null;

  const canTopup = userRole === 'operations' || userRole === 'superadmin';
  const canFreeze = userLevel >= 2;

  const tabs: Tab[] = ['Profile', 'Accounts', 'Transactions', 'Top-up', 'Notes'];

  const tabStyle = (tab: Tab): React.CSSProperties => ({
    padding: '8px 18px',
    borderRadius: '8px 8px 0 0',
    border: 'none',
    borderBottom: activeTab === tab ? '2px solid #2563eb' : '2px solid transparent',
    background: activeTab === tab ? '#f0f4ff' : 'transparent',
    color: activeTab === tab ? '#2563eb' : '#64748b',
    fontWeight: activeTab === tab ? 700 : 500,
    fontSize: 13,
    cursor: 'pointer',
    transition: 'all 0.15s',
    fontFamily: "'Inter', -apple-system, sans-serif",
  });

  const handleSaveNote = () => {
    if (!noteText.trim()) return;
    setNotes(prev => [
      { id: `n${Date.now()}`, timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '), author: 'current.user', text: noteText.trim() },
      ...prev,
    ]);
    setNoteText('');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 1000,
          animation: 'fadeIn 0.2s ease',
        }}
      />

      {/* Drawer Panel */}
      <div style={{
        position: 'fixed', top: 0, right: 0, height: '100vh', width: 580,
        background: 'white', zIndex: 1001, boxShadow: '-4px 0 32px rgba(30,41,59,0.15)',
        display: 'flex', flexDirection: 'column', fontFamily: "'Inter', -apple-system, sans-serif",
        overflowY: 'auto',
      }}>

        {/* Header */}
        <div style={{
          background: '#1a3c6e', padding: '20px 24px', display: 'flex', alignItems: 'flex-start', gap: 14,
          flexShrink: 0,
        }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%', background: '#2563eb',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: 18, fontWeight: 700, flexShrink: 0,
          }}>
            {consumer.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ color: 'white', fontWeight: 700, fontSize: 17 }}>{consumer.name}</span>
              {consumer.frozen && <span title="Frozen" style={{ fontSize: 16 }}>&#128274;</span>}
              <span style={typeBadge(consumer.type)}>{consumer.type}</span>
              <span style={kycBadge(consumer.kycStatus)}>{consumer.kycStatus}</span>
            </div>
            <div style={{ color: '#93c5fd', fontSize: 13, marginTop: 3, fontFamily: 'monospace' }}>
              {consumer.accountNumber}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.12)', border: 'none', color: 'white',
              borderRadius: 8, width: 32, height: 32, fontSize: 18, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}
            aria-label="Close drawer"
          >
            &#10005;
          </button>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: 2, padding: '12px 24px 0',
          borderBottom: '1px solid #d1d9f0', background: 'white', flexShrink: 0,
        }}>
          {tabs.map(tab => {
            if (tab === 'Top-up' && !canTopup) return null;
            return (
              <button key={tab} style={tabStyle(tab)} onClick={() => setActiveTab(tab)}>{tab}</button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div style={{ flex: 1, padding: '24px', overflowY: 'auto', background: '#f8fafc' }}>

          {/* ---- PROFILE TAB ---- */}
          {activeTab === 'Profile' && (
            <div>
              <div style={{ background: 'white', borderRadius: 12, border: '1px solid #d1d9f0', padding: '4px 20px', marginBottom: 20 }}>
                <InfoRow label="Account Number" value={<code style={{ fontSize: 13 }}>{consumer.accountNumber}</code>} />
                <InfoRow label="Type" value={<span style={typeBadge(consumer.type)}>{consumer.type}</span>} />
                <InfoRow label="KYC Status" value={<span style={kycBadge(consumer.kycStatus)}>{consumer.kycStatus}</span>} />
                <InfoRow label="Joined Date" value={consumer.joinedDate ?? consumer.createdAt ?? '—'} />
                <InfoRow
                  label="Balance"
                  value={
                    <span style={{ fontWeight: 700, color: '#1a3c6e', fontSize: 15 }}>
                      {consumer.currency ?? 'AED'} {typeof consumer.balance === 'number'
                        ? consumer.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                        : consumer.balance}
                    </span>
                  }
                />
                {consumer.email && <InfoRow label="Email" value={consumer.email} />}
                {consumer.phone && <InfoRow label="Phone" value={consumer.phone} />}
              </div>

              {/* Actions */}
              {canFreeze && (
                <div style={{ background: 'white', borderRadius: 12, border: '1px solid #d1d9f0', padding: 20 }}>
                  <div style={{ fontWeight: 600, color: '#1a3c6e', fontSize: 14, marginBottom: 12 }}>Account Actions</div>
                  <button
                    onClick={() => setFrozen(f => !f)}
                    style={{
                      background: frozen ? '#dc2626' : '#d97706',
                      color: 'white',
                      border: 'none',
                      borderRadius: 8,
                      padding: '8px 20px',
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      transition: 'background 0.15s',
                    }}
                  >
                    <span>{frozen ? '&#128274;' : '&#128275;'}</span>
                    {frozen ? 'Unfreeze Account' : 'Freeze Account'}
                  </button>
                  {frozen && (
                    <p style={{ color: '#dc2626', fontSize: 12, marginTop: 8, margin: '8px 0 0' }}>
                      This account is currently frozen. All transactions are blocked.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ---- ACCOUNTS TAB ---- */}
          {activeTab === 'Accounts' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontWeight: 600, color: '#1a3c6e', fontSize: 14 }}>Linked Accounts</span>
                <button
                  disabled
                  style={{
                    background: '#e2e8f0', color: '#94a3b8', border: 'none',
                    borderRadius: 8, padding: '6px 16px', fontWeight: 600,
                    fontSize: 12, cursor: 'not-allowed',
                  }}
                  title="Demo only"
                >
                  + Add Account
                </button>
              </div>
              <div style={{ border: '1px solid #d1d9f0', borderRadius: 12, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <TableHead cols={['Account #', 'Type', 'Currency', 'Balance', 'Status', 'Opened']} />
                  <tbody>
                    <tr style={{ background: 'white' }}>
                      <td style={{ padding: '11px 14px', fontFamily: 'monospace', color: '#64748b' }}>{consumer.accountNumber}</td>
                      <td style={{ padding: '11px 14px', color: '#1e293b' }}>Current</td>
                      <td style={{ padding: '11px 14px', color: '#1e293b' }}>{consumer.currency ?? 'AED'}</td>
                      <td style={{ padding: '11px 14px', color: '#1a3c6e', fontWeight: 700 }}>
                        {typeof consumer.balance === 'number'
                          ? consumer.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })
                          : consumer.balance}
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        <span style={{ background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: 5, fontWeight: 600, fontSize: 11 }}>Active</span>
                      </td>
                      <td style={{ padding: '11px 14px', color: '#64748b' }}>{consumer.joinedDate ?? consumer.createdAt ?? '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---- TRANSACTIONS TAB ---- */}
          {activeTab === 'Transactions' && (
            <div>
              <div style={{ fontWeight: 600, color: '#1a3c6e', fontSize: 14, marginBottom: 14 }}>Recent Transactions</div>
              <div style={{ border: '1px solid #d1d9f0', borderRadius: 12, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <TableHead cols={['Date', 'Description', 'Amount (AED)', 'Status']} />
                  <tbody>
                    {MOCK_TRANSACTIONS.map((tx, idx) => (
                      <tr key={tx.id} style={{ background: idx % 2 === 0 ? 'white' : '#f0f4ff' }}>
                        <td style={{ padding: '11px 14px', color: '#64748b', whiteSpace: 'nowrap' }}>{tx.date}</td>
                        <td style={{ padding: '11px 14px', color: '#1e293b' }}>{tx.description}</td>
                        <td style={{ padding: '11px 14px', fontWeight: 700, color: tx.type === 'credit' ? '#16a34a' : '#dc2626', textAlign: 'right' }}>
                          {tx.type === 'credit' ? '+' : ''}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ padding: '11px 14px' }}>
                          <span style={{
                            background: tx.status === 'Completed' ? '#dcfce7' : '#fef3c7',
                            color: tx.status === 'Completed' ? '#16a34a' : '#d97706',
                            padding: '2px 8px', borderRadius: 5, fontWeight: 600, fontSize: 11,
                          }}>{tx.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---- TOP-UP TAB ---- */}
          {activeTab === 'Top-up' && canTopup && (
            <div>
              {/* Top-up form */}
              <div style={{ background: 'white', borderRadius: 12, border: '1px solid #d1d9f0', padding: 20, marginBottom: 20 }}>
                <div style={{ fontWeight: 600, color: '#1a3c6e', fontSize: 14, marginBottom: 16 }}>Process Top-up</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 5 }}>Amount (AED)</label>
                    <input
                      type="number"
                      placeholder="Enter amount"
                      value={topupAmount}
                      onChange={e => setTopupAmount(e.target.value)}
                      style={{
                        width: '100%', padding: '9px 12px', borderRadius: 8,
                        border: '1px solid #d1d9f0', fontSize: 14, outline: 'none',
                        color: '#1e293b', boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 5 }}>Source</label>
                    <select
                      value={topupSource}
                      onChange={e => setTopupSource(e.target.value)}
                      style={{
                        width: '100%', padding: '9px 12px', borderRadius: 8,
                        border: '1px solid #d1d9f0', fontSize: 14, outline: 'none',
                        color: '#1e293b', background: 'white', boxSizing: 'border-box',
                      }}
                    >
                      <option>Internal Credit</option>
                      <option>Agent Network</option>
                      <option>RTGS</option>
                    </select>
                  </div>
                  <button
                    style={{
                      background: '#16a34a', color: 'white', border: 'none',
                      borderRadius: 8, padding: '10px 20px', fontWeight: 700,
                      fontSize: 14, cursor: 'pointer', alignSelf: 'flex-start',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#15803d')}
                    onMouseLeave={e => (e.currentTarget.style.background = '#16a34a')}
                  >
                    Process Top-up
                  </button>
                </div>
              </div>

              {/* Recent Top-ups */}
              <div>
                <div style={{ fontWeight: 600, color: '#1a3c6e', fontSize: 14, marginBottom: 12 }}>Recent Top-ups</div>
                <div style={{ border: '1px solid #d1d9f0', borderRadius: 12, overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <TableHead cols={['Date', 'Amount (AED)', 'Source', 'Processed By']} />
                    <tbody>
                      {MOCK_TOPUPS.map((tp, idx) => (
                        <tr key={tp.id} style={{ background: idx % 2 === 0 ? 'white' : '#f0f4ff' }}>
                          <td style={{ padding: '11px 14px', color: '#64748b' }}>{tp.date}</td>
                          <td style={{ padding: '11px 14px', fontWeight: 700, color: '#16a34a' }}>+{tp.amount.toLocaleString()}</td>
                          <td style={{ padding: '11px 14px', color: '#1e293b' }}>{tp.source}</td>
                          <td style={{ padding: '11px 14px', color: '#64748b', fontFamily: 'monospace', fontSize: 12 }}>{tp.processedBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---- NOTES TAB ---- */}
          {activeTab === 'Notes' && (
            <div>
              {/* Add note */}
              <div style={{ background: 'white', borderRadius: 12, border: '1px solid #d1d9f0', padding: 20, marginBottom: 20 }}>
                <div style={{ fontWeight: 600, color: '#1a3c6e', fontSize: 14, marginBottom: 12 }}>Add Note</div>
                <textarea
                  rows={4}
                  placeholder="Write a note about this customer..."
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 8,
                    border: '1px solid #d1d9f0', fontSize: 13, outline: 'none',
                    color: '#1e293b', resize: 'vertical', boxSizing: 'border-box',
                    fontFamily: "'Inter', -apple-system, sans-serif",
                  }}
                />
                <button
                  onClick={handleSaveNote}
                  style={{
                    marginTop: 10, background: '#1a3c6e', color: 'white',
                    border: 'none', borderRadius: 8, padding: '8px 20px',
                    fontWeight: 600, fontSize: 13, cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#2563eb')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#1a3c6e')}
                >
                  Save Note
                </button>
              </div>

              {/* Notes list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {notes.map(note => (
                  <div key={note.id} style={{ background: 'white', borderRadius: 12, border: '1px solid #d1d9f0', padding: '14px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 12, color: '#2563eb', fontFamily: 'monospace' }}>{note.author}</span>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>{note.timestamp}</span>
                    </div>
                    <p style={{ margin: 0, color: '#1e293b', fontSize: 13, lineHeight: 1.55 }}>{note.text}</p>
                  </div>
                ))}
                {notes.length === 0 && (
                  <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 13, padding: '24px 0' }}>No notes yet.</div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default Consumer360Drawer;
