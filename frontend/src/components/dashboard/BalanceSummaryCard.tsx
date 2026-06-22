interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  currency: string
  status: string
}

interface Props {
  accounts: Account[]
}

const formatCurrency = (amount: number, currency = 'GBP') =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amount)

export default function BalanceSummaryCard({ accounts }: Props) {
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0)
  const primary = accounts[0]

  return (
    <div className="bg-gradient-to-br from-[#6366F1] to-[#4F46E5] rounded-[12px] p-6 text-white">
      <p className="text-sm font-medium text-indigo-200 mb-1">Total Balance</p>
      <p className="text-4xl font-bold tracking-tight">
        {formatCurrency(totalBalance, primary?.currency ?? 'GBP')}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {accounts.map((a) => (
          <div key={a.id} className="bg-white/10 rounded-lg px-3 py-2">
            <p className="text-xs text-indigo-200 capitalize">{a.accountType}</p>
            <p className="text-sm font-semibold">{formatCurrency(a.balance, a.currency)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
