import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import api from '../lib/api'
import { useAuthStore } from '../store/authStore'

interface DashboardData {
  recentExams: { id: string; title: string; score: number; takenAt: string }[]
  upcomingExams: { id: string; title: string; questionCount: number }[]
  stats: {
    examsTaken: number
    avgScore: number
    questionsAnswered: number
    streakDays: number
  }
  recentQuestions: { id: string; text: string; difficulty: string; subject: string }[]
}

export default function DashboardPage() {
  const { user } = useAuthStore()

  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/api/dashboard').then((r) => r.data),
  })

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-white">
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-[#888] mt-1 text-sm">Here's your learning overview</p>
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-[#888]">Loading…</div>
      ) : (
        <>
          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Exams Taken', value: data?.stats.examsTaken ?? 0, icon: '📝' },
              { label: 'Avg Score', value: `${(data?.stats.avgScore ?? 0).toFixed(1)}%`, icon: '🎯' },
              { label: 'Questions', value: data?.stats.questionsAnswered ?? 0, icon: '❓' },
              { label: 'Day Streak', value: `${data?.stats.streakDays ?? 0} 🔥`, icon: '⚡' },
            ].map((s) => (
              <div key={s.label} className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-5">
                <div className="text-2xl mb-2">{s.icon}</div>
                <div className="text-2xl font-heading font-bold text-white">{s.value}</div>
                <div className="text-xs text-[#888] mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Upcoming exams */}
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-white">Available Exams</h2>
                <Link to="/exams" className="text-xs text-[#4F46E5] hover:underline">
                  View all
                </Link>
              </div>
              {(data?.upcomingExams?.length ?? 0) === 0 ? (
                <p className="text-sm text-[#888] text-center py-4">No exams available</p>
              ) : (
                <div className="space-y-2">
                  {data?.upcomingExams.map((e) => (
                    <Link
                      key={e.id}
                      to={`/exams/${e.id}/take`}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#2A2A2A] transition-colors group"
                    >
                      <div>
                        <p className="text-sm text-white font-medium group-hover:text-[#4F46E5] transition-colors">
                          {e.title}
                        </p>
                        <p className="text-xs text-[#888] mt-0.5">{e.questionCount} questions</p>
                      </div>
                      <span className="text-[#4F46E5] text-xs">Start →</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent attempts */}
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-white">Recent Results</h2>
                <Link to="/analytics" className="text-xs text-[#4F46E5] hover:underline">
                  View all
                </Link>
              </div>
              {(data?.recentExams?.length ?? 0) === 0 ? (
                <p className="text-sm text-[#888] text-center py-4">No exams taken yet</p>
              ) : (
                <div className="space-y-2">
                  {data?.recentExams.map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#111]"
                    >
                      <div>
                        <p className="text-sm text-white font-medium">{e.title}</p>
                        <p className="text-xs text-[#888] mt-0.5">
                          {format(new Date(e.takenAt), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-semibold ${
                          e.score >= 70 ? 'text-[#10B981]' : 'text-[#FF4D4D]'
                        }`}
                      >
                        {e.score.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link
              to="/questions"
              className="flex flex-col items-center gap-2 p-4 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl hover:border-[#4F46E5]/50 hover:bg-[#4F46E5]/5 transition-all group"
            >
              <span className="text-2xl">📚</span>
              <span className="text-xs text-[#888] group-hover:text-white transition-colors">
                Browse Questions
              </span>
            </Link>
            <Link
              to="/exams"
              className="flex flex-col items-center gap-2 p-4 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl hover:border-[#4F46E5]/50 hover:bg-[#4F46E5]/5 transition-all group"
            >
              <span className="text-2xl">📝</span>
              <span className="text-xs text-[#888] group-hover:text-white transition-colors">
                Take an Exam
              </span>
            </Link>
            <Link
              to="/analytics"
              className="flex flex-col items-center gap-2 p-4 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl hover:border-[#4F46E5]/50 hover:bg-[#4F46E5]/5 transition-all group"
            >
              <span className="text-2xl">📈</span>
              <span className="text-xs text-[#888] group-hover:text-white transition-colors">
                View Analytics
              </span>
            </Link>
            <Link
              to="/team"
              className="flex flex-col items-center gap-2 p-4 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl hover:border-[#4F46E5]/50 hover:bg-[#4F46E5]/5 transition-all group"
            >
              <span className="text-2xl">👥</span>
              <span className="text-xs text-[#888] group-hover:text-white transition-colors">
                Team
              </span>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
