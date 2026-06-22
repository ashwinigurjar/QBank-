import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { paymentApi } from '../../api/paymentApi'
import Button from '../ui/Button'
import Input from '../ui/Input'
import type { PaymentData } from './PaySomeoneWizard'

interface Props {
  data: PaymentData
  update: (d: Partial<PaymentData>) => void
  onNext: () => void
  onBack: () => void
}

interface Payee {
  id: string
  displayName: string
  currency: string
  bankIdentifiers: Record<string, string>
}

export default function PayStep2To({ data, update, onNext, onBack }: Props) {
  const [isNew, setIsNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [sortCode, setSortCode] = useState('')
  const [accountNumber, setAccountNumber] = useState('')

  const { data: payeesData } = useQuery({
    queryKey: ['payees'],
    queryFn: async () => {
      const res = await paymentApi.getPayees()
      return res.data as { payees: Payee[] }
    },
  })

  const payees = payeesData?.payees ?? []

  const handleSelectPayee = (p: Payee) => {
    update({
      savedPayeeId: p.id,
      recipientDetails: {
        displayName: p.displayName,
        currency: p.currency,
        bankIdentifiers: p.bankIdentifiers,
      },
      recipientCurrency: p.currency,
    })
  }

  const handleNewPayee = () => {
    update({
      savedPayeeId: null,
      recipientDetails: {
        displayName: newName,
        currency: 'GBP',
        bankIdentifiers: { sortCode, accountNumber },
      },
      recipientCurrency: 'GBP',
    })
    onNext()
  }

  return (
    <div className="space-y-4 bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-lg font-bold text-[#111827]">Send To</h2>

      {!isNew ? (
        <>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {payees.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectPayee(p)}
                className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                  data.savedPayeeId === p.id
                    ? 'border-[#0B4FD8] bg-[#EEF2FF]'
                    : 'border-[#E5E7EB] hover:border-[#0B4FD8]/40'
                }`}
              >
                <div className="font-medium text-[#111827]">{p.displayName}</div>
                <div className="text-xs text-[#6B7280]">{p.currency} · {p.bankIdentifiers?.sortCode}</div>
              </button>
            ))}
          </div>
          <button onClick={() => setIsNew(true)} className="text-sm text-[#0B4FD8] hover:underline">
            + New Recipient
          </button>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={onBack} className="flex-1">Back</Button>
            <Button onClick={onNext} disabled={!data.savedPayeeId} className="flex-1">Continue</Button>
          </div>
        </>
      ) : (
        <>
          <Input label="Recipient Name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <Input label="Sort Code" value={sortCode} onChange={(e) => setSortCode(e.target.value)} placeholder="00-00-00" />
          <Input label="Account Number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="12345678" />
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setIsNew(false)} className="flex-1">Back</Button>
            <Button
              onClick={handleNewPayee}
              disabled={!newName || !sortCode || !accountNumber}
              className="flex-1"
            >
              Continue
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
