import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface BreakdownItem {
  category: string
  amount: number
  percentage: number
}

interface Props {
  breakdown: BreakdownItem[]
}

const COLORS = [
  '#4361EE',
  '#7B91F5',
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
]

export default function SpendingDonut({ breakdown }: Props) {
  const data = breakdown.map((item) => ({
    name: item.category,
    value: item.amount,
  }))

  const formatKES = (v: number) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(v)

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-base font-heading font-semibold text-[#111827] mb-4">
        Spending Breakdown
      </h2>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((_entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [formatKES(value), 'Spent']}
            contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
