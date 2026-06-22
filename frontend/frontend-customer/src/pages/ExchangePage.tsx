import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { accountApi } from '../api/accountApi'
import { fxApi } from '../api/fxApi'
import { useFxRates } from '../hooks/useFxRates'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

export default function ExchangePage() {
  const queryClient = useQueryClient()
  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [fromAmount, setFromAmount] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const { data: accountData, isLoading } = useQuery({
    queryKey: ['account-me'],
    queryFn: async () => {
      const res = await accountApi.getMe()
      return res.data
    },
  })

  const { data: ratesData } = useFxRates()

  const convertMutation = useMutation({
    mutationFn: () =>
      fxApi.convert({ fromCurrencyAccountId: fromId, toCurrencyAccountId: toId, fromAmount }),
    onSuccess: (res) => {
      setSuccess(
        `Converted ${res.data.fromAmount} → ${res.data.toAmount} at rate ${res.data.rate}`,
      )
      queryClient.invalidateQueries({ queryKey: ['account-me'] })
    },
    onError: () => setError('Conversion failed. Check your balance.'),
  })

  const fromAccount = accountData?.currencyAccounts.find((ca) => ca.id === fromId)
  const toAccount = accountData?.currencyAccounts.find((ca) => ca.id === toId)

  const rateKey = fromAccount && toAccount ? `${fromAccount.currency}_${toAccount.currency}` : null
  const rate = rateKey ? ratesData?.rates[rateKey] : null

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>

  const activeAccounts = accountData?.currencyAccounts.filter((ca) => ca.status === 'active') ?? []

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-[#111827] mb-6">FX Exchange</h1>

      <div className="max-w-lg">
        <div className="bg-white rounded-card border border-[#E5E7EB] p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">From Account</label>
            <select
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white"
            >
              <option value="">Select account</option>
              {activeAccounts.map((ca) => (
                <option key={ca.id} value={ca.id}>
                  {ca.currency} — Balance: {ca.balance.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">To Account</label>
            <select
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white"
            >
              <option value="">Select account</option>
              {activeAccounts
                .filter((ca) => ca.id !== fromId)
                .map((ca) => (
                  <option key={ca.id} value={ca.id}>
                    {ca.currency} — Balance: {ca.balance.toFixed(2)}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">Amount to Convert</label>
            <input
              type="number"
              min={0.01}
              step={0.01}
              value={fromAmount || ''}
              onChange={(e) => setFromAmount(parseFloat(e.target.value))}
              className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30"
            />
          </div>

          {rate && fromAmount > 0 && (
            <div className="bg-[#EEF2FF] rounded-lg p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Exchange Rate</span>
                <span className="font-mono font-semibold text-[#0B4FD8]">{rate.toFixed(4)}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[#6B7280]">You Receive</span>
                <span className="font-mono font-semibold text-[#111827]">
                  {(fromAmount * rate).toFixed(2)} {toAccount?.currency}
                </span>
              </div>
              <p className="text-xs text-[#6B7280] mt-1">Rate refreshes every 10 seconds</p>
            </div>
          )}

          {error && <div className="p-3 bg-[#FF4D4D]/10 text-[#FF4D4D] text-sm rounded-lg">{error}</div>}
          {success && <div className="p-3 bg-[#00C48C]/10 text-[#00C48C] text-sm rounded-lg">{success}</div>}

          <Button
            onClick={() => convertMutation.mutate()}
            loading={convertMutation.isPending}
            disabled={!fromId || !toId || !fromAmount || fromAmount <= 0}
            className="w-full"
          >
            Exchange Now
          </Button>
        </div>
      </div>
    </div>
  )
}
