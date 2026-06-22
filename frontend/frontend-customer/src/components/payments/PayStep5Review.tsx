import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Button from '../ui/Button'
import OtpDigitInput from '../onboarding/OtpDigitInput'
import { paymentApi } from '../../api/paymentApi'
import { formatCurrency } from '../../lib/utils'
import type { PaymentData } from './PaySomeoneWizard'
import { useAuthStore } from '../../store/authStore'

interface Props {
  data: PaymentData
  update: (d: Partial<PaymentData>) => void
  onNext: () => void
  onBack: () => void
}

export default function PayStep5Review({ data, update, onNext, onBack }: Props) {
  const user = useAuthStore((s) => s.user)
  const [totpCode, setTotpCode] = useState('')
  const [error, setError] = useState('')

  const intentMutation = useMutation({
    mutationFn: () =>
      paymentApi.createIntent({
        fromCurrencyAccountId: data.fromCurrencyAccountId,
        savedPayeeId: data.savedPayeeId,
        recipientDetails: data.recipientDetails,
        amount: data.amount,
        recipientCurrency: data.recipientCurrency,
        reference: data.reference,
        paymentRail: data.paymentRail,
      }),
    onSuccess: (res) => {
      const d = res.data as {
        intentId: string
        fxRate: number
        convertedAmount: number
      }
      update({
        intentId: d.intentId,
        fxRate: d.fxRate,
        convertedAmount: d.convertedAmount,
      })
    },
    onError: () => setError('Failed to create payment. Please try again.'),
  })

  const confirmMutation = useMutation({
    mutationFn: () =>
      paymentApi.confirmPayment(data.intentId!, user?.role === 'owner' ? totpCode : undefined),
    onSuccess: (res) => {
      const d = res.data as { paymentId: string; reference: string }
      update({ paymentId: d.paymentId, paymentReference: d.reference })
      onNext()
    },
    onError: () => setError('Payment confirmation failed. Please try again.'),
  })

  const hasMfa = user && data.intentId

  return (
    <div className="space-y-4 bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-lg font-bold text-[#111827]">Review Payment</h2>

      <div className="rounded-[12px] bg-[#F5F5F7] p-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-[#6B7280]">To</span>
          <span className="font-medium">{data.recipientDetails?.displayName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#6B7280]">Amount</span>
          <span className="font-mono font-semibold">
            {formatCurrency(data.amount, data.fromCurrency)}
          </span>
        </div>
        {data.fxRate && (
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Converted</span>
            <span className="font-mono font-semibold">
              {formatCurrency(data.convertedAmount ?? 0, data.recipientCurrency)}
              <span className="text-xs text-[#6B7280] ml-1">@ {data.fxRate}</span>
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-[#6B7280]">Reference</span>
          <span className="font-medium">{data.reference || 'None'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#6B7280]">Rail</span>
          <span className="font-medium">{data.paymentRail}</span>
        </div>
      </div>

      {!data.intentId && (
        <Button
          onClick={() => intentMutation.mutate()}
          loading={intentMutation.isPending}
          className="w-full"
        >
          Get Quote
        </Button>
      )}

      {hasMfa && (
        <div>
          <p className="text-sm font-medium text-[#111827] mb-2">Enter 2FA Code to confirm</p>
          <OtpDigitInput value={totpCode} onChange={setTotpCode} />
        </div>
      )}

      {error && <p className="text-sm text-[#FF4D4D]">{error}</p>}

      <div className="flex gap-3">
        <Button variant="ghost" onClick={onBack} className="flex-1">Back</Button>
        {data.intentId && (
          <Button
            onClick={() => confirmMutation.mutate()}
            loading={confirmMutation.isPending}
            disabled={totpCode.length < 6}
            className="flex-1"
          >
            Confirm Payment
          </Button>
        )}
      </div>
    </div>
  )
}
