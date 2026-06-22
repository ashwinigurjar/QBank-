import { useQuery } from '@tanstack/react-query'
import { accountApi } from '../../api/accountApi'
import Button from '../ui/Button'
import { formatCurrency } from '../../lib/utils'
import type { PaymentData } from './PaySomeoneWizard'

interface Props {
  data: PaymentData
  update: (d: Partial<PaymentData>) => void
  onNext: () => void
}

interface CurrencyAccount {
  id: string
  currency: string
  balance: number
  status: string
}

export default function PayStep1From({ data, update, onNext }: Props) {
  const { data: accountData } = useQuery({
    queryKey: ['accounts-me'],
    queryFn: async () => {
      const res = await accountApi.getMe()
      return res.data as { currencyAccounts: CurrencyAccount[] }
    },
  })

  const accounts = accountData?.currencyAccounts?.filter((a) => a.status === 'active') ?? []

  return (
    <div className="space-y-5 bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-lg font-bold text-[#111827]">From Account</h2>
      <div className="space-y-3">
        {accounts.map((a) => (
          <button
            key={a.id}
            onClick={() => update({ fromCurrencyAccountId: a.id, fromCurrency: a.currency })}
            className={`w-full p-4 rounded-[12px] border-2 text-left transition-all ${
              data.fromCurrencyAccountId === a.id
                ? 'border-[#0B4FD8] bg-[#EEF2FF]'
                : 'border-[#E5E7EB] hover:border-[#0B4FD8]/40'
            }`}
          >
            <div className="font-semibold text-[#111827]">{a.currency}</div>
            <div className="text-sm text-[#6B7280] font-mono">
              {formatCurrency(a.balance, a.currency)}
            </div>
          </button>
        ))}
      </div>
      <Button onClick={onNext} disabled={!data.fromCurrencyAccountId} className="w-full">
        Continue
      </Button>
    </div>
  )
}
