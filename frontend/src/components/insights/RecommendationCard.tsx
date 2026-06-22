interface Recommendation {
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  category: string
}

interface Props {
  recommendation: Recommendation
}

const impactBadge = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-[#FEF3C7] text-[#D97706]',
  low: 'bg-green-100 text-green-700',
}

export default function RecommendationCard({ recommendation: r }: Props) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-4">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-semibold text-[#111827]">{r.title}</p>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${impactBadge[r.impact]}`}>
          {r.impact} impact
        </span>
      </div>
      <p className="text-xs text-[#6B7280]">{r.description}</p>
      <p className="text-xs text-[#9CA3AF] mt-2">📁 {r.category}</p>
    </div>
  )
}
