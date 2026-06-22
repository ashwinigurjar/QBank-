import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { type ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import api from '../lib/api'
import DataTable from '../components/DataTable'

interface AdminQuestion {
  id: string
  text: string
  type: string
  subject: string
  difficulty: string
  createdByEmail: string
  orgName?: string
  flagCount: number
  createdAt: string
}

interface QuestionsResponse {
  questions: AdminQuestion[]
  total: number
}

export default function QuestionsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [flaggedOnly, setFlaggedOnly] = useState(false)

  const { data, isLoading } = useQuery<QuestionsResponse>({
    queryKey: ['admin-questions', search, flaggedOnly],
    queryFn: () =>
      api
        .get('/api/admin/questions', {
          params: { search: search || undefined, flagged: flaggedOnly ? true : undefined },
        })
        .then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/admin/questions/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-questions'] }),
  })

  const columns: ColumnDef<AdminQuestion>[] = [
    {
      header: 'Question',
      accessorKey: 'text',
      cell: (c) => (
        <span className="block max-w-xs truncate text-[#F5F5F5]">{c.getValue() as string}</span>
      ),
    },
    { header: 'Type', accessorKey: 'type', cell: (c) => (
      <span className="text-xs bg-[#2A2A2A] px-2 py-0.5 rounded-full capitalize">
        {(c.getValue() as string).replace('_', ' ')}
      </span>
    )},
    { header: 'Subject', accessorKey: 'subject' },
    {
      header: 'Difficulty',
      accessorKey: 'difficulty',
      cell: (c) => {
        const d = c.getValue() as string
        const color = d === 'easy' ? 'text-[#10B981]' : d === 'medium' ? 'text-yellow-400' : 'text-[#FF4D4D]'
        return <span className={`text-xs capitalize ${color}`}>{d}</span>
      },
    },
    { header: 'Created By', accessorKey: 'createdByEmail' },
    { header: 'Org', accessorKey: 'orgName', cell: (c) => (c.getValue() as string) ?? '—' },
    {
      header: 'Flags',
      accessorKey: 'flagCount',
      cell: (c) => {
        const n = c.getValue() as number
        return n > 0 ? <span className="text-[#FF4D4D] font-semibold">{n}</span> : <span className="text-[#888]">0</span>
      },
    },
    {
      header: 'Created',
      accessorKey: 'createdAt',
      cell: (c) => format(new Date(c.getValue() as string), 'MMM d, yyyy'),
    },
    {
      header: 'Actions',
      id: 'actions',
      cell: (c) => (
        <button
          onClick={() => {
            if (confirm('Delete this question? This cannot be undone.')) {
              deleteMutation.mutate(c.row.original.id)
            }
          }}
          className="text-xs text-[#FF4D4D] hover:underline"
        >
          Delete
        </button>
      ),
    },
  ]

  return (
    <div className="p-8">
      <h2 className="font-heading text-2xl font-bold text-white mb-6">Questions</h2>

      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search questions…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#4F46E5]"
        />
        <label className="flex items-center gap-2 text-sm text-[#AAAAAA] cursor-pointer">
          <input
            type="checkbox"
            checked={flaggedOnly}
            onChange={(e) => setFlaggedOnly(e.target.checked)}
            className="accent-[#4F46E5]"
          />
          Flagged only
        </label>
      </div>

      <div className="text-xs text-[#888] mb-3">{data?.total ?? 0} questions total</div>

      <DataTable data={data?.questions ?? []} columns={columns} isLoading={isLoading} />
    </div>
  )
}
