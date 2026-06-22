import React, { useState } from 'react';
import { SARS } from '../data/mockData';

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

const sarStatusBadge = (status: string) => {
  if (status === 'filed') return badge('blue', 'Filed');
  if (status === 'under_review') return badge('amber', 'Under Review');
  if (status === 'submitted') return badge('green', 'Submitted');
  if (status === 'rejected') return badge('red', 'Rejected');
  if (status === 'pending') return badge('amber', 'Pending');
  return badge('gray', status);
};

const SAR_TYPES = ['Money Laundering', 'Fraud', 'Terrorism Financing'];

interface SARRecord {
  id: string;
  filedDate: string;
  subject: string;
  type: string;
  amount: number;
  status: string;
  filedBy: string;
}

interface NewSARForm {
  subjectName: string;
  sarType: string;
  amount: string;
  description: string;
}

const SARFilingPage: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<NewSARForm>({ subjectName: '', sarType: SAR_TYPES[0], amount: '', description: '' });
  const [localSARs, setLocalSARs] = useState<SARRecord[]>([]);
  const [toast, setToast] = useState('');
  const [errors, setErrors] = useState<Partial<NewSARForm>>({});

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const validate = () => {
    const e: Partial<NewSARForm> = {};
    if (!form.subjectName.trim()) e.subjectName = 'Required';
    if (!form.amount.trim() || isNaN(Number(form.amount))) e.amount = 'Valid amount required';
    if (!form.description.trim()) e.description = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const newSAR: SARRecord = {
      id: `SAR-${String(Date.now()).slice(-5)}`,
      filedDate: new Date().toISOString().split('T')[0],
      subject: form.subjectName,
      type: form.sarType,
      amount: parseFloat(form.amount),
      status: 'filed',
      filedBy: 'Current User',
    };
    setLocalSARs(prev => [newSAR, ...prev]);
    showToast(`SAR ${newSAR.id} filed successfully`);
    setShowModal(false);
    setForm({ subjectName: '', sarType: SAR_TYPES[0], amount: '', description: '' });
    setErrors({});
  };

  const allSARs: SARRecord[] = [...localSARs, ...(Array.isArray(SARS) ? SARS : [])];

  const styles: Record<string, React.CSSProperties> = {
    page: {
      fontFamily: "'Inter', -apple-system, sans-serif",
      background: '#f8fafc',
      minHeight: '100vh',
      padding: 28,
    },
    topRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 24,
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
      width: 520,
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
      <div style={styles.topRow}>
        <div>
          <div style={styles.heading}>SAR Filing</div>
          <div style={styles.subheading}>Manage Suspicious Activity Reports</div>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowModal(true)}>
          + File New SAR
        </button>
      </div>

      <div style={styles.tableContainer}>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['SAR ID', 'Filed Date', 'Subject', 'Type', 'Amount', 'Status', 'Filed By'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allSARs.map((sar, i) => (
                <tr key={sar.id} style={{ background: i % 2 === 0 ? 'white' : '#f0f4ff' }}>
                  <td style={styles.td}><span style={{ fontWeight: 600, color: '#1a3c6e' }}>{sar.id}</span></td>
                  <td style={styles.td}>{sar.filedDate}</td>
                  <td style={styles.td}>{sar.subject}</td>
                  <td style={styles.td}>{sar.type}</td>
                  <td style={{ ...styles.td, fontWeight: 600 }}>
                    ${Number(sar.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={styles.td}>{sarStatusBadge(sar.status)}</td>
                  <td style={styles.td}>{sar.filedBy}</td>
                </tr>
              ))}
              {allSARs.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ ...styles.td, textAlign: 'center', color: '#64748b', padding: 32 }}>
                    No SARs filed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={styles.overlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalTitle}>File New SAR</div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Subject Name</label>
              <input
                style={styles.input}
                type="text"
                placeholder="Full name of subject"
                value={form.subjectName}
                onChange={e => setForm(f => ({ ...f, subjectName: e.target.value }))}
              />
              {errors.subjectName && <div style={styles.errorMsg}>{errors.subjectName}</div>}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>SAR Type</label>
              <select
                style={styles.select}
                value={form.sarType}
                onChange={e => setForm(f => ({ ...f, sarType: e.target.value }))}
              >
                {SAR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Amount ($)</label>
              <input
                style={styles.input}
                type="number"
                placeholder="0.00"
                min="0"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              />
              {errors.amount && <div style={styles.errorMsg}>{errors.amount}</div>}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Description</label>
              <textarea
                style={styles.textarea}
                placeholder="Describe the suspicious activity..."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              />
              {errors.description && <div style={styles.errorMsg}>{errors.description}</div>}
            </div>

            <div style={styles.modalActions}>
              <button style={styles.btnOutline} onClick={() => { setShowModal(false); setErrors({}); }}>
                Cancel
              </button>
              <button style={styles.btnSubmit} onClick={handleSubmit}>
                Submit SAR
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
};

export default SARFilingPage;
