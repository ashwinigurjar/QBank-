import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { useAuthStore } from '../store/authStore'

interface Question {
  id: string
  text: string
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay'
  subject: string
  difficulty: 'easy' | 'medium' | 'hard'
  tags: string[]
  createdAt: string
  authorName: string
}

interface QuestionsResponse {
  questions: Question[]
  total: number
  page: number
  pageSize: number
}

export default function QuestionBankPage() {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery<QuestionsResponse>({
    queryKey: ['questions', search, subject, difficulty, type, page],
    queryFn: () =>
      api
        .get('/api/questions', {
          params: {
            search: search || undefined,
            subject: subject || undefined,
            difficulty: difficulty || undefined,
            type: type || undefined,
            page,
            pageSize: 15,
          },
        })
        .then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/questions/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['questions'] }),
  })

  const difficultyColor = (d: string) =>
    d === 'easy' ? 'text-[#10B981]' : d === 'medium' ? 'text-yellow-400' : 'text-[#FF4D4D]'

  const typeLabel = (t: string) =>
    ({ multiple_choice: 'MCQ', true_false: 'T/F', short_answer: 'Short', essay: 'Essay' }[t] ?? t)

  const totalPages = Math.ceil((data?.total ?? 0) / 15)

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Question Bank</h1>
          <p className="text-sm text-[#888] mt-1">{data?.total ?? 0} questions</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <Link
            to="/questions/new"
            className="bg-[#4F46E5] hover:bg-[#4338CA] text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            + New Question
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <input
          type="text"
          placeholder="Search questions…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="col-span-2 md:col-span-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#4F46E5]"
        />
        <select
          value={subject}
          onChange={(e) => { setSubject(e.target.value); setPage(1) }}
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#4F46E5]"
        >
          <option value="">All subjects</option>
          <option value="Mathematics">Mathematics</option>
          <option value="Science">Science</option>
          <option value="English">English</option>
          <option value="History">History</option>
          <option value="Geography">Geography</option>
          <option value="Computer Science">Computer Science</option>
        </select>
        <select
          value={difficulty}
          onChange={(e) => { setDifficulty(e.target.value); setPage(1) }}
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#4F46E5]"
        >
          <option value="">All difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <select
          value={type}
          onChange={(e) => { setType(e.target.value); setPage(1) }}
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#4F46E5]"
        >
          <option value="">All types</option>
          <option value="multiple_choice">Multiple Choice</option>
          <option value="true_false">True/False</option>
          <option value="short_answer">Short Answer</option>
          <option value="essay">Essay</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-[#888]">Loading…</div>
      ) : (
        <>
          <div className="space-y-3">
            {(data?.questions ?? []).map((q) => (
              <div
                key={q.id}
                className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 flex items-start justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm leading-relaxed line-clamp-2">{q.text}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="text-xs bg-[#2A2A2A] text-[#AAAAAA] px-2 py-0.5 rounded-full">
                      {typeLabel(q.type)}
                    </span>
                    <span className={`text-xs font-medium capitalize ${difficultyColor(q.difficulty)}`}>
                      {q.difficulty}
                    </span>
                    {q.subject && (
                      <span className="text-xs text-[#888]">{q.subject}</span>
                    )}
                    {q.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-[#4F46E5]/10 text-[#4F46E5] px-2 py-0.5 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {(user?.role === 'admin' || user?.role === 'teacher') && (
                    <>
                      <Link
                        to={`/questions/${q.id}/edit`}
                        className="text-xs text-[#4F46E5] hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => {
                          if (confirm('Delete this question?')) {
                            deleteMutation.mutate(q.id)
                          }
                        }}
                        className="text-xs text-[#FF4D4D] hover:underline"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-xl text-sm bg-[#1A1A1A] border border-[#2A2A2A] text-[#CCCCCC] disabled:opacity-40 hover:bg-[#2A2A2A]"
              >
                Previous
              </button>
              <span className="text-sm text-[#888]">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-xl text-sm bg-[#1A1A1A] border border-[#2A2A2A] text-[#CCCCCC] disabled:opacity-40 hover:bg-[#2A2A2A]"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
