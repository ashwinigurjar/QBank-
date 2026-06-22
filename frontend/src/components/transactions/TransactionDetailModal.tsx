import Modal from '../ui/Modal'
import { ArrowUpRight, ArrowDownLeft, Copy, Check } from 'lucide-react'
import { useState } from 'react'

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
  reference?: string
  fee?: number
  exchangeRate?: number
  metadata?: Record<string, string>
}

interface Props {
  tx: Transaction | null
  onClose: () => void
}

const statusColor: Record<string, string> = {
  completed: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  failed: 'bg-red-100 text-red-700',
  reversed: 'bg-gray-100 text-gray-600',
}

export default function TransactionDetailModal({ tx, onClose }: Props) {
  const [copied, setCopied] = useState(false)

  if (!tx) return null

  const isCredit = ['deposit', 'receive', 'reversal'].includes(tx.type.toLowerCase())

  const formatKES = (amount: number, currency = 'KES') =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount))

  const copyRef = () => {
    if (tx.reference) {
      navigator.clipboard.writeText(tx.reference)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const rows: { label: string; value: string }[] = [
    { label: 'Transaction ID', value: tx.id },
    { label: 'Type', value: tx.type },
    { label: 'Status', value: tx.status },
    {
      label: 'Date',
      value: new Date(tx.createdAt).toLocaleString('en-KE', {
        dateStyle: 'full',
        timeStyle: 'short',
      }),
    },
    ...(tx.counterpartyName
      ? [{ label: 'Counterparty', value: tx.counterpartyName }]
      : []),
    ...(tx.category ? [{ label: 'Category', value: tx.category }] : []),
    ...(tx.fee != null
      ? [{ label: 'Fee', value: formatKES(tx.fee, tx.currency) }]
      : []),
    ...(tx.exchangeRate != null
      ? [{ label: 'Exchange Rate', value: `1 USD = ${tx.exchangeRate} KES` }]
      : []),
    ...(tx.reference ? [{ label: 'Reference', value: tx.reference }] : []),
  ]

  return (
    <Modal open={!!tx} onClose={onClose} title="Transaction Details">
      <div className="space-y-4">
        {/* Amount hero */}
        <div className="flex flex-col items-center py-4 bg-[#F9FAFB] rounded-[10px]">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
              isCredit ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
            }`}
          >
            {isCredit ? <ArrowDownLeft size={22} /> : <ArrowUpRight size={22} />}
          </div>
          <p
            className={`text-3xl font-heading font-bold ${
              isCredit ? 'text-green-600' : 'text-[#111827]'
            }`}
          >
            {isCredit ? '+' : '-'}
            {formatKES(tx.amount, tx.currency)}
          </p>
          <p className="text-sm text-[#6B7280] mt-1">{tx.description}</p>
          <span
            className={`mt-2 text-xs px-2 py-0.5 rounded-full font-medium ${
              statusColor[tx.status] ?? 'bg-gray-100 text-gray-600'
            }`}
          >
            {tx.status}
          </span>
        </div>

        {/* Detail rows */}
        <dl className="space-y-2">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex justify-between items-start py-2 border-b border-[#F3F4F6]">
              <dt className="text-xs text-[#6B7280] font-medium">{label}</dt>
              <dd className="text-xs text-[#374151] text-right max-w-[200px] break-all">
                {value}
                {label === 'Reference' && (
                  <button onClick={copyRef} className="ml-1 inline-flex">
                    {copied ? (
                      <Check size={12} className="text-green-500" />
                    ) : (
                      <Copy size={12} className="text-[#9CA3AF]" />
                    )}
                  </button>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  )
}
