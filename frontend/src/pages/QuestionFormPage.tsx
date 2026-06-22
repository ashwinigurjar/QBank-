import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../lib/api'

const optionSchema = z.object({
  text: z.string().min(1, 'Option text is required'),
  isCorrect: z.boolean(),
})

const questionSchema = z.object({
  text: z.string().min(10, 'Question must be at least 10 characters'),
  type: z.enum(['multiple_choice', 'true_false', 'short_answer', 'essay']),
  subject: z.string().min(1, 'Subject is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  explanation: z.string().optional(),
  tags: z.string().optional(),
  options: z.array(optionSchema).optional(),
  correctAnswer: z.string().optional(),
})

type QuestionFormData = z.infer<typeof questionSchema>

interface ExistingQuestion {
  id: string
  text: string
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay'
  subject: string
  difficulty: 'easy' | 'medium' | 'hard'
  explanation?: string
  tags: string[]
  options?: { text: string; isCorrect: boolean }[]
  correctAnswer?: string
}

export default function QuestionFormPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [serverErrors, setServerErrors] = useState<string[]>([])

  const { data: existing } = useQuery<ExistingQuestion>({
    queryKey: ['question', id],
    queryFn: () => api.get(`/api/questions/${id}`).then((r) => r.data),
    enabled: isEdit,
  })

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      type: 'multiple_choice',
      difficulty: 'medium',
      options: [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'options' })
  const questionType = watch('type')

  useEffect(() => {
    if (existing) {
      reset({
        text: existing.text,
        type: existing.type,
        subject: existing.subject,
        difficulty: existing.difficulty,
        explanation: existing.explanation ?? '',
        tags: existing.tags.join(', '),
        options: existing.options ?? [
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
        ],
        correctAnswer: existing.correctAnswer ?? '',
      })
    }
  }, [existing, reset])

  const mutation = useMutation({
    mutationFn: (payload: QuestionFormData) =>
      isEdit
        ? api.put(`/api/questions/${id}`, payload)
        : api.post('/api/questions', payload),
    onSuccess: () => navigate('/questions'),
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
        setServerErrors([axiosErr.response?.data?.message ?? 'Failed to save question'])
      }
    },
  })

  function onSubmit(data: QuestionFormData) {
    setServerErrors([])
    mutation.mutate(data)
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/questions')}
          className="text-[#888] hover:text-white transition-colors"
        >
          ← Back
        </button>
        <h1 className="font-heading text-2xl font-bold text-white">
          {isEdit ? 'Edit Question' : 'New Question'}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Question text */}
        <div>
          <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
            Question Text <span className="text-[#FF4D4D]">*</span>
          </label>
          <textarea
            {...register('text')}
            rows={4}
            className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm resize-none focus:outline-none focus:border-[#4F46E5]"
            placeholder="Enter your question here…"
          />
          {errors.text && <p className="text-xs text-[#FF4D4D] mt-1">{errors.text.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
              Type <span className="text-[#FF4D4D]">*</span>
            </label>
            <select
              {...register('type')}
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="multiple_choice">Multiple Choice</option>
              <option value="true_false">True / False</option>
              <option value="short_answer">Short Answer</option>
              <option value="essay">Essay</option>
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
              Difficulty <span className="text-[#FF4D4D]">*</span>
            </label>
            <select
              {...register('difficulty')}
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
            Subject <span className="text-[#FF4D4D]">*</span>
          </label>
          <input
            {...register('subject')}
            className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            placeholder="e.g. Mathematics, Science…"
          />
          {errors.subject && <p className="text-xs text-[#FF4D4D] mt-1">{errors.subject.message}</p>}
        </div>

        {/* Multiple choice options */}
        {questionType === 'multiple_choice' && (
          <div>
            <label className="block text-sm font-medium text-[#AAAAAA] mb-2">
              Answer Options <span className="text-[#FF4D4D]">*</span>
            </label>
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    {...register(`options.${index}.isCorrect`)}
                    className="accent-[#10B981] w-4 h-4 shrink-0"
                    title="Mark as correct"
                  />
                  <input
                    {...register(`options.${index}.text`)}
                    className="flex-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
                    placeholder={`Option ${index + 1}`}
                  />
                  {fields.length > 2 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-[#FF4D4D] text-lg leading-none"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-[#888] mt-1">Check the box next to correct answer(s)</p>
            {fields.length < 6 && (
              <button
                type="button"
                onClick={() => append({ text: '', isCorrect: false })}
                className="mt-2 text-xs text-[#4F46E5] hover:underline"
              >
                + Add option
              </button>
            )}
          </div>
        )}

        {/* True/False */}
        {questionType === 'true_false' && (
          <div>
            <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Correct Answer</label>
            <select
              {...register('correctAnswer')}
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="true">True</option>
              <option value="false">False</option>
            </select>
          </div>
        )}

        {/* Short answer model answer */}
        {questionType === 'short_answer' && (
          <div>
            <label className="block text-sm font-medium text-[#AAAAAA] mb-1">Model Answer</label>
            <input
              {...register('correctAnswer')}
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
              placeholder="Enter the expected answer…"
            />
          </div>
        )}

        {/* Explanation */}
        <div>
          <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
            Explanation <span className="text-[#888]">(optional)</span>
          </label>
          <textarea
            {...register('explanation')}
            rows={3}
            className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm resize-none focus:outline-none focus:border-[#4F46E5]"
            placeholder="Explain the correct answer…"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-[#AAAAAA] mb-1">
            Tags <span className="text-[#888]">(comma-separated)</span>
          </label>
          <input
            {...register('tags')}
            className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#4F46E5]"
            placeholder="algebra, equations, grade-10…"
          />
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
            onClick={() => navigate('/questions')}
            className="flex-1 py-2.5 rounded-xl border border-[#2A2A2A] text-sm text-[#AAAAAA] hover:bg-[#1A1A1A] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-medium transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Question'}
          </button>
        </div>
      </form>
    </div>
  )
}
