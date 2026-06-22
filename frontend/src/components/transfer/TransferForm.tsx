import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { accountsApi } from '../../api/accountsApi'
import Button from '../ui/Button'
import Input from '../ui/Input'

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  currency: string
}

interface TransferPayload {
  fromAccountId: string
  toAccountId?: string
  toIban?: string
  amount: number
  description?: string
}

interface Props {
  onSuccess: (transferId: string) => void
}

export default function TransferForm({ onSuccess }: Props) {
  const [step, setStep] = useState<'form' | 'confirm'>('form')
  const [fromAccountId, setFromAccountId] = useState('')
  const [toType, setToType] = useState<'internal' | 'external'>('internal')
  const [toAccountId, setToAccountId] = useState('')
  const [toIban, setToIban] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState<string[]>([])

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ['accounts'],
    queryFn: accountsApi.getAccounts,
  })

  const selectedAccount = accounts.find((a) => a.id === fromAccountId)

  const mutation = useMutation({
    mutationFn: () => {
      const payload: TransferPayload = {
        fromAccountId,
        amount: parseFloat(amount),
        description: description || undefined,
      }
      if (toType === 'internal') {
        payload.toAccountId = toAccountId
      } else {
        payload.toIban = toIban
      }
      return accountsApi.initiateTransfer(payload)
    },
    onSuccess: (data: { transferId: string }) => {
      onSuccess(data.transferId)
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string; details?: unknown } } }
      const details = e.response?.data?.details
      if (details) {
        if (Array.isArray(details)) {
          setErrors(details.map((d) => (typeof d === 'string' ? d : String(d))))
        } else {
          setErrors(
            Object.entries(details as Record<string, string[]>).flatMap(([f, msgs]) =>
              msgs.map((m) => `${f.replace(/_/g, ' ')}: ${m}`)
            )
          )
        }
      } else {
        setErrors([e.response?.data?.message ?? 'Transfer failed'])
      }
    },
  })

  const amountNum = parseFloat(amount)
  const canSubmit =
    fromAccountId &&
    amountNum > 0 &&
    (toType === 'internal' ? !!toAccountId : !!toIban.trim()) &&
    (!selectedAccount || amountNum <= selectedAccount.balance)

  const formatCurrency = (n: number, currency = 'GBP') =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(n)

  if (step === 'confirm') {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-[#111827]">Confirm Transfer</h3>
        <div className="bg-[#F9FAFB] rounded-lg p-4 space-y-3">
          {[
            { label: 'From', value: selectedAccount ? `${selectedAccount.accountType} (${selectedAccount.accountNumber})` : fromAccountId },
            { label: 'To', value: toType === 'internal' ? accounts.find(a => a.id === toAccountId)?.accountNumber ?? toAccountId : toIban },
            { label: 'Amount', value: formatCurrency(amountNum, selectedAccount?.currency) },
            ...(description ? [{ label: 'Reference', value: description }] : []),
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="text-[#6B7280]">{label}</span>
              <span className="font-medium text-[#111827]">{value}</span>
            </div>
          ))}
        </div>
        {errors.length > 0 && (
          <ul className="text-sm text-red-500 space-y-1">
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        )}
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => { setStep('form'); setErrors([]) }} className="flex-1">
            Back
          </Button>
          <Button onClick={() => mutation.mutate()} loading={mutation.isPending} className="flex-1">
            Confirm Transfer
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* From */}
      <div>
        <label className="block text-sm font-medium text-[#374151] mb-1">From Account</label>
        <select
          value={fromAccountId}
          onChange={(e) => setFromAccountId(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
        >
          <option value="">Select account</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.accountType} — {a.accountNumber} ({formatCurrency(a.balance, a.currency)})
            </option>
          ))}
        </select>
      </div>

      {/* Transfer type toggle */}
      <div className="flex rounded-lg border border-[#E5E7EB] overflow-hidden">
        {(['internal', 'external'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setToType(t)}
            className={`flex-1 py-2 text-sm font-medium transition-colors capitalize ${
              toType === t
                ? 'bg-[#6366F1] text-white'
                : 'bg-white text-[#6B7280] hover:bg-[#F9FAFB]'
            }`}
          >
            {t === 'internal' ? 'Between My Accounts' : 'External Transfer'}
          </button>
        ))}
      </div>

      {/* To */}
      {toType === 'internal' ? (
        <div>
          <label className="block text-sm font-medium text-[#374151] mb-1">To Account</label>
          <select
            value={toAccountId}
            onChange={(e) => setToAccountId(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          >
            <option value="">Select account</option>
            {accounts
              .filter((a) => a.id !== fromAccountId)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.accountType} — {a.accountNumber}
                </option>
              ))}
          </select>
        </div>
      ) : (
        <Input
          label="IBAN / Account Number"
          placeholder="GB12 BARC 2000 5578 3498 12"
          value={toIban}
          onChange={(e) => setToIban(e.target.value)}
        />
      )}

      <Input
        label="Amount"
        type="number"
        placeholder="0.00"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        helperText={
          selectedAccount
            ? `Available: ${formatCurrency(selectedAccount.balance, selectedAccount.currency)}`
            : undefined
        }
      />

      <Input
        label="Reference (optional)"
        placeholder="e.g. Rent for January"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <Button
        className="w-full"
        disabled={!canSubmit}
        onClick={() => { setErrors([]); setStep('confirm') }}
      >
        Review Transfer
      </Button>
    </div>
  )
}
