import { useState, useRef, KeyboardEvent, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '../store/adminStore';
import api from '../lib/api';

const demoCredentials = [
  { email: 'comp1@qbank.demo', password: 'Demo@1234', label: 'Compliance L1' },
  { email: 'comp2@qbank.demo', password: 'Demo@1234', label: 'Compliance L2' },
  { email: 'risk1@qbank.demo', password: 'Demo@1234', label: 'Risk L1' },
  { email: 'risk2@qbank.demo', password: 'Demo@1234', label: 'Risk L2' },
  { email: 'ops1@qbank.demo', password: 'Demo@1234', label: 'Operations L1' },
  { email: 'ops2@qbank.demo', password: 'Demo@1234', label: 'Operations L2' },
  { email: 'super@qbank.demo', password: 'Demo@1234', label: 'Super Admin' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAdminStore((s: any) => s.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMfa, setShowMfa] = useState(false);
  const [mfaDigits, setMfaDigits] = useState(['', '', '', '', '', '']);
  const [mfaError, setMfaError] = useState('');
  const [mfaLoading, setMfaLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');

  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/admin/auth/login', { email, password });
      const { sessionId: sid, maskedEmail: masked } = res.data;
      setSessionId(sid);
      setMaskedEmail(masked);
      setShowMfa(true);
      setTimeout(() => {
        digitRefs.current[0]?.focus();
      }, 100);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Invalid credentials. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMfaDigitChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1);
    const updated = [...mfaDigits];
    updated[index] = val;
    setMfaDigits(updated);
    if (val && index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
  };

  const handleMfaKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !mfaDigits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = mfaDigits.join('');
    if (code.length < 6) {
      setMfaError('Please enter all 6 digits.');
      return;
    }
    setMfaError('');
    setMfaLoading(true);
    try {
      const res = await api.post('/api/admin/auth/verify-mfa', { sessionId, code });
      setAuth(res.data.accessToken, res.data.admin);
      navigate('/dashboard');
    } catch (err: any) {
      setMfaError(err?.response?.data?.message || 'Invalid or expired code. Please try again.');
    } finally {
      setMfaLoading(false);
    }
  };

  const fillCredentials = (cred: { email: string; password: string }) => {
    setEmail(cred.email);
    setPassword(cred.password);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <span style={{ fontSize: 28, fontWeight: 800, color: '#1a3c6e', letterSpacing: '-0.5px' }}>
            QBank
          </span>
          <span style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
            Admin Portal
          </span>
        </div>

        {!showMfa ? (
          <>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a3c6e', marginBottom: 4, textAlign: 'center' }}>
              Sign in to your account
            </h2>
            <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>
              Use your admin credentials below
            </p>

            {error && (
              <div style={{
                background: '#fee2e2',
                color: '#dc2626',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 13,
                marginBottom: 16,
                border: '1px solid #fca5a5',
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="form-label" htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                  autoComplete="username"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 4, padding: '10px 0', fontSize: 15 }}
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="hint-box">
              <div style={{ fontSize: 11, fontWeight: 700, color: '#1a3c6e', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Demo Credentials
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
                {demoCredentials.map((cred) => (
                  <button
                    key={cred.email}
                    type="button"
                    onClick={() => fillCredentials(cred)}
                    style={{
                      background: 'white',
                      border: '1px solid #d1d9f0',
                      borderRadius: 6,
                      padding: '5px 8px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f0f4ff')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
                  >
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#1a3c6e' }}>{cred.label}</div>
                    <div style={{ fontSize: 10, color: '#64748b', marginTop: 1 }}>{cred.email}</div>
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 8, textAlign: 'center' }}>
                Password: <strong style={{ color: '#64748b' }}>Demo@1234</strong> — click a card to fill
              </div>
            </div>
          </>
        ) : (
          <>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a3c6e', marginBottom: 4, textAlign: 'center' }}>
              Two-Factor Authentication
            </h2>
            <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 8 }}>
              A verification code was sent to <strong style={{ color: '#1a3c6e' }}>{maskedEmail}</strong>
            </p>
            <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>
              Check Mailpit at <strong>localhost:8025</strong> for the code
            </p>

            {mfaError && (
              <div style={{
                background: '#fee2e2',
                color: '#dc2626',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 13,
                marginBottom: 16,
                border: '1px solid #fca5a5',
              }}>
                {mfaError}
              </div>
            )}

            <form onSubmit={handleMfaSubmit}>
              <div className="mfa-inputs">
                {mfaDigits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { digitRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    className="mfa-digit"
                    value={digit}
                    onChange={(e) => handleMfaDigitChange(i, e)}
                    onKeyDown={(e) => handleMfaKeyDown(i, e)}
                    autoComplete="one-time-code"
                  />
                ))}
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 20, padding: '10px 0', fontSize: 15 }}
                disabled={mfaLoading}
              >
                {mfaLoading ? 'Verifying...' : 'Verify Code'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMfa(false);
                  setMfaDigits(['', '', '', '', '', '']);
                  setMfaError('');
                  setSessionId('');
                  setMaskedEmail('');
                }}
                style={{
                  width: '100%',
                  marginTop: 10,
                  padding: '8px 0',
                  fontSize: 13,
                  background: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Back to login
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
