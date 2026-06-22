interface Props {
  title: string
  body: string
  index: number
}

const icons = ['💡', '📈', '💰', '🎯']

export default function RecommendationCard({ title, body, index }: Props) {
  return (
    <div className="bg-white rounded-card border border-[#E5E7EB] p-5">
      <div className="flex items-start gap-3">
        <span className="text-xl">{icons[index % icons.length]}</span>
        <div>
          <h4 className="text-sm font-semibold text-[#111827] mb-1">{title}</h4>
          <p className="text-sm text-[#6B7280] leading-relaxed">{body}</p>
        </div>
      </div>
    </div>
  )
}
