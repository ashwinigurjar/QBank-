import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { WizardData } from './OnboardingWizard'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { authApi } from '../../api/authApi'
import { useAuthStore } from '../../store/authStore'

const schema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain a special character'),
  phoneNumber: z.string().regex(/^\+[1-9]\d{6,14}$/, 'Format: +447911123456'),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format: YYYY-MM-DD'),
})

type FormData = z.infer<typeof schema>

interface Props {
  data: Partial<WizardData>
  onUpdate: (d: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

export default function Step2SignUp({ data, onUpdate, onNext, onBack }: Props) {
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const { setUser } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: data.firstName ?? '',
      lastName: data.lastName ?? '',
      email: data.email ?? '',
      password: data.password ?? '',
      phoneNumber: data.phoneNumber ?? '',
      dateOfBirth: data.dateOfBirth ?? '',
    },
  })

  const onSubmit = async (formData: FormData) => {
    if (!data.accountType || !data.nativeCurrency || !data.countryOfResidence) return
    setLoading(true)
    setServerError(null)

    try {
      const res = await authApi.register({
        ...formData,
        accountType: data.accountType,
        nativeCurrency: data.nativeCurrency,
        countryOfResidence: data.countryOfResidence,
      })

      setUser({
        identityId: res.data.identityId,
        accountId: res.data.accountId,
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        kycStatus: res.data.kycStatus,
      })

      onUpdate({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        phoneNumber: formData.phoneNumber,
        dateOfBirth: formData.dateOfBirth,
        identityId: res.data.identityId,
        accountId: res.data.accountId,
      })

      onNext()
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { error?: string } } }
      if (axiosErr.response?.status === 409) {
        setServerError('An account with this email already exists. Please use a different email.')
      } else {
        setServerError('Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <h2 className="text-xl font-heading font-bold text-[#111827] mb-1">Create your account</h2>
      <p className="text-sm text-[#6B7280] mb-6">Fill in your details to get started</p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <Input label="First Name" error={errors.firstName?.message} {...register('firstName')} />
        <Input label="Last Name" error={errors.lastName?.message} {...register('lastName')} />
      </div>

      <div className="mb-4">
        <Input label="Email Address" type="email" error={errors.email?.message} {...register('email')} />
      </div>

      <div className="mb-4">
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          error={errors.password?.message}
          helper="Min 8 chars, 1 uppercase, 1 number, 1 special character"
          rightIcon={
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-xs">
              {showPassword ? '🙈' : '👁'}
            </button>
          }
          {...register('password')}
        />
      </div>

      <div className="mb-4">
        <Input
          label="Phone Number"
          type="tel"
          placeholder="+447911123456"
          helper="International format: +447911123456"
          error={errors.phoneNumber?.message}
          {...register('phoneNumber')}
        />
      </div>

      <div className="mb-6">
        <Input
          label="Date of Birth"
          type="date"
          error={errors.dateOfBirth?.message}
          {...register('dateOfBirth')}
        />
      </div>

      {serverError && (
        <div className="mb-4 p-3 bg-[#FF4D4D]/10 text-[#FF4D4D] text-sm rounded-lg">{serverError}</div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="flex-1">
          ← Back
        </Button>
        <Button type="submit" loading={loading} className="flex-2 flex-grow">
          Create Account →
        </Button>
      </div>
    </form>
  )
}
