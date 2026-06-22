import React, { useState } from 'react';
import { ESCALATIONS } from '../data/mockData';
import { Escalation } from '../types';
import { useAdminStore } from '../store/adminStore';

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

const statusBadge = (status: string) => {
  if (status === 'open') return badge('amber', 'Open');
  if (status === 'actioned') return badge('green', 'Actioned');
  if (status === 'returned') return badge('orange', 'Returned');
  if (status === 'closed') return badge('gray', 'Closed');
  if (status === 'pending') return badge('blue', 'Pending');
  return badge('gray', status);
};

const ESCALATION_TYPES = ['KYC Action', 'Alert Investigation', 'High-Value Txn'];

interface NewEscalationForm {
  subject: string;
  type: string;
  description: string;
}

const EscalationsPage: React.FC = () => {
  const { user } = useAdminStore();
  const level: number = user?.level ?? 1;

  const [escalations, setEscalations] = useState<Escalation[]>(
    Array.isArray(ESCALATIONS) ? [...ESCALATIONS] : []
  );

  // L1: raise new escalation modal
  const [showRaiseModal, setShowRaiseModal] = useState(false);
  const [raiseForm, setRaiseForm] = useState<NewEscalationForm>({ subject: '', type: ESCALATION_TYPES[0], description: '' });
  const [raiseErrors, setRaiseErrors] = useState<Partial<NewEscalationForm>>({});

  // L1: expanded row detail
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // L2+: action modal
  const [actionTarget, setActionTarget] = useState<Escalation | null>(null);
  const [returnTarget, setReturnTarget] = useState<Escalation | null>(null);
  const [returnNotes, setReturnNotes] = useState('');

  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const validateRaise = () => {
    const e: Partial<NewEscalationForm> = {};
    if (!raiseForm.subject.trim()) e.subject = 'Required';
    if (!raiseForm.description.trim()) e.description = 'Required';
    setRaiseErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRaiseSubmit = () => {
    if (!validateRaise()) return;
    const newEsc: Escalation = {
      id: `ESC-${String(Date.now()).slice(-5)}`,
      raisedDate: new Date().toISOString().split('T')[0],
      raisedBy: user?.name ?? 'Current User',
      subject: raiseForm.subject,
      type: raiseForm.type,
      status: 'open',
      description: raiseForm.description,
    } as Escalation;
    setEscalations(prev => [newEsc, ...prev]);
    showToast(`Escalation ${newEsc.id} raised successfully`);
    setShowRaiseModal(false);
    setRaiseForm({ subject: '', type: ESCALATION_TYPES[0], description: '' });
    setRaiseErrors({});
  };

  const handleAction = (esc: Escalation) => {
    setEscalations(prev => prev.map(e => e.id === esc.id ? { ...e, status: 'actioned' } : e));
    showToast(`Escalation ${esc.id} actioned`);
    setActionTarget(null);
  };

  const handleReturn = () => {
    if (!returnTarget) return;
    setEscalations(prev => prev.map(e => e.id === returnTarget.id ? { ...e, status: 'returned' } : e));
    showToast(`Escalation ${returnTarget.id} returned`);
    setReturnTarget(null);
    setReturnNotes('');
  };

  const myEscalations = escalations.filter(e => {
    if (!user?.name) return true;
    return (e.raisedBy ?? '').toLowerCase().includes(user.name.toLowerCase());
  });

  const inboxEscalations = escalations.filter(e => e.status === 'open' || e.status === 'pending');

  const styles: Record<string, React.CSSProperties> = {
    page: {
      fontFamily: "'Inter', -apple-system, sans-serif",
      background: '#f8fafc',
      minHeight: '100vh',
      padding: 28,
    },
    topRow: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: 24,
      flexWrap: 'wrap' as const,
      gap: 12,
    },
    heading: {
      fontSize: 22,
      fontWeight: 700,
      color: '#1a3c6e',
      marginBottom: 2,
    },
    subheading: {
      fontSize: 14,
      color: '#64748b',
    },
    btnPrimary: {
      background: '#1a3c6e',
      color: 'white',
      border: 'none',
      borderRadius: 8,
      padding: '10px 20px',
      fontWeight: 600,
      fontSize: 14,
      cursor: 'pointer',
      whiteSpace: 'nowrap' as const,
    },
    tableContainer: {
      border: '1px solid #d1d9f0',
      borderRadius: 12,
      overflow: 'hidden',
      background: 'white',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse' as const,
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
    btnGhost: {
      background: 'transparent',
      color: '#1a3c6e',
      border: '1px solid #1a3c6e',
      borderRadius: 8,
      padding: '6px 14px',
      fontWeight: 600,
      fontSize: 12,
      cursor: 'pointer',
    },
    btnView: {
      background: '#f0f4ff',
      color: '#2563eb',
      border: '1px solid #dbeafe',
      borderRadius: 8,
      padding: '6px 14px',
      fontWeight: 600,
      fontSize: 12,
      cursor: 'pointer',
    },
    expandedDetail: {
      background: '#f8fafc',
      borderTop: '1px solid #e2e8f0',
      padding: '14px 20px',
      fontSize: 13,
      color: '#374151',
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
      width: 500,
      maxWidth: '92vw',
      boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 700,
      color: '#1a3c6e',
      marginBottom: 20,
    },
    formGroup: {
      marginBottom: 16,
    },
    label: {
      display: 'block',
      fontSize: 13,
      fontWeight: 600,
      color: '#374151',
      marginBottom: 6,
    },
    input: {
      width: '100%',
      border: '1px solid #d1d9f0',
      borderRadius: 8,
      padding: '9px 12px',
      fontSize: 13,
      fontFamily: "'Inter', -apple-system, sans-serif",
      outline: 'none',
      boxSizing: 'border-box' as const,
    },
    select: {
      width: '100%',
      border: '1px solid #d1d9f0',
      borderRadius: 8,
      padding: '9px 12px',
      fontSize: 13,
      fontFamily: "'Inter', -apple-system, sans-serif",
      outline: 'none',
      boxSizing: 'border-box' as const,
      background: 'white',
      cursor: 'pointer',
    },
    textarea: {
      width: '100%',
      minHeight: 90,
      border: '1px solid #d1d9f0',
      borderRadius: 8,
      padding: '9px 12px',
      fontSize: 13,
      fontFamily: "'Inter', -apple-system, sans-serif",
      resize: 'vertical' as const,
      outline: 'none',
      boxSizing: 'border-box' as const,
    },
    errorMsg: {
      color: '#dc2626',
      fontSize: 11,
      marginTop: 3,
    },
    modalActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 10,
      marginTop: 20,
    },
    btnSubmit: {
      background: '#1a3c6e',
      color: 'white',
      border: 'none',
      borderRadius: 8,
      padding: '9px 22px',
      fontWeight: 600,
      fontSize: 14,
      cursor: 'pointer',
    },
    btnOutline: {
      background: 'transparent',
      color: '#1a3c6e',
      border: '1px solid #1a3c6e',
      borderRadius: 8,
      padding: '9px 22px',
      fontWeight: 600,
      fontSize: 14,
      cursor: 'pointer',
    },
    confirmText: {
      fontSize: 14,
      color: '#374151',
      marginBottom: 20,
      lineHeight: 1.5,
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
      {/* ---- L1 VIEW ---- */}
      {level === 1 && (
        <>
          <div style={styles.topRow}>
            <div>
              <div style={styles.heading}>My Raised Escalations</div>
              <div style={styles.subheading}>Track escalations you have raised for L2 action.</div>
            </div>
            <button style={styles.btnPrimary} onClick={() => setShowRaiseModal(true)}>
              + Raise New Escalation
            </button>
          </div>

          <div style={styles.tableContainer}>
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    {['ID', 'Raised Date', 'Subject', 'Type', 'Status', 'Actions'].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {myEscalations.map((esc, i) => (
                    <React.Fragment key={esc.id}>
                      <tr style={{ background: i % 2 === 0 ? 'white' : '#f0f4ff' }}>
                        <td style={styles.td}><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{esc.id}</span></td>
                        <td style={styles.td}>{esc.raisedDate}</td>
                        <td style={styles.td}>{esc.subject}</td>
                        <td style={styles.td}>{esc.type}</td>
                        <td style={styles.td}>{statusBadge(esc.status)}</td>
                        <td style={styles.td}>
                          <button
                            style={styles.btnView}
                            onClick={() => setExpandedRow(expandedRow === esc.id ? null : esc.id)}
                          >
                            {expandedRow === esc.id ? 'Hide' : 'View Detail'}
                          </button>
                        </td>
                      </tr>
                      {expandedRow === esc.id && (
                        <tr>
                          <td colSpan={6} style={{ padding: 0, borderBottom: '1px solid #e2e8f0' }}>
                            <div style={styles.expandedDetail}>
                              <strong>Description:</strong>{' '}
                              {(esc as any).description ?? 'No description provided.'}
                              {(esc as any).raisedBy && (
                                <span style={{ marginLeft: 20, color: '#64748b' }}>
                                  <strong>Raised by:</strong> {(esc as any).raisedBy}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                  {myEscalations.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ ...styles.td, textAlign: 'center', color: '#64748b', padding: 40 }}>
                        No escalations raised yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ---- L2+ VIEW ---- */}
      {level >= 2 && (
        <>
          <div style={styles.topRow}>
            <div>
              <div style={styles.heading}>Escalation Inbox</div>
              <div style={styles.subheading}>Open escalations awaiting officer action.</div>
            </div>
          </div>

          <div style={styles.tableContainer}>
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    {['ID', 'Raised', 'By', 'Subject', 'Type', 'Status', 'Actions'].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inboxEscalations.map((esc, i) => (
                    <tr key={esc.id} style={{ background: i % 2 === 0 ? 'white' : '#f0f4ff' }}>
                      <td style={styles.td}><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{esc.id}</span></td>
                      <td style={styles.td}>{esc.raisedDate}</td>
                      <td style={styles.td}>{(esc as any).raisedBy ?? '—'}</td>
                      <td style={styles.td}>{esc.subject}</td>
                      <td style={styles.td}>{esc.type}</td>
                      <td style={styles.td}>{statusBadge(esc.status)}</td>
                      <td style={styles.td}>
                        <button style={styles.btnSuccess} onClick={() => setActionTarget(esc)}>
                          Action
                        </button>
                        <button style={styles.btnGhost} onClick={() => setReturnTarget(esc)}>
                          Return
                        </button>
                      </td>
                    </tr>
                  ))}
                  {inboxEscalations.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ ...styles.td, textAlign: 'center', color: '#64748b', padding: 40 }}>
                        No open escalations.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ---- RAISE MODAL (L1) ---- */}
      {showRaiseModal && (
        <div style={styles.overlay} onClick={() => setShowRaiseModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalTitle}>Raise New Escalation</div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Subject</label>
              <input
                style={styles.input}
                type="text"
                placeholder="Brief subject of escalation"
                value={raiseForm.subject}
                onChange={e => setRaiseForm(f => ({ ...f, subject: e.target.value }))}
              />
              {raiseErrors.subject && <div style={styles.errorMsg}>{raiseErrors.subject}</div>}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Type</label>
              <select
                style={styles.select}
                value={raiseForm.type}
                onChange={e => setRaiseForm(f => ({ ...f, type: e.target.value }))}
              >
                {ESCALATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Description</label>
              <textarea
                style={styles.textarea}
                placeholder="Describe the issue requiring escalation..."
                value={raiseForm.description}
                onChange={e => setRaiseForm(f => ({ ...f, description: e.target.value }))}
              />
              {raiseErrors.description && <div style={styles.errorMsg}>{raiseErrors.description}</div>}
            </div>

            <div style={styles.modalActions}>
              <button style={styles.btnOutline} onClick={() => { setShowRaiseModal(false); setRaiseErrors({}); }}>
                Cancel
              </button>
              <button style={styles.btnSubmit} onClick={handleRaiseSubmit}>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---- ACTION CONFIRM MODAL (L2+) ---- */}
      {actionTarget && (
        <div style={styles.overlay} onClick={() => setActionTarget(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalTitle}>Confirm Action</div>
            <div style={styles.confirmText}>
              Are you sure you want to mark escalation <strong>{actionTarget.id}</strong> as actioned?<br />
              <span style={{ color: '#64748b' }}>Subject: {actionTarget.subject}</span>
            </div>
            <div style={styles.modalActions}>
              <button style={styles.btnOutline} onClick={() => setActionTarget(null)}>
                Cancel
              </button>
              <button style={{ ...styles.btnSubmit, background: '#16a34a' }} onClick={() => handleAction(actionTarget)}>
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---- RETURN MODAL (L2+) ---- */}
      {returnTarget && (
        <div style={styles.overlay} onClick={() => setReturnTarget(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalTitle}>Return Escalation</div>
            <div style={styles.confirmText}>
              Return <strong>{returnTarget.id}</strong> to L1 with notes.
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Return Notes</label>
              <textarea
                style={styles.textarea}
                placeholder="Explain why this escalation is being returned..."
                value={returnNotes}
                onChange={e => setReturnNotes(e.target.value)}
              />
            </div>
            <div style={styles.modalActions}>
              <button style={styles.btnOutline} onClick={() => { setReturnTarget(null); setReturnNotes(''); }}>
                Cancel
              </button>
              <button style={{ ...styles.btnSubmit, background: '#ea580c' }} onClick={handleReturn}>
                Return
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
};

export default EscalationsPage;
