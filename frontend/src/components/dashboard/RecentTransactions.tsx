import { ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

interface Transaction {
  id: string
  type: string
  amount: number
  currency: string
  description: string
  status: string
  createdAt: string
  category?: string
}

interface Props {
  transactions: Transaction[]
}

export default function RecentTransactions({ transactions }: Props) {
  const format = (amount: number, currency: string) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency || 'KES',
      maximumFractionDigits: 0,
    }).format(Math.abs(amount))

  const isCredit = (type: string) =>
    ['deposit', 'receive', 'reversal'].includes(type.toLowerCase())

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-heading font-semibold text-[#111827]">
          Recent Transactions
        </h3>
        <Link
          to="/transactions"
          className="text-xs text-[#4361EE] font-medium hover:underline"
        >
          View all
        </Link>
      </div>

      {transactions.length === 0 ? (
        <p className="text-sm text-[#9CA3AF] text-center py-8">No transactions yet</p>
      ) : (
        <ul className="space-y-3">
          {transactions.slice(0, 5).map((tx) => {
            const credit = isCredit(tx.type)
            return (
              <li
                key={tx.id}
                className="flex items-center justify-between py-1"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                      credit ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'
                    }`}
                  >
                    {credit ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#111827] truncate max-w-[160px]">
                      {tx.description}
                    </p>
                    <p className="text-xs text-[#9CA3AF]">
                      {new Date(tx.createdAt).toLocaleDateString('en-KE', {
                        day: 'numeric',
                        month: 'short',
                      })}
                      {tx.category ? ` · ${tx.category}` : ''}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    credit ? 'text-green-600' : 'text-[#111827]'
                  }`}
                >
                  {credit ? '+' : '-'}
                  {format(tx.amount, tx.currency)}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
