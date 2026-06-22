import type { Budget } from '../../api/insightApi'

interface Props {
  budget: Budget
}

export default function BudgetStatusCard({ budget }: Props) {
  const pct = Math.min((budget.currentSpend / budget.limitAmount) * 100, 100)
  const over = budget.currentSpend > budget.limitAmount

  return (
    <div className="bg-white rounded-card border border-[#E5E7EB] p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-[#111827]">{budget.category}</span>
        <span className={`text-xs font-mono ${over ? 'text-[#FF4D4D]' : 'text-[#6B7280]'}`}>
          £{budget.currentSpend.toFixed(0)} / £{budget.limitAmount.toFixed(0)}
        </span>
      </div>
      <div className="h-2 bg-[#E5E7EB] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${over ? 'bg-[#FF4D4D]' : pct > 75 ? 'bg-[#F5A623]' : 'bg-[#00C48C]'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {over && (
        <p className="text-xs text-[#FF4D4D] mt-1">Over budget by £{(budget.currentSpend - budget.limitAmount).toFixed(2)}</p>
      )}
    </div>
  )
}
