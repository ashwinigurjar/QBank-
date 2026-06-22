import Button from '../ui/Button'
import type { PaymentData } from './PaySomeoneWizard'

interface Props {
  data: PaymentData
  update: (d: Partial<PaymentData>) => void
  onNext: () => void
  onBack: () => void
}

const rails = [
  {
    id: 'FPS',
    name: 'Faster Payments',
    desc: 'Instant, 24/7',
    currencies: ['GBP'],
    time: 'Instant',
    fee: 'Free',
  },
  {
    id: 'SEPA',
    name: 'SEPA Transfer',
    desc: 'EU bank transfers',
    currencies: ['EUR'],
    time: '1-2 hours',
    fee: 'Free',
  },
  {
    id: 'SWIFT',
    name: 'SWIFT Wire',
    desc: 'International transfers',
    currencies: ['GBP', 'EUR', 'USD'],
    time: '1-3 days',
    fee: '£15',
  },
]

export default function PayStep4Rail({ data, update, onNext, onBack }: Props) {
  const available = rails.filter((r) =>
    r.currencies.includes(data.fromCurrency) || r.id === 'SWIFT'
  )

  return (
    <div className="space-y-4 bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-lg font-bold text-[#111827]">Payment Method</h2>
      <div className="space-y-3">
        {available.map((r) => (
          <button
            key={r.id}
            onClick={() => update({ paymentRail: r.id })}
            className={`w-full p-4 rounded-[12px] border-2 text-left transition-all ${
              data.paymentRail === r.id
                ? 'border-[#0B4FD8] bg-[#EEF2FF]'
                : 'border-[#E5E7EB] hover:border-[#0B4FD8]/40'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold text-[#111827]">{r.name}</div>
                <div className="text-xs text-[#6B7280]">{r.desc}</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-semibold text-[#00C48C]">{r.fee}</div>
                <div className="text-xs text-[#6B7280]">{r.time}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
      <div className="flex gap-3">
        <Button variant="ghost" onClick={onBack} className="flex-1">Back</Button>
        <Button onClick={onNext} disabled={!data.paymentRail} className="flex-1">Continue</Button>
      </div>
    </div>
  )
}
