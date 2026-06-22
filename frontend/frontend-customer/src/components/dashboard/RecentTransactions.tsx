import type { Transaction } from '../../api/transactionApi'
import { useNavigate } from 'react-router-dom'
import Badge from '../ui/Badge'

interface Props {
  transactions: Transaction[]
}

export default function RecentTransactions({ transactions }: Props) {
  const navigate = useNavigate()

  return (
    <div className="bg-white rounded-card border border-[#E5E7EB] p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-semibold text-[#111827]">Recent Transactions</h3>
        <button
          onClick={() => navigate('/activity')}
          className="text-xs text-[#0B4FD8] hover:underline"
        >
          View All →
        </button>
      </div>

      {transactions.length === 0 ? (
        <p className="text-sm text-[#6B7280] py-4 text-center">No recent transactions</p>
      ) : (
        <div className="divide-y divide-[#E5E7EB]">
          {transactions.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm
                  ${tx.direction === 'credit' ? 'bg-[#00C48C]/10 text-[#00C48C]' : 'bg-[#FF4D4D]/10 text-[#FF4D4D]'}`}
                >
                  {tx.direction === 'credit' ? '↓' : '↑'}
                </div>
                <div>
                  <div className="text-sm font-medium text-[#111827]">
                    {tx.category ?? tx.paymentRail ?? 'Transaction'}
                  </div>
                  <div className="text-xs text-[#6B7280]">
                    {new Date(tx.createdAt).toLocaleDateString('en-GB')}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono text-sm font-semibold ${
                    tx.direction === 'credit' ? 'text-[#00C48C]' : 'text-[#FF4D4D]'
                  }`}
                >
                  {tx.direction === 'credit' ? '+' : '-'}£{Math.abs(tx.amount).toFixed(2)}
                </span>
                <Badge variant={tx.status === 'completed' ? 'success' : 'neutral'}>
                  {tx.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
