import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { profileApi } from '../../api/profileApi'
import Button from '../ui/Button'
import Input from '../ui/Input'

interface Props {
  twoFactorEnabled: boolean
}

export default function SecuritySettings({ twoFactorEnabled }: Props) {
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [success, setSuccess] = useState(false)

  const mutation = useMutation({
    mutationFn: () =>
      profileApi.changePassword({ currentPassword, newPassword, confirmPassword }),
    onSuccess: () => {
      setSuccess(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setErrors([])
      setTimeout(() => {
        setSuccess(false)
        setShowChangePassword(false)
      }, 2000)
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
        setErrors([e.response?.data?.message ?? 'Failed to change password'])
      }
    },
  })

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="font-semibold text-[#111827] mb-4">Security</h2>

      <div className="space-y-4">
        {/* 2FA Status */}
        <div className="flex items-center justify-between p-3 bg-[#F9FAFB] rounded-lg">
          <div>
            <p className="text-sm font-medium text-[#111827]">Two-Factor Authentication</p>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {twoFactorEnabled ? 'Enabled — your account is more secure' : 'Not enabled'}
            </p>
          </div>
          <span
            className={`text-xs font-medium px-2 py-1 rounded-full ${
              twoFactorEnabled
                ? 'bg-green-100 text-green-700'
                : 'bg-[#FEF3C7] text-[#D97706]'
            }`}
          >
            {twoFactorEnabled ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Change Password */}
        {!showChangePassword ? (
          <button
            onClick={() => setShowChangePassword(true)}
            className="w-full text-left p-3 bg-[#F9FAFB] rounded-lg hover:bg-[#F3F4F6] transition-colors"
          >
            <p className="text-sm font-medium text-[#111827]">Change Password</p>
            <p className="text-xs text-[#6B7280] mt-0.5">Update your account password</p>
          </button>
        ) : (
          <div className="border border-[#E5E7EB] rounded-lg p-4 space-y-3">
            <p className="text-sm font-medium text-[#111827]">Change Password</p>
            <p className="text-xs text-[#6B7280]">
              Password must be at least 8 characters and include uppercase, lowercase, number, and special character.
            </p>
            <Input
              type="password"
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {errors.length > 0 && (
              <ul className="text-sm text-red-500 space-y-1">
                {errors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            )}
            {success && (
              <p className="text-sm text-green-600">Password changed successfully!</p>
            )}
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => mutation.mutate()}
                loading={mutation.isPending}
                disabled={!currentPassword || !newPassword || !confirmPassword}
              >
                Update
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowChangePassword(false)
                  setErrors([])
                  setCurrentPassword('')
                  setNewPassword('')
                  setConfirmPassword('')
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
