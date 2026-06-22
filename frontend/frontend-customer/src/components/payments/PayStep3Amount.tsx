import { useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import FxLiveWidget from './FxLiveWidget'
import type { PaymentData } from './PaySomeoneWizard'

interface Props {
  data: PaymentData
  update: (d: Partial<PaymentData>) => void
  onNext: () => void
  onBack: () => void
}

export default function PayStep3Amount({ data, update, onNext, onBack }: Props) {
  const [amount, setAmount] = useState(data.amount ? String(data.amount) : '')
  const [reference, setReference] = useState(data.reference)

  const handleNext = () => {
    update({ amount: parseFloat(amount), reference })
    onNext()
  }

  return (
    <div className="space-y-4 bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-lg font-bold text-[#111827]">Amount & Reference</h2>

      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-[#6B7280] mt-3">
          {data.fromCurrency}
        </span>
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full pl-14 pr-4 py-3 text-2xl font-mono font-bold border-2 border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0B4FD8]"
          placeholder="0.00"
        />
      </div>

      <FxLiveWidget fromCurrency={data.fromCurrency} toCurrency={data.recipientCurrency} />

      <Input
        label="Payment Reference"
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        placeholder="e.g. Invoice #123"
        maxLength={140}
      />

      <div className="flex gap-3">
        <Button variant="ghost" onClick={onBack} className="flex-1">Back</Button>
        <Button onClick={handleNext} disabled={!amount || parseFloat(amount) <= 0} className="flex-1">
          Continue
        </Button>
      </div>
    </div>
  )
}
