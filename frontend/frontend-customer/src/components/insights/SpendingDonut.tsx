import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Props {
  data: Record<string, number>
}

const COLORS = ['#0B4FD8', '#F26522', '#00C48C', '#F5A623', '#FF4D4D', '#4F46E5', '#6B7280']

export default function SpendingDonut({ data }: Props) {
  const chartData = Object.entries(data)
    .map(([name, value]) => ({ name, value }))
    .filter((d) => d.value > 0)

  if (chartData.length === 0) {
    return <p className="text-sm text-[#6B7280] text-center py-8">No spending data available</p>
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
        >
          {chartData.map((_entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => [`£${value.toFixed(2)}`]} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
