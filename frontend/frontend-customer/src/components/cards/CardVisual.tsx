import type { Card } from '../../api/cardApi'

interface Props {
  card: Card
  onFreeze?: () => void
  onCancel?: () => void
}

const networkColors: Record<string, string> = {
  visa: 'from-[#0B4FD8] to-[#1a3a8f]',
  mastercard: 'from-[#1a1a1a] to-[#4a4a4a]',
}

export default function CardVisual({ card, onFreeze, onCancel }: Props) {
  const gradient = networkColors[card.network] ?? 'from-[#6B7280] to-[#374151]'

  return (
    <div className={`relative bg-gradient-to-br ${gradient} rounded-card p-6 text-white shadow-lg w-72`}>
      {card.status === 'frozen' && (
        <div className="absolute inset-0 bg-white/30 rounded-card flex items-center justify-center backdrop-blur-sm">
          <span className="text-[#0B4FD8] font-bold text-lg">❄ FROZEN</span>
        </div>
      )}
      {card.status === 'cancelled' && (
        <div className="absolute inset-0 bg-black/40 rounded-card flex items-center justify-center">
          <span className="text-white font-bold text-lg">CANCELLED</span>
        </div>
      )}

      <div className="flex justify-between items-start mb-8">
        <div className="w-8 h-6 bg-yellow-300/80 rounded-sm" />
        <span className="text-xs uppercase tracking-wider text-white/60">{card.cardType}</span>
      </div>

      <div className="font-mono text-lg tracking-[0.2em] mb-4">
        •••• •••• •••• {card.lastFour}
      </div>

      <div className="flex justify-between items-end">
        <div className="text-xs text-white/60">Valid Thru •• / ••</div>
        <div className="text-lg font-bold uppercase">{card.network}</div>
      </div>

      {card.status !== 'cancelled' && (
        <div className="flex gap-2 mt-4">
          {onFreeze && (
            <button
              onClick={onFreeze}
              className="flex-1 py-1.5 text-xs bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              {card.status === 'frozen' ? '🔓 Unfreeze' : '❄ Freeze'}
            </button>
          )}
          {onCancel && card.status !== 'cancelled' && (
            <button
              onClick={onCancel}
              className="px-3 py-1.5 text-xs bg-[#FF4D4D]/20 hover:bg-[#FF4D4D]/30 rounded-lg transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  )
}
