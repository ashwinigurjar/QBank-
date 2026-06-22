import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentApi } from '../api/paymentApi'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'

export default function PayeesPage() {
  const queryClient = useQueryClient()
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    displayName: '', currency: 'GBP',
    sortCode: '', accountNumber: '', iban: '', bic: '',
  })

  const { data } = useQuery({
    queryKey: ['payees'],
    queryFn: async () => {
      const res = await paymentApi.getPayees()
      return res.data.payees.filter((p) => !p.isDeleted)
    },
  })

  const createMutation = useMutation({
    mutationFn: () => {
      const bankIdentifiers: Record<string, string> = {}
      if (form.sortCode) bankIdentifiers.sortCode = form.sortCode
      if (form.accountNumber) bankIdentifiers.accountNumber = form.accountNumber
      if (form.iban) bankIdentifiers.iban = form.iban
      if (form.bic) bankIdentifiers.bic = form.bic
      return paymentApi.createPayee({ displayName: form.displayName, currency: form.currency, bankIdentifiers })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payees'] })
      setShowAdd(false)
      setForm({ displayName: '', currency: 'GBP', sortCode: '', accountNumber: '', iban: '', bic: '' })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => paymentApi.deletePayee(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payees'] }),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-[#111827]">Saved Payees</h1>
        <Button onClick={() => setShowAdd(true)}>+ Add Payee</Button>
      </div>

      {!data?.length ? (
        <EmptyState
          title="No saved payees"
          description="Add payees to send money faster."
          icon="👥"
          action={{ label: 'Add Payee', onClick: () => setShowAdd(true) }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((payee) => (
            <div key={payee.id} className="bg-white rounded-card border border-[#E5E7EB] p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-full bg-[#0B4FD8]/10 flex items-center justify-center font-semibold text-[#0B4FD8]">
                  {payee.displayName[0].toUpperCase()}
                </div>
                <button
                  onClick={() => deleteMutation.mutate(payee.id)}
                  className="text-xs text-[#FF4D4D] hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="font-semibold text-[#111827] text-sm">{payee.displayName}</div>
              <div className="text-xs text-[#6B7280] mt-1">{payee.currency}</div>
              {Object.entries(payee.bankIdentifiers).map(([k, v]) => (
                <div key={k} className="text-xs text-[#6B7280] font-mono mt-0.5">{k}: {v}</div>
              ))}
            </div>
          ))}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Payee">
        <div className="space-y-4 mb-6">
          <Input
            label="Display Name"
            value={form.displayName}
            onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
              className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white"
            >
              <option value="GBP">GBP</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
          </div>

          {form.currency === 'GBP' ? (
            <div className="grid grid-cols-2 gap-3">
              <Input label="Sort Code" placeholder="00-00-00" value={form.sortCode}
                onChange={(e) => setForm((f) => ({ ...f, sortCode: e.target.value }))} />
              <Input label="Account Number" placeholder="12345678" value={form.accountNumber}
                onChange={(e) => setForm((f) => ({ ...f, accountNumber: e.target.value }))} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Input label="IBAN" value={form.iban}
                onChange={(e) => setForm((f) => ({ ...f, iban: e.target.value }))} />
              <Input label="BIC/SWIFT" value={form.bic}
                onChange={(e) => setForm((f) => ({ ...f, bic: e.target.value }))} />
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => setShowAdd(false)} className="flex-1">Cancel</Button>
          <Button
            loading={createMutation.isPending}
            onClick={() => createMutation.mutate()}
            disabled={!form.displayName}
            className="flex-1"
          >
            Add Payee
          </Button>
        </div>
      </Modal>
    </div>
  )
}
