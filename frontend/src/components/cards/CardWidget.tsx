import { Snowflake, Zap, MoreVertical } from 'lucide-react'
import { useState } from 'react'

interface Card {
  id: string
  nickname: string
  cardType: string
  maskedNumber: string
  status: string
  spendingLimit?: number
  currentSpend?: number
  expiryDate: string
}

interface Props {
  card: Card
  onFreeze: (freeze: boolean) => void
  freezeLoading: boolean
}

export default function CardWidget({ card, onFreeze, freezeLoading }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const isFrozen = card.status === 'frozen'

  const formatKES = (v: number) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 0,
    }).format(v)

  const spendPct =
    card.spendingLimit && card.currentSpend !== undefined
      ? Math.min((card.currentSpend / card.spendingLimit) * 100, 100)
      : null

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] overflow-hidden">
      {/* Card visual */}
      <div
        className={`relative p-5 pb-6 ${
          isFrozen
            ? 'bg-gradient-to-br from-[#9CA3AF] to-[#6B7280]'
            : card.cardType === 'virtual'
            ? 'bg-gradient-to-br from-[#4361EE] to-[#7B91F5]'
            : 'bg-gradient-to-br from-[#111827] to-[#374151]'
        }`}
      >
        <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-white/70 text-xs uppercase tracking-wider">
              {card.cardType} card
            </p>
            <p className="text-white font-semibold text-sm mt-0.5">{card.nickname}</p>
          </div>
          <div className="flex items-center gap-2">
            {isFrozen && (
              <span className="flex items-center gap-1 bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                <Snowflake size={10} /> Frozen
              </span>
            )}
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="text-white/70 hover:text-white transition-colors"
              >
                <MoreVertical size={18} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-6 bg-white rounded-[8px] shadow-lg border border-[#E5E7EB] z-10 min-w-[140px]">
                  <button
                    onClick={() => {
                      onFreeze(!isFrozen)
                      setMenuOpen(false)
                    }}
                    disabled={freezeLoading}
                    className="w-full text-left px-4 py-2 text-sm text-[#374151] hover:bg-[#F3F4F6] flex items-center gap-2"
                  >
                    {isFrozen ? (
                      <>
                        <Zap size={14} className="text-green-500" /> Unfreeze
                      </>
                    ) : (
                      <>
                        <Snowflake size={14} className="text-blue-500" /> Freeze
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="text-white font-mono text-base tracking-widest">
          •••• •••• •••• {card.maskedNumber.slice(-4)}
        </p>
        <p className="text-white/60 text-xs mt-2">
          Expires {new Date(card.expiryDate).toLocaleDateString('en-KE', { month: '2-digit', year: '2-digit' })}
        </p>
      </div>

      {/* Spending limit */}
      {card.spendingLimit != null && spendPct !== null && (
        <div className="px-5 py-4">
          <div className="flex justify-between text-xs text-[#6B7280] mb-1">
            <span>Spending</span>
            <span>
              {formatKES(card.currentSpend ?? 0)} / {formatKES(card.spendingLimit)}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[#F3F4F6] overflow-hidden">
            <div
              className={`h-full rounded-full ${
                spendPct >= 90 ? 'bg-red-500' : spendPct >= 70 ? 'bg-yellow-400' : 'bg-[#4361EE]'
              }`}
              style={{ width: `${spendPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Status badge */}
      {!card.spendingLimit && (
        <div className="px-5 py-4">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              card.status === 'active'
                ? 'bg-green-100 text-green-700'
                : card.status === 'frozen'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {card.status}
          </span>
        </div>
      )}
    </div>
  )
}
