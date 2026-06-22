import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import api from '../lib/api'
import { useAuthStore } from '../store/authStore'

interface Exam {
  id: string
  title: string
  description?: string
  questionCount: number
  timeLimit: number | null
  status: 'draft' | 'published' | 'archived'
  createdAt: string
  authorName: string
  attemptCount: number
}

interface ExamsResponse {
  exams: Exam[]
  total: number
}

export default function ExamsPage() {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const canManage = user?.role === 'admin' || user?.role === 'teacher'

  const { data, isLoading } = useQuery<ExamsResponse>({
    queryKey: ['exams', search, status],
    queryFn: () =>
      api
        .get('/api/exams', {
          params: { search: search || undefined, status: status || undefined },
        })
        .then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/exams/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exams'] }),
  })

  const statusColor = (s: string) =>
    s === 'published'
      ? 'bg-[#10B981]/20 text-[#10B981]'
      : s === 'draft'
      ? 'bg-yellow-500/20 text-yellow-400'
      : 'bg-[#2A2A2A] text-[#888]'

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Exams</h1>
          <p className="text-sm text-[#888] mt-1">{data?.total ?? 0} exams</p>
        </div>
        {canManage && (
          <Link
            to="/exams/new"
            className="bg-[#4F46E5] hover:bg-[#4338CA] text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            + New Exam
          </Link>
        )}
      </div>

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Search exams…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#4F46E5]"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#4F46E5]"
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-[#888]">Loading…</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.exams ?? []).map((exam) => (
            <div
              key={exam.id}
              className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-heading font-semibold text-white text-base leading-snug">
                  {exam.title}
                </h3>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${statusColor(exam.status)}`}>
                  {exam.status}
                </span>
              </div>

              {exam.description && (
                <p className="text-xs text-[#888] line-clamp-2">{exam.description}</p>
              )}

              <div className="flex flex-wrap gap-3 text-xs text-[#888]">
                <span>{exam.questionCount} questions</span>
                {exam.timeLimit && <span>{exam.timeLimit} min</span>}
                <span>{exam.attemptCount} attempts</span>
              </div>

              <div className="text-xs text-[#555]">
                By {exam.authorName} · {format(new Date(exam.createdAt), 'MMM d, yyyy')}
              </div>

              <div className="flex gap-2 mt-auto pt-2 border-t border-[#2A2A2A]">
                {exam.status === 'published' && (
                  <Link
                    to={`/exams/${exam.id}/take`}
                    className="flex-1 text-center text-xs py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white transition-colors"
                  >
                    Take Exam
                  </Link>
                )}
                {canManage && (
                  <>
                    <Link
                      to={`/exams/${exam.id}/edit`}
                      className="flex-1 text-center text-xs py-2 rounded-xl border border-[#2A2A2A] text-[#CCCCCC] hover:bg-[#2A2A2A] transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => {
                        if (confirm('Delete this exam?')) {
                          deleteMutation.mutate(exam.id)
                        }
                      }}
                      className="text-xs py-2 px-3 rounded-xl border border-[#FF4D4D]/20 text-[#FF4D4D] hover:bg-[#FF4D4D]/10 transition-colors"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
