import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/authApi'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [success, setSuccess] = useState(false)

  const mutation = useMutation({
    mutationFn: () => authApi.resetPassword({ token, newPassword }),
    onSuccess: () => {
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2500)
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string; details?: unknown } } }
      const details = e.response?.data?.details
      if (details) {
        if (Array.isArray(details)) {
          setErrors(details.map((d) => (typeof d === 'string' ? d : String(d))))
        } else {
          setErrors(
            Object.entries(details as Record<string, string[]>).flatMap(([f, msgs]) =>
              msgs.map((m) => `${f}: ${m}`)
            )
          )
        }
      } else {
        setErrors([e.response?.data?.message ?? 'Reset failed. Your link may have expired.'])
      }
    },
  })

  if (!token) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-500">Invalid reset link.</p>
          <Link to="/forgot-password" className="text-[#6366F1] text-sm hover:underline mt-2 block">
            Request a new one
          </Link>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-5xl mb-4">🔓</div>
          <h2 className="text-xl font-bold text-[#111827]">Password reset!</h2>
          <p className="text-[#6B7280] text-sm mt-2">Redirecting to sign in…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-[#6366F1] rounded-[12px] flex items-center justify-center mx-auto mb-3">
            <span className="text-white text-xl font-bold">A</span>
          </div>
          <h1 className="text-2xl font-bold text-[#111827]">New password</h1>
          <p className="text-[#6B7280] text-sm mt-1">Choose a strong password</p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-6 shadow-sm space-y-4">
          <Input
            label="New Password"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            helperText="Min 8 chars, uppercase, lowercase, number & special character"
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              {errors.map((e, i) => (
                <p key={i} className="text-sm text-red-600">{e}</p>
              ))}
            </div>
          )}
          <Button
            className="w-full"
            onClick={() => mutation.mutate()}
            loading={mutation.isPending}
            disabled={!newPassword || !confirm || newPassword !== confirm}
          >
            Reset Password
          </Button>
        </div>
      </div>
    </div>
  )
}
