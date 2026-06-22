interface Budget {
  id: string
  category: string
  limitAmount: number
  period: string
}

interface BreakdownItem {
  category: string
  amount: number
  percentage: number
}

interface Props {
  budgets: Budget[]
  breakdown?: BreakdownItem[]
}

export default function BudgetProgress({ budgets, breakdown }: Props) {
  const formatKES = (v: number) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 0,
    }).format(v)

  const getSpent = (category: string) => {
    return breakdown?.find((b) => b.category === category)?.amount ?? 0
  }

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-base font-heading font-semibold text-[#111827] mb-4">
        Budget Tracker
      </h2>
      <div className="space-y-4">
        {budgets.map((budget) => {
          const spent = getSpent(budget.category)
          const pct = Math.min((spent / budget.limitAmount) * 100, 100)
          const isOver = spent > budget.limitAmount
          const isWarning = pct >= 80 && !isOver

          return (
            <div key={budget.id}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-[#374151]">{budget.category}</span>
                <span
                  className={`text-xs font-medium ${
                    isOver
                      ? 'text-red-600'
                      : isWarning
                      ? 'text-yellow-600'
                      : 'text-[#6B7280]'
                  }`}
                >
                  {formatKES(spent)} / {formatKES(budget.limitAmount)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#F3F4F6] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOver
                      ? 'bg-red-500'
                      : isWarning
                      ? 'bg-yellow-400'
                      : 'bg-[#4361EE]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {isOver && (
                <p className="text-xs text-red-600 mt-0.5">
                  Over budget by {formatKES(spent - budget.limitAmount)}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
