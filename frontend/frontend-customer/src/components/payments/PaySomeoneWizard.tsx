import { useState } from 'react'
import PayStep1From from './PayStep1From'
import PayStep2To from './PayStep2To'
import PayStep3Amount from './PayStep3Amount'
import PayStep4Rail from './PayStep4Rail'
import PayStep5Review from './PayStep5Review'
import PayStep6Success from './PayStep6Success'

export interface PaymentData {
  fromCurrencyAccountId: string
  fromCurrency: string
  savedPayeeId: string | null
  recipientDetails: {
    displayName: string
    currency: string
    bankIdentifiers: Record<string, string>
  } | null
  amount: number
  recipientCurrency: string
  reference: string
  paymentRail: string
  intentId: string | null
  fxRate: number | null
  convertedAmount: number | null
  paymentId: string | null
  paymentReference: string | null
}

const STEPS = ['From', 'To', 'Amount', 'Rail', 'Review', 'Done']

export default function PaySomeoneWizard() {
  const [step, setStep] = useState(0)
  const [payData, setPayData] = useState<PaymentData>({
    fromCurrencyAccountId: '',
    fromCurrency: 'GBP',
    savedPayeeId: null,
    recipientDetails: null,
    amount: 0,
    recipientCurrency: 'GBP',
    reference: '',
    paymentRail: '',
    intentId: null,
    fxRate: null,
    convertedAmount: null,
    paymentId: null,
    paymentReference: null,
  })

  const update = (partial: Partial<PaymentData>) =>
    setPayData((d) => ({ ...d, ...partial }))
  const next = () => setStep((s) => s + 1)
  const back = () => setStep((s) => s - 1)

  return (
    <div className="max-w-lg mx-auto">
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                i < step
                  ? 'bg-[#00C48C] text-white'
                  : i === step
                  ? 'bg-[#0B4FD8] text-white'
                  : 'bg-[#E5E7EB] text-[#6B7280]'
              }`}
            >
              {i < step ? '✓' : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 w-6 ${i < step ? 'bg-[#00C48C]' : 'bg-[#E5E7EB]'}`} />
            )}
          </div>
        ))}
      </div>

      {step === 0 && <PayStep1From data={payData} update={update} onNext={next} />}
      {step === 1 && <PayStep2To data={payData} update={update} onNext={next} onBack={back} />}
      {step === 2 && <PayStep3Amount data={payData} update={update} onNext={next} onBack={back} />}
      {step === 3 && <PayStep4Rail data={payData} update={update} onNext={next} onBack={back} />}
      {step === 4 && <PayStep5Review data={payData} update={update} onNext={next} onBack={back} />}
      {step === 5 && <PayStep6Success data={payData} />}
    </div>
  )
}
