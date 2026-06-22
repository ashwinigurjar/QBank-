import { ArrowUpRight, ArrowDownLeft, ExternalLink } from 'lucide-react'

interface Transaction {
  id: string
  type: string
  amount: number
  currency: string
  description: string
  category?: string
  status: string
  createdAt: string
  counterpartyName?: string
}

interface Props {
  transactions: Transaction[]
  onSelect?: (tx: Transaction) => void
}

const statusColor: Record<string, string> = {
  completed: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  failed: 'bg-red-100 text-red-700',
  reversed: 'bg-gray-100 text-gray-600',
}

export default function TransactionTable({ transactions, onSelect }: Props) {
  const formatKES = (amount: number, currency: string) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency || 'KES',
      maximumFractionDigits: 2,
    }).format(Math.abs(amount))

  const isCredit = (type: string) =>
    ['deposit', 'receive', 'reversal'].includes(type.toLowerCase())

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E5E7EB]">
            <th className="text-left py-3 px-4 text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
              Transaction
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-[#6B7280] uppercase tracking-wide hidden md:table-cell">
              Category
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-[#6B7280] uppercase tracking-wide hidden sm:table-cell">
              Date
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
              Status
            </th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
              Amount
            </th>
            <th className="w-10" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3F4F6]">
          {transactions.map((tx) => {
            const credit = isCredit(tx.type)
            return (
              <tr
                key={tx.id}
                className="hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                onClick={() => onSelect?.(tx)}
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        credit
                          ? 'bg-green-100 text-green-600'
                          : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {credit ? (
                        <ArrowDownLeft size={14} />
                      ) : (
                        <ArrowUpRight size={14} />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-[#111827] truncate max-w-[160px]">
                        {tx.description}
                      </p>
                      {tx.counterpartyName && (
                        <p className="text-xs text-[#6B7280]">{tx.counterpartyName}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-[#6B7280] hidden md:table-cell">
                  {tx.category ?? '—'}
                </td>
                <td className="py-3 px-4 text-[#6B7280] text-xs hidden sm:table-cell">
                  {new Date(tx.createdAt).toLocaleDateString('en-KE', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
                      statusColor[tx.status] ?? 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tx.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <span
                    className={`font-semibold ${
                      credit ? 'text-green-600' : 'text-[#111827]'
                    }`}
                  >
                    {credit ? '+' : '-'}
                    {formatKES(tx.amount, tx.currency)}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <ExternalLink size={14} className="text-[#9CA3AF]" />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
