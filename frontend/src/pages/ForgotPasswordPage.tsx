import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/authApi'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: () => authApi.forgotPassword({ email }),
    onSuccess: () => setSent(true),
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } }
      setError(e.response?.data?.message ?? 'Request failed. Please try again.')
    },
  })

  if (sent) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">📧</div>
          <h2 className="text-xl font-bold text-[#111827]">Check your inbox</h2>
          <p className="text-[#6B7280] text-sm mt-2">
            We've sent a password reset link to <strong>{email}</strong>
          </p>
          <Link to="/login" className="mt-6 inline-block text-[#6366F1] text-sm hover:underline">
            Back to sign in
          </Link>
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
          <h1 className="text-2xl font-bold text-[#111827]">Reset password</h1>
          <p className="text-[#6B7280] text-sm mt-1">
            Enter your email and we'll send a reset link
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-6 shadow-sm space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button
            className="w-full"
            onClick={() => mutation.mutate()}
            loading={mutation.isPending}
            disabled={!email}
          >
            Send Reset Link
          </Button>
          <Link
            to="/login"
            className="block text-center text-sm text-[#6366F1] hover:underline"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
