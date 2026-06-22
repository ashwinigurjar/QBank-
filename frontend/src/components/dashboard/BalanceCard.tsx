import { Eye, EyeOff, TrendingUp, TrendingDown } from 'lucide-react'
import { useState } from 'react'

interface Props {
  balance: number
  currency: string
  change7d?: number
  accountNumber?: string
}

export default function BalanceCard({ balance, currency, change7d, accountNumber }: Props) {
  const [hidden, setHidden] = useState(false)

  const format = (v: number) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency || 'KES',
      maximumFractionDigits: 2,
    }).format(v)

  const isPositive = (change7d ?? 0) >= 0

  return (
    <div className="relative overflow-hidden rounded-[16px] bg-gradient-to-br from-[#4361EE] via-[#5A73F0] to-[#7B91F5] p-6 text-white shadow-lg">
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10" />
      <div className="absolute -bottom-6 -left-6 w-28 h-28 rounded-full bg-white/5" />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-white/70 text-sm">Total Balance</p>
            {accountNumber && (
              <p className="text-white/50 text-xs mt-0.5">
                {accountNumber.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3')}
              </p>
            )}
          </div>
          <button
            onClick={() => setHidden((v) => !v)}
            className="text-white/70 hover:text-white transition-colors"
          >
            {hidden ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <p className="text-4xl font-heading font-bold tracking-tight mb-4">
          {hidden ? '••••••' : format(balance)}
        </p>

        {change7d !== undefined && (
          <div className="flex items-center gap-1.5">
            {isPositive ? (
              <TrendingUp size={14} className="text-emerald-300" />
            ) : (
              <TrendingDown size={14} className="text-red-300" />
            )}
            <span
              className={`text-xs font-medium ${
                isPositive ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {isPositive ? '+' : ''}
              {format(Math.abs(change7d))} this week
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
