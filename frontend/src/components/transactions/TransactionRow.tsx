import { format } from 'date-fns'

interface Transaction {
  id: string
  description: string
  amount: number
  type: string
  currency: string
  createdAt: string
  category?: string
  status: string
}

interface Props {
  transaction: Transaction
  onClick: () => void
}

const formatCurrency = (amount: number, currency = 'GBP') =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(Math.abs(amount))

export default function TransactionRow({ transaction: t, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F9FAFB] transition-colors text-left"
    >
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0 ${
          t.type === 'credit' ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-600'
        }`}
      >
        {t.type === 'credit' ? '↓' : '↑'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[#111827] truncate">{t.description}</p>
        <p className="text-xs text-[#9CA3AF]">
          {format(new Date(t.createdAt), 'dd MMM yyyy')}
          {t.category && ` · ${t.category}`}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p
          className={`text-sm font-semibold ${
            t.type === 'credit' ? 'text-green-600' : 'text-[#EF4444]'
          }`}
        >
          {t.type === 'credit' ? '+' : '-'}
          {formatCurrency(t.amount, t.currency)}
        </p>
        <p
          className={`text-xs capitalize ${
            t.status === 'completed'
              ? 'text-green-500'
              : t.status === 'pending'
              ? 'text-[#D97706]'
              : 'text-[#9CA3AF]'
          }`}
        >
          {t.status}
        </p>
      </div>
    </button>
  )
}
