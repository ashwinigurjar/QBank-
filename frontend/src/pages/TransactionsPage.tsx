import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { transactionsApi } from '../api/transactionsApi'
import TransactionRow from '../components/transactions/TransactionRow'
import TransactionFilters from '../components/transactions/TransactionFilters'
import TransactionDetailModal from '../components/transactions/TransactionDetailModal'
import Spinner from '../components/ui/Spinner'
import Button from '../components/ui/Button'

interface Filters {
  search: string
  type: string
  startDate: string
  endDate: string
}

interface Transaction {
  id: string
  description: string
  amount: number
  type: string
  currency: string
  createdAt: string
  category?: string
  status: string
  reference?: string
  counterpartyName?: string
  counterpartyAccount?: string
}

export default function TransactionsPage() {
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState<Filters>({
    search: '',
    type: '',
    startDate: '',
    endDate: '',
  })
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [exporting, setExporting] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', { page, ...filters }],
    queryFn: () =>
      transactionsApi.getTransactions({ page, limit: 20, ...filters }),
  })

  const transactions: Transaction[] = data?.transactions ?? data ?? []
  const totalPages: number = data?.totalPages ?? 1

  const handleExport = async () => {
    setExporting(true)
    try {
      const blob = await transactionsApi.exportTransactions(filters)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'transactions.csv'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      // silently fail
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#111827]">Transactions</h1>
        <Button variant="outline" size="sm" onClick={handleExport} loading={exporting}>
          Export CSV
        </Button>
      </div>

      <TransactionFilters
        filters={filters}
        onChange={(f) => {
          setFilters(f)
          setPage(1)
        }}
      />

      <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16 text-[#6B7280]">
            <p className="text-4xl mb-3">💳</p>
            <p className="font-medium">No transactions found</p>
          </div>
        ) : (
          <div className="divide-y divide-[#F3F4F6]">
            {transactions.map((t) => (
              <TransactionRow key={t.id} transaction={t} onClick={() => setSelected(t)} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-[#6B7280]">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <TransactionDetailModal transaction={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
