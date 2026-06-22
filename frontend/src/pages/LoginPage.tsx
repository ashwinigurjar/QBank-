import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import api from '../lib/api'
import { useAuthStore } from '../store/authStore'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  const mutation = useMutation({
    mutationFn: (data: LoginFormData) => api.post('/api/auth/login', data).then((r) => r.data),
    onSuccess: (data) => {
      setAuth(data.token, data.user)
      navigate('/dashboard')
    },
    onError: (err: unknown) => {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      setServerError(axiosErr.response?.data?.message ?? 'Invalid email or password')
    },
  })

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-4xl font-bold text-[#4F46E5]">QBank</h1>
          <p className="text-[#888] mt-2">Sign in to your account</p>
        </div>

        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-8">
          <form
            onSubmit={handleSubmit((d) => { setServerError(''); mutation.mutate(d) })}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Email</label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-xs text-[#FF4D4D] mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Password</label>
              <input
                {...register('password')}
                type="password"
                autoComplete="current-password"
                className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="text-xs text-[#FF4D4D] mt-1">{errors.password.message}</p>
              )}
            </div>

            {serverError && (
              <p className="text-sm text-[#FF4D4D] bg-[#FF4D4D]/10 border border-[#FF4D4D]/20 rounded-xl px-4 py-2">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-medium py-2.5 rounded-xl transition-colors disabled:opacity-60 mt-2"
            >
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-sm text-center text-[#888] mt-4">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#4F46E5] hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
