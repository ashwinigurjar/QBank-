import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { paymentApi } from '../api/paymentApi'
import { accountApi } from '../api/accountApi'
import FxLiveWidget from '../components/payments/FxLiveWidget'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

type Step = 'from' | 'to' | 'amount' | 'review' | 'success'

interface PaymentState {
  fromCurrencyAccountId: string
  savedPayeeId?: string
  recipientName: string
  recipientCurrency: string
  bankIdentifiers: Record<string, string>
  amount: number
  reference: string
  paymentRail: string
  intentId?: string
  paymentReference?: string
}

export default function PaySomeonePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('from')
  const [state, setState] = useState<Partial<PaymentState>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { data: accountData } = useQuery({
    queryKey: ['account-me'],
    queryFn: async () => {
      const res = await accountApi.getMe()
      return res.data
    },
  })

  const { data: payeesData } = useQuery({
    queryKey: ['payees'],
    queryFn: async () => {
      const res = await paymentApi.getPayees()
      return res.data.payees.filter((p) => !p.isDeleted)
    },
  })

  const handleCreateIntent = async () => {
    if (!state.fromCurrencyAccountId || !state.amount || !state.recipientCurrency) return
    setLoading(true)
    setError(null)
    try {
      const res = await paymentApi.createIntent({
        fromCurrencyAccountId: state.fromCurrencyAccountId,
        savedPayeeId: state.savedPayeeId || null,
        recipientDetails: state.savedPayeeId ? undefined : {
          displayName: state.recipientName ?? '',
          currency: state.recipientCurrency,
          bankIdentifiers: state.bankIdentifiers ?? {},
        },
        amount: state.amount,
        recipientCurrency: state.recipientCurrency,
        reference: state.reference ?? '',
        paymentRail: state.paymentRail ?? 'FPS',
      })
      setState((prev) => ({ ...prev, intentId: res.data.intentId }))
      setStep('review')
    } catch {
      setError('Failed to create payment. Check your balance and try again.')
    } finally {
      setLoading(false)
    }
  }

  const confirmMutation = useMutation({
    mutationFn: () =>
      paymentApi.confirm({ intentId: state.intentId! }),
    onSuccess: (res) => {
      setState((prev) => ({ ...prev, paymentReference: res.data.reference }))
      setStep('success')
    },
    onError: () => setError('Payment confirmation failed.'),
  })

  const fromAccount = accountData?.currencyAccounts.find((ca) => ca.id === state.fromCurrencyAccountId)

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/payments')} className="text-[#6B7280] hover:text-[#111827]">←</button>
        <h1 className="text-2xl font-heading font-bold text-[#111827]">Send Money</h1>
      </div>

      <div className="max-w-lg">
        {/* Step: From */}
        {step === 'from' && (
          <div className="bg-white rounded-card border border-[#E5E7EB] p-6">
            <h2 className="font-semibold text-[#111827] mb-4">From which account?</h2>
            <div className="space-y-3 mb-6">
              {accountData?.currencyAccounts
                .filter((ca) => ca.status === 'active')
                .map((ca) => (
                  <button
                    key={ca.id}
                    onClick={() => setState((prev) => ({ ...prev, fromCurrencyAccountId: ca.id, recipientCurrency: ca.currency }))}
                    className={`w-full p-4 border-2 rounded-card text-left transition-colors ${
                      state.fromCurrencyAccountId === ca.id
                        ? 'border-[#0B4FD8] bg-[#EEF2FF]'
                        : 'border-[#E5E7EB] hover:border-[#0B4FD8]/40'
                    }`}
                  >
                    <div className="font-medium text-[#111827]">{ca.currency} Account</div>
                    <div className="font-mono text-sm text-[#6B7280]">
                      Balance: £{ca.balance.toFixed(2)}
                    </div>
                  </button>
                ))}
            </div>
            <Button onClick={() => setStep('to')} disabled={!state.fromCurrencyAccountId} className="w-full">
              Continue →
            </Button>
          </div>
        )}

        {/* Step: To */}
        {step === 'to' && (
          <div className="bg-white rounded-card border border-[#E5E7EB] p-6">
            <h2 className="font-semibold text-[#111827] mb-4">Who are you paying?</h2>

            {payeesData && payeesData.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-[#6B7280] mb-2 uppercase tracking-wide">Saved Payees</p>
                <div className="space-y-2">
                  {payeesData.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setState((prev) => ({
                        ...prev,
                        savedPayeeId: p.id,
                        recipientName: p.displayName,
                        recipientCurrency: p.currency,
                        bankIdentifiers: p.bankIdentifiers,
                      }))}
                      className={`w-full p-3 border-2 rounded-lg text-left transition-colors ${
                        state.savedPayeeId === p.id
                          ? 'border-[#0B4FD8] bg-[#EEF2FF]'
                          : 'border-[#E5E7EB] hover:border-[#0B4FD8]/40'
                      }`}
                    >
                      <div className="text-sm font-medium text-[#111827]">{p.displayName}</div>
                      <div className="text-xs text-[#6B7280]">{p.currency}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!state.savedPayeeId && (
              <div className="space-y-3">
                <Input
                  label="Recipient Name"
                  value={state.recipientName ?? ''}
                  onChange={(e) => setState((prev) => ({ ...prev, recipientName: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Sort Code"
                    placeholder="00-00-00"
                    value={state.bankIdentifiers?.sortCode ?? ''}
                    onChange={(e) => setState((prev) => ({
                      ...prev,
                      bankIdentifiers: { ...prev.bankIdentifiers, sortCode: e.target.value },
                    }))}
                  />
                  <Input
                    label="Account Number"
                    placeholder="12345678"
                    value={state.bankIdentifiers?.accountNumber ?? ''}
                    onChange={(e) => setState((prev) => ({
                      ...prev,
                      bankIdentifiers: { ...prev.bankIdentifiers, accountNumber: e.target.value },
                    }))}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <Button variant="ghost" onClick={() => setStep('from')} className="flex-1">← Back</Button>
              <Button
                onClick={() => setStep('amount')}
                disabled={!state.savedPayeeId && (!state.recipientName || !state.bankIdentifiers?.accountNumber)}
                className="flex-1"
              >
                Continue →
              </Button>
            </div>
          </div>
        )}

        {/* Step: Amount */}
        {step === 'amount' && (
          <div className="bg-white rounded-card border border-[#E5E7EB] p-6">
            <h2 className="font-semibold text-[#111827] mb-4">How much?</h2>

            <div className="mb-4">
              <Input
                label="Amount"
                type="number"
                min={0.01}
                step={0.01}
                value={state.amount ?? ''}
                onChange={(e) => setState((prev) => ({ ...prev, amount: parseFloat(e.target.value) }))}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-[#111827] mb-1">Currency</label>
              <select
                value={state.recipientCurrency ?? ''}
                onChange={(e) => setState((prev) => ({ ...prev, recipientCurrency: e.target.value }))}
                className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white"
              >
                <option value="GBP">GBP</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </div>

            {fromAccount && state.amount && state.recipientCurrency && fromAccount.currency !== state.recipientCurrency && (
              <div className="mb-4">
                <FxLiveWidget
                  fromCurrency={fromAccount.currency}
                  toCurrency={state.recipientCurrency}
                  amount={state.amount}
                />
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-[#111827] mb-1">Payment Rail</label>
              <select
                value={state.paymentRail ?? 'FPS'}
                onChange={(e) => setState((prev) => ({ ...prev, paymentRail: e.target.value }))}
                className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white"
              >
                <option value="FPS">Faster Payments (FPS)</option>
                <option value="SEPA">SEPA</option>
                <option value="SWIFT">SWIFT</option>
                <option value="CHAPS">CHAPS</option>
              </select>
            </div>

            <Input
              label="Reference (optional)"
              value={state.reference ?? ''}
              onChange={(e) => setState((prev) => ({ ...prev, reference: e.target.value }))}
            />

            <div className="flex gap-3 mt-6">
              <Button variant="ghost" onClick={() => setStep('to')} className="flex-1">← Back</Button>
              <Button
                onClick={handleCreateIntent}
                loading={loading}
                disabled={!state.amount || state.amount <= 0}
                className="flex-1"
              >
                Review →
              </Button>
            </div>
          </div>
        )}

        {/* Step: Review */}
        {step === 'review' && (
          <div className="bg-white rounded-card border border-[#E5E7EB] p-6">
            <h2 className="font-semibold text-[#111827] mb-4">Review Payment</h2>

            <div className="space-y-3 mb-6">
              {[
                { label: 'To', value: state.recipientName ?? 'Payee' },
                { label: 'Amount', value: `${fromAccount?.currency ?? ''} ${state.amount?.toFixed(2) ?? ''}` },
                { label: 'Currency', value: state.recipientCurrency ?? '' },
                { label: 'Rail', value: state.paymentRail ?? '' },
                { label: 'Reference', value: state.reference ?? '—' },
              ].map((row) => (
                <div key={row.label} className="flex justify-between text-sm">
                  <span className="text-[#6B7280]">{row.label}</span>
                  <span className="font-medium text-[#111827]">{row.value}</span>
                </div>
              ))}
            </div>

            {error && <div className="mb-4 p-3 bg-[#FF4D4D]/10 text-[#FF4D4D] text-sm rounded-lg">{error}</div>}

            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => setStep('amount')} className="flex-1">← Back</Button>
              <Button
                onClick={() => confirmMutation.mutate()}
                loading={confirmMutation.isPending}
                className="flex-1"
              >
                Confirm & Send
              </Button>
            </div>
          </div>
        )}

        {/* Step: Success */}
        {step === 'success' && (
          <div className="bg-white rounded-card border border-[#E5E7EB] p-8 text-center">
            <div className="text-5xl mb-4">✓</div>
            <h2 className="text-xl font-heading font-bold text-[#00C48C] mb-2">Payment Sent!</h2>
            <p className="text-sm text-[#6B7280] mb-4">
              Your payment has been processed successfully.
            </p>
            {state.paymentReference && (
              <p className="font-mono text-sm text-[#6B7280] mb-6">Ref: {state.paymentReference}</p>
            )}
            <Button onClick={() => navigate('/payments')} className="w-full">
              Back to Payments
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
