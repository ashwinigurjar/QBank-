import { Link } from 'react-router-dom'
import { format } from 'date-fns'

interface Transaction {
  id: string
  description: string
  amount: number
  type: string
  currency: string
  createdAt: string
  category?: string
}

interface Props {
  transactions: Transaction[]
}

const formatCurrency = (amount: number, currency = 'GBP') =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(Math.abs(amount))

export default function RecentTransactionsList({ transactions }: Props) {
  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-[#111827]">Recent Transactions</h2>
        <Link to="/transactions" className="text-sm text-[#6366F1] hover:underline">
          View all
        </Link>
      </div>

      {transactions.length === 0 ? (
        <p className="text-sm text-[#6B7280] text-center py-6">No transactions yet</p>
      ) : (
        <div className="divide-y divide-[#F3F4F6]">
          {transactions.map((t) => (
            <div key={t.id} className="flex items-center gap-3 py-3">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0 ${
                  t.type === 'credit' ? 'bg-green-100' : 'bg-red-50'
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
              <span
                className={`text-sm font-semibold shrink-0 ${
                  t.type === 'credit' ? 'text-green-600' : 'text-[#EF4444]'
                }`}
              >
                {t.type === 'credit' ? '+' : '-'}
                {formatCurrency(t.amount, t.currency)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
