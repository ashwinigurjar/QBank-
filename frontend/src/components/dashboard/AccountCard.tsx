import { Link } from 'react-router-dom'

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  currency: string
  status: string
}

interface Props {
  account: Account
}

const formatCurrency = (amount: number, currency = 'GBP') =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amount)

const typeColor: Record<string, string> = {
  current: 'bg-[#EEF2FF] text-[#6366F1]',
  savings: 'bg-green-100 text-green-700',
  isa: 'bg-blue-100 text-blue-700',
}

export default function AccountCard({ account }: Props) {
  return (
    <Link
      to={`/accounts/${account.id}`}
      className="block bg-white border border-[#E5E7EB] rounded-[12px] p-5 hover:border-[#6366F1] hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
              typeColor[account.accountType] ?? 'bg-[#F3F4F6] text-[#6B7280]'
            }`}
          >
            {account.accountType}
          </span>
        </div>
        <span
          className={`text-xs font-medium ${
            account.status === 'active' ? 'text-green-600' : 'text-[#9CA3AF]'
          }`}
        >
          ● {account.status}
        </span>
      </div>
      <p className="text-2xl font-bold text-[#111827] mt-2">
        {formatCurrency(account.balance, account.currency)}
      </p>
      <p className="text-xs text-[#9CA3AF] mt-1 font-mono">{account.accountNumber}</p>
    </Link>
  )
}
