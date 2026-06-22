import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentApi } from '../api/paymentApi'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'

export default function RequestMoneyPage() {
  const queryClient = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ amount: '', currency: 'GBP', description: '', expiresInDays: 7 })

  const { data } = useQuery({
    queryKey: ['payment-links'],
    queryFn: async () => {
      const res = await paymentApi.getPaymentLinks()
      return res.data.links
    },
  })

  const createMutation = useMutation({
    mutationFn: () =>
      paymentApi.createPaymentLink({
        amount: parseFloat(form.amount),
        currency: form.currency,
        description: form.description,
        expiresInDays: form.expiresInDays,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-links'] })
      setShowCreate(false)
      setForm({ amount: '', currency: 'GBP', description: '', expiresInDays: 7 })
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (id: string) => paymentApi.cancelPaymentLink(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payment-links'] }),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-[#111827]">Request Money</h1>
        <Button onClick={() => setShowCreate(true)}>+ Create Link</Button>
      </div>

      <div className="space-y-4">
        {!data?.length ? (
          <div className="bg-white rounded-card border border-[#E5E7EB] p-8 text-center">
            <div className="text-4xl mb-3">🔗</div>
            <p className="text-sm text-[#6B7280]">No payment links yet. Create one to request money.</p>
          </div>
        ) : (
          data.map((link) => (
            <div key={link.id} className="bg-white rounded-card border border-[#E5E7EB] p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-mono font-semibold text-[#111827]">
                    {link.currency} {link.amount.toFixed(2)}
                  </div>
                  <div className="text-xs text-[#6B7280] mt-0.5">
                    Expires: {new Date(link.expiresAt).toLocaleDateString('en-GB')}
                  </div>
                </div>
                <Badge
                  variant={
                    link.status === 'active' ? 'success' :
                    link.status === 'paid' ? 'info' :
                    'neutral'
                  }
                >
                  {link.status}
                </Badge>
              </div>

              <div className="bg-[#F5F5F7] rounded-lg px-3 py-2 text-xs font-mono text-[#6B7280] break-all mb-3">
                {`${window.location.origin}/pay/${link.token}`}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => navigator.clipboard.writeText(`${window.location.origin}/pay/${link.token}`)}
                  className="text-xs text-[#0B4FD8] hover:underline"
                >
                  Copy Link
                </button>
                {link.status === 'active' && (
                  <button
                    onClick={() => cancelMutation.mutate(link.id)}
                    className="text-xs text-[#FF4D4D] hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Payment Link">
        <div className="space-y-4 mb-6">
          <Input
            label="Amount"
            type="number"
            min={0.01}
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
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
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">Expires In (days)</label>
            <select
              value={form.expiresInDays}
              onChange={(e) => setForm((f) => ({ ...f, expiresInDays: parseInt(e.target.value) }))}
              className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white"
            >
              <option value={1}>1 day</option>
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={30}>30 days</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => setShowCreate(false)} className="flex-1">Cancel</Button>
          <Button
            loading={createMutation.isPending}
            onClick={() => createMutation.mutate()}
            disabled={!form.amount || parseFloat(form.amount) <= 0}
            className="flex-1"
          >
            Create Link
          </Button>
        </div>
      </Modal>
    </div>
  )
}
