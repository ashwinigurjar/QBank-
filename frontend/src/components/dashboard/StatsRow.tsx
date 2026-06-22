interface Stat {
  label: string
  value: string
  sub?: string
  color?: string
}

interface Props {
  stats: Stat[]
}

export default function StatsRow({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-white rounded-[12px] border border-[#E5E7EB] p-4"
        >
          <p className="text-xs text-[#6B7280] font-medium mb-1">{stat.label}</p>
          <p
            className={`text-xl font-heading font-bold ${
              stat.color ?? 'text-[#111827]'
            }`}
          >
            {stat.value}
          </p>
          {stat.sub && (
            <p className="text-xs text-[#9CA3AF] mt-0.5">{stat.sub}</p>
          )}
        </div>
      ))}
    </div>
  )
}
