import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { Profile } from '../../api/profileApi'
import { profileApi } from '../../api/profileApi'
import Button from '../ui/Button'
import Input from '../ui/Input'

const schema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phoneNumber: z.string().regex(/^\+[1-9]\d{6,14}$/, 'Format: +44...'),
})

type FormData = z.infer<typeof schema>

interface Props {
  profile: Profile
  onUpdated: () => void
}

export default function PersonalInfo({ profile, onUpdated }: Props) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: profile.identity.firstName,
      lastName: profile.identity.lastName,
      phoneNumber: profile.identity.phoneNumber,
    },
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      await profileApi.updateProfile(data)
      setSuccess(true)
      onUpdated()
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <h3 className="text-base font-semibold text-[#111827]">Personal Information</h3>

      <div className="grid grid-cols-2 gap-4">
        <Input label="First Name" error={errors.firstName?.message} {...register('firstName')} />
        <Input label="Last Name" error={errors.lastName?.message} {...register('lastName')} />
      </div>

      <Input
        label="Email"
        value={profile.identity.email}
        disabled
        helper="Email cannot be changed"
      />

      <Input
        label="Phone Number"
        type="tel"
        error={errors.phoneNumber?.message}
        {...register('phoneNumber')}
      />

      {success && (
        <div className="p-3 bg-[#00C48C]/10 text-[#00C48C] text-sm rounded-lg">Profile updated!</div>
      )}

      <Button type="submit" loading={loading}>Save Changes</Button>
    </form>
  )
}
