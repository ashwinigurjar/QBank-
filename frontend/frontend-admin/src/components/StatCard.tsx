interface StatCardProps {
  label: string
  value: string | number
  change?: string
  positive?: boolean
  icon?: string
}

export default function StatCard({ label, value, change, positive, icon }: StatCardProps) {
  return (
    <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-[#888]">{label}</span>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      <div className="text-3xl font-heading font-bold text-white">{value}</div>
      {change && (
        <div className={`text-xs mt-2 ${positive ? 'text-[#10B981]' : 'text-[#FF4D4D]'}`}>
          {change}
        </div>
      )}
    </div>
  )
}
