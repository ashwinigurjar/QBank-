import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface TrendPoint {
  month: string
  spent: number
  received: number
}

interface Props {
  trend: TrendPoint[]
}

export default function TrendChart({ trend }: Props) {
  const formatKES = (v: number) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      maximumFractionDigits: 0,
    }).format(v)

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <h2 className="text-base font-heading font-semibold text-[#111827] mb-4">
        Monthly Trend
      </h2>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={trend} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#6B7280' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#6B7280' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) =>
              v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
            }
          />
          <Tooltip
            formatter={(value: number, name: string) => [
              formatKES(value),
              name === 'spent' ? 'Spent' : 'Received',
            ]}
            contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="spent"
            stroke="#EF4444"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="received"
            stroke="#10B981"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-2 justify-center">
        <span className="flex items-center gap-1 text-xs text-[#6B7280]">
          <span className="w-3 h-0.5 bg-red-500 inline-block" /> Spent
        </span>
        <span className="flex items-center gap-1 text-xs text-[#6B7280]">
          <span className="w-3 h-0.5 bg-emerald-500 inline-block" /> Received
        </span>
      </div>
    </div>
  )
}
