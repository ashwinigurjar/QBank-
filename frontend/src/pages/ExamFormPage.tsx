import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../lib/api'

const examSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  timeLimit: z.number().min(0).optional(),
  shuffleQuestions: z.boolean(),
  showResultsImmediately: z.boolean(),
  passingScore: z.number().min(0).max(100).optional(),
  status: z.enum(['draft', 'published', 'archived']),
})

type ExamFormData = z.infer<typeof examSchema>

interface ExistingExam {
  id: string
  title: string
  description?: string
  timeLimit: number | null
  shuffleQuestions: boolean
  showResultsImmediately: boolean
  passingScore: number | null
  status: 'draft' | 'published' | 'archived'
}

export default function ExamFormPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [serverErrors, setServerErrors] = useState<string[]>([])

  const { data: existing } = useQuery<ExistingExam>({
    queryKey: ['exam', id],
    queryFn: () => api.get(`/api/exams/${id}`).then((r) => r.data),
    enabled: isEdit,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ExamFormData>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      status: 'draft',
      shuffleQuestions: false,
      showResultsImmediately: true,
    },
  })

  useEffect(() => {
    if (existing) {
      reset({
        title: existing.title,
        description: existing.description ?? '',
        timeLimit: existing.timeLimit ?? undefined,
        shuffleQuestions: existing.shuffleQuestions,
        showResultsImmediately: existing.showResultsImmediately,
        passingScore: existing.passingScore ?? undefined,
        status: existing.status,
      })
    }
  }, [existing, reset])

  const mutation = useMutation({
    mutationFn: (payload: ExamFormData) =>
      isEdit ? api.put(`/api/exams/${id}`, payload) : api.post('/api/exams', payload),
    onSuccess: () => navigate('/exams'),
    onError: (err: unknown) => {
      const axiosErr = err as { response?: { data?: { details?: unknown; message?: string } } }
      const details = axiosErr.response?.data?.details
      if (details) {
        if (Array.isArray(details)) {
          setServerErrors(details.map((d) => (typeof d === 'string' ? d : (d as { message: string }).message)))
        } else {
          setServerErrors(
            Object.entries(details as Record<string, string[]>).flatMap(([f, msgs]) =>
              msgs.map((m) => `${f.replace(/_/g, ' ')}: ${m}`)
            )
          )
        }
      } else {
        setServerErrors([axiosErr.response?.data?.message ?? 'Failed to save exam'])
      }
    },
  })

  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/exams')} className="text-[#888] hover:text-white transition-colors">
          ← Back
        </button>
        <h1 className="font-heading text-2xl font-bold text-white">
          {isEdit ? 'Edit Exam' : 'New Exam'}
        </h1>
      </div>

      <form onSubmit={handleSubmit((d) => { setServerErrors([]); mutation.mutate(d) })} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
            Title <span className="text-[#FF4D4D]">*</span>
          </label>
          <input
            {...register('title')}
            className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            placeholder="Exam title…"
          />
          {errors.title && <p className="text-xs text-[#FF4D4D] mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm resize-none focus:outline-none focus:border-[#4F46E5]"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
              Time Limit (minutes, 0 = unlimited)
            </label>
            <input
              type="number"
              {...register('timeLimit', { valueAsNumber: true })}
              min={0}
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
              Passing Score (%)
            </label>
            <input
              type="number"
              {...register('passingScore', { valueAsNumber: true })}
              min={0}
              max={100}
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Status</label>
          <select
            {...register('status')}
            className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('shuffleQuestions')}
              className="accent-[#4F46E5] w-4 h-4"
            />
            <span className="text-sm text-[#CCCCCC]">Shuffle question order</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('showResultsImmediately')}
              className="accent-[#4F46E5] w-4 h-4"
            />
            <span className="text-sm text-[#CCCCCC]">Show results immediately after submission</span>
          </label>
        </div>

        {serverErrors.length > 0 && (
          <ul className="bg-[#FF4D4D]/10 border border-[#FF4D4D]/20 rounded-xl p-4 space-y-1">
            {serverErrors.map((e, i) => (
              <li key={i} className="text-sm text-[#FF4D4D]">{e}</li>
            ))}
          </ul>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/exams')}
            className="flex-1 py-2.5 rounded-xl border border-[#2A2A2A] text-sm text-[#AAAAAA] hover:bg-[#1A1A1A] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-medium disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Exam'}
          </button>
        </div>
      </form>
    </div>
  )
}
