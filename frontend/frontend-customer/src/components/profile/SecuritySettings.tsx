import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { profileApi } from '../../api/profileApi'
import Button from '../ui/Button'
import Input from '../ui/Input'
import TwoFactorSetup from './TwoFactorSetup'

const schema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z
    .string()
    .min(8, 'Min 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain special character'),
})

type FormData = z.infer<typeof schema>

interface Props {
  twoFactorEnabled: boolean
  onUpdated: () => void
}

export default function SecuritySettings({ twoFactorEnabled, onUpdated }: Props) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [show2faModal, setShow2faModal] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setError(null)
    try {
      await profileApi.changePassword(data)
      setSuccess(true)
      reset()
    } catch {
      setError('Current password is incorrect.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h3 className="text-base font-semibold text-[#111827]">Security Settings</h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <h4 className="text-sm font-medium text-[#6B7280]">Change Password</h4>
        <Input
          label="Current Password"
          type="password"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <Input
          label="New Password"
          type="password"
          error={errors.newPassword?.message}
          helper="Min 8 chars, 1 uppercase, 1 number, 1 special character"
          {...register('newPassword')}
        />
        {error && <p className="text-sm text-[#FF4D4D]">{error}</p>}
        {success && <p className="text-sm text-[#00C48C]">Password changed!</p>}
        <Button type="submit" loading={loading}>Update Password</Button>
      </form>

      <div className="border-t border-[#E5E7EB] pt-6">
        <h4 className="text-sm font-medium text-[#6B7280] mb-3">Two-Factor Authentication</h4>
        <div className="flex items-center justify-between p-4 border border-[#E5E7EB] rounded-card">
          <div>
            <p className="text-sm font-medium text-[#111827]">
              {twoFactorEnabled ? '2FA Enabled' : '2FA Disabled'}
            </p>
            <p className="text-xs text-[#6B7280]">
              {twoFactorEnabled ? 'Your account is protected with TOTP.' : 'Enable for extra security.'}
            </p>
          </div>
          <Button
            variant={twoFactorEnabled ? 'danger' : 'primary'}
            size="sm"
            onClick={() => setShow2faModal(true)}
          >
            {twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
          </Button>
        </div>
      </div>

      {show2faModal && (
        <TwoFactorSetup
          enabled={twoFactorEnabled}
          onClose={() => setShow2faModal(false)}
          onUpdated={onUpdated}
        />
      )}
    </div>
  )
}
