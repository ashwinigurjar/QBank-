import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

interface Props {
  data: Record<string, number>
}

export default function SpendingCategories({ data }: Props) {
  const chartData = Object.entries(data)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6)

  if (chartData.length === 0) return null

  return (
    <div className="bg-white rounded-card border border-[#E5E7EB] p-5 mb-6">
      <h3 className="text-sm font-semibold text-[#111827] mb-4">Spending by Category</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={chartData} layout="vertical">
          <XAxis type="number" tick={{ fontSize: 11, fill: '#6B7280' }} />
          <YAxis dataKey="category" type="category" tick={{ fontSize: 11, fill: '#6B7280' }} width={80} />
          <Tooltip
            formatter={(value: number) => [`£${value.toFixed(2)}`, 'Spent']}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Bar dataKey="amount" fill="#0B4FD8" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
