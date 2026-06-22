import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { authApi } from '../api/authApi'
import type { LoginResponse, LoginMfaRequiredResponse } from '../api/authApi'
import { useAuthStore } from '../store/authStore'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import OtpDigitInput from '../components/onboarding/OtpDigitInput'

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Required'),
})

const forgotSchema = z.object({
  email: z.string().email('Invalid email'),
})

type LoginForm = z.infer<typeof loginSchema>
type ForgotForm = z.infer<typeof forgotSchema>

type View = 'login' | 'mfa' | 'forgot' | 'reset-sent'

export default function AuthPage() {
  const [view, setView] = useState<View>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tempToken, setTempToken] = useState('')
  const [mfaCode, setMfaCode] = useState<string[]>(Array(6).fill(''))
  const [forgotSuccess, setForgotSuccess] = useState(false)

  const { setUser } = useAuthStore()
  const navigate = useNavigate()

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })
  const forgotForm = useForm<ForgotForm>({ resolver: zodResolver(forgotSchema) })

  const handleLogin = async (data: LoginForm) => {
    setLoading(true)
    setError(null)
    try {
      const res = await authApi.login(data)
      const resp = res.data

      if ((resp as LoginMfaRequiredResponse).requiresMfa) {
        setTempToken((resp as LoginMfaRequiredResponse).tempToken)
        setView('mfa')
        return
      }

      const loginResp = resp as LoginResponse
      setUser({
        identityId: loginResp.identityId,
        accountId: loginResp.selectedAccountId ?? loginResp.memberships[0]?.accountId ?? null,
        kycStatus: loginResp.kycStatus,
      })

      if (loginResp.memberships.length > 1) {
        navigate('/select-account')
      } else if (loginResp.kycStatus !== 'approved') {
        navigate(loginResp.kycStatus === 'not_started' ? '/onboarding' : '/kyc-status')
      } else {
        navigate('/dashboard')
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } }
      const code = axiosErr.response?.data?.error
      if (code === 'INVALID_CREDENTIALS') setError('Invalid email or password.')
      else if (code === 'ACCOUNT_LOCKED') setError('Account is locked. Contact support.')
      else setError('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleMfaVerify = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await authApi.loginMfa({
        tempToken,
        totpCode: mfaCode.join(''),
      })
      const loginResp = res.data
      setUser({
        identityId: loginResp.identityId,
        accountId: loginResp.selectedAccountId ?? loginResp.memberships[0]?.accountId ?? null,
        kycStatus: loginResp.kycStatus,
      })
      navigate('/dashboard')
    } catch {
      setError('Invalid authentication code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgot = async (data: ForgotForm) => {
    setLoading(true)
    try {
      await authApi.forgotPassword(data)
      setForgotSuccess(true)
      setView('reset-sent')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B4FD8] to-[#1a3a8f] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
            <span className="text-[#0B4FD8] font-heading font-bold text-xl">Q</span>
          </div>
          <span className="text-white font-heading font-bold text-2xl">QBank</span>
        </div>

        <div className="bg-white rounded-card p-8 shadow-2xl">
          {view === 'login' && (
            <>
              <h1 className="text-xl font-heading font-bold text-[#111827] mb-1">Welcome back</h1>
              <p className="text-sm text-[#6B7280] mb-6">Sign in to your account</p>

              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  error={loginForm.formState.errors.email?.message}
                  {...loginForm.register('email')}
                />
                <Input
                  label="Password"
                  type="password"
                  error={loginForm.formState.errors.password?.message}
                  {...loginForm.register('password')}
                />

                {error && (
                  <div className="p-3 bg-[#FF4D4D]/10 text-[#FF4D4D] text-sm rounded-lg">{error}</div>
                )}

                <Button type="submit" loading={loading} className="w-full">
                  Sign In
                </Button>
              </form>

              <div className="mt-4 flex items-center justify-between text-sm">
                <button
                  onClick={() => setView('forgot')}
                  className="text-[#0B4FD8] hover:underline"
                >
                  Forgot password?
                </button>
                <button
                  onClick={() => navigate('/onboarding')}
                  className="text-[#0B4FD8] hover:underline"
                >
                  Open an account →
                </button>
              </div>
            </>
          )}

          {view === 'mfa' && (
            <>
              <h1 className="text-xl font-heading font-bold text-[#111827] mb-1">Two-factor authentication</h1>
              <p className="text-sm text-[#6B7280] mb-6">Enter the 6-digit code from your authenticator app</p>

              <div className="flex justify-center mb-6">
                <OtpDigitInput value={mfaCode} onChange={setMfaCode} />
              </div>

              {error && (
                <div className="p-3 mb-4 bg-[#FF4D4D]/10 text-[#FF4D4D] text-sm rounded-lg">{error}</div>
              )}

              <Button
                onClick={handleMfaVerify}
                loading={loading}
                disabled={mfaCode.some((d) => !d)}
                className="w-full"
              >
                Verify
              </Button>

              <button
                onClick={() => { setView('login'); setError(null) }}
                className="mt-3 w-full text-sm text-[#6B7280] hover:text-[#111827]"
              >
                ← Back to login
              </button>
            </>
          )}

          {view === 'forgot' && (
            <>
              <h1 className="text-xl font-heading font-bold text-[#111827] mb-1">Reset password</h1>
              <p className="text-sm text-[#6B7280] mb-6">Enter your email and we'll send a reset link</p>

              <form onSubmit={forgotForm.handleSubmit(handleForgot)} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  error={forgotForm.formState.errors.email?.message}
                  {...forgotForm.register('email')}
                />
                <Button type="submit" loading={loading} className="w-full">
                  Send Reset Link
                </Button>
              </form>

              <button
                onClick={() => setView('login')}
                className="mt-3 w-full text-sm text-[#6B7280] hover:text-[#111827]"
              >
                ← Back to login
              </button>
            </>
          )}

          {view === 'reset-sent' && (
            <div className="text-center py-4">
              <div className="text-4xl mb-4">📧</div>
              <h1 className="text-xl font-heading font-bold text-[#111827] mb-2">Check your email</h1>
              <p className="text-sm text-[#6B7280] mb-6">
                If an account with that email exists, we've sent a reset link. Check your inbox.
              </p>
              <Button onClick={() => setView('login')} variant="secondary" className="w-full">
                Back to Login
              </Button>
              {forgotSuccess && <span className="hidden">{String(forgotSuccess)}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
