import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import api from '../lib/api'
import { useAuthStore } from '../store/authStore'

const baseRegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
  role: z.enum(['student', 'teacher']),
  inviteToken: z.string().optional(),
})

const registerSchema = baseRegisterSchema.superRefine((data, ctx) => {
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords do not match' })
  }
})

type RegisterFormData = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [serverErrors, setServerErrors] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'student' },
  })

  const mutation = useMutation({
    mutationFn: (data: RegisterFormData) => api.post('/api/auth/register', data).then((r) => r.data),
    onSuccess: (data) => {
      setAuth(data.token, data.user)
      navigate('/dashboard')
    },
    onError: (err: unknown) => {
      const axiosErr = err as { response?: { data?: { details?: unknown; message?: string } } }
      const details = axiosErr.response?.data?.details
      if (details) {
        if (Array.isArray(details)) {
          setServerErrors(details.map((d) => (typeof d === 'string' ? d : (d as { message: string }).message)))
        } else {
          setServerErrors(
            Object.entries(details as Record<string, string[]>).flatMap(([f, msgs]) =>
              msgs.map((m) => `${f.replace(/_/g, ' ')}: ${m}`)
            )
          )
        }
      } else {
        setServerErrors([axiosErr.response?.data?.message ?? 'Registration failed'])
      }
    },
  })

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-4xl font-bold text-[#4F46E5]">QBank</h1>
          <p className="text-[#888] mt-2">Create your account</p>
        </div>

        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-8">
          <form
            onSubmit={handleSubmit((d) => { setServerErrors([]); mutation.mutate(d) })}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Full Name</label>
              <input
                {...register('name')}
                className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
                placeholder="John Doe"
              />
              {errors.name && <p className="text-xs text-[#FF4D4D] mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Email</label>
              <input
                {...register('email')}
                type="email"
                className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-xs text-[#FF4D4D] mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Role</label>
              <select
                {...register('role')}
                className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Password</label>
              <input
                {...register('password')}
                type="password"
                className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
                placeholder="••••••••"
              />
              <p className="text-xs text-[#555] mt-1">
                Min 8 characters, 1 uppercase letter, 1 number
              </p>
              {errors.password && (
                <p className="text-xs text-[#FF4D4D] mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
                Confirm Password
              </label>
              <input
                {...register('confirmPassword')}
                type="password"
                className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="text-xs text-[#FF4D4D] mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
                Invite Token <span className="text-[#888]">(optional)</span>
              </label>
              <input
                {...register('inviteToken')}
                className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
                placeholder="Paste invite token if you have one"
              />
            </div>

            {serverErrors.length > 0 && (
              <ul className="bg-[#FF4D4D]/10 border border-[#FF4D4D]/20 rounded-xl p-4 space-y-1">
                {serverErrors.map((e, i) => (
                  <li key={i} className="text-sm text-[#FF4D4D]">{e}</li>
                ))}
              </ul>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-medium py-2.5 rounded-xl transition-colors disabled:opacity-60 mt-2"
            >
              {isSubmitting ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-center text-[#888] mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-[#4F46E5] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
