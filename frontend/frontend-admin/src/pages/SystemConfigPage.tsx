import { useState } from 'react'

interface Toggle { label: string; key: string; value: boolean }
interface NumberSetting { label: string; key: string; value: number; suffix: string }

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
      <span style={{ fontSize: 13.5, color: '#1e293b' }}>{label}</span>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 42, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
          background: value ? '#2563eb' : '#cbd5e1', position: 'relative', transition: 'background 0.2s',
        }}
      >
        <span style={{
          position: 'absolute', top: 3, left: value ? 21 : 3, width: 18, height: 18,
          borderRadius: '50%', background: 'white', transition: 'left 0.2s',
        }} />
      </button>
    </div>
  )
}

function NumberRow({ label, value, suffix, onChange }: { label: string; value: number; suffix: string; onChange: (v: number) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
      <span style={{ fontSize: 13.5, color: '#1e293b' }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          type="number"
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          style={{ width: 90, padding: '5px 8px', border: '1.5px solid #d1d9f0', borderRadius: 6, fontSize: 13.5, textAlign: 'right' }}
        />
        <span style={{ fontSize: 12.5, color: '#64748b' }}>{suffix}</span>
      </div>
    </div>
  )
}

export default function SystemConfigPage() {
  const [toast, setToast] = useState('')
  const [kyc, setKyc] = useState({ l2HighRisk: true, autoFlagAbove85: true })
  const [kycThreshold, setKycThreshold] = useState(50000)
  const [session, setSession] = useState({ mfa: true, logAll: true })
  const [sessionTimeout, setSessionTimeout] = useState(15)
  const [notify, setNotify] = useState({ emailCritical: true, smsHighValue: false })

  function save() {
    setToast('Configuration saved successfully')
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">System Config</div>
          <div className="page-subtitle">Platform-wide configuration and policy settings</div>
        </div>
        <button className="btn btn-primary" onClick={save}>Save Configuration</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1a3c6e', marginBottom: 4 }}>KYC Settings</div>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>Configure KYC review policies</div>
          <ToggleRow label="Require L2 approval for high-risk applications" value={kyc.l2HighRisk} onChange={v => setKyc(p => ({ ...p, l2HighRisk: v }))} />
          <ToggleRow label="Auto-flag accounts with risk score above 85" value={kyc.autoFlagAbove85} onChange={v => setKyc(p => ({ ...p, autoFlagAbove85: v }))} />
          <NumberRow label="High-value transaction threshold" value={kycThreshold} suffix="AED" onChange={setKycThreshold} />
        </div>

        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1a3c6e', marginBottom: 4 }}>Session & Security</div>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>Admin session and authentication settings</div>
          <NumberRow label="Session timeout" value={sessionTimeout} suffix="minutes" onChange={setSessionTimeout} />
          <ToggleRow label="Enforce MFA for all admin users" value={session.mfa} onChange={v => setSession(p => ({ ...p, mfa: v }))} />
          <ToggleRow label="Log all admin actions to audit log" value={session.logAll} onChange={v => setSession(p => ({ ...p, logAll: v }))} />
        </div>

        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1a3c6e', marginBottom: 4 }}>Notification Settings</div>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>Alert and notification preferences</div>
          <ToggleRow label="Email alerts for critical risk flags" value={notify.emailCritical} onChange={v => setNotify(p => ({ ...p, emailCritical: v }))} />
          <ToggleRow label="SMS alerts for high-value transactions" value={notify.smsHighValue} onChange={v => setNotify(p => ({ ...p, smsHighValue: v }))} />
        </div>

        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1a3c6e', marginBottom: 4 }}>System Information</div>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>Platform version and environment details</div>
          {[
            ['Platform Version', 'QBank Admin v2.0'],
            ['Environment', 'Production'],
            ['API Version', 'v1'],
            ['Last Deployment', '2025-01-15 06:00 UTC'],
            ['Database', 'PostgreSQL 15'],
            ['Storage', 'MinIO (S3-compatible)'],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13.5 }}>
              <span style={{ color: '#64748b', fontWeight: 500 }}>{label}</span>
              <span style={{ color: '#1e293b', fontWeight: 600 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {toast && <div className="toast-container"><div className="toast toast-success">{toast}</div></div>}
    </div>
  )
}
