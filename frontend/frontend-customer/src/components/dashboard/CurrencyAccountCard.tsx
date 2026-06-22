import type { CurrencyAccountResponse } from '../../api/accountApi'

interface Props {
  account: CurrencyAccountResponse
  onClick?: () => void
}

const gradients: Record<string, string> = {
  GBP: 'from-[#0B4FD8] to-[#1a3a8f]',
  EUR: 'from-[#4F46E5] to-[#7C3AED]',
  USD: 'from-[#059669] to-[#065F46]',
}

const flags: Record<string, string> = {
  GBP: '🇬🇧',
  EUR: '🇪🇺',
  USD: '🇺🇸',
}

const symbols: Record<string, string> = {
  GBP: '£',
  EUR: '€',
  USD: '$',
}

export default function CurrencyAccountCard({ account, onClick }: Props) {
  const gradient = gradients[account.currency] ?? 'from-[#6B7280] to-[#374151]'
  const flag = flags[account.currency] ?? '🏦'
  const symbol = symbols[account.currency] ?? ''

  if (account.status === 'pending_activation') {
    return (
      <div
        onClick={onClick}
        className="rounded-card border-2 border-dashed border-[#E5E7EB] p-5 flex flex-col justify-between min-h-[140px] cursor-pointer hover:border-[#0B4FD8]/40 transition-colors"
      >
        <div className="text-2xl">{flag}</div>
        <div>
          <div className="text-sm font-medium text-[#6B7280]">{account.currency} Account</div>
          <div className="text-xs text-[#6B7280] mt-0.5">Pending activation</div>
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={onClick}
      className={`rounded-card p-5 bg-gradient-to-br ${gradient} text-white flex flex-col justify-between min-h-[140px] cursor-pointer hover:opacity-95 transition-opacity shadow-md`}
    >
      <div className="flex justify-between items-start">
        <span className="text-2xl">{flag}</span>
        {account.isPrimary && (
          <span className="text-xs bg-white/20 px-2 py-0.5 rounded-pill">Primary</span>
        )}
      </div>
      <div>
        <div className="font-mono text-2xl font-semibold">
          {symbol}{account.balance.toLocaleString('en-GB', { minimumFractionDigits: 2 })}
        </div>
        <div className="text-sm text-white/70 mt-0.5">{account.currency} Account</div>
      </div>
    </div>
  )
}
