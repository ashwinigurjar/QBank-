import { useState } from 'react'
import type { WizardData } from './OnboardingWizard'
import Button from '../ui/Button'
import OtpDigitInput from './OtpDigitInput'
import { authApi } from '../../api/authApi'

interface Props {
  data: Partial<WizardData>
  onUpdate: (d: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

export default function Step3OtpVerify({ data, onNext, onBack }: Props) {
  const [emailOtp, setEmailOtp] = useState<string[]>(Array(6).fill(''))
  const [phoneOtp, setPhoneOtp] = useState<string[]>(Array(6).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [emailVerified, setEmailVerified] = useState(false)
  const [phoneVerified, setPhoneVerified] = useState(false)

  const handleVerify = async () => {
    if (!data.identityId) return
    setLoading(true)
    setError(null)

    try {
      if (!emailVerified) {
        await authApi.verifyEmailOtp({
          identityId: data.identityId,
          otp: emailOtp.join(''),
        })
        setEmailVerified(true)
      }

      if (!phoneVerified) {
        await authApi.verifyPhoneOtp({
          identityId: data.identityId,
          otp: phoneOtp.join(''),
        })
        setPhoneVerified(true)
      }

      onNext()
    } catch {
      setError('Invalid OTP. Please check the codes and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-xl font-heading font-bold text-[#111827] mb-1">Verify your identity</h2>
      <p className="text-sm text-[#6B7280] mb-6">
        We've sent verification codes to your email and phone.
      </p>

      <div className="mb-6">
        <label className="block text-sm font-medium text-[#111827] mb-3">
          Email OTP {emailVerified && <span className="text-[#00C48C]">✓ Verified</span>}
        </label>
        <OtpDigitInput value={emailOtp} onChange={setEmailOtp} disabled={emailVerified} />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-[#111827] mb-3">
          Phone OTP {phoneVerified && <span className="text-[#00C48C]">✓ Verified</span>}
        </label>
        <OtpDigitInput value={phoneOtp} onChange={setPhoneOtp} disabled={phoneVerified} />
      </div>

      {error && (
        <div className="mb-4 p-3 bg-[#FF4D4D]/10 text-[#FF4D4D] text-sm rounded-lg">{error}</div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onBack} className="flex-1">
          ← Back
        </Button>
        <Button
          onClick={handleVerify}
          loading={loading}
          disabled={emailOtp.some((d) => !d) || phoneOtp.some((d) => !d)}
          className="flex-grow"
        >
          Verify →
        </Button>
      </div>
    </div>
  )
}
