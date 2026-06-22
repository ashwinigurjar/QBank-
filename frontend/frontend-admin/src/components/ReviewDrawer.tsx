import React, { useState } from 'react';
import { KycApp } from '../types';

interface ReviewDrawerProps {
  open: boolean;
  app: KycApp | null;
  onClose: () => void;
  userLevel: number;
  onAction: (id: string, action: string, notes: string) => void;
}

const getRiskColor = (score: number): string => {
  if (score <= 30) return '#16a34a';
  if (score <= 60) return '#d97706';
  if (score <= 80) return '#ea580c';
  return '#dc2626';
};

const getRiskBg = (score: number): string => {
  if (score <= 30) return '#dcfce7';
  if (score <= 60) return '#fef3c7';
  if (score <= 80) return '#ffedd5';
  return '#fee2e2';
};

const getRiskLabel = (score: number): string => {
  if (score <= 30) return 'Low Risk';
  if (score <= 60) return 'Medium Risk';
  if (score <= 80) return 'High Risk';
  return 'Critical Risk';
};

const getRiskDescription = (score: number): string => {
  if (score <= 30)
    return 'This applicant presents a low risk profile. Standard due diligence procedures are sufficient.';
  if (score <= 60)
    return 'This applicant presents a moderate risk profile. Enhanced due diligence is recommended.';
  if (score <= 80)
    return 'This applicant presents a high risk profile. Full enhanced due diligence and senior review required.';
  return 'This applicant presents a critical risk profile. Immediate escalation and compliance review required.';
};

const s: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15,23,42,0.35)',
    zIndex: 1000,
    transition: 'opacity 0.2s',
  },
  drawer: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: '480px',
    maxWidth: '100vw',
    background: 'white',
    zIndex: 1001,
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '-8px 0 32px rgba(0,0,0,0.12)',
    fontFamily: "'Inter', -apple-system, sans-serif",
    transition: 'transform 0.25s cubic-bezier(0.4,0,0.2,1)',
  },
  header: {
    padding: '20px 24px',
    borderBottom: '1px solid #d1d9f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#1a3c6e',
    color: 'white',
    flexShrink: 0,
  },
  headerTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'white',
  },
  headerSub: {
    fontSize: '12px',
    color: '#93c5fd',
    marginTop: '2px',
  },
  closeBtn: {
    background: 'rgba(255,255,255,0.15)',
    border: 'none',
    color: 'white',
    borderRadius: '8px',
    width: '32px',
    height: '32px',
    cursor: 'pointer',
    fontSize: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: {
    flex: 1,
    overflowY: 'auto' as const,
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0px',
  },
  section: {
    marginBottom: '20px',
    background: 'white',
    borderRadius: '12px',
    border: '1px solid #d1d9f0',
    padding: '16px',
  },
  sectionTitle: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#1a3c6e',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.06em',
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: '1px solid #e8eeff',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
  },
  infoRow: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '2px',
  },
  infoLabel: {
    fontSize: '11px',
    color: '#64748b',
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.04em',
  },
  infoValue: {
    fontSize: '14px',
    color: '#1e293b',
    fontWeight: 500,
  },
  riskScoreBox: (score: number): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    background: getRiskBg(score),
    borderRadius: '10px',
    padding: '14px 16px',
    marginBottom: '10px',
  }),
  riskScoreNumber: (score: number): React.CSSProperties => ({
    fontSize: '40px',
    fontWeight: 800,
    color: getRiskColor(score),
    lineHeight: 1,
  }),
  riskLabel: (score: number): React.CSSProperties => ({
    fontSize: '15px',
    fontWeight: 700,
    color: getRiskColor(score),
  }),
  riskDesc: {
    fontSize: '13px',
    color: '#475569',
    lineHeight: '1.5',
    marginBottom: '12px',
  },
  checkItem: (ok: boolean): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: ok ? '#16a34a' : '#dc2626',
    fontWeight: 500,
    marginBottom: '6px',
  }),
  checkIcon: (ok: boolean): React.CSSProperties => ({
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    background: ok ? '#dcfce7' : '#fee2e2',
    color: ok ? '#16a34a' : '#dc2626',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: 700,
    flexShrink: 0,
  }),
  docRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 0',
    borderBottom: '1px solid #f0f4ff',
  },
  docName: {
    fontSize: '14px',
    color: '#1e293b',
    fontWeight: 500,
  },
  docMeta: {
    fontSize: '12px',
    color: '#64748b',
    marginTop: '2px',
  },
  viewBtn: {
    background: 'white',
    border: '1px solid #d1d9f0',
    color: '#64748b',
    borderRadius: '8px',
    padding: '5px 12px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'not-allowed',
    opacity: 0.6,
  },
  infoBox: {
    background: '#f0f4ff',
    border: '1px solid #bfdbfe',
    borderRadius: '8px',
    padding: '12px',
    fontSize: '13px',
    color: '#1e40af',
    lineHeight: '1.5',
    marginBottom: '12px',
  },
  resubmitBox: {
    background: '#ffedd5',
    border: '1px solid #fdba74',
    borderRadius: '8px',
    padding: '12px',
    fontSize: '13px',
    color: '#9a3412',
    lineHeight: '1.5',
  },
  textarea: {
    width: '100%',
    minHeight: '80px',
    border: '1px solid #d1d9f0',
    borderRadius: '8px',
    padding: '10px 12px',
    fontSize: '13px',
    color: '#1e293b',
    resize: 'vertical' as const,
    outline: 'none',
    fontFamily: "'Inter', -apple-system, sans-serif",
    boxSizing: 'border-box' as const,
  },
  footer: {
    padding: '16px 24px',
    borderTop: '1px solid #d1d9f0',
    background: '#f8fafc',
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap' as const,
    flexShrink: 0,
  },
};

const ReviewDrawer: React.FC<ReviewDrawerProps> = ({
  open,
  app,
  onClose,
  userLevel,
  onAction,
}) => {
  const [notes, setNotes] = useState('');

  if (!open || !app) return null;

  const addressVerified = app.risk <= 60;
  const sanctionsClear = app.risk < 80;

  const handleAction = (action: string) => {
    onAction(app.id, action, notes);
    setNotes('');
  };

  return (
    <>
      {/* Overlay */}
      <div style={s.overlay} onClick={onClose} />

      {/* Drawer */}
      <div style={s.drawer}>
        {/* Header */}
        <div style={s.header}>
          <div>
            <div style={s.headerTitle}>KYC Review — {app.name}</div>
            <div style={s.headerSub}>
              {app.type} &nbsp;|&nbsp; Submitted: {app.submitted ? new Date(app.submitted).toLocaleDateString() : '—'}
            </div>
          </div>
          <button style={s.closeBtn} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {/* Scrollable body */}
        <div style={s.body}>
          {/* 1. Applicant Details */}
          <div className="drawer-section" style={s.section}>
            <div className="drawer-section-title" style={s.sectionTitle}>
              Applicant Details
            </div>
            <div style={s.infoGrid}>
              <div className="info-row" style={s.infoRow}>
                <span style={s.infoLabel}>Full Name</span>
                <span style={s.infoValue}>{app.name}</span>
              </div>
              <div className="info-row" style={s.infoRow}>
                <span style={s.infoLabel}>Type</span>
                <span style={s.infoValue}>{app.type}</span>
              </div>
              <div className="info-row" style={s.infoRow}>
                <span style={s.infoLabel}>Email</span>
                <span style={s.infoValue}>{app.email ?? 'N/A'}</span>
              </div>
              <div className="info-row" style={s.infoRow}>
                <span style={s.infoLabel}>Date of Birth</span>
                <span style={s.infoValue}>{app.dob ?? '1985-03-22'}</span>
              </div>
              <div className="info-row" style={s.infoRow}>
                <span style={s.infoLabel}>Nationality</span>
                <span style={s.infoValue}>{app.nationality ?? 'United States'}</span>
              </div>
              <div className="info-row" style={s.infoRow}>
                <span style={s.infoLabel}>Phone</span>
                <span style={s.infoValue}>{app.phone ?? '+1 (555) 000-0000'}</span>
              </div>
              <div
                className="info-row"
                style={{ ...s.infoRow, gridColumn: '1 / -1' }}
              >
                <span style={s.infoLabel}>Address</span>
                <span style={s.infoValue}>
                  {app.address ?? '123 Main St, New York, NY 10001'}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Risk Assessment */}
          <div className="drawer-section" style={s.section}>
            <div className="drawer-section-title" style={s.sectionTitle}>
              Risk Assessment
            </div>
            <div style={s.riskScoreBox(app.risk)}>
              <div style={s.riskScoreNumber(app.risk)}>{app.risk}</div>
              <div>
                <div style={s.riskLabel(app.risk)}>
                  {getRiskLabel(app.risk)}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  Score out of 100
                </div>
              </div>
            </div>
            <p style={s.riskDesc}>{getRiskDescription(app.risk)}</p>
            <div>
              <div style={s.checkItem(true)}>
                <span style={s.checkIcon(true)}>✓</span>
                Identity Verified
              </div>
              <div style={s.checkItem(addressVerified)}>
                <span style={s.checkIcon(addressVerified)}>
                  {addressVerified ? '✓' : '✗'}
                </span>
                Address Verified
              </div>
              <div style={s.checkItem(sanctionsClear)}>
                <span style={s.checkIcon(sanctionsClear)}>
                  {sanctionsClear ? '✓' : '✗'}
                </span>
                Sanctions Clear
              </div>
            </div>
          </div>

          {/* 3. Documents */}
          <div className="drawer-section" style={s.section}>
            <div className="drawer-section-title" style={s.sectionTitle}>
              Documents
            </div>
            <div style={s.docRow}>
              <div>
                <div style={s.docName}>National ID Card</div>
                <div style={s.docMeta}>Uploaded {app.submitted ? new Date(app.submitted).toLocaleDateString() : '—'} &nbsp;·&nbsp; PDF</div>
              </div>
              <button style={s.viewBtn} disabled>
                View
              </button>
            </div>
            <div style={{ ...s.docRow, borderBottom: 'none' }}>
              <div>
                <div style={s.docName}>Proof of Address</div>
                <div style={s.docMeta}>Uploaded {app.submitted ? new Date(app.submitted).toLocaleDateString() : '—'} &nbsp;·&nbsp; JPG</div>
              </div>
              <button style={s.viewBtn} disabled>
                View
              </button>
            </div>
          </div>

          {/* 4. Compliance Notes */}
          <div className="drawer-section" style={s.section}>
            <div className="drawer-section-title" style={s.sectionTitle}>
              Compliance Notes
            </div>
            {app.complianceMessage && (
              <div style={s.infoBox}>{app.complianceMessage}</div>
            )}
            <textarea
              style={s.textarea}
              placeholder="Add compliance notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* 5. Resubmission */}
          {app.resubmitNote && (
            <div className="drawer-section" style={s.section}>
              <div className="drawer-section-title" style={s.sectionTitle}>
                Resubmission
              </div>
              <div style={s.resubmitBox}>{app.resubmitNote}</div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div style={s.footer}>
          {userLevel === 1 ? (
            <>
              <button
                style={{
                  background: '#fef3c7',
                  color: '#d97706',
                  border: '1.5px solid #fbbf24',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => handleAction('request-info')}
              >
                Request Info
              </button>
              <button
                style={{
                  background: app.risk > 70 ? '#f1f5f9' : '#16a34a',
                  color: app.risk > 70 ? '#94a3b8' : 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: app.risk > 70 ? 'not-allowed' : 'pointer',
                }}
                disabled={app.risk > 70}
                onClick={() => handleAction('approve')}
              >
                Approve
              </button>
              <button
                style={{
                  background: '#fee2e2',
                  color: '#dc2626',
                  border: '1.5px solid #fca5a5',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => handleAction('flag')}
              >
                Flag
              </button>
              <button
                style={{
                  background: 'transparent',
                  color: '#1a3c6e',
                  border: '1.5px solid #1a3c6e',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => handleAction('forward-l2')}
              >
                Forward to L2
              </button>
            </>
          ) : (
            <>
              <button
                style={{
                  background: '#fef3c7',
                  color: '#d97706',
                  border: '1.5px solid #fbbf24',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => handleAction('request-info', 'Request Info')}
              >
                Request Info
              </button>
              <button
                style={{
                  background: '#16a34a',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => handleAction('approve')}
              >
                Approve
              </button>
              <button
                style={{
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => handleAction('reject')}
              >
                Reject
              </button>
              <button
                style={{
                  background: 'transparent',
                  color: '#dc2626',
                  border: '1.5px solid #dc2626',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => handleAction('flag')}
              >
                Flag
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ReviewDrawer;
