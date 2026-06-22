import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cardApi } from '../api/cardApi'
import type { Card } from '../api/cardApi'
import CardVisual from '../components/cards/CardVisual'
import CardLimitsModal from '../components/cards/CardLimitsModal'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

export default function CardsPage() {
  const queryClient = useQueryClient()
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)
  const [showLimits, setShowLimits] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['cards'],
    queryFn: async () => {
      const res = await cardApi.getCards()
      return res.data.cards
    },
  })

  const freezeMutation = useMutation({
    mutationFn: ({ id, frozen }: { id: string; frozen: boolean }) =>
      cardApi.freezeCard(id, frozen),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cards'] }),
  })

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cardApi.cancelCard(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cards'] }),
  })

  const updateLimitsMutation = useMutation({
    mutationFn: ({ id, limits }: { id: string; limits: Card['limits'] }) =>
      cardApi.updateLimits(id, limits),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cards'] }),
  })

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-[#111827] mb-6">Cards</h1>

      {!data?.length ? (
        <div className="bg-white rounded-card border border-[#E5E7EB] p-8 text-center">
          <div className="text-4xl mb-3">💳</div>
          <p className="text-sm text-[#6B7280] mb-4">No cards yet. Issue a virtual card to get started.</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-6">
          {data.map((card) => (
            <div key={card.id}>
              <CardVisual
                card={card}
                onFreeze={() => freezeMutation.mutate({ id: card.id, frozen: card.status !== 'frozen' })}
                onCancel={() => cancelMutation.mutate(card.id)}
              />
              {card.status !== 'cancelled' && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3 w-72"
                  onClick={() => { setSelectedCard(card); setShowLimits(true) }}
                >
                  Edit Limits
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {selectedCard && (
        <CardLimitsModal
          card={selectedCard}
          open={showLimits}
          onClose={() => { setShowLimits(false); setSelectedCard(null) }}
          onSave={async (limits) => {
            await updateLimitsMutation.mutateAsync({ id: selectedCard.id, limits })
          }}
        />
      )}
    </div>
  )
}
