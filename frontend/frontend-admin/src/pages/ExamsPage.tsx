import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { type ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import api from '../lib/api'
import DataTable from '../components/DataTable'

interface AdminExam {
  id: string
  title: string
  createdByEmail: string
  orgName?: string
  questionCount: number
  attemptCount: number
  avgScore: number | null
  createdAt: string
}

interface ExamsResponse {
  exams: AdminExam[]
  total: number
}

export default function ExamsPage() {
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery<ExamsResponse>({
    queryKey: ['admin-exams', search],
    queryFn: () =>
      api
        .get('/api/admin/exams', { params: { search: search || undefined } })
        .then((r) => r.data),
  })

  const columns: ColumnDef<AdminExam>[] = [
    { header: 'Title', accessorKey: 'title' },
    { header: 'Created By', accessorKey: 'createdByEmail' },
    { header: 'Organization', accessorKey: 'orgName', cell: (c) => (c.getValue() as string) ?? '—' },
    { header: 'Questions', accessorKey: 'questionCount' },
    { header: 'Attempts', accessorKey: 'attemptCount' },
    {
      header: 'Avg Score',
      accessorKey: 'avgScore',
      cell: (c) => {
        const v = c.getValue() as number | null
        return v !== null ? `${v.toFixed(1)}%` : '—'
      },
    },
    {
      header: 'Created',
      accessorKey: 'createdAt',
      cell: (c) => format(new Date(c.getValue() as string), 'MMM d, yyyy'),
    },
  ]

  return (
    <div className="p-8">
      <h2 className="font-heading text-2xl font-bold text-white mb-6">Exams</h2>

      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search exams…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#4F46E5]"
        />
      </div>

      <div className="text-xs text-[#888] mb-3">{data?.total ?? 0} exams total</div>

      <DataTable data={data?.exams ?? []} columns={columns} isLoading={isLoading} />
    </div>
  )
}
