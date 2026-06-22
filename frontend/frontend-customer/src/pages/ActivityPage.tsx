import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { transactionApi } from '../api/transactionApi'
import { accountApi } from '../api/accountApi'
import Badge from '../components/ui/Badge'
import Pagination from '../components/ui/Pagination'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'

const CATEGORIES = ['All', 'Groceries', 'Transport', 'Dining', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'International', 'Other']

export default function ActivityPage() {
  const [page, setPage] = useState(0)
  const [category, setCategory] = useState('')
  const [direction, setDirection] = useState('')
  const [search, setSearch] = useState('')
  const [selectedAccountId, setSelectedAccountId] = useState('')

  const { data: accountData } = useQuery({
    queryKey: ['account-me'],
    queryFn: async () => {
      const res = await accountApi.getMe()
      return res.data
    },
  })

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', { page, category, direction, search, selectedAccountId }],
    queryFn: async () => {
      const res = await transactionApi.getTransactions({
        page,
        size: 25,
        category: category || undefined,
        direction: (direction || undefined) as 'credit' | 'debit' | undefined,
        search: search || undefined,
        currencyAccountId: selectedAccountId || undefined,
      })
      return res.data
    },
  })

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-[#111827] mb-6">Transaction Activity</h1>

      {/* Filters */}
      <div className="bg-white rounded-card border border-[#E5E7EB] p-4 mb-6 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search transactions..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0) }}
          className="py-2 px-3 border border-[#E5E7EB] rounded-lg text-sm flex-1 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30"
        />

        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(0) }}
          className="py-2 px-3 border border-[#E5E7EB] rounded-lg text-sm bg-white"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c === 'All' ? '' : c}>{c}</option>
          ))}
        </select>

        <select
          value={direction}
          onChange={(e) => { setDirection(e.target.value); setPage(0) }}
          className="py-2 px-3 border border-[#E5E7EB] rounded-lg text-sm bg-white"
        >
          <option value="">All Directions</option>
          <option value="credit">Credits</option>
          <option value="debit">Debits</option>
        </select>

        {accountData && (
          <select
            value={selectedAccountId}
            onChange={(e) => { setSelectedAccountId(e.target.value); setPage(0) }}
            className="py-2 px-3 border border-[#E5E7EB] rounded-lg text-sm bg-white"
          >
            <option value="">All Accounts</option>
            {accountData.currencyAccounts.map((ca) => (
              <option key={ca.id} value={ca.id}>{ca.currency} Account</option>
            ))}
          </select>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-card border border-[#E5E7EB] overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : !data?.content.length ? (
          <EmptyState title="No transactions" description="No transactions match your filters." icon="📭" />
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB]">
                <tr>
                  <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Category</th>
                  <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Rail</th>
                  <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Status</th>
                  <th className="text-right py-3 px-4 text-[#6B7280] font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {data.content.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F5F5F7]">
                    <td className="py-3 px-4 text-[#6B7280]">
                      {new Date(tx.createdAt).toLocaleDateString('en-GB')}
                    </td>
                    <td className="py-3 px-4 text-[#111827]">{tx.category ?? '—'}</td>
                    <td className="py-3 px-4 text-[#6B7280]">{tx.paymentRail ?? '—'}</td>
                    <td className="py-3 px-4">
                      <Badge variant={tx.status === 'completed' ? 'success' : 'neutral'}>
                        {tx.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`font-mono font-semibold ${
                          tx.direction === 'credit' ? 'text-[#00C48C]' : 'text-[#FF4D4D]'
                        }`}
                      >
                        {tx.direction === 'credit' ? '+' : '-'}£{Math.abs(tx.amount).toFixed(2)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="p-4 border-t border-[#E5E7EB]">
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
