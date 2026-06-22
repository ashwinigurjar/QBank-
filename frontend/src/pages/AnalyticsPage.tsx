import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import api from '../lib/api'
import { format } from 'date-fns'

interface UserAnalytics {
  totalExamsTaken: number
  avgScore: number
  bestScore: number
  totalQuestions: number
  correctAnswers: number
  streakDays: number
  recentAttempts: {
    examTitle: string
    score: number
    passed: boolean
    takenAt: string
  }[]
  scoreOverTime: { date: string; score: number }[]
  subjectPerformance: { subject: string; avgScore: number; count: number }[]
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d')

  const { data, isLoading } = useQuery<UserAnalytics>({
    queryKey: ['my-analytics', period],
    queryFn: () => api.get('/api/analytics/me', { params: { period } }).then((r) => r.data),
  })

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-white">My Analytics</h1>
        <div className="flex gap-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-1">
          {(['7d', '30d', '90d'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-lg text-sm transition-colors ${
                period === p ? 'bg-[#4F46E5] text-white' : 'text-[#888] hover:text-white'
              }`}
            >
              {p === '7d' ? '7 days' : p === '30d' ? '30 days' : '90 days'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-[#888]">Loading analytics…</div>
      ) : (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: 'Exams Taken', value: data?.totalExamsTaken ?? 0 },
              { label: 'Avg Score', value: `${(data?.avgScore ?? 0).toFixed(1)}%` },
              { label: 'Best Score', value: `${(data?.bestScore ?? 0).toFixed(1)}%` },
              { label: 'Questions', value: data?.totalQuestions ?? 0 },
              {
                label: 'Accuracy',
                value: data?.totalQuestions
                  ? `${(((data?.correctAnswers ?? 0) / data.totalQuestions) * 100).toFixed(0)}%`
                  : '—',
              },
              { label: 'Streak', value: `${data?.streakDays ?? 0}d 🔥` },
            ].map((s) => (
              <div key={s.label} className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 text-center">
                <div className="text-2xl font-heading font-bold text-white">{s.value}</div>
                <div className="text-xs text-[#888] mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Score over time */}
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6 mb-6">
            <h3 className="font-heading text-base font-semibold text-white mb-4">Score Over Time</h3>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={data?.scoreOverTime ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                <XAxis dataKey="date" tick={{ fill: '#888', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#888', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8 }}
                  labelStyle={{ color: '#F5F5F5' }}
                  formatter={(v: number) => [`${v.toFixed(1)}%`, 'Score']}
                />
                <Line type="monotone" dataKey="score" stroke="#4F46E5" strokeWidth={2} dot={{ fill: '#4F46E5', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Subject performance */}
          {(data?.subjectPerformance?.length ?? 0) > 0 && (
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6 mb-6">
              <h3 className="font-heading text-base font-semibold text-white mb-4">Performance by Subject</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data?.subjectPerformance ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                  <XAxis dataKey="subject" tick={{ fill: '#888', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#888', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8 }}
                    formatter={(v: number) => [`${v.toFixed(1)}%`, 'Avg Score']}
                  />
                  <Bar dataKey="avgScore" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recent attempts */}
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6">
            <h3 className="font-heading text-base font-semibold text-white mb-4">Recent Attempts</h3>
            {(data?.recentAttempts?.length ?? 0) === 0 ? (
              <p className="text-[#888] text-sm text-center py-4">No exams taken yet</p>
            ) : (
              <div className="space-y-2">
                {data?.recentAttempts.map((a, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-[#2A2A2A] last:border-0">
                    <div>
                      <p className="text-sm text-white font-medium">{a.examTitle}</p>
                      <p className="text-xs text-[#888] mt-0.5">
                        {format(new Date(a.takenAt), 'MMM d, yyyy · h:mm a')}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-white">{a.score.toFixed(1)}%</div>
                      <div className={`text-xs ${a.passed ? 'text-[#10B981]' : 'text-[#FF4D4D]'}`}>
                        {a.passed ? 'Passed' : 'Failed'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
