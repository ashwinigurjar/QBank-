import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/api'
import { useAuthStore } from '../store/authStore'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain uppercase letter')
      .regex(/[0-9]/, 'Must contain a number'),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmPassword) {
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords do not match' })
    }
  })

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const queryClient = useQueryClient()
  const [profileSuccess, setProfileSuccess] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [profileErrors, setProfileErrors] = useState<string[]>([])
  const [passwordErrors, setPasswordErrors] = useState<string[]>([])

  const {
    register: regProfile,
    handleSubmit: handleProfile,
    formState: { errors: profileErr, isSubmitting: profileSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  })

  const {
    register: regPassword,
    handleSubmit: handlePassword,
    reset: resetPassword,
    formState: { errors: pwErr, isSubmitting: pwSubmitting },
  } = useForm<PasswordFormData>({ resolver: zodResolver(passwordSchema) })

  const profileMutation = useMutation({
    mutationFn: (data: ProfileFormData) => api.put('/api/auth/profile', data).then((r) => r.data),
    onSuccess: (updated) => {
      setUser(updated)
      setProfileSuccess(true)
      setProfileErrors([])
      queryClient.invalidateQueries({ queryKey: ['me'] })
      setTimeout(() => setProfileSuccess(false), 3000)
    },
    onError: (err: unknown) => {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      setProfileErrors([axiosErr.response?.data?.message ?? 'Failed to update profile'])
    },
  })

  const passwordMutation = useMutation({
    mutationFn: (data: PasswordFormData) => api.put('/api/auth/password', data),
    onSuccess: () => {
      setPasswordSuccess(true)
      setPasswordErrors([])
      resetPassword()
      setTimeout(() => setPasswordSuccess(false), 3000)
    },
    onError: (err: unknown) => {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      setPasswordErrors([axiosErr.response?.data?.message ?? 'Failed to change password'])
    },
  })

  return (
    <div className="p-6 max-w-xl mx-auto space-y-8">
      <h1 className="font-heading text-2xl font-bold text-white">Profile Settings</h1>

      {/* Profile info */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6">
        <h2 className="font-heading text-base font-semibold text-white mb-4">Personal Information</h2>

        <form
          onSubmit={handleProfile((d) => { setProfileErrors([]); profileMutation.mutate(d) })}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm text-[#AAAAAA] mb-1">Full Name</label>
            <input
              {...regProfile('name')}
              className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            />
            {profileErr.name && <p className="text-xs text-[#FF4D4D] mt-1">{profileErr.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm text-[#AAAAAA] mb-1">Email</label>
            <input
              {...regProfile('email')}
              type="email"
              className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            />
            {profileErr.email && <p className="text-xs text-[#FF4D4D] mt-1">{profileErr.email.message}</p>}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#888]">Role:</span>
            <span className="text-xs bg-[#4F46E5]/20 text-[#4F46E5] px-2 py-0.5 rounded-full capitalize">
              {user?.role}
            </span>
          </div>

          {profileErrors.map((e, i) => (
            <p key={i} className="text-sm text-[#FF4D4D]">{e}</p>
          ))}
          {profileSuccess && (
            <p className="text-sm text-[#10B981]">Profile updated successfully!</p>
          )}

          <button
            type="submit"
            disabled={profileSubmitting}
            className="w-full py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-medium disabled:opacity-60 transition-colors"
          >
            {profileSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Change password */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6">
        <h2 className="font-heading text-base font-semibold text-white mb-1">Change Password</h2>
        <p className="text-xs text-[#888] mb-4">
          Requirements: min 8 characters, 1 uppercase letter, 1 number
        </p>

        <form
          onSubmit={handlePassword((d) => { setPasswordErrors([]); passwordMutation.mutate(d) })}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm text-[#AAAAAA] mb-1">Current Password</label>
            <input
              {...regPassword('currentPassword')}
              type="password"
              className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            />
            {pwErr.currentPassword && (
              <p className="text-xs text-[#FF4D4D] mt-1">{pwErr.currentPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-[#AAAAAA] mb-1">New Password</label>
            <input
              {...regPassword('newPassword')}
              type="password"
              className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            />
            <p className="text-xs text-[#555] mt-1">Min 8 chars, 1 uppercase, 1 number</p>
            {pwErr.newPassword && (
              <p className="text-xs text-[#FF4D4D] mt-1">{pwErr.newPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-[#AAAAAA] mb-1">Confirm New Password</label>
            <input
              {...regPassword('confirmPassword')}
              type="password"
              className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            />
            {pwErr.confirmPassword && (
              <p className="text-xs text-[#FF4D4D] mt-1">{pwErr.confirmPassword.message}</p>
            )}
          </div>

          {passwordErrors.map((e, i) => (
            <p key={i} className="text-sm text-[#FF4D4D]">{e}</p>
          ))}
          {passwordSuccess && (
            <p className="text-sm text-[#10B981]">Password changed successfully!</p>
          )}

          <button
            type="submit"
            disabled={pwSubmitting}
            className="w-full py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-medium disabled:opacity-60 transition-colors"
          >
            {pwSubmitting ? 'Changing…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
