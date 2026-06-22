import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../lib/api'

interface ExamQuestion {
  id: string
  text: string
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay'
  options?: { id: string; text: string }[]
}

interface ExamDetails {
  id: string
  title: string
  description?: string
  timeLimit: number | null
  shuffleQuestions: boolean
  showResultsImmediately: boolean
  questions: ExamQuestion[]
}

interface ExamResult {
  score: number
  totalQuestions: number
  correctAnswers: number
  passed: boolean
  passingScore: number | null
}

type Answers = Record<string, string | string[]>

export default function TakeExamPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [answers, setAnswers] = useState<Answers>({})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [result, setResult] = useState<ExamResult | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const { data: exam, isLoading } = useQuery<ExamDetails>({
    queryKey: ['exam-take', id],
    queryFn: () => api.get(`/api/exams/${id}/take`).then((r) => r.data),
  })

  useEffect(() => {
    if (exam?.timeLimit) {
      setTimeLeft(exam.timeLimit * 60)
    }
  }, [exam])

  const submitMutation = useMutation({
    mutationFn: (payload: { answers: Answers }) =>
      api.post(`/api/exams/${id}/submit`, payload).then((r) => r.data),
    onSuccess: (data: ExamResult) => {
      setSubmitted(true)
      setResult(data)
    },
  })

  const handleSubmit = useCallback(() => {
    if (submitted) return
    submitMutation.mutate({ answers })
  }, [submitted, submitMutation, answers])

  useEffect(() => {
    if (timeLeft === null || submitted) return
    if (timeLeft <= 0) {
      handleSubmit()
      return
    }
    const timer = setInterval(() => setTimeLeft((t) => (t !== null ? t - 1 : null)), 1000)
    return () => clearInterval(timer)
  }, [timeLeft, submitted, handleSubmit])

  if (isLoading) return <div className="p-8 text-center text-[#888]">Loading exam…</div>
  if (!exam) return <div className="p-8 text-center text-[#888]">Exam not found</div>

  const questions = exam.questions
  const current = questions[currentIndex]
  const progress = ((currentIndex + 1) / questions.length) * 100

  function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  function setAnswer(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  // Show results
  if (submitted && result) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-6">
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-8 max-w-md w-full text-center">
          <div className="text-5xl mb-4">{result.passed ? '🎉' : '📚'}</div>
          <h2 className="font-heading text-2xl font-bold text-white mb-2">
            {result.passed ? 'Congratulations!' : 'Keep Practicing!'}
          </h2>
          <p className="text-[#888] mb-6">{exam.title}</p>

          <div className="bg-[#111] rounded-xl p-6 mb-6">
            <div className="text-5xl font-heading font-bold text-[#4F46E5] mb-1">
              {result.score.toFixed(1)}%
            </div>
            <div className="text-sm text-[#888]">
              {result.correctAnswers} / {result.totalQuestions} correct
            </div>
            {result.passingScore && (
              <div className={`text-sm mt-2 ${result.passed ? 'text-[#10B981]' : 'text-[#FF4D4D]'}`}>
                {result.passed ? '✓ Passed' : `✗ Needed ${result.passingScore}% to pass`}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/exams')}
              className="flex-1 py-2.5 rounded-xl border border-[#2A2A2A] text-sm text-[#AAAAAA] hover:bg-[#2A2A2A]"
            >
              Back to Exams
            </button>
            <button
              onClick={() => navigate('/analytics')}
              className="flex-1 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-medium hover:bg-[#4338CA]"
            >
              View Analytics
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] p-4">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-6">
        <div className="flex items-center justify-between mb-3">
          <h1 className="font-heading text-lg font-bold text-white">{exam.title}</h1>
          {timeLeft !== null && (
            <div className={`font-mono text-lg font-semibold ${timeLeft < 60 ? 'text-[#FF4D4D]' : 'text-[#10B981]'}`}>
              ⏱ {formatTime(timeLeft)}
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-[#2A2A2A] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#4F46E5] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-[#888] mt-1">
          Question {currentIndex + 1} of {questions.length}
        </p>
      </div>

      {/* Question card */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-6 mb-4">
          <p className="text-white text-base leading-relaxed mb-6">{current.text}</p>

          {/* Multiple choice */}
          {current.type === 'multiple_choice' && current.options && (
            <div className="space-y-2">
              {current.options.map((opt) => {
                const selected = answers[current.id] === opt.id
                return (
                  <button
                    key={opt.id}
                    onClick={() => setAnswer(current.id, opt.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                      selected
                        ? 'border-[#4F46E5] bg-[#4F46E5]/10 text-white'
                        : 'border-[#2A2A2A] text-[#CCCCCC] hover:border-[#4F46E5]/50 hover:bg-[#2A2A2A]'
                    }`}
                  >
                    {opt.text}
                  </button>
                )
              })}
            </div>
          )}

          {/* True/False */}
          {current.type === 'true_false' && (
            <div className="flex gap-3">
              {['true', 'false'].map((v) => (
                <button
                  key={v}
                  onClick={() => setAnswer(current.id, v)}
                  className={`flex-1 py-3 rounded-xl border text-sm font-medium capitalize transition-all ${
                    answers[current.id] === v
                      ? 'border-[#4F46E5] bg-[#4F46E5]/10 text-white'
                      : 'border-[#2A2A2A] text-[#CCCCCC] hover:border-[#4F46E5]/50'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          )}

          {/* Short answer */}
          {current.type === 'short_answer' && (
            <input
              type="text"
              value={(answers[current.id] as string) ?? ''}
              onChange={(e) => setAnswer(current.id, e.target.value)}
              className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
              placeholder="Your answer…"
            />
          )}

          {/* Essay */}
          {current.type === 'essay' && (
            <textarea
              rows={6}
              value={(answers[current.id] as string) ?? ''}
              onChange={(e) => setAnswer(current.id, e.target.value)}
              className="w-full bg-[#111] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white text-sm resize-none focus:outline-none focus:border-[#4F46E5]"
              placeholder="Write your answer here…"
            />
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="px-5 py-2.5 rounded-xl border border-[#2A2A2A] text-sm text-[#CCCCCC] disabled:opacity-40 hover:bg-[#1A1A1A]"
          >
            ← Previous
          </button>

          <div className="flex gap-1">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-7 h-7 rounded-lg text-xs transition-colors ${
                  i === currentIndex
                    ? 'bg-[#4F46E5] text-white'
                    : answers[questions[i].id] !== undefined
                    ? 'bg-[#10B981]/20 text-[#10B981]'
                    : 'bg-[#2A2A2A] text-[#888]'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {currentIndex < questions.length - 1 ? (
            <button
              onClick={() => setCurrentIndex((i) => i + 1)}
              className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-medium"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={() => {
                const unanswered = questions.filter((q) => answers[q.id] === undefined).length
                if (unanswered > 0) {
                  if (!confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return
                }
                handleSubmit()
              }}
              disabled={submitMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-medium disabled:opacity-60"
            >
              {submitMutation.isPending ? 'Submitting…' : 'Submit Exam'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
