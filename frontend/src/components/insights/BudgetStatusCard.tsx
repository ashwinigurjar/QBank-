interface Budget {
  id: string
  category: string
  limit: number
  spent: number
  currency: string
}

interface Props {
  budget: Budget
}

const formatCurrency = (n: number, currency = 'GBP') =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(n)

export default function BudgetStatusCard({ budget }: Props) {
  const pct = Math.min((budget.spent / budget.limit) * 100, 100)
  const over = budget.spent > budget.limit

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium text-[#111827]">{budget.category}</p>
        <span className={`text-xs font-semibold ${over ? 'text-red-600' : 'text-[#6B7280]'}`}>
          {formatCurrency(budget.spent, budget.currency)} / {formatCurrency(budget.limit, budget.currency)}
        </span>
      </div>
      <div className="w-full h-2 bg-[#F3F4F6] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${over ? 'bg-red-500' : pct > 80 ? 'bg-[#F59E0B]' : 'bg-[#6366F1]'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className={`text-xs mt-1 ${over ? 'text-red-500' : 'text-[#9CA3AF]'}`}>
        {over
          ? `Over budget by ${formatCurrency(budget.spent - budget.limit, budget.currency)}`
          : `${formatCurrency(budget.limit - budget.spent, budget.currency)} remaining`}
      </p>
    </div>
  )
}
