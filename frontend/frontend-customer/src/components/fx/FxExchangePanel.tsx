import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { accountApi } from '../../api/accountApi'
import { fxApi } from '../../api/fxApi'
import Button from '../ui/Button'
import { ArrowLeftRight } from 'lucide-react'

export default function FxExchangePanel() {
  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [amount, setAmount] = useState('')
  const [result, setResult] = useState<{ rate: number; toAmount: number } | null>(null)
  const queryClient = useQueryClient()

  const { data: accountData } = useQuery({
    queryKey: ['account-me'],
    queryFn: () => accountApi.getMe().then((r) => r.data),
  })

  const mutation = useMutation({
    mutationFn: () => fxApi.convert({
      fromCurrencyAccountId: fromId,
      toCurrencyAccountId: toId,
      fromAmount: parseFloat(amount),
    }).then((r) => r.data),
    onSuccess: (data) => {
      setResult({ rate: data.rate, toAmount: data.toAmount })
      queryClient.invalidateQueries({ queryKey: ['account-me'] })
    },
  })

  const accounts = accountData?.currencyAccounts ?? []

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-lg font-semibold text-[#111827] mb-5">Exchange Currencies</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#111827] mb-1.5">From</label>
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] text-sm"
          >
            <option value="">Select account…</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.currency} — Balance: {a.balance.toFixed(2)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center">
            <ArrowLeftRight size={14} className="text-[#0B4FD8]" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#111827] mb-1.5">To</label>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] text-sm"
          >
            <option value="">Select account…</option>
            {accounts.filter((a) => a.id !== fromId).map((a) => (
              <option key={a.id} value={a.id}>
                {a.currency} — Balance: {a.balance.toFixed(2)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#111827] mb-1.5">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] text-sm font-mono"
          />
        </div>

        {result && (
          <div className="p-3 bg-[#E6FAF5] rounded-lg">
            <p className="text-sm text-[#00C48C]">
              Rate: <span className="font-mono font-semibold">{result.rate.toFixed(4)}</span>
              {' '}→ You receive: <span className="font-mono font-semibold">{result.toAmount.toFixed(2)}</span>
            </p>
          </div>
        )}

        <Button
          onClick={() => mutation.mutate()}
          loading={mutation.isPending}
          disabled={!fromId || !toId || !amount}
          className="w-full"
        >
          Exchange Now
        </Button>
      </div>
    </div>
  )
}
