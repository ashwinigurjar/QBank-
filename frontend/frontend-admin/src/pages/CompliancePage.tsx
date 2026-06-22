import React, { useState } from 'react';
import { FLAGGED_TXNS } from '../data/mockData';

const badge = (color: 'amber' | 'green' | 'red' | 'blue' | 'gray' | 'orange' | 'purple', label: string) => {
  const map: Record<string, { bg: string; color: string }> = {
    amber:  { bg: '#fef3c7', color: '#d97706' },
    green:  { bg: '#dcfce7', color: '#16a34a' },
    red:    { bg: '#fee2e2', color: '#dc2626' },
    blue:   { bg: '#f0f4ff', color: '#2563eb' },
    gray:   { bg: '#f1f5f9', color: '#64748b' },
    orange: { bg: '#ffedd5', color: '#ea580c' },
    purple: { bg: '#ede9fe', color: '#7c3aed' },
  };
  const s = map[color];
  return (
    <span style={{
      backgroundColor: s.bg,
      color: s.color,
      borderRadius: 6,
      padding: '2px 10px',
      fontSize: 12,
      fontWeight: 600,
      display: 'inline-block',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
};

const riskBadge = (risk: string) => {
  if (risk === 'critical') return badge('red', 'Critical');
  if (risk === 'high') return badge('orange', 'High');
  if (risk === 'medium') return badge('amber', 'Medium');
  return badge('gray', risk);
};

const statusBadge = (status: string) => {
  if (status === 'open') return badge('red', 'Open');
  if (status === 'under_review') return badge('amber', 'Under Review');
  if (status === 'escalated') return badge('orange', 'Escalated');
  if (status === 'closed') return badge('green', 'Closed');
  return badge('gray', status);
};

interface FlaggedTxn {
  id: string;
  dateTime: string;
  from: string;
  to: string;
  amount: number;
  reason: string;
  riskLevel: string;
  status: string;
}

interface AccountRequest {
  id: string;
  customer: string;
  type: string;
  requestedDate: string;
  status: string;
}

const MOCK_ACCOUNT_REQUESTS: AccountRequest[] = [
  { id: 'REQ-001', customer: 'John Doe', type: 'New Account', requestedDate: '2026-06-18', status: 'pending' },
  { id: 'REQ-002', customer: 'Jane Smith', type: 'Account Upgrade', requestedDate: '2026-06-17', status: 'pending' },
  { id: 'REQ-003', customer: 'Robert Brown', type: 'Joint Account', requestedDate: '2026-06-15', status: 'approved' },
  { id: 'REQ-004', customer: 'Emily Clark', type: 'Business Account', requestedDate: '2026-06-14', status: 'declined' },
];

const CompliancePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'flagged' | 'requests'>('flagged');
  const [investigateModal, setInvestigateModal] = useState<FlaggedTxn | null>(null);
  const [notes, setNotes] = useState('');
  const [txnStatuses, setTxnStatuses] = useState<Record<string, string>>({});
  const [reqStatuses, setReqStatuses] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleInvestigateSubmit = () => {
    if (investigateModal) {
      setTxnStatuses(prev => ({ ...prev, [investigateModal.id]: 'under_review' }));
      showToast(`Investigation started for ${investigateModal.id}`);
      setInvestigateModal(null);
      setNotes('');
    }
  };

  const handleEscalate = (txn: FlaggedTxn) => {
    setTxnStatuses(prev => ({ ...prev, [txn.id]: 'escalated' }));
    showToast(`${txn.id} escalated to L2`);
  };

  const handleApprove = (req: AccountRequest) => {
    setReqStatuses(prev => ({ ...prev, [req.id]: 'approved' }));
    showToast(`${req.id} approved`);
  };

  const handleDecline = (req: AccountRequest) => {
    setReqStatuses(prev => ({ ...prev, [req.id]: 'declined' }));
    showToast(`${req.id} declined`);
  };

  const txns: FlaggedTxn[] = Array.isArray(FLAGGED_TXNS) ? FLAGGED_TXNS : [];

  const styles: Record<string, React.CSSProperties> = {
    page: {
      fontFamily: "'Inter', -apple-system, sans-serif",
      background: '#f8fafc',
      minHeight: '100vh',
      padding: 28,
    },
    heading: {
      fontSize: 22,
      fontWeight: 700,
      color: '#1a3c6e',
      marginBottom: 4,
    },
    subheading: {
      fontSize: 14,
      color: '#64748b',
      marginBottom: 24,
    },
    tabBar: {
      display: 'flex',
      gap: 4,
      marginBottom: 24,
      borderBottom: '2px solid #d1d9f0',
    },
    tab: (active: boolean): React.CSSProperties => ({
      padding: '10px 24px',
      fontWeight: active ? 600 : 500,
      fontSize: 14,
      color: active ? '#2563eb' : '#64748b',
      background: 'none',
      border: 'none',
      borderBottom: active ? '2px solid #2563eb' : '2px solid transparent',
      cursor: 'pointer',
      marginBottom: -2,
    }),
    tableContainer: {
      border: '1px solid #d1d9f0',
      borderRadius: 12,
      overflow: 'hidden',
      background: 'white',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: 13,
    },
    th: {
      background: '#1a3c6e',
      color: 'white',
      padding: '12px 14px',
      textAlign: 'left' as const,
      fontWeight: 600,
      whiteSpace: 'nowrap' as const,
    },
    td: {
      padding: '11px 14px',
      borderBottom: '1px solid #e2e8f0',
      color: '#1e293b',
      verticalAlign: 'middle' as const,
    },
    btnPrimary: {
      background: '#1a3c6e',
      color: 'white',
      border: 'none',
      borderRadius: 8,
      padding: '6px 14px',
      fontWeight: 600,
      fontSize: 12,
      cursor: 'pointer',
      marginRight: 6,
    },
    btnDanger: {
      background: '#dc2626',
      color: 'white',
      border: 'none',
      borderRadius: 8,
      padding: '6px 14px',
      fontWeight: 600,
      fontSize: 12,
      cursor: 'pointer',
      marginRight: 6,
    },
    btnSuccess: {
      background: '#16a34a',
      color: 'white',
      border: 'none',
      borderRadius: 8,
      padding: '6px 14px',
      fontWeight: 600,
      fontSize: 12,
      cursor: 'pointer',
      marginRight: 6,
    },
    btnOutline: {
      background: 'transparent',
      color: '#1a3c6e',
      border: '1px solid #1a3c6e',
      borderRadius: 8,
      padding: '6px 14px',
      fontWeight: 600,
      fontSize: 12,
      cursor: 'pointer',
    },
    overlay: {
      position: 'fixed' as const,
      inset: 0,
      background: 'rgba(0,0,0,0.4)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    },
    modal: {
      background: 'white',
      borderRadius: 12,
      padding: 28,
      width: 480,
      maxWidth: '90vw',
      boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 700,
      color: '#1a3c6e',
      marginBottom: 16,
    },
    label: {
      display: 'block',
      fontSize: 13,
      fontWeight: 600,
      color: '#374151',
      marginBottom: 6,
    },
    textarea: {
      width: '100%',
      minHeight: 100,
      border: '1px solid #d1d9f0',
      borderRadius: 8,
      padding: '10px 12px',
      fontSize: 13,
      fontFamily: "'Inter', -apple-system, sans-serif",
      resize: 'vertical' as const,
      outline: 'none',
      boxSizing: 'border-box' as const,
    },
    modalActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 10,
      marginTop: 20,
    },
    toast: {
      position: 'fixed' as const,
      bottom: 28,
      right: 28,
      background: '#1a3c6e',
      color: 'white',
      padding: '12px 22px',
      borderRadius: 8,
      fontWeight: 600,
      fontSize: 14,
      zIndex: 9999,
      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.heading}>Compliance</div>
      <div style={styles.subheading}>Monitor flagged transactions and process account requests.</div>

      <div style={styles.tabBar}>
        <button style={styles.tab(activeTab === 'flagged')} onClick={() => setActiveTab('flagged')}>
          Flagged Transactions
        </button>
        <button style={styles.tab(activeTab === 'requests')} onClick={() => setActiveTab('requests')}>
          Account Requests
        </button>
      </div>

      {activeTab === 'flagged' && (
        <div style={styles.tableContainer}>
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {['TXN ID', 'Date / Time', 'From → To', 'Amount', 'Reason', 'Risk Level', 'Status', 'Actions'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {txns.map((txn, i) => {
                  const status = txnStatuses[txn.id] ?? txn.status;
                  return (
                    <tr key={txn.id} style={{ background: i % 2 === 0 ? 'white' : '#f0f4ff' }}>
                      <td style={styles.td}><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{txn.id}</span></td>
                      <td style={styles.td}>{txn.dateTime}</td>
                      <td style={styles.td} title={`${txn.from} → ${txn.to}`}>
                        <span style={{ fontFamily: 'monospace', fontSize: 12 }}>
                          {txn.from}<br /><span style={{ color: '#64748b' }}>→ {txn.to}</span>
                        </span>
                      </td>
                      <td style={{ ...styles.td, fontWeight: 600 }}>
                        ${Number(txn.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ ...styles.td, maxWidth: 160 }}>{txn.reason}</td>
                      <td style={styles.td}>{riskBadge(txn.riskLevel)}</td>
                      <td style={styles.td}>{statusBadge(status)}</td>
                      <td style={styles.td}>
                        <button style={styles.btnPrimary} onClick={() => setInvestigateModal(txn)}>
                          Investigate
                        </button>
                        <button style={styles.btnDanger} onClick={() => handleEscalate(txn)}>
                          Escalate
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {txns.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ ...styles.td, textAlign: 'center', color: '#64748b', padding: 32 }}>
                      No flagged transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div style={styles.tableContainer}>
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {['Request ID', 'Customer', 'Type', 'Requested Date', 'Status', 'Actions'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_ACCOUNT_REQUESTS.map((req, i) => {
                  const status = reqStatuses[req.id] ?? req.status;
                  return (
                    <tr key={req.id} style={{ background: i % 2 === 0 ? 'white' : '#f0f4ff' }}>
                      <td style={styles.td}><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{req.id}</span></td>
                      <td style={styles.td}>{req.customer}</td>
                      <td style={styles.td}>{req.type}</td>
                      <td style={styles.td}>{req.requestedDate}</td>
                      <td style={styles.td}>
                        {status === 'pending' && badge('amber', 'Pending')}
                        {status === 'approved' && badge('green', 'Approved')}
                        {status === 'declined' && badge('red', 'Declined')}
                      </td>
                      <td style={styles.td}>
                        {status === 'pending' ? (
                          <>
                            <button style={styles.btnSuccess} onClick={() => handleApprove(req)}>Approve</button>
                            <button style={styles.btnDanger} onClick={() => handleDecline(req)}>Decline</button>
                          </>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: 12 }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {investigateModal && (
        <div style={styles.overlay} onClick={() => setInvestigateModal(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalTitle}>Investigate Transaction</div>
            <div style={{ marginBottom: 14, fontSize: 13, color: '#374151' }}>
              <strong>TXN:</strong> {investigateModal.id} &nbsp;|&nbsp;
              <strong>Amount:</strong> ${Number(investigateModal.amount).toLocaleString()}&nbsp;|&nbsp;
              <strong>Risk:</strong> {investigateModal.riskLevel}
            </div>
            <div style={{ marginBottom: 14, fontSize: 13, color: '#64748b' }}>
              <strong>Reason:</strong> {investigateModal.reason}
            </div>
            <label style={styles.label}>Investigation Notes</label>
            <textarea
              style={styles.textarea}
              placeholder="Enter your investigation notes here..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
            <div style={styles.modalActions}>
              <button style={styles.btnOutline} onClick={() => { setInvestigateModal(null); setNotes(''); }}>
                Cancel
              </button>
              <button style={styles.btnPrimary} onClick={handleInvestigateSubmit}>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
};

export default CompliancePage;
