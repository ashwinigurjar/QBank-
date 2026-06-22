import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cardApi } from '../api/client'
import CardWidget from '../components/cards/CardWidget'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import { useState } from 'react'
import { PlusCircle, CreditCard } from 'lucide-react'

interface CardFormState {
  nickname: string
  cardType: 'virtual' | 'physical'
  spendingLimit: string
}

export default function CardsPage() {
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState<CardFormState>({
    nickname: '',
    cardType: 'virtual',
    spendingLimit: '',
  })
  const [errors, setErrors] = useState<string[]>([])

  const { data: cards, isLoading } = useQuery({
    queryKey: ['cards'],
    queryFn: () => cardApi.getCards().then((r) => r.data),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      cardApi.createCard({
        nickname: form.nickname,
        cardType: form.cardType,
        spendingLimit: form.spendingLimit ? parseFloat(form.spendingLimit) : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards'] })
      setCreateOpen(false)
      setForm({ nickname: '', cardType: 'virtual', spendingLimit: '' })
      setErrors([])
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { details?: unknown; error?: string } } }
      const details = e.response?.data?.details
      if (!details) {
        setErrors([e.response?.data?.error ?? 'Failed to create card'])
        return
      }
      if (Array.isArray(details)) {
        setErrors(
          details.map((d) => (typeof d === 'string' ? d : (d as { message: string }).message))
        )
      } else {
        setErrors(
          Object.entries(details as Record<string, string[]>).flatMap(([f, msgs]) =>
            msgs.map((m) => `${f.replace(/_/g, ' ')}: ${m}`)
          )
        )
      }
    },
  })

  const freezeMutation = useMutation({
    mutationFn: ({ id, freeze }: { id: string; freeze: boolean }) =>
      cardApi.freezeCard(id, freeze),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cards'] }),
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-[#111827]">My Cards</h1>
          <p className="text-sm text-[#6B7280]">Manage your virtual and physical cards</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <PlusCircle size={16} />
          New Card
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : !cards || cards.length === 0 ? (
        <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-16 text-center">
          <CreditCard size={48} className="mx-auto mb-4 text-[#9CA3AF]" />
          <p className="text-[#6B7280] mb-4">No cards yet. Create your first card.</p>
          <Button onClick={() => setCreateOpen(true)}>
            <PlusCircle size={16} />
            Create Card
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {cards.map(
            (card: {
              id: string
              nickname: string
              cardType: string
              maskedNumber: string
              status: string
              spendingLimit?: number
              currentSpend?: number
              expiryDate: string
            }) => (
              <CardWidget
                key={card.id}
                card={card}
                onFreeze={(freeze) => freezeMutation.mutate({ id: card.id, freeze })}
                freezeLoading={freezeMutation.isPending}
              />
            )
          )}
        </div>
      )}

      {/* Create Card Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create New Card">
        <div className="space-y-4">
          <Input
            label="Card Nickname"
            placeholder="e.g. Shopping Card"
            value={form.nickname}
            onChange={(e) => setForm((f) => ({ ...f, nickname: e.target.value }))}
          />

          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">Card Type</label>
            <div className="grid grid-cols-2 gap-3">
              {(['virtual', 'physical'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setForm((f) => ({ ...f, cardType: type }))}
                  className={`py-3 px-4 rounded-[8px] border text-sm font-medium capitalize transition-all ${
                    form.cardType === type
                      ? 'border-[#4361EE] bg-[#EEF2FF] text-[#4361EE]'
                      : 'border-[#E5E7EB] text-[#6B7280] hover:border-[#4361EE]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Spending Limit (KES) — optional"
            type="number"
            placeholder="e.g. 10000"
            value={form.spendingLimit}
            onChange={(e) => setForm((f) => ({ ...f, spendingLimit: e.target.value }))}
          />

          {errors.length > 0 && (
            <ul className="text-sm text-red-600 space-y-1">
              {errors.map((e, i) => (
                <li key={i}>• {e}</li>
              ))}
            </ul>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              loading={createMutation.isPending}
              onClick={() => createMutation.mutate()}
              disabled={!form.nickname}
            >
              Create Card
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
