import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import api from '../lib/api'

interface AnalyticsData {
  questionsBySubject: { subject: string; count: number }[]
  questionsByDifficulty: { difficulty: string; count: number }[]
  examsByOrg: { org: string; count: number }[]
  scoreDistribution: { range: string; count: number }[]
  topPerformers: { name: string; email: string; avgScore: number; examsTaken: number }[]
}

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery<AnalyticsData>({
    queryKey: ['admin-analytics'],
    queryFn: () => api.get('/api/admin/analytics').then((r) => r.data),
  })

  if (isLoading) {
    return (
      <div className="p-8 text-[#888]">Loading analytics…</div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      <h2 className="font-heading text-2xl font-bold text-white">Analytics</h2>

      {/* Questions by Subject */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6">
        <h3 className="font-heading text-base font-semibold text-white mb-4">Questions by Subject</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data?.questionsBySubject ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
            <XAxis dataKey="subject" tick={{ fill: '#888', fontSize: 11 }} />
            <YAxis tick={{ fill: '#888', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8 }}
              labelStyle={{ color: '#F5F5F5' }}
            />
            <Bar dataKey="count" fill="#4F46E5" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Difficulty distribution */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6">
          <h3 className="font-heading text-base font-semibold text-white mb-4">Questions by Difficulty</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data?.questionsByDifficulty ?? []}
                dataKey="count"
                nameKey="difficulty"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ difficulty, percent }) =>
                  `${difficulty} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {(data?.questionsByDifficulty ?? []).map((_entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Legend wrapperStyle={{ color: '#888', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Score distribution */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6">
          <h3 className="font-heading text-base font-semibold text-white mb-4">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.scoreDistribution ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
              <XAxis dataKey="range" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis tick={{ fill: '#888', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8 }}
              />
              <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top performers */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6">
        <h3 className="font-heading text-base font-semibold text-white mb-4">Top Performers</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2A2A2A]">
              <th className="text-left py-2 px-3 text-xs text-[#888] uppercase">Name</th>
              <th className="text-left py-2 px-3 text-xs text-[#888] uppercase">Email</th>
              <th className="text-left py-2 px-3 text-xs text-[#888] uppercase">Avg Score</th>
              <th className="text-left py-2 px-3 text-xs text-[#888] uppercase">Exams Taken</th>
            </tr>
          </thead>
          <tbody>
            {(data?.topPerformers ?? []).map((p, i) => (
              <tr key={i} className="border-b border-[#2A2A2A] hover:bg-[#222]">
                <td className="py-2 px-3 text-white">{p.name}</td>
                <td className="py-2 px-3 text-[#888]">{p.email}</td>
                <td className="py-2 px-3">
                  <span className="text-[#10B981] font-semibold">{p.avgScore.toFixed(1)}%</span>
                </td>
                <td className="py-2 px-3 text-[#CCCCCC]">{p.examsTaken}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
